import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const source=await readFile(new URL('../assets/metrics.js',import.meta.url),'utf8');
const token='1234567890abcdef1234567890abcdef';
function load({meta=token,search='',hash='',gpc=false,dnt='0'}={}){
 const appended=[];
 const context={document:{querySelector:()=>meta?{content:meta}:null,createElement:()=>({setAttribute(k,v){this[k]=v}}),head:{appendChild(s){appended.push(s)}}},location:{search,hash},navigator:{globalPrivacyControl:gpc,doNotTrack:dnt}};
 runInNewContext(source,context);return appended;
}
assert.equal(load({meta:''}).length,0);assert.equal(load({meta:'bad'}).length,0);
assert.equal(load({hash:'#cf=1&v.area=99'}).length,0);assert.equal(load({search:'?x=1'}).length,0);
assert.equal(load({gpc:true}).length,0);assert.equal(load({dnt:'1'}).length,0);
const s=load()[0];assert.equal(s.src,'https://static.cloudflareinsights.com/beacon.min.js');assert.equal(JSON.parse(s['data-cf-beacon']).token,token);
console.log('Optional metrics loader smoke-tested: absent/invalid token, shared links, query strings, opt-outs and enabled path.');
