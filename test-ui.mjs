// Minimal DOM-event smoke test for application wiring. Not a real browser test.
import assert from 'node:assert/strict';
import {tools} from '../assets/catalog.mjs';
import {makeFragment,getFavorites,getHistory} from '../assets/state.mjs';
class El{
 constructor(tag='div'){this.tagName=tag;this.dataset={};this.attrs={};this.children=[];this.listeners={};this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.validity={valid:true};this.wrapper={hidden:false};this.focused=false;}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 async fire(k){for(const f of this.listeners[k]||[])await f({preventDefault(){}})}
 setAttribute(k,v){this.attrs[k]=String(v)}removeAttribute(k){delete this.attrs[k]}
 closest(){return this.wrapper}append(...nodes){this.children.push(...nodes)}replaceChildren(...nodes){this.children=nodes}
 querySelector(){return null}focus(){this.focused=true}select(){}scrollIntoView(){}
}
const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
let copied='',printed=0;
Object.defineProperty(globalThis,'navigator',{value:{clipboard:{writeText:async x=>{copied=x}}},configurable:true});
globalThis.localStorage=storage;globalThis.window={matchMedia:()=>({matches:false}),addEventListener(){},print(){printed++}};globalThis.history={replaceState(){}};
function setup(t,embed=false,hash=''){
 const ids=['calc-form','result','result-unit','error','extra','copy','copy-status','reset','results',...(embed?['full-tool']:['mobile-value','share','print-result','favorite','share-box','share-url','print-inputs','scenario-chart'])],els=new Map(ids.map(id=>['#'+id,new El()]));
 const root=new El();root.dataset={tool:t.id,embed:String(embed)};els.set('[data-tool]',root);
 const form=els.get('#calc-form');form.elements=Object.fromEntries(t.fields.map(f=>{let e=new El('input');e.value=String(f.initial);return [f.key,e]}));form.reset=()=>{for(const f of t.fields)form.elements[f.key].value=String(f.initial)};
 globalThis.document={querySelector:s=>els.get(s)||null,createElement:t=>new El(t),createElementNS:(_,t)=>new El(t)};
 globalThis.location=new URL('https://example.invalid/'+(embed?'embed/':'tools/')+t.id+'/'+hash);
 return {el:id=>els.get('#'+id),form};
}
let i=0;
for(const t of tools){
 const ui=setup(t);await import('../assets/calculator.mjs?smoke='+i++);
 assert.equal(ui.el('error').hidden,true,t.id);assert.notEqual(ui.el('result').textContent,'—',t.id);
 assert.equal(ui.el('print-inputs').children.length>0,true,t.id);
 const f=t.fields.find(f=>f.type==='number');if(f&&ui.form.elements[f.key].disabled===false){const el=ui.form.elements[f.key];el.value='';el.validity.valid=false;await ui.form.fire('input');assert.equal(ui.el('error').hidden,false,t.id);assert.equal(ui.el('share').disabled,true,t.id);el.value=String(f.initial);el.validity.valid=true;await ui.form.fire('input');assert.equal(ui.el('error').hidden,true,t.id);}
}
const g=tools.find(t=>t.id==='gravel'),values=Object.fromEntries(g.fields.map(f=>[f.key,f.initial])),fragment=makeFragment(g,{...values,area:50});
const full=setup(g,false,fragment);await import('../assets/calculator.mjs?smoke='+i++);
assert.equal(full.form.elements.area.value,'50');assert.equal(full.el('result').textContent,'2.5');
await full.el('favorite').fire('click');assert.deepEqual(getFavorites(storage,tools),['gravel']);
await full.form.fire('submit');assert.equal(getHistory(storage,tools)[0].values.area,50);
await full.el('share').fire('click');assert.ok(copied.startsWith('https://example.invalid/tools/gravel/#cf=1&'));assert.equal(full.el('share-box').hidden,false);
await full.el('copy').fire('click');assert.ok(copied.includes('2.5 m³'));
await full.el('print-result').fire('click');assert.equal(printed,1);
let scenario=full.el('scenario-chart').children.at(-1).children.find(e=>e.attrs['aria-pressed']==='false');assert.ok(scenario);await scenario.fire('click');assert.notEqual(full.form.elements.area.value,'50');
const prev=getHistory(storage,tools).length,emb=setup(g,true,fragment);await import('../assets/calculator.mjs?smoke='+i++);
assert.equal(emb.el('result').textContent,'2.5');await emb.form.fire('submit');assert.equal(getHistory(storage,tools).length,prev);assert.ok(emb.el('full-tool').href.includes('#cf=1&'));
assert.equal(emb.el('scenario-chart'),undefined);
console.log('Application event wiring smoke-tested for all 60 tools; share, print, favorite, history, scenario selection and storage-free embed passed.');
