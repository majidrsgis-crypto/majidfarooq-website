/* V6 native point-climate previews: external Copernicus sites remain separate links.
   Independent data via Open-Meteo. Do not label these charts C3S app outputs. */
(()=>{'use strict';
const region=document.querySelector('#cp-region'); if(!region)return;
const tiles=Object.fromEntries(Array.from(document.querySelectorAll('[data-cp-app]')).map(t=>[t.dataset.cpApp,t]));
const appMap={
 era: c=>'https://era-explorer.climate.copernicus.eu/?'+new URLSearchParams({lat:c.lat,lng:c.lon,plot:'4',precipCmap:'ylGnBuR',precipMax:'1000',precipMin:'10',tempCmap:'customTemperature',tempMax:'40',tempMin:'-30',zoom:'8'}),
 atlas:()=> 'https://atlas.climate.copernicus.eu/atlas',
 pulse:()=> 'https://pulse.climate.copernicus.eu/',
 thermal:c=>'https://thermaltrace.climate.copernicus.eu/?'+new URLSearchParams({agg:'daily',anomaly:'false',date:'2026-12-20',heat:'true',lat:c.lat,lng:c.lon,variable:'utci_daily_max_cat'})
};
const month=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const point=()=>{const [lat,lon]=region.value.split(',').map(Number);return {lat,lon};};
const jkPicker=document.querySelector('#jkPlace');
if(jkPicker){const matching={'srinagar':0,'jammu':1,'anantnag':2,'baramulla':3,'kupwara':4,'doda':5,'poonch':6,'kishtwar':7};jkPicker.addEventListener('change',()=>{const idx=matching[jkPicker.value];if(idx!==undefined&&idx<region.options.length){region.selectedIndex=idx;region.dispatchEvent(new Event('change'));}});}
const fin=n=>typeof n==='number'&&Number.isFinite(n);
const mean=a=>{const v=a.filter(fin);return v.length?v.reduce((x,y)=>x+y,0)/v.length:null;};
const fmt=(v,d=1)=>fin(v)?v.toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const config={era:{api:'archive'},atlas:{api:'climate'},pulse:{api:'weather'},thermal:{api:'weather'}};
const state={lastLocation:null,controllers:[]};
let cpStarted=false;
const startIfVisible=()=>{if(!cpStarted){cpStarted=true;refresh();}};
function dateISO(d){return d.toISOString().slice(0,10);}
function urls(c){const today=new Date(),last=new Date(today);last.setUTCDate(last.getUTCDate()-7);const first=new Date(last);first.setUTCDate(first.getUTCDate()-30);
 const q=(u,p)=>{const a=new URL(u);for(const [k,v] of Object.entries(p))a.searchParams.set(k,String(v));return a.toString()};
 return {
  archive:q('https://archive-api.open-meteo.com/v1/archive',{latitude:c.lat,longitude:c.lon,start_date:'1991-01-01',end_date:'2020-12-31',daily:'temperature_2m_mean,precipitation_sum',models:'era5',timezone:'GMT'}),
  climate:q('https://climate-api.open-meteo.com/v1/climate',{latitude:c.lat,longitude:c.lon,start_date:'2020-01-01',end_date:'2049-12-31',models:'EC_Earth3P_HR',daily:'temperature_2m_mean,precipitation_sum',timezone:'GMT'}),
  weather:q('https://api.open-meteo.com/v1/forecast',{latitude:c.lat,longitude:c.lon,past_days:'14',forecast_days:'1',daily:'temperature_2m_mean,precipitation_sum,apparent_temperature_max',timezone:'Asia/Kolkata'})
 };
}
function setState(k,msg,status){const n=tiles[k].querySelector('[data-cp-status]');n.textContent=msg;n.dataset.state=status||'';}
function metrics(k,items){const host=tiles[k].querySelector('[data-cp-metrics]');host.replaceChildren();items.forEach(([label,value])=>{const d=document.createElement('div');d.className='cp-mini-metric';const a=document.createElement('strong');a.textContent=value;const b=document.createElement('small');b.textContent=label;d.append(a,b);host.append(d);});}
function message(k,msg){const host=tiles[k].querySelector('[data-cp-chart]');host.replaceChildren();const d=document.createElement('div');d.className='cp-empty';const span=document.createElement('span');span.className='cp-orb';span.setAttribute('aria-hidden','true');const p=document.createElement('p');p.textContent=msg;d.append(span,p);host.append(d);}
function line(k,rows,unit){const host=tiles[k].querySelector('[data-cp-chart]');const data=rows.filter(r=>fin(r.value));if(!data.length){message(k,'No numeric values returned by this data provider.');return;}
 const W=580,H=230,L=49,R=12,T=22,B=36, h=H-T-B,w=W-L-R,vals=data.map(r=>r.value);
 let lo=Math.min(...vals),hi=Math.max(...vals),spread=Math.max(1,hi-lo);lo-=spread*.16;hi+=spread*.18;
 const xx=i=>L+(data.length===1?w/2:i*w/(data.length-1));const yy=v=>T+(hi-v)*(h)/(hi-lo);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('role','img');svg.setAttribute('aria-label',`${k} climate point preview, ${unit}`);
 const mk=(name,attrs,text,parent=svg)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [key,v] of Object.entries(attrs||{}))n.setAttribute(key,String(v));if(text!==undefined)n.textContent=text;parent.append(n);return n;};
 for(let i=0;i<5;i++){const v=lo+(hi-lo)*i/4, y=yy(v);mk('line',{x1:L,x2:W-R,y1:y,y2:y,stroke:'currentColor','stroke-opacity':'.12'});mk('text',{x:L-8,y:y+4,'text-anchor':'end'},fmt(v,1));}
 const points=data.map((r,i)=>`${xx(i).toFixed(1)},${yy(r.value).toFixed(1)}`);const d=points.map((s,i)=>(i?'L':'M')+s).join(' ');
 mk('path',{d,fill:'none',stroke:'#287564','stroke-width':'2.9','stroke-linejoin':'round','stroke-linecap':'round'});
 data.forEach((r,i)=>{const every=Math.max(1,Math.ceil(data.length/7));if(i%every===0||i===data.length-1)mk('text',{x:xx(i),y:H-12,'text-anchor':'middle'},r.label);if(data.length<=30){const circle=mk('circle',{cx:xx(i),cy:yy(r.value),r:2.7,fill:'#287564'});mk('title',{},`${r.label}: ${fmt(r.value)} ${unit}`,circle);}});
 host.replaceChildren(svg);
}
function grouped(d,yearwise=true){const by=new Map();(d.time||[]).forEach((t,i)=>{const year=String(t).slice(0,4),key=yearwise?year:String(t).slice(5,7);if(!by.has(key))by.set(key,{t:[],r:[]});const p=by.get(key);p.t.push(d.temperature_2m_mean?.[i]);p.r.push(d.precipitation_sum?.[i]);});return [...by].sort((a,b)=>a[0].localeCompare(b[0])).map(([key,dat])=>({key,t:mean(dat.t),r:dat.r.filter(fin).reduce((a,b)=>a+b,0),n:dat.r.filter(fin).length}));}
async function fetchData(url,signal){const res=await fetch(url,{signal,headers:{Accept:'application/json'}});if(!res.ok)throw Error(`HTTP ${res.status}`);const j=await res.json();if(j.error)throw Error(j.reason||'Provider error');if(!j.daily||!Array.isArray(j.daily.time)||!j.daily.time.length)throw Error('No daily time-series returned');return j.daily;}
function renderEra(d){const m=grouped(d,false);const countYears=new Set(d.time.map(t=>String(t).slice(0,4))).size;
 if(m.length<12||countYears<25)throw Error('Incomplete baseline dataset');const monthly=m.map(p=>({label:month[Number(p.key)-1],value:p.t})); const t=mean(d.temperature_2m_mean);const r=m.reduce((n,p)=>n+p.r,0)/countYears;
 metrics('era',[['Mean annual temperature',fmt(t)+' °C'],['Mean annual precipitation',fmt(r,0)+' mm'],['Reference period','1991–2020']]);line('era',monthly,'°C');setState('era','ERA5 values loaded','ok');}
