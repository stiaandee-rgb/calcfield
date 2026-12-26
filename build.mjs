import {tools,categories,runningDistances,runningToolIds} from '../assets/catalog.mjs';
import {mkdir,writeFile,rm,readFile} from 'node:fs/promises';
import configApi from '../owner/config.js';
const root=new URL('../',import.meta.url);
// A single, dependency-free icon family. Every tool has a distinct glyph.
const glyphs={
home:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
math:'M5 4h14v16H5z M8 8h8 M8 12h2m4 0h2m-8 4h2m4 0h2',
everyday:'M4 7h16v14H4z M4 11h16 M8 3v6m8-6v6 M8 15h3m3 0h2',
convert:'M3 7h17l-4-4m4 4-4 4 M21 17H4l4-4m-4 4 4 4',
sport:'M3 17h5l4-10 4 10h5 M3 21h18',
percentage:'M5 19 19 5 M7 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M17 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
'percentage-change':'M3 18l6-6 4 3 7-9 M15 6h5v5 M4 5h3m-1.5-1.5v3',
discount:'M3 4h8l10 10-7 7L3 10z M7 8h.1 M11 14l5-5',
ratio:'M4 5h6v14H4z M14 9h6v10h-6z',
average:'M4 18V9m5 9V5m6 13v-5m5 5V7 M3 11h18',
'fraction-to-decimal':'M4 5h6m-3 0v5 M14 14h6m-6 4h6 M4 20 20 4',
paint:'M4 4h12v6H4z M16 7h4v6h-8v7h-3v-6',
flooring:'M3 4h18v16H3z M3 9h18m-18 6h18 M8 4v5m8 0v6m-8 0v5',
tiles:'M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z',
concrete:'M3 9 12 4l9 5-9 5z M3 9v7l9 5 9-5V9 M12 14v7 M7 10h.1m8 0h.1',
gravel:'M3 18l3-5 5 1 2 5H3z M12 19l2-6 4-1 4 7z M8 10l2-5 5 1 1 5z',
wallpaper:'M5 5h10v13H5z M15 5a3 3 0 0 1 4 3v10a3 3 0 0 1-4 3h-3 M8 8l4 3-4 3 4 3',
soil:'M3 20h18L16 12H8z M12 12V4 M12 9C7 9 5 6 5 4c4 0 7 2 7 5 M12 8c1-3 4-4 7-4 0 3-3 5-7 5',
'room-area':'M3 4h18v16H3z M8 4v5H3m13 11v-5h5 M8 15h8',
'box-volume':'M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10',
'date-difference':'M3 6h18v14H3z M7 3v6m10-6v6 M3 10h18 M7 15h10m-3-3 3 3-3 3',
'time-duration':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 6v6l4 2',
'unit-price':'M3 4h8l10 10-7 7L3 10z M7 8h.1 M12 12h5m-2.5-2.5v5',
'split-bill':'M4 3h16v18l-4-2-4 2-4-2-4 2z M8 7h8 M8 11h8 M12 14v5',
'fuel-cost':'M4 3h10v18H4z M7 6h4v6H7z M14 9h3l3 3v6c0 3-4 3-4 0v-4h-2',
'recipe-scale':'M4 10h16c0 6-3 9-8 9s-8-3-8-9z M8 5l2-2m4 5 4-5 M3 10h18',
'length-converter':'M3 15 15 3l6 6L9 21z M7 11l3 3m1-7 3 3m1-7 3 3',
'weight-converter':'M5 8h14l2 13H3z M9 8V6a3 3 0 0 1 6 0v2 M9 14h6',
'temperature-converter':'M10 5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z M12 10v7 M17 6h3m-3 4h2',
'speed-converter':'M3 18a9 9 0 0 1 18 0 M12 16l5-6 M7 10l1 2m9 4h3 M3 18h18',
'watts-per-kg':'M13 2 5 13h7l-1 9 8-12h-7z',
'running-pace':'M3 14l5 1 4-8 3 5 6 2v5H3z M6 19v2m12-2v2 M8 4h4',
'race-finish-time':'M5 21V3 M5 4h15v11H5 M5 9h15 M10 4v11m5-11v11',
'cycling-time':'M6 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M18 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M6 18l4-8 4 8H6m8 0 4-8h-4 M10 10H7 M16 5h4',
'cycling-gear':'M12 3v3m0 12v3 M3 12h3m12 0h3 M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2 M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
'square-footage':'M6 3h15v15H6z M3 6v15h15 M9 9h9v6H9z',
'cubic-yard':'M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10 M8 5l8 4v10',
mulch:'M3 18l4-8 5 4 4-8 5 12z M6 16l3-2m4 2 3-2m1 2 2-2',
'board-foot':'M3 8l12-4 6 4-12 5z M3 8v7l6 5 12-5V8 M9 13v7 M6 11l9-4',
drywall:'M4 3h16v18H4z M12 3v18 M8 6h.1m8 0h.1 M8 18h.1m8 0h.1',
paver:'M3 4h10v7H3z M15 4h6v7h-6z M3 13h6v7H3z M11 13h10v7H11z',
'deck-board':'M3 5h18v14H3z M3 8h18m-18 4h18m-18 4h18 M8 5v14',
fence:'M4 21V6l2-3 2 3v15 M10 21V6l2-3 2 3v15 M16 21V6l2-3 2 3v15 M3 11h18M3 16h18',
asphalt:'M7 3h10l4 18H3z M12 5v3m0 3v3m0 3v2 M5 21H3',
sand:'M3 20l6-12 5 4 3-7 5 15z M9 16h.1m6 1h.1m3-4h.1',
brick:'M3 5h18v14H3z M3 12h18 M9 5v7m6 0v7',
'pool-volume':'M3 7l4 13h10l4-13 M3 11c2-2 3 2 5 0s3 2 5 0 3 2 5 0h3 M8 7V3h4',
'cubic-feet':'M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10 M14 14h3m-3 3h3',
'3d-printing-cost':'M4 3h16v18H4z M12 3v5 M9 8h6l-3 4z M8 14h8l2 5H6z',
'aquarium-volume':'M3 4h18v16H3z M3 9h18 M8 15l4-3 4 3-4 3z M16 15l3-2v4z',
'roof-pitch':'M3 19h18L3 5z M3 15h4v4 M11 19l3-4',
roofing:'M2 12 12 3l10 9 M5 10v10h14V10 M9 7l10 9 M6 11l8 9',
insulation:'M3 3h18v18H3z M6 5c8 0 8 3 0 3s-8 3 0 3 8 3 0 3 0 3 7 3h5 M18 5v11',
'electricity-cost':'M7 3v7m10-7v7 M5 10h14v3a7 7 0 0 1-14 0z M12 20v2',
sod:'M3 14h10v5H3z M3 14l4-3 6 3 M17 21a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M7 11l-2-5m4 5V4m2 7 3-5',
'epoxy-resin':'M9 3h6v4l3 4v10H6V11l3-4z M6 13h12 M12 15c-2 2-2 4 0 4s2-2 0-4',
'dimensional-weight':'M4 8l8-4 8 4v10l-8 3-8-3z M4 8l8 4 8-4 M12 12v9 M2 4h20m-20-2v4m20-4v4',
'tire-size':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 3v5m6-3-3 4m5 3h-4m-4 4v5m-3-6-4 3m3-6H3',
'board-and-batten':'M3 3h18v18H3z M8 3v18m8-18v18 M6 3v18m12-18v18',
'stair-geometry':'M3 20h5v-5h5v-5h5V5h3 M3 20V5 M3 5h18',
volume:'M4 6l8-4 8 4v12l-8 4-8-4z M4 6l8 4 8-4 M12 10v12 M4 12l8 4 8-4',
'ev-charging-cost':'M5 4h11v16H5z M8 8h5v4H8z M16 8h3v5h3 M11 13l-2 3h3l-2 3',
'fuel-economy':'M3 15h18v4H3z M6 15l2-5h8l2 5 M7 19v2m10-2v2 M10 3h4m-2-1v5',
carpet:'M4 5h15v14H4z M4 8h15m-15 8h15 M8 8l8 8m0-8-8 8 M19 9l3 1m-3 4 3 1',
'volume-converter':'M4 4h7v16H4z M14 9h6v11h-6z M6 8h3m-3 4h3m-3 4h3 M12 5h8l-2-2'
};
const icon=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="'+glyphs[id]+'"/></svg>';
for(const t of tools)if(!glyphs[t.id])throw Error('Missing icon: '+t.id);
const diagram=(t)=>{
 const block='<path class="diagram-face" d="M45 56 150 20l116 45-105 37z"/><path d="M45 56v30l116 45 105-37V65M161 102v29"/><path class="diagram-dim" d="M34 55v31m-5-31h10m-10 31h10M54 100l100 39m-100-44v10m100 29v10M169 140l96-35m-96 30v10m96-45v10"/>';
 const plan='<rect class="diagram-face" x="67" y="27" width="170" height="99" rx="3"/><path d="M109 27v99m43-99v99m42-99v99M67 60h170M67 93h170"/><path class="diagram-dim" d="M67 16h170m-170-5v10m170-10v10M253 27v99m-5-99h10m-10 99h10"/>';
 const pool='<path class="diagram-face" d="M34 31h236l-25 105H59z"/><path d="M42 63q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0"/><path class="diagram-dim" d="M34 20h236m-236-5v10m236-10v10M278 63v73m-5-73h10m-10 73h10"/>';
 const tank='<rect class="diagram-face" x="48" y="28" width="208" height="108" rx="2"/><path d="M48 64q13-7 26 0t26 0 26 0 26 0 26 0 26 0 26 0 26 0"/><path class="diagram-dim" d="M48 17h208m-208-5v10m208-10v10M269 64v72m-5-72h10m-10 72h10"/>';
 const pitch='<path class="diagram-face" d="M55 126h198L55 30z"/><path d="M55 110h16v16"/><path class="diagram-dim" d="M42 30v96m-5-96h10m-10 96h10M55 140h198m-198-5v10m198-10v10"/>';
 const cycle='<circle class="diagram-face" cx="67" cy="94" r="37"/><circle class="diagram-face" cx="237" cy="94" r="37"/><path d="M67 94 103 33l49 61H67l53-42h88l29 42M103 33H88m120 19-8-22h22"/><circle cx="152" cy="94" r="12"/><path class="diagram-dim" d="M152 78v-12m85-14V42"/>';
 const stair='<path class="diagram-face" d="M45 126h44v-22h44V82h44V60h44V38h44v88z"/><path class="diagram-dim" d="M89 137h44m-44-5v10m44-10v10M142 82v22m-5-22h10m-10 22h10"/>';
 const map={
 gravel:[block,'Area × layer depth','Depth is the thickness of the material layer. Convert it to the same length unit before multiplying.'],
 concrete:[block,'Length × width × thickness','Use the actual slab thickness; the illustration does not specify structural design.'],
 soil:[block,'Area × soil depth','Measure the area and desired depth of the soil layer.'],
 mulch:[block,'Area × mulch depth','Measure the area to cover and the depth of the mulch layer.'],
 sand:[block,'Area × depth','Measure the surface and depth before estimating volume.'],
 asphalt:[block,'Length, width and layer depth','Use the dimensions of the paved layer and the supplier’s material density.'],
 'room-area':[plan,'Length × width','Measure each rectangular area separately if the room is irregular.'],
 flooring:[plan,'Room length × width','Coverage and cutting waste determine how many packs to buy.'],
 tiles:[plan,'Surface area and tile dimensions','Actual tile width and height determine the area of each tile.'],
 'square-footage':[plan,'Length × width','Use the same units for both measurements.'],
 'box-volume':[block,'Length × width × height','Use the internal dimensions if you need usable capacity.'],
 'pool-volume':[pool,'Water depth and pool size','Measure the actual water depth, not the outer wall height.'],
 'aquarium-volume':[tank,'Water depth and tank size','Use internal dimensions and the intended fill level.'],
 'roof-pitch':[pitch,'Rise and horizontal run','The run is horizontal, not the sloping roof length.'],
 'cycling-gear':[cycle,'Chainring and rear sprocket','The tooth counts determine the gear ratio; wheel circumference determines rollout.'],
 'stair-geometry':[stair,'Individual rise and going','This is a geometry illustration, not a building-code approval.']
 };
 const d=map[t.id]; if(!d)return '';
 return '<figure class="measurement-guide"><svg viewBox="0 0 310 155" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+d[0]+'</svg><figcaption><strong>'+d[1]+'</strong><span>'+d[2]+'</span><small>Diagram not to scale.</small></figcaption></figure>';
};

