/* Four public Copernicus web applications. These are third-party sites.
   Frame availability depends on Copernicus' response headers. */
(()=>{
'use strict';
const region=document.querySelector('#cp-region');
if(!region)return;
const tiles=Array.from(document.querySelectorAll('[data-cp-app]'));
const appMap={
 era:coords=>{
  const p=new URLSearchParams({lat:coords.lat,lng:coords.lng,plot:'4',precipCmap:'ylGnBuR',precipMax:'1000',precipMin:'10',tempCmap:'customTemperature',tempMax:'40',tempMin:'-30',zoom:'8'});
  return 'https://era-explorer.climate.copernicus.eu/?'+p;
 },
 atlas:()=> 'https://atlas.climate.copernicus.eu/atlas',
 pulse:()=> 'https://pulse.climate.copernicus.eu/',
 thermal:coords=>{
  const p=new URLSearchParams({agg:'daily',anomaly:'false',date:'2026-12-20',heat:'true',lat:coords.lat,lng:coords.lng,variable:'utci_daily_max_cat'});
  return 'https://thermaltrace.climate.copernicus.eu/?'+p;
 }
};
const coords=()=>{const [lat,lng]=region.value.split(',');return {lat,lng};};
function setExternal(tile,url){const a=tile.querySelector('[data-cp-external]');a.href=url;}
function getUrl(tile){return appMap[tile.dataset.cpApp](coords());}
function load(tile){
 const url=getUrl(tile); const area=tile.querySelector('[data-cp-frame]');
 const placeholder=area.querySelector('.cp-frame-placeholder');
 if(placeholder)placeholder.remove();
 let f=area.querySelector('iframe');
 if(!f){f=document.createElement('iframe');f.title=tile.dataset.cpName+' — Copernicus third-party interactive application';f.setAttribute('loading','lazy');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');f.setAttribute('allow','fullscreen; clipboard-read; clipboard-write');f.setAttribute('allowfullscreen','');area.appendChild(f);}
 f.src=url;setExternal(tile,url);
 tile.querySelector('[data-cp-load]').textContent='Reload view';
 tile.querySelector('[data-cp-tip]').textContent='If this panel is blank or blocked by the provider, use “Open original ↗”.';
}
tiles.forEach(tile=>{
 setExternal(tile,getUrl(tile));
 tile.querySelector('[data-cp-load]').addEventListener('click',()=>load(tile));
 const first=tile.querySelector('[data-cp-load-placeholder]');if(first)first.addEventListener('click',()=>load(tile));
});
region.addEventListener('change',()=>{
 tiles.forEach(tile=>{
  const url=getUrl(tile);setExternal(tile,url);
  const frame=tile.querySelector('iframe');
  if(frame && (tile.dataset.cpApp==='era'||tile.dataset.cpApp==='thermal'))frame.src=url;
 });
 const note=document.getElementById('cp-focus-note');
 if(note){const name=region.selectedOptions[0].textContent;note.textContent=`Map reference: ${name}. Coordinates are map/point selections, not J&K area-averaged statistics.`;}
});
document.querySelector('[data-cp-loadall]').addEventListener('click',()=>tiles.forEach(load));
})();
