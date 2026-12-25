/* Published EWDS snapshot renderer. No EWDS private key in browser. */
(()=>{'use strict';const $=s=>document.querySelector(s);const host=$('#ewdsChart');if(!host)return;
const sel=$('#ewdsPlace'),status=$('#ewdsState'),metrics=$('#ewdsMetrics'),note=$('#ewdsMethod');let payload=null;
function clear(){host.replaceChildren();metrics.replaceChildren();}
function msg(t){clear();const p=document.createElement('p');p.className='ewds-empty';p.textContent=t;host.append(p);}
function chip(label,val){const d=document.createElement('div');d.className='ewds-chip';const a=document.createElement('strong');a.textContent=val;const b=document.createElement('small');b.textContent=label;d.append(a,b);metrics.append(d);}
const finite=v=>typeof v==='number'&&Number.isFinite(v);
function draw(d){clear();const values=(d.discharge||[]).map((v,i)=>({v,t:(d.time||[])[i]})).filter(p=>finite(p.v)&&p.t);if(values.length<2){msg('No valid time-series at this selected model grid cell.');status.textContent='No grid-cell series';return;}
const W=700,H=285,L=64,R=20,T=23,B=42,w=W-L-R,h=H-T-B;
const minV=0,maxV=Math.max(1,...values.map(p=>p.v))*1.08;
const sy=v=>T+h-(v-minV)/(maxV-minV)*h;
const sx=i=>L+i/(values.length-1)*w;
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('role','img');svg.setAttribute('aria-label','GloFAS historical model discharge, cubic metres per second');
function el(tag,attrs={},txt){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(txt!==undefined)n.textContent=txt;svg.append(n);return n;}
for(let i=0;i<=4;i++){const v=i*maxV/4,y=sy(v);el('line',{x1:L,y1:y,x2:W-R,y2:y,stroke:'currentColor','stroke-opacity':.1});el('text',{x:L-12,y:y+4,'text-anchor':'end'},v.toFixed(0));}
el('path',{d:values.map((p,i)=>(i?'L':'M')+sx(i).toFixed(1)+','+sy(p.v).toFixed(1)).join(' '),fill:'none',stroke:'#286f5f','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'});
values.forEach((p,i)=>{if(i%Math.max(1,Math.ceil(values.length/5))===0||i===values.length-1)el('text',{x:sx(i),y:H-14,'text-anchor':'middle'},String(p.t).slice(5));});
host.append(svg);
chip('Sample count',String(values.length));chip('Mean modelled discharge', (values.reduce((s,x)=>s+x.v,0)/values.length).toFixed(1)+' m³/s');chip('Maximum modelled discharge',Math.max(...values.map(x=>x.v)).toFixed(1)+' m³/s');
note.textContent=`GloFAS model output · ${payload.period||'Selected period'} · ${d.name||sel.value} · ${d.method||'Nearest model grid cell'} · Not observed discharge, not a flood alert. Boundary request includes neighbouring areas; only selected J&K reference coordinates are plotted.`;
status.textContent='Historical model data loaded';}
function view(){if(!payload ||payload.status!=='ready'||!Array.isArray(payload.places)){status.textContent='Not connected';msg('EWDS/GloFAS data are not published yet. The API key must be stored as a GitHub Actions secret and the manual retrieval job must finish successfully.');return;}
const item=payload.places.find(x=>x.id===sel.value);if(!item){status.textContent='Location unavailable';msg('This location has not been included in the published EWDS snapshot.');return;}draw(item);}
fetch('data/ewds-jk.json?cache='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(j=>{payload=j;view()}).catch(()=>{status.textContent='Data unavailable';msg('The published EWDS data file could not be accessed. The website remains functional.');});
sel.addEventListener('change',view);
const cp=$('#cp-region');if(cp){cp.addEventListener('change',()=>{const labels=['srinagar','jammu','anantnag','baramulla','kupwara','doda','poonch','kishtwar'];const id=labels[cp.selectedIndex];if(id){sel.value=id;view();}})}
})();
