/* Dr. Majid Farooq · J&K Climate Knowledge Explorer
   Honest point-based reanalysis and model series. Zero backend, no synthetic climate values.
   Historical: https://open-meteo.com/en/docs/historical-weather-api
   Future: https://open-meteo.com/en/docs/climate-api
*/
(()=>{'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
if(!$('#jkPlace'))return;
const LOC={
 srinagar:{name:'Srinagar',zone:'Kashmir Valley',lat:34.0837,lon:74.7973},
 jammu:{name:'Jammu',zone:'Jammu plains',lat:32.7266,lon:74.8570},
 anantnag:{name:'Anantnag',zone:'South Kashmir',lat:33.7311,lon:75.1487},
 baramulla:{name:'Baramulla',zone:'North Kashmir',lat:34.198,lon:74.362},
 kupwara:{name:'Kupwara',zone:'Northwest Kashmir',lat:34.5262,lon:74.2546},
 bandipora:{name:'Bandipora',zone:'Wular and northern Kashmir',lat:34.417,lon:74.647},
 poonch:{name:'Poonch',zone:'Pir Panjal',lat:33.773,lon:74.092},
 rajouri:{name:'Rajouri',zone:'Pir Panjal',lat:33.375,lon:74.312},
 doda:{name:'Doda',zone:'Chenab Valley',lat:33.147,lon:75.545},
 kishtwar:{name:'Kishtwar',zone:'Upper Chenab',lat:33.314,lon:75.767},
 udhampur:{name:'Udhampur',zone:'Jammu hills',lat:32.925,lon:75.135},
 kathua:{name:'Kathua',zone:'Southern Jammu',lat:32.372,lon:75.518}
};
const MMM=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const variableLabels={temp:'Mean temperature (°C)',tmax:'Mean daily maximum (°C)',rain:'Total precipitation (mm)',hot:'Hot days (≥30°C)',wet:'Heavy-rain days (≥20 mm)',frost:'Frost nights (<0°C)'};
const fmt=(x,d=1)=>Number.isFinite(x)?Number(x).toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const num=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
let tab='historical',deep='heavy',historical=null,future=null,map=null,mapPins=new Map(),activeReq=null;
const status=$('#jkStatus');
function info(message,error=false){status.textContent=message;status.classList.toggle('error',error)}
function value(y,v){if(!y)return null;return ({temp:y.temp,tmax:y.tmax,rain:y.rain,hot:y.hot,wet:y.wet,frost:y.frost})[v]??null}
function unit(v){return ['temp','tmax'].includes(v)?'°C':['rain'].includes(v)?'mm':'days'}
function mean(arr){const a=arr.filter(Number.isFinite);return a.length?a.reduce((p,c)=>p+c,0)/a.length:null}
function sum(arr){const a=arr.filter(Number.isFinite);return a.length?a.reduce((p,c)=>p+c,0):null}
const cur=()=>LOC[$('#jkPlace').value],metric=()=>$('#jkVariable').value;
const chooseYear=(el,down,up,defaultYear)=>{for(let y=down;y<=up;y++){const option=new Option(String(y),String(y));el.add(option)}el.value=String(defaultYear)};
chooseYear($('#jkStart'),1980,2025,1991);chooseYear($('#jkEnd'),1980,2025,2020);
const buildStat=()=>({tt:0,tn:0,xt:0,xn:0,rain:0,rn:0,hot:0,wet:0,frost:0,hsN:0,days:0,dry:0,longest:0});
function parseDaily(daily){
 const byYear=new Map(),byMonth=new Map();let lastYear=null;
 const d=daily||{}, dates=d.time||[], tt=d.temperature_2m_mean||[],xx=d.temperature_2m_max||[],nn=d.temperature_2m_min||[], rr=d.precipitation_sum||[];
 for(let i=0;i<dates.length;i++){
  const day=String(dates[i]);if(!/^\d{4}-\d\d-\d\d$/.test(day))continue;
  const year=Number(day.slice(0,4)),month=Number(day.slice(5,7));if(month<1||month>12)continue;
  if(!byYear.has(year))byYear.set(year,buildStat());if(!byMonth.has(year+'-'+month))byMonth.set(year+'-'+month,buildStat());
  const a=byYear.get(year),b=byMonth.get(year+'-'+month);
  const t=num(tt[i]),x=num(xx[i]),n=num(nn[i]),r=num(rr[i]);
  if(lastYear!==year){a.dry=0;lastYear=year}
  for(const item of [a,b]){
   item.days++;
   if(t!==null){item.tt+=t;item.tn++}
   if(x!==null){item.xt+=x;item.xn++;if(x>=30)item.hot++}
   if(n!==null&&n<0)item.frost++;
   if(r!==null){item.rain+=r;item.rn++;if(r>=20)item.wet++}
  }
  if(r!==null&&r<1){a.dry++;a.longest=Math.max(a.longest,a.dry)}else a.dry=0;
 }
 const asRow=(yr,s)=>({year:yr,temp:s.tn?s.tt/s.tn:null,tmax:s.xn?s.xt/s.xn:null,rain:s.rn?s.rain:null,hot:s.xn?s.hot:null,wet:s.rn?s.wet:null,frost:s.days?s.frost:null,dry:s.rn?s.longest:null,days:s.days});
 const years=Array.from(byYear,(a)=>asRow(a[0],a[1])).sort((a,b)=>a.year-b.year);
 const months=Array.from(byMonth,([key,s])=>{const [year,month]=key.split('-').map(Number);return {...asRow(year,s),month}}).sort((a,b)=>a.year-b.year||a.month-b.month);
 return {years,months};
}
function lineSlope(rows,v){const d=rows.map(y=>[y.year,value(y,v)]).filter(a=>Number.isFinite(a[1]));if(d.length<10)return null;const xm=mean(d.map(x=>x[0])),ym=mean(d.map(x=>x[1]));const den=sum(d.map(x=>(x[0]-xm)**2));return den?10*sum(d.map(x=>(x[0]-xm)*(x[1]-ym)))/den:null}
function toCsv(rows,name,source){const keys=['year','temp','tmax','rain','hot','wet','frost','dry'];const data=[['# Point-grid location: '+cur().name+' ('+cur().lat+', '+cur().lon+')'],['# Source: '+source],['# Not a J&K district or UT aggregate'],keys,...rows.map(r=>keys.map(k=>r[k]??''))];const text=data.map(row=>row.map(x=>String(x).includes(',')?'"'+String(x).replaceAll('"','""')+'"':x).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
const SVG='http://www.w3.org/2000/svg';
function drawChart(target,rows,v,{bar=false,reference=null,label='year',height=275}={}){
 const box=$(target);if(!box)return;
 const data=rows.filter(x=>Number.isFinite(x.value));
 if(!data.length){box.innerHTML='<div class="jk-placeholder">No valid data available for this variable and period.</div>';return}
 const W=800,H=height,L=64,R=24,T=24,B=42, w=W-L-R,h=H-T-B;
 const nums=data.map(x=>x.value);let ymin=Math.min(...nums),ymax=Math.max(...nums);
 if(bar||v==='rain'||v==='hot'||v==='wet'||v==='frost'){ymin=Math.min(0,ymin)}
 let span=Math.max(1,ymax-ymin);ymin-=bar?0:span*.13;ymax+=span*.15;if(ymax<=ymin)ymax=ymin+1;
 const svg=document.createElementNS(SVG,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('role','img');svg.setAttribute('aria-label',label+' chart for '+variableLabels[v]);
 const element=(tag,attrs={},text)=>{const n=document.createElementNS(SVG,tag);for(const [k,val] of Object.entries(attrs))n.setAttribute(k,String(val));if(text!==undefined)n.textContent=text;svg.append(n);return n};
 const x=i=>L+(data.length===1?w/2:w*i/(data.length-1));const y=n=>T+(ymax-n)*h/(ymax-ymin);
 for(let i=0;i<5;i++){const n=ymin+(ymax-ymin)*i/4;const yy=y(n);element('line',{x1:L,x2:W-R,y1:yy,y2:yy,class:'jk-chart-grid'});element('text',{x:L-12,y:yy+4,'text-anchor':'end',class:'jk-chart-axis'},fmt(n,n>=10?0:1))}
 if(Number.isFinite(reference)){const yy=y(reference);element('line',{x1:L,x2:W-R,y1:yy,y2:yy,class:'jk-chart-ref'})}
 const path=data.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(2)},${y(p.value).toFixed(2)}`).join(' ');
 if(bar){const bw=Math.min(20,w/(data.length)*.73);data.forEach((p,i)=>{const yy=y(p.value);const rect=element('rect',{x:x(i)-bw/2,y:Math.min(yy,y(0)),width:bw,height:Math.max(1,Math.abs(y(0)-yy)),class:'jk-chart-bar'});const title=document.createElementNS(SVG,'title');title.textContent=p.label+': '+fmt(p.value)+' '+unit(v);rect.append(title)})}
 else {element('path',{d:path,class:'jk-chart-line'});data.forEach((p,i)=>{const circle=element('circle',{cx:x(i),cy:y(p.value),r:Math.max(2,3-data.length/60),class:'jk-chart-point'});const title=document.createElementNS(SVG,'title');title.textContent=p.label+': '+fmt(p.value)+' '+unit(v);circle.append(title)})}
 data.forEach((p,i)=>{const stride=Math.max(1,Math.ceil(data.length/9));if((i%stride===0&&i<data.length-2)||i===data.length-1)element('text',{x:x(i),y:H-12,'text-anchor':'middle',class:'jk-chart-axis'},p.label)});
 box.replaceChildren(svg);
}
function annualSeries(years,v){return years.map(y=>({label:String(y.year),value:value(y,v)}))}
function monthSeries(months,v){return MMM.map((name,i)=>{const x=months.filter(y=>y.month===i+1).map(y=>value(y,v));return {label:name,value:mean(x)}})}
function updateAnnual(){if(!historical)return;
 const v=metric(),rows=historical.years,all=rows.map(r=>value(r,v));
 const first=mean(rows.slice(0,10).map(r=>value(r,v))),last=mean(rows.slice(-10).map(r=>value(r,v))),trend=lineSlope(rows,v);
 $('#jkMean').textContent=fmt(mean(all))+' '+unit(v);$('#jkEarly').textContent=fmt(first)+' '+unit(v);$('#jkLate').textContent=fmt(last)+' '+unit(v);$('#jkTrend').textContent=trend!==null?`${trend>=0?'+':''}${fmt(trend,2)} ${unit(v)}`:'—';
 $('#jkAnnualTitle').textContent=variableLabels[v]+' · '+rows[0].year+'–'+rows.at(-1).year;
 drawChart('#jkAnnualChart',annualSeries(rows,v),v,{bar:['rain','hot','wet','frost'].includes(v)});
 drawChart('#jkMonthlyChart',monthSeries(historical.months,v),v,{bar:['rain','hot','wet','frost'].includes(v),height:245});
 updateHeatmap();updateDeep();
}
function updateHeatmap(){if(!historical)return;const v=metric();const full=historical.years.some(y=>y.year<=1991)&&historical.years.some(y=>y.year>=2020);const base=full?historical.months.filter(m=>m.year>=1991&&m.year<=2020):historical.months;const byM=MMM.map((_,i)=>mean(base.filter(m=>m.month===i+1).map(y=>value(y,v))));
 const host=$('#jkHeatmap');host.replaceChildren();const desc=document.createElement('div');desc.className='jk-heatmap-wrap';const grid=document.createElement('div');grid.className='jk-heatmap-grid';const blank=document.createElement('div');grid.append(blank);MMM.forEach(m=>{let e=document.createElement('div');e.className='jk-heatmap-label';e.textContent=m;grid.append(e)});
 const years=historical.years.map(y=>y.year);const deviations=historical.months.map(m=>Number.isFinite(value(m,v))&&Number.isFinite(byM[m.month-1])?value(m,v)-byM[m.month-1]:0);const maxD=Math.max(0.2,...deviations.map(Math.abs));
 for(const year of years){const n=document.createElement('div');n.className='jk-heatmap-label';n.textContent=year;grid.append(n);for(let i=0;i<12;i++){const m=historical.months.find(p=>p.year===year&&p.month===i+1);const baseVal=byM[i];const v0=m?value(m,v):null;const del=Number.isFinite(v0)&&Number.isFinite(baseVal)?v0-baseVal:null;const cell=document.createElement('div');cell.className='jk-heatmap-cell';cell.tabIndex=0;const intensity=del===null?0:Math.min(1,Math.abs(del)/maxD);cell.style.background=del===null?'var(--line)':del>=0?`rgba(183,93,65,${.08+.85*intensity})`:`rgba(38,99,139,${.08+.85*intensity})`;cell.title=year+' '+MMM[i]+': '+(del===null?'missing':(del>0?'+':'')+fmt(del,2)+' '+unit(v)+' relative to monthly baseline');grid.append(cell)}}
 desc.append(grid);host.append(desc);const note=document.createElement('p');note.className='jk-heatmap-explain';note.textContent='Blue = below monthly baseline · red = above. Baseline: '+(full?'1991–2020':'available selected years (1991–2020 not fully covered)')+'.';host.append(note);
}
const deepConfig={heavy:{title:'Days with ≥20 mm precipitation',field:'wet',unit:'days/year',eyebrow:'HEAVY RAINFALL'},dry:{title:'Longest consecutive spell with <1 mm/day',field:'dry',unit:'days/year',eyebrow:'DRY-SPELL LENGTH'},heat:{title:'Days with daily max ≥30°C',field:'hot',unit:'days/year',eyebrow:'HOT-DAY EXPOSURE'},frost:{title:'Nights with daily min <0°C',field:'frost',unit:'days/year',eyebrow:'FROST-NIGHT EXPOSURE'}};
function updateDeep(){const item=deepConfig[deep];$('#jkDeepTitle').textContent=item.title;$('#jkDeepEyebrow').textContent=item.eyebrow;if(!historical)return;const years=historical.years;const avg=mean(years.map(y=>y[item.field]));$('#jkDeepValue').textContent=fmt(avg)+' days';$('#jkDeepExplain').textContent=`Average annual frequency, ${years[0].year}–${years.at(-1).year}. Calculated from daily ERA5 values at ${cur().name}, not a hazard probability.`;drawChart('#jkDeepChart',years.map(y=>({label:String(y.year),value:y[item.field]})),['hot','frost','wet'].includes(item.field)?item.field:'wet',{bar:true})}
function updateFuture(){if(!future)return;const v=metric(),years=future.years;
 const period=(from,to)=>mean(years.filter(y=>y.year>=from&&y.year<=to).map(y=>value(y,v)));
 const a=period(1995,2014),b=period(2031,2040),c=period(2041,2049);
 $('#jkBaseline').textContent=fmt(a)+' '+unit(v);$('#jkFutureA').textContent=fmt(b)+' '+unit(v);$('#jkFutureB').textContent=fmt(c)+' '+unit(v);$('#jkDelta').textContent=[a,c].every(Number.isFinite)?(c-a>=0?'+':'')+fmt(c-a)+' '+unit(v):'—';
 drawChart('#jkFutureChart',annualSeries(years,v),v,{bar:['rain','wet','hot','frost'].includes(v),reference:a});
 drawChart('#jkFuturePeriods',[{label:'1995–2014',value:a},{label:'2031–2040',value:b},{label:'2041–2049',value:c}],v,{bar:true,height:210});
}
function setTab(t){if(!['historical','future','deep'].includes(t))return;tab=t;$$('.jk-tab').forEach(b=>{const active=b.dataset.tab===t;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active))});$$('.jk-pane').forEach(p=>{const active=p.id==='jk-'+t;p.classList.toggle('active',active);p.hidden=!active});$$('.jk-historical-controls').forEach(e=>e.hidden=t==='future');$$('.jk-future-controls').forEach(e=>e.hidden=t!=='future');$('#jkLoad').textContent=t==='future'?'Load climate model ↗':'Load historical data ↗';info(t==='future'?'Choose a climate model and load its daily simulations.':'Choose an historical period, then load ERA5 values.');if(t==='deep'&&historical)updateDeep()}
$$('.jk-tab').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));
$$('.jk-dive').forEach(b=>b.addEventListener('click',()=>{deep=b.dataset.dive;$$('.jk-dive').forEach(x=>x.classList.toggle('active',x===b));updateDeep()}));
$('#jkVariable').addEventListener('change',()=>{updateAnnual();updateFuture()});
$('#jkPlace').addEventListener('change',()=>{historical=null;future=null;resetCharts();updatePlace();info('Location changed. Load new data for '+cur().name+'.')});
$('#jkModel').addEventListener('change',()=>{future=null;resetFuture();info('Model changed. Load new modelled data for this location.')});
function resetCharts(){for(const id of ['#jkMean','#jkEarly','#jkLate','#jkTrend','#jkDeepValue'])$(id).textContent='—';for(const id of ['#jkAnnualChart','#jkMonthlyChart','#jkHeatmap','#jkDeepChart'])$(id).innerHTML='<div class="jk-placeholder">Load data for the selected location.</div>';resetFuture()}
function resetFuture(){for(const id of ['#jkBaseline','#jkFutureA','#jkFutureB','#jkDelta'])$(id).textContent='—';for(const id of ['#jkFutureChart','#jkFuturePeriods'])$(id).innerHTML='<div class="jk-placeholder">Load modelled data for the selected location.</div>'}
async function get(url){activeReq?.abort();const ctrl=new AbortController();activeReq=ctrl;const timer=setTimeout(()=>ctrl.abort(),50000);try{const r=await fetch(url,{signal:ctrl.signal,headers:{Accept:'application/json'}});if(!r.ok)throw Error('API response '+r.status);const data=await r.json();if(data.error)throw Error(data.reason||'Climate data provider error');if(!data.daily||!Array.isArray(data.daily.time))throw Error('Daily time series is missing');return data}finally{clearTimeout(timer);if(activeReq===ctrl)activeReq=null}}
async function loadHistorical(){const start=Number($('#jkStart').value),end=Number($('#jkEnd').value);if(start>end){info('Start year must not exceed end year.',true);return}const p=cur();const u=new URL('https://archive-api.open-meteo.com/v1/archive');
 const params={latitude:p.lat,longitude:p.lon,start_date:start+'-01-01',end_date:end+'-12-31',daily:'temperature_2m_mean,temperature_2m_max,temperature_2m_min,precipitation_sum',timezone:'GMT',models:'era5'};Object.entries(params).forEach(([k,v])=>u.searchParams.set(k,v));
 info('Retrieving daily ERA5 reanalysis for '+p.name+' · '+start+'–'+end+' …');const result=await get(u);const processed=parseDaily(result.daily);if(!processed.years.length)throw Error('No valid historical values returned');historical={...processed,place:$('#jkPlace').value,from:start,to:end};updateAnnual();info('ERA5 data loaded for '+p.name+' · '+processed.years.length+' years. Values are point-grid estimates, not a J&K UT area average.')}
async function loadFuture(){const p=cur(),model=$('#jkModel').value;const u=new URL('https://climate-api.open-meteo.com/v1/climate');const params={latitude:p.lat,longitude:p.lon,start_date:'1995-01-01',end_date:'2049-12-31',models:model,daily:'temperature_2m_mean,temperature_2m_max,temperature_2m_min,precipitation_sum',timezone:'GMT'};Object.entries(params).forEach(([k,v])=>u.searchParams.set(k,v));info('Retrieving HighResMIP model '+model+' for '+p.name+' · 1995–2049 …');const result=await get(u);const processed=parseDaily(result.daily);if(processed.years.length<30)throw Error('Model returned insufficient years for comparison');future={...processed,model,place:$('#jkPlace').value};updateFuture();info('Modelled climate series loaded: '+model+' · '+p.name+'. Single climate model; not World Bank CCKP CMIP6 multi-model SSP ensembles.')}
$('#jkLoad').addEventListener('click',async()=>{const btn=$('#jkLoad');btn.disabled=true;const label=btn.textContent;btn.textContent='Retrieving data…';try{if(tab==='future')await loadFuture();else await loadHistorical()}catch(e){info('Data unavailable: '+e.message+'. No substitute or simulated values are shown.',true)}finally{btn.disabled=false;btn.textContent=label}});
$('#jkCSV').addEventListener('click',()=>{if(!historical){info('Load historical data before exporting.',true);return}toCsv(historical.years,'jk-era5-'+historical.place+'-'+historical.from+'-'+historical.to+'.csv','ERA5 via Open-Meteo')});
$('#jkFutureCSV').addEventListener('click',()=>{if(!future){info('Load future data before exporting.',true);return}toCsv(future.years,'jk-highresmip-'+future.model+'-'+future.place+'.csv','HighResMIP model via Open-Meteo; 1995–2049')});
function updatePlace(){const p=cur();$('#jkMapTitle').textContent=p.name;$('#jkMapDetail').textContent=p.zone+' · approximate settlement coordinate';$('#jkMapCoord').textContent=p.lat.toFixed(3)+'° N · '+p.lon.toFixed(3)+'° E';mapPins.forEach((marker,key)=>{const el=marker.getElement();if(el)el.classList.toggle('current',key===$('#jkPlace').value)});if(map)map.panTo([p.lat,p.lon],{animate:true,duration:.65})}
function initMap(){if(!window.L){$('#jkMap').innerHTML='<div class="jk-map-fallback">Map service unavailable. Use the location dropdown to explore J&amp;K climate data.</div>';return}const host=$('#jkMap');host.replaceChildren();map=L.map('jkMap',{scrollWheelZoom:false,zoomControl:false}).setView([33.75,75.06],8);L.control.zoom({position:'bottomright'}).addTo(map);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',maxZoom:13}).addTo(map);
 const pts=Object.entries(LOC);pts.forEach(([key,p])=>{const icon=L.divIcon({className:'jk-pin '+(key===$('#jkPlace').value?'current':''),iconSize:[16,16],iconAnchor:[8,8]});const m=L.marker([p.lat,p.lon],{title:p.name,keyboard:true,icon}).addTo(map);m.bindTooltip(p.name,{direction:'top'});m.on('click',()=>{$('#jkPlace').value=key;$('#jkPlace').dispatchEvent(new Event('change'));document.querySelector('#jk-explorer').scrollIntoView({behavior:'smooth'})});mapPins.set(key,m)});setTimeout(()=>map.invalidateSize(),200)}
$('#jkGeoJSON').addEventListener('click',()=>{const features=Object.values(LOC).map(p=>({type:'Feature',geometry:{type:'Point',coordinates:[p.lon,p.lat]},properties:{name:p.name,zone:p.zone,precision:'Approximate settlement reference; NOT an administrative boundary or climatic aggregation'}}));const blob=new Blob([JSON.stringify({type:'FeatureCollection',name:'Jammu and Kashmir climate dashboard reference locations',features},null,2)],{type:'application/geo+json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='jk-climate-reference-points.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)});
const urlPlace=new URLSearchParams(location.search).get('place');if(urlPlace&&LOC[urlPlace])$('#jkPlace').value=urlPlace;
try{initMap()}catch(e){$('#jkMap').innerHTML='<div class="jk-map-fallback">Map unavailable. Use the location selector to choose among 12 J&amp;K reference points.</div>'}
updatePlace();
})();
