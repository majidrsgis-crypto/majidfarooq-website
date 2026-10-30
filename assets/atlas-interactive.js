/* Leaflet-enhanced map of CV-derived REFERENCE locations. No exact study boundaries. */
(()=>{'use strict';
  const $=(s)=>document.querySelector(s),$$=(s)=>[...document.querySelectorAll(s)];
  const sites=Array.isArray(window.ATLAS_LOCATIONS)?window.ATLAS_LOCATIONS:[];
  if(!$('#researchMap')||!sites.length)return;
  let selected=sites[0],kind='all',map=null,markers=[];
  function linkFor(l){return l.kind==='Project'?'projects.html':'publications.html?q='+encodeURIComponent(l.study)}
  function choose(l,fly=true){
    selected=l;
    $('#atlasKind').textContent=l.kind+' · '+l.category+(l.year?' · '+l.year:'');
    $('#atlasName').textContent=l.name;
    $('#atlasCoord').textContent=l.lat.toFixed(2)+'° N, '+l.lon.toFixed(2)+'° E · approximate';
    $('#atlasQuestion').textContent=l.question;
    $('#atlasStudy').textContent=l.study;
    $('#atlasRelated').href=linkFor(l);$('#atlasRelated').textContent=l.kind==='Project'?'Related project ↗':'Find related publication ↗';
    const mapCity={kashmir:'srinagar',wular:'srinagar',jammu:'jammu',assam:'guwahati',kaziranga:'guwahati',gulf:'manama'};
    $('#atlasClimate').href='climate.html'+(mapCity[l.id]?'?place='+encodeURIComponent(mapCity[l.id]):'');
    $('#atlasClimate').textContent='Explore nearby climate grid ↗';
    $$('.atlas-row').forEach(row=>row.classList.toggle('row-active',!!row.querySelector('[data-visit="'+l.id+'"]')));
    if(map&&fly){map.flyTo([l.lat,l.lon],Math.max(map.getZoom(),5),{duration:.8});}
    markers.forEach(x=>x.marker.getElement()?.classList.toggle('selected',x.site.id===l.id));
  }
  function filter(v){
    kind=v;
    $$('.atlas-filter').forEach(b=>{const on=b.dataset.kind===v;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
    for(const x of markers){if(v==='all'||x.site.kind===v)x.marker.addTo(map);else map.removeLayer(x.marker)}
    $$('.atlas-row').forEach(row=>{const loc=sites.find(x=>row.querySelector('[data-visit="'+x.id+'"]'));row.hidden=!!loc&&!(v==='all'||loc.kind===v)});
    if(v!=='all'&&selected.kind!==v){const first=sites.find(x=>x.kind===v);if(first)choose(first,false)}
  }
  function createMap(){
    if(!window.L)throw Error('Leaflet library did not load');
    map=L.map('researchMap',{zoomControl:false,scrollWheelZoom:false,worldCopyJump:true}).setView([27,78],4);
    L.control.zoom({position:'bottomright'}).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',maxZoom:14}).addTo(map);
    for(const loc of sites){
      const marker=L.marker([loc.lat,loc.lon],{title:loc.name,keyboard:true,icon:L.divIcon({className:'atlas-marker '+(loc.kind==='Project'?'marker-project':'marker-publication'),html:'<span aria-hidden="true"></span>',iconSize:[22,22],iconAnchor:[11,11]})}).addTo(map);
      marker.bindTooltip(loc.name,{direction:'top',offset:[0,-8]});
      marker.on('click',()=>choose(loc,false));markers.push({site:loc,marker});
    }
    choose(selected,false);
    map.on('tileerror',()=>{ /* OSM cache/network may not always be available. Existing markers still work. */ });
    setTimeout(()=>map.invalidateSize(),150);
  }
  try{createMap()}catch(e){
    $('#researchMap').hidden=true;
    $('#mapFallback').hidden=false;
    choose(selected,false);
  }
  $$('.atlas-filter').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.kind)));
  $$('[data-visit]').forEach(b=>b.addEventListener('click',()=>{
    const loc=sites.find(l=>l.id===b.dataset.visit);if(!loc)return;
    if(loc.kind!==kind&&kind!=='all')filter('all');
    choose(loc,true);document.querySelector('.atlas-explore').scrollIntoView({behavior:'smooth',block:'start'});
  }));
  $('#atlasGeojson').addEventListener('click',()=>{
    const data={type:'FeatureCollection',name:'Research reference points — approximate, not study extents',features:sites.map(l=>({type:'Feature',geometry:{type:'Point',coordinates:[l.lon,l.lat]},properties:{name:l.name,kind:l.kind,category:l.category,year:l.year,study:l.study,question:l.question,accuracy_note:'Approximate geographic reference, not field coordinates or study boundary'}}))};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/geo+json'});
    const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='majid-research-reference-locations.geojson';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
  });
  const q=new URLSearchParams(location.search).get('place');if(q){const s=sites.find(x=>x.id===q);if(s)choose(s,true)}
})();