const raw=JSON.parse(await readFile(new URL('owner/site-config.json',root),'utf8'));
const config=configApi.validate(raw,process.env);
const origin=config.siteUrl;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const write=(p,s)=>writeFile(new URL(p,root),s);
const meta={
 'Home & DIY':{symbol:'⌂',slug:'home',desc:'Materials, dimensions and project costs'},
 'Math & numbers':{symbol:'÷',slug:'math',desc:'Percentages, ratios and everyday maths'},
 'Everyday':{symbol:'◷',slug:'everyday',desc:'Time, bills, trips and recipes'},
 'Conversions':{symbol:'↔',slug:'convert',desc:'Metric and imperial units'},
 'Sport & fitness':{symbol:'↗',slug:'sport',desc:'Pace, speed and cycling calculations'}
};
const priority=['asphalt','soil','sand','brick','pool-volume','gravel','mulch','concrete','board-foot','square-footage','cubic-yard','paint','drywall','deck-board','flooring','paver','fence','tiles','wallpaper'];
const ordered=[...tools].sort((a,b)=>(priority.indexOf(a.id)<0?100:priority.indexOf(a.id))-(priority.indexOf(b.id)<0?100:priority.indexOf(b.id)));
const brand=(base)=>'<a class="brand" href="'+base+'index.html" aria-label="Calcfield home"><img src="'+base+'assets/brand-mark.svg" alt="" width="38" height="38"><span>calcfield<span class="brand-period">.</span></span></a>';
const header=(base)=>'<header class="site-header"><div class="wrap header-inner">'+brand(base)+'<nav class="main-nav" aria-label="Main navigation"><a href="'+base+'index.html#calculators">Calculators</a><a href="'+base+'about.html">About</a><a href="'+base+'embed-tools.html">Embed tools</a></nav><button class="theme-toggle" id="theme-toggle" aria-label="Switch to dark theme" aria-pressed="false" type="button"><span aria-hidden="true">☾</span></button><a class="header-cta" href="'+base+'my-tools.html">My tools <span aria-hidden="true">☆</span></a></div></header>';
const footer=(base)=>'<footer class="site-footer"><div class="wrap footer-inner"><div>'+brand(base)+'<p>Simple calculations for real life.</p></div><nav aria-label="Footer"><a href="'+base+'index.html#calculators">All calculators</a><a href="'+base+'about.html">About</a><a href="'+base+'privacy.html">Privacy</a><a href="'+base+'my-tools.html">My tools</a><a href="'+base+'embed-tools.html">Embed tools</a></nav><small>© Calcfield</small></div></footer>';
const shell=({title,desc,base='',body,script='',path='',bodyClass='',noindex=false})=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#13281e"><meta name="description" content="${esc(desc)}">${path==='/'&&config.searchConsoleToken?'<meta name="google-site-verification" content="'+esc(config.searchConsoleToken)+'">':''}${path==='/'&&config.adsensePublisherId?'<meta name="google-adsense-account" content="ca-'+esc(config.adsensePublisherId)+'">':''}${config.analyticsEnabled&&path&&!noindex?'<meta name="calcfield-metrics-token" content="'+esc(config.analyticsToken)+'">':''}${noindex?'<meta name="robots" content="noindex">':''}<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">${origin&&path?'<meta property="og:url" content="'+esc(origin+path)+'"><link rel="canonical" href="'+esc(origin+path)+'">':''}<title>${esc(title)}</title><link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${base}assets/style.css"><script src="${base}assets/theme.js"></script></head><body class="${bodyClass}"><a class="skip" href="#main">Skip to content</a>${header(base)}${body}${footer(base)}${script}${config.analyticsEnabled&&path&&!noindex?'<script defer src="'+base+'assets/metrics.js"></script>':''}</body></html>`;
const card=(t,base='',feature=false)=>`<a class="tool-card${feature?' featured-card':''}" data-category="${esc(t.category)}" data-search="${esc((t.title+' '+t.category+' '+t.description).toLowerCase())}" href="${base}tools/${t.id}/"><div class="card-top"><span class="card-icon ${meta[t.category].slug}" aria-hidden="true">${icon(t.id)}</span><span class="card-arrow" aria-hidden="true">↗</span></div><div class="card-copy"><span class="tool-category">${esc(t.category)}</span><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p></div></a>`;
const cats=['Home & DIY','Math & numbers','Everyday','Conversions','Sport & fitness'];
const categoryPath=c=>'categories/'+meta[c].slug+'/';
const clusters=[
 ['asphalt','gravel','sand','cubic-yard','concrete','paver'],
 ['soil','mulch','sod','sand','cubic-yard','square-footage'],
 ['brick','drywall','insulation','paint','wallpaper','board-and-batten'],
 ['roofing','roof-pitch','insulation','square-footage','board-foot'],
 ['pool-volume','aquarium-volume','volume-converter','cubic-feet','volume'],
 ['fuel-cost','fuel-economy','ev-charging-cost','electricity-cost','tire-size'],
 ['volume','cubic-feet','box-volume','volume-converter','cubic-yard'],
 ['flooring','carpet','tiles','square-footage','deck-board'],
 ['3d-printing-cost','electricity-cost','dimensional-weight','unit-price'],
 ['running-pace','race-finish-time','cycling-time','cycling-gear','watts-per-kg'],
 ['time-duration','date-difference','percentage-change','average']
];
const relatedFor=t=>[...new Set([...clusters.filter(c=>c.includes(t.id)).flat().filter(x=>x!==t.id),...ordered.filter(x=>x.category===t.category&&x.id!==t.id).map(x=>x.id)])].slice(0,5).map(id=>tools.find(t=>t.id===id));
const intro={
 'Home & DIY':'Estimate quantities before you buy materials. Compare coverage, volume, package counts and optional costs. Enter the actual dimensions and supplier specifications for your project.',
 'Math & numbers':'Find percentages, ratios, averages and geometric volumes. Each tool explains the calculation and provides a worked example.',
 'Everyday':'Work out practical costs, time, travel, recipes, packaging and energy use with your own figures. No live pricing or third-party services are required.',
 'Conversions':'Convert measurements in common metric and US or imperial units. Check the exact unit before converting, especially US and UK gallons.',
 'Sport & fitness':'Calculate pace, time, gearing and relative power from your own measurements. These tools describe mathematical relationships, not individual training prescriptions.'
};
const home=`<main id="main"><section class="hero"><div class="wrap hero-inner"><div class="hero-copy"><p class="hero-kicker">Free online calculators</p><h1>Get the numbers.<br><span>Get on with it.</span></h1><p class="hero-desc">Practical tools for home projects, everyday maths and everything in between. No accounts, just answers.</p><form role="search" class="hero-search" id="search-form"><label class="sr" for="search">Search calculators</label><span class="search-icon" aria-hidden="true"></span><input id="search" type="search" placeholder="Search for a calculator" autocomplete="off" aria-controls="catalog"><button type="submit">Find a tool <span aria-hidden="true">↗</span></button></form><div class="hero-stats"><span><strong>${tools.length}</strong> free tools</span><span>✓ Instant results</span><span>✓ No signup</span></div></div><div class="quick-panel"><div class="quick-top"><span class="card-icon home" aria-hidden="true">${icon('gravel')}</span><div><h2>Gravel calculator</h2><p>Quick estimate</p></div></div><div class="quick-fields"><label for="demo-area">Area <span class="quick-input"><input id="demo-area" type="number" value="25" min="0" step="any" inputmode="decimal" aria-describedby="demo-area-unit"><span id="demo-area-unit">m²</span></span></label><label for="demo-depth">Depth <span class="quick-input"><input id="demo-depth" type="number" value="5" min="0" step="any" inputmode="decimal" aria-describedby="demo-depth-unit"><span id="demo-depth-unit">cm</span></span></label></div><div class="quick-result"><span>Required volume</span><div><output id="demo-result" aria-live="polite">1.25</output><span class="quick-unit">m³</span></div><small id="demo-formula">25 m² × 5 cm</small></div><a class="quick-link" href="tools/gravel/">Open full calculator <span aria-hidden="true">→</span></a></div></div></section><div class="wrap home-content"><section class="browse" aria-labelledby="category-title"><div class="section-head"><h2 id="category-title">Browse by category</h2><a class="text-link" href="#calculators">See all ${tools.length} tools →</a></div><div class="category-grid">${cats.map(c=>`<a class="category-card" href="${categoryPath(c)}"><span class="card-icon ${meta[c].slug}" aria-hidden="true">${icon(meta[c].slug)}</span><div><strong>${esc(c)}</strong><small>${tools.filter(t=>t.category===c).length} calculators</small></div><span class="category-arrow" aria-hidden="true">›</span></a>`).join('')}</div></section><section class="featured" aria-labelledby="featured-title"><div class="section-head"><div><h2 id="featured-title">Project essentials</h2><p>Plan materials and quantities before you buy.</p></div><a class="text-link" href="categories/home/">Home &amp; DIY →</a></div><div class="cards feature-grid">${priority.slice(0,4).map(id=>card(tools.find(t=>t.id===id),'',true)).join('')}</div></section><section id="calculators" aria-labelledby="catalog-title"><div class="section-head"><h2 id="catalog-title">All calculators</h2><span id="count" class="count" aria-live="polite">${tools.length} tools</span></div><div class="filters" role="group" aria-label="Filter calculators"><button class="filter active" type="button" data-filter="all" aria-pressed="true">All tools</button>${cats.map(c=>`<button class="filter" type="button" data-filter="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div><div class="catalog-query" id="catalog-query" hidden><span id="query-label"></span><button id="clear-search" type="button">Clear search ×</button></div><div class="cards all-grid" id="catalog">${ordered.map(t=>card(t)).join('')}</div><div id="empty" class="empty-state" hidden><h3>No matching tools</h3><p>Try a different word or choose another category.</p><button id="reset-filter" type="button">Show all calculators</button></div></section></div></main>`;
await write('index.html',shell({title:'Calcfield – Free online calculators',desc:`${tools.length} free calculators for home projects, everyday maths, conversions and sport. Instant results without signup.`,path:'/',body:home,script:'<script type="module" src="assets/home.mjs"></script>'}));
const racePresets=t=>runningToolIds.includes(t.id)?'<div class="race-presets"><label for="race-distance">Race distance</label><select id="race-distance"><option value="">Custom distance</option>'+runningDistances.map(([label,km])=>'<option value="'+km+'"'+(km===t.fields.find(f=>f.key==='distance').initial?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select><small>Choose a race or enter any distance in kilometres below.</small></div>':'';
const raceSplits=t=>runningToolIds.includes(t.id)?'<section class="race-splits" id="race-splits" aria-labelledby="splits-title"><div class="section-head"><div><h2 id="splits-title">Pace &amp; race splits</h2><p>Even pace throughout the race; cumulative times include the exact finish distance.</p></div></div><div class="race-stats" id="race-stats"></div><div class="race-split-controls"><label for="race-interval">Split interval</label><select id="race-interval"><option value="">Automatic</option><option value="0.1">100 m</option><option value="0.2">200 m</option><option value="0.4">400 m</option><option value="0.5">500 m</option><option value="1">1 km</option><option value="1.609344">1 mile</option><option value="5">5 km</option><option value="10">10 km</option></select></div><div class="race-table-wrap"><table class="race-table"><thead><tr><th scope="col">Distance</th><th scope="col">Elapsed time</th></tr></thead><tbody id="race-rows"></tbody></table></div><p id="race-split-note" class="local-note" hidden></p></section>':'';
for(const t of tools){
 const base='../../';
 const fields=t.fields.map(f=>`<div class="field${f.key==='system'?' field-wide':''}"><label for="${esc(f.key)}">${esc(f.label)}</label><div class="input-wrap">${f.type==='select'?'<select id="'+esc(f.key)+'" name="'+esc(f.key)+'">'+f.options.map(o=>'<option '+(o===f.initial?'selected ':'')+'value="'+esc(o)+'">'+esc(o)+'</option>').join('')+'</select>':'<input required id="'+esc(f.key)+'" name="'+esc(f.key)+'" type="'+f.type+'" value="'+esc(f.initial)+'" '+(f.type==='number'?'min="'+f.min+'" '+(f.max!==undefined?'max="'+f.max+'" ':'')+'step="'+f.step+'" inputmode="'+(f.step==='1'?'numeric':'decimal')+'"':'')+(f.unit?' aria-describedby="'+esc(f.key)+'-unit"':'')+'>'}${f.unit?'<span class="unit" id="'+esc(f.key)+'-unit">'+esc(f.unit)+'</span>':''}</div></div>`).join('');
 const related=relatedFor(t);
 const instructions=t.fields.some(f=>f.key==='system')?'<p id="system-note" class="units-note">Choose a measurement system, then enter values in the indicated units. Switching units does not convert existing values.</p>':'';
 const body=`<main id="main" class="wrap tool-main" data-tool="${t.id}"><nav class="crumb" aria-label="Breadcrumb"><a href="${base}index.html">Home</a><span aria-hidden="true">/</span><a href="${base}${categoryPath(t.category)}">${esc(t.category)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(t.title)}</span></nav><header class="tool-heading"><span class="card-icon ${meta[t.category].slug}" aria-hidden="true">${icon(t.id)}</span><div><h1>${esc(t.title)}</h1><p>${esc(t.description)}</p></div></header><div class="calc-layout"><section class="calc-panel" aria-labelledby="input-title"><div class="panel-head"><h2 id="input-title">Enter your values</h2><div class="panel-actions"><button id="favorite" type="button" class="plain" aria-pressed="false">☆ Favorite</button><button id="reset" type="button" class="plain">Reset ↺</button></div></div><form id="calc-form" novalidate>${instructions}${racePresets(t)}<div class="fields">${fields}</div><button type="submit" class="calculate">Calculate <span aria-hidden="true">→</span></button><p class="local-note">Calculate saves a result in this browser. <a href="${base}my-tools.html">Manage history</a>.</p><p id="error" class="error" role="alert" tabindex="-1" hidden></p></form></section><section class="result-panel" id="results" tabindex="-1" aria-labelledby="result-heading"><div class="result-label"><h2 id="result-heading">Your result</h2><span aria-hidden="true">=</span></div><div id="live-result" aria-live="polite" aria-atomic="true"><div class="result-number"><strong id="result">—</strong><span id="result-unit"></span></div><div id="extra"></div></div><div class="result-actions"><button type="button" id="copy">Copy result</button><button type="button" id="share">Share link</button><button type="button" id="print-result">Print / PDF</button><span id="copy-status" role="status"></span><div id="share-box" class="share-box" hidden><label for="share-url">Link containing your inputs</label><input id="share-url" type="text" readonly><small>Only share values you are comfortable disclosing.</small></div></div></section></div><div class="mobile-result"><div><span>Result</span><strong id="mobile-value">—</strong></div><a href="#results">View result →</a></div>${raceSplits(t)}<section id="scenario-chart" class="scenario-chart" hidden aria-label="Interactive scenario comparison"></section><section class="print-summary"><h2>Input values</h2><dl id="print-inputs"></dl></section><section class="explain"><article><h2>How it works</h2><p class="formula">${esc(t.formula)}</p><h3>Worked example</h3><p>${esc(t.example)}</p>${diagram(t)}${t.notes?'<h3>Good to know</h3><p>'+esc(t.notes)+'</p>':''}</article><aside><h2>Related tools</h2>${related.map(x=>'<a class="related" href="../'+x.id+'/">'+esc(x.title)+'<span aria-hidden="true">↗</span></a>').join('')}<a class="text-link aside-link" href="${base}${categoryPath(t.category)}">All ${esc(t.category.toLowerCase())} tools →</a><a class="text-link aside-link" href="${base}embed-tools.html?tool=${t.id}">Embed this calculator →</a></aside></section><noscript><p>JavaScript is needed for interactive calculations. The formula and worked example are available above.</p></noscript></main>`;
 await mkdir(new URL('tools/'+t.id+'/',root),{recursive:true});
 await write('tools/'+t.id+'/index.html',shell({title:t.title+' – Calcfield',desc:t.description+' Free calculator with formula and worked example.',path:'/tools/'+t.id+'/',base,body,bodyClass:'tool-page',script:'<script type="module" src="'+base+'assets/calculator.mjs"></script>'}));
 const embed=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(t.title)} – Calcfield embed</title><link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${base}assets/style.css"></head><body class="embed-page"><main id="main" class="embed-main" data-tool="${t.id}" data-embed="true"><div class="embed-brand"><img src="${base}assets/brand-mark.svg" width="28" height="28" alt=""><span>calcfield.</span></div><h1>${esc(t.title)}</h1><p class="embed-desc">${esc(t.description)}</p><section class="calc-panel"><div class="panel-head"><h2>Enter your values</h2><button id="reset" class="plain" type="button">Reset ↺</button></div><form id="calc-form" novalidate>${instructions}${racePresets(t)}<div class="fields">${fields}</div><button type="submit" class="calculate">Calculate →</button><p id="error" class="error" role="alert" tabindex="-1" hidden></p></form></section><section class="result-panel" id="results" tabindex="-1"><div class="result-label"><h2>Your result</h2><span aria-hidden="true">=</span></div><div aria-live="polite" aria-atomic="true"><div class="result-number"><strong id="result">—</strong><span id="result-unit"></span></div><div id="extra"></div></div><div class="result-actions"><button id="copy" type="button">Copy result</button><span id="copy-status" role="status"></span></div></section><p class="embed-credit"><a id="full-tool" href="${base}tools/${t.id}/" target="_blank" rel="noopener noreferrer">Open full calculator on Calcfield ↗</a></p><noscript><p>JavaScript is required for calculations.</p></noscript></main><script type="module" src="${base}assets/calculator.mjs"></script></body></html>`;
 await mkdir(new URL('embed/'+t.id+'/',root),{recursive:true});
 await write('embed/'+t.id+'/index.html',embed);
}
for(const c of cats){
 const base='../../',list=ordered.filter(t=>t.category===c);
 const body=`<main id="main" class="wrap category-main"><nav class="crumb" aria-label="Breadcrumb"><a href="${base}index.html">Home</a><span aria-hidden="true">/</span><span aria-current="page">${esc(c)}</span></nav><header class="tool-heading"><span class="card-icon ${meta[c].slug}" aria-hidden="true">${icon(meta[c].slug)}</span><div><h1>${esc(c)} calculators</h1><p>${esc(intro[c])}</p></div></header><div class="section-head"><h2>All ${esc(c.toLowerCase())} tools</h2><span class="count">${list.length} tools</span></div><div class="cards all-grid">${list.map(t=>card(t,base)).join('')}</div><section class="category-other"><h2>Other categories</h2><div class="category-grid">${cats.filter(x=>x!==c).map(x=>`<a class="category-card" href="${base}${categoryPath(x)}"><span class="card-icon ${meta[x].slug}" aria-hidden="true">${icon(meta[x].slug)}</span><div><strong>${esc(x)}</strong><small>${tools.filter(t=>t.category===x).length} calculators</small></div><span class="category-arrow" aria-hidden="true">›</span></a>`).join('')}</div></section></main>`;
 await mkdir(new URL(categoryPath(c),root),{recursive:true});
 await write(categoryPath(c)+'index.html',shell({title:c+' calculators – Calcfield',desc:intro[c],base,path:'/'+categoryPath(c),body}));
}
const ownerInfo=config.operatorName||config.contactEmail?'<h2>Website operator</h2>'+(config.operatorName?'<p>'+esc(config.operatorName)+'</p>':'')+(config.contactEmail?'<p>Contact: <a href="mailto:'+esc(config.contactEmail)+'">'+esc(config.contactEmail)+'</a></p>':''):'';
const trackingNotice=config.analyticsEnabled?'<p>Cloudflare Web Analytics is enabled for public pages. Cloudflare collects page and performance measurements as described in its documentation. Calcfield does not deliberately transmit calculation inputs or local history. The optional beacon is skipped on shared-input URLs, URLs with a query string, and where the browser signals Global Privacy Control or Do Not Track at page load. Embedded and My tools pages contain no analytics beacon. Advertising is not enabled. <a href="https://developers.cloudflare.com/web-analytics/about/">About Cloudflare Web Analytics</a>.</p>':'<p>This version contains no advertising or analytics scripts. This notice must be updated before adding advertising, analytics, or other third-party tracking.</p>';
const staticPage=(heading,description,content,path)=>shell({title:heading+' – Calcfield',path,desc:description,body:'<main id="main" class="wrap static"><h1>'+heading+'</h1><p class="lead">'+description+'</p>'+content+'</main>'});
await write('my-tools.html',shell({title:'My tools – Calcfield',desc:'Your local favorites and recent calculations.',noindex:true,body:`<main id="main" class="wrap utility-main"><header class="utility-heading"><h1>My tools</h1><p>Favorites and calculation history stay on this device. No account or cloud sync.</p><a class="text-link" href="index.html#calculators">Browse all calculators →</a></header><div class="saved-grid"><section class="utility-panel"><div class="section-head"><h2>Favorites</h2><button id="clear-favorites" type="button" class="plain">Clear all</button></div><div id="favorite-list"></div></section><section class="utility-panel"><div class="section-head"><h2>Recent calculations</h2><button id="clear-history" type="button" class="plain">Clear history</button></div><p class="local-note">Up to 30 results, stored only when you select Calculate.</p><div id="history-list"></div></section></div><p id="saved-status" class="local-note" role="status"></p></main>`,script:'<script type="module" src="assets/my-tools.mjs"></script>'}));
await write('embed-tools.html',shell({title:'Free embeddable calculators – Calcfield',desc:'Add any Calcfield calculator to your website for free. Choose a tool and copy its embed code.',path:'/embed-tools',body:`<main id="main" class="wrap utility-main"><header class="utility-heading"><h1>Embed a calculator</h1><p>Add a working calculator to your website with a single iframe. Free, no account, no API key.</p></header><div class="embed-builder"><section class="utility-panel"><h2>Choose your calculator</h2><div class="embed-controls"><label for="embed-tool">Calculator</label><select id="embed-tool">${ordered.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.title)+'</option>').join('')}</select><label for="embed-height">Frame height (pixels)</label><select id="embed-height"><option value="600">600</option><option value="760" selected>760</option><option value="960">960</option><option value="1200">1200</option><option value="1500">1500</option></select><label for="embed-code">HTML code</label><textarea id="embed-code" rows="7" readonly spellcheck="false"></textarea><button type="button" class="calculate" id="copy-embed">Copy embed code</button><p id="embed-status" role="status" class="local-note"></p></div><p class="local-note">The code includes a credit link. Keep it so visitors can open the full tool. The frame scrolls if its contents exceed the chosen height. No visitor tracking or paid service is included.</p></section><section class="utility-panel embed-preview-panel"><h2>Live preview</h2><iframe id="embed-preview" title="Calculator preview" src="embed/asphalt/" width="100%" height="760" loading="lazy" referrerpolicy="no-referrer"></iframe></section></div></main>`,script:'<script type="module" src="assets/embed-maker.mjs"></script>'}));
await write('about.html',staticPage('About Calcfield','Simple, transparent calculators for practical questions.','<h2>What we do</h2><p>Calcfield offers free tools for home projects, maths, conversions, everyday tasks and sports. Each tool explains its calculation and includes a worked example.</p><h2>Accuracy and limitations</h2><p>Results are calculated from the values you enter. Estimates depend on the assumptions and quality of those values. Check calculations against professional specifications and supplier data where appropriate.</p><h2>No account needed</h2><p>Calculations run in your browser. This version does not require a login or external calculation services.</p>'+ownerInfo,'/about'));
await write('privacy.html',staticPage('Privacy','How this version of Calcfield handles your data.','<h2>Your inputs</h2><p>The calculator inputs and results are processed locally in your browser. Calcfield does not send them to a database or ask for an account.</p><h2>Favorites and calculation history</h2><p>When you mark a favorite or select Calculate, Calcfield attempts to save your choice or valid inputs in local browser storage. History is limited to 30 entries. You can remove items or clear them on the My tools page. Clearing browser data removes them. Embedded calculators do not save history or favorites.</p><h2>Shared links</h2><p>The optional share feature encodes entered values in the link fragment (after the #). The fragment is not sent in ordinary HTTP requests, but anyone who receives the link can read the values. Do not share sensitive inputs. No link shortener or remote storage is used.</p><h2>Appearance preference</h2><p>If you select a light or dark theme, the website attempts to remember that preference using local browser storage. It is not transmitted to a server.</p><h2>Hosting</h2><p>The hosting provider may process ordinary request data such as IP addresses and access logs to deliver and protect the website.</p><h2>Advertising and analytics</h2>'+trackingNotice+ownerInfo,'/privacy'));
await write('404.html',shell({title:'Page not found – Calcfield',desc:'This page could not be found.',base:'/',body:'<main id="main" class="wrap static"><h1>Page not found</h1><p>The calculator you are looking for may have moved.</p><a class="text-link" href="/">Browse all calculators →</a></main>'}));
if(origin){
 const paths=['/','/about','/privacy','/embed-tools',...cats.map(c=>'/'+categoryPath(c)),...tools.map(t=>'/tools/'+t.id+'/')];
 await write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+esc(origin+p)+'</loc></url>').join('')+'</urlset>');
 await write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
}else{await rm(new URL('sitemap.xml',root),{force:true});await write('robots.txt','User-agent: *\nAllow: /\n');}
if(config.publishAdsTxt)await write('ads.txt','google.com, '+config.adsensePublisherId+', DIRECT, f08c47fec0942fa0\n');
else await rm(new URL('ads.txt',root),{force:true});
let headers=await readFile(new URL('owner/headers-template.txt',root),'utf8');
if(config.analyticsEnabled){
 // Restrict embed CSP separately; only the global policy is modified.
 headers=headers.replace("script-src 'self'; style-src", "script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; style-src");
}
await write('_headers',headers);
console.log('Built '+tools.length+' calculator pages. Ads remain off. Analytics: '+(config.analyticsEnabled?'explicitly enabled':'off')+'.');