function renderAtlas(d){const yr=grouped(d,true).filter(p=>Number(p.key)>=2020&&Number(p.key)<=2049);if(yr.length<26)throw Error('Incomplete model period');const baseline=mean(yr.filter(p=>Number(p.key)<2030).map(p=>p.t)),future=mean(yr.filter(p=>Number(p.key)>=2040).map(p=>p.t));const delta=fin(baseline)&&fin(future)?future-baseline:null;
 metrics('atlas',[['2020–2029 model mean',fmt(baseline)+' °C'],['2040–2049 model mean',fmt(future)+' °C'],['Model-period difference',(delta>=0?'+':'')+fmt(delta)+' °C']]);line('atlas',yr.map(p=>({label:p.key,value:p.t})),'°C');setState('atlas','Model values loaded','ok');}
function renderPulse(d){const t=d.temperature_2m_mean||[],r=d.precipitation_sum||[];metrics('pulse',[['Recent mean temperature',fmt(mean(t))+' °C'],['Precipitation in retrieved period',fmt(r.filter(fin).reduce((a,b)=>a+b,0),0)+' mm'],['Window',`${d.time.length} days`]]);line('pulse',d.time.map((day,i)=>({label:day.slice(5),value:t[i]})),'°C');setState('pulse','Weather data loaded','ok');}
function renderThermal(d){const arr=d.apparent_temperature_max||[];if(!arr.some(fin))throw Error('Apparent-temperature field unavailable');metrics('thermal',[['Mean daily maximum apparent temperature',fmt(mean(arr))+' °C'],['Highest daily apparent temperature',fmt(Math.max(...arr.filter(fin)))+' °C'],['Metric','Feels-like · not UTCI']]);line('thermal',d.time.map((day,i)=>({label:day.slice(5),value:arr[i]})),'°C');setState('thermal','Proxy values loaded','ok');}
function links(){const c=point();for(const [k,tile] of Object.entries(tiles)){tile.querySelector('[data-cp-external]').href=appMap[k](c);}}
async function refresh(){state.controllers.forEach(c=>c.abort());state.controllers=[];links();const dataUrls=urls(point());
 Object.keys(tiles).forEach(k=>{setState(k,'Loading…');metrics(k,[['Selected location',region.selectedOptions[0].textContent.split(' · ')[0]]]);message(k,'Retrieving data from Open-Meteo. If unavailable, use the original application link below.');});
 const controller=new AbortController();state.controllers.push(controller);const timeout=setTimeout(()=>controller.abort(),28000);
 const jobs=[['era',dataUrls.archive,renderEra],['atlas',dataUrls.climate,renderAtlas],['pulse',dataUrls.weather,renderPulse],['thermal',dataUrls.weather,renderThermal]];
 const promises=new Map();await Promise.all(jobs.map(async([k,url,render])=>{if(!promises.has(url))promises.set(url,fetchData(url,controller.signal));try{const d=await promises.get(url);if(controller.signal.aborted)return;render(d);}catch(err){if(controller.signal.aborted)return;setState(k,'Preview unavailable','error');metrics(k,[['Source','Open-Meteo'],['Status','Not available']]);message(k,'Public data preview could not load ('+String(err.message||err).slice(0,100)+'). Open the original application or use the existing J&K Climate Explorer.');}}));clearTimeout(timeout);
}
for(const tile of Object.values(tiles)){tile.querySelector('[data-cp-load]').addEventListener('click',refresh);}
region.addEventListener('change',()=>{links();const note=document.querySelector('#cp-focus-note');if(note)note.textContent=`Map reference: ${region.selectedOptions[0].textContent}. Point-grid preview only, not a district or UT mean.`;if(cpStarted)refresh();});
const all=document.querySelector('[data-cp-loadall]');if(all)all.addEventListener('click',refresh);
links();
const section=document.querySelector('#jk-copernicus');
if(section && "IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();startIfVisible();}},{rootMargin:'280px 0px'});observer.observe(section);}
else startIfVisible();
})();
