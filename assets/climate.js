/* ERA5 daily historical-data explorer. Fully client-side, no secrets or paid API. */
(()=>{'use strict';
 const $=s=>document.querySelector(s);
 const config={
   srinagar:{name:'Srinagar · Kashmir Valley',lat:34.0837,lon:74.7973},
   jammu:{name:'Jammu City',lat:32.7266,lon:74.8570},
   leh:{name:'Leh · Ladakh',lat:34.1526,lon:77.5771},
   guwahati:{name:'Guwahati · Assam',lat:26.1445,lon:91.7362},
   muscat:{name:'Muscat · Oman',lat:23.5880,lon:58.3829},
   riyadh:{name:'Riyadh · Saudi Arabia',lat:24.7136,lon:46.6753},
   doha:{name:'Doha · Qatar',lat:25.2854,lon:51.5310},
   manama:{name:'Manama · Bahrain',lat:26.2285,lon:50.5860},
   dubai:{name:'Dubai · UAE',lat:25.2048,lon:55.2708}
 };
 const form=$('#climateForm');if(!form)return;
 const nf=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
 const start=$('#climateFrom'),end=$('#climateTo'),metric=$('#climateMetric');
 const status=$('#climateStatus');
 for(let yr=2025;yr>=1980;yr--){for(const el of [start,end]){const opt=document.createElement('option');opt.value=yr;opt.textContent=yr;el.append(opt)}}
 start.value='2015';end.value='2025';
 const qp=new URLSearchParams(location.search).get('place');if(qp&&config[qp])$('#climatePlace').value=qp;
 let yearly=[],monthly=[],currentPlace='',currentPeriod='',view='annual',hasData=false;
 const annualBtn=$('#annualView'),monthBtn=$('#monthlyView');
 const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const val=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
 function notify(s,error=false){status.textContent=s;status.classList.toggle('is-error',error)}
 function summarize(daily){
    const annual=new Map(),months=new Map();
    const dates=daily.time||[],temps=daily.temperature_2m_mean||[],rains=daily.precipitation_sum||[];
    for(let i=0;i<dates.length;i++){
      const day=String(dates[i]);if(!/^\d{4}-\d{2}-\d{2}$/.test(day))continue;
      const year=Number(day.slice(0,4)),m=Number(day.slice(5,7));if(m<1||m>12)continue;
      const make=()=>({tempSum:0,tempN:0,rainSum:0,rainN:0});
      if(!annual.has(year))annual.set(year,make()); const ay=annual.get(year);
      const key=year+'-'+m;if(!months.has(key))months.set(key,make());const mo=months.get(key);
      const t=val(temps[i]),r=val(rains[i]);
      if(t!==null){ay.tempSum+=t;ay.tempN++;mo.tempSum+=t;mo.tempN++}
      if(r!==null){ay.rainSum+=r;ay.rainN++;mo.rainSum+=r;mo.rainN++}
    }
    const annuals=[...annual].sort((a,b)=>a[0]-b[0]).map(([year,d])=>({year,temp:d.tempN?d.tempSum/d.tempN:null,rain:d.rainN?d.rainSum:null,validDays:Math.min(d.tempN,d.rainN)}));
    const seasonal=monthNames.map((name,i)=>{let tempSum=0,tempN=0,rainSum=0,rainN=0;
      annuals.forEach(y=>{const d=months.get(y.year+'-'+(i+1));if(!d)return;
        if(d.tempN){tempSum+=d.tempSum/d.tempN;tempN++}
        if(d.rainN){rainSum+=d.rainSum;rainN++}
      });return {month:i+1,name,temp:tempN?tempSum/tempN:null,rain:rainN?rainSum/rainN:null};
    });
    return {annuals,seasonal};
 }
 function chartSvg(series){
   const isTemp=metric.value==='temperature';
   const rows=series.filter(d=>Number.isFinite(isTemp?d.temp:d.rain));
   if(!rows.length){$('#climateChart').textContent='No valid values returned for this period.';return}
   const xs=rows.map((d,i)=>d.year||d.name);const vals=rows.map(d=>isTemp?d.temp:d.rain);
   const min=Math.min(...vals),max=Math.max(...vals),spread=Math.max(1,max-min);
   let low=isTemp?Math.floor((min-spread*.2)/5)*5:0;
   let high=Math.ceil((max+spread*.18)/5)*5;if(high<=low)high=low+5;
   const W=780,H=330,left=64,right=25,top=22,bottom=52,w=W-left-right,h=H-top-bottom;
   const el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.setAttribute('class','line-graph');el.setAttribute('role','img');el.setAttribute('aria-label',(isTemp?'Mean air temperature':'Total precipitation')+' annual '+(view==='annual'?'time series':'seasonal cycle'));
   const mk=(tag,attrs={},txt)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(txt!==undefined)n.textContent=txt;el.append(n);return n};
   const x=i=>left+(rows.length===1?w/2:i*w/(rows.length-1)),y=v=>top+(high-v)/(high-low)*h;
   for(let i=0;i<=4;i++){const v=low+(high-low)*i/4, yy=y(v);mk('line',{x1:left,x2:W-right,y1:yy,y2:yy,class:'grid-line'});mk('text',{x:left-12,y:yy+5,'text-anchor':'end',class:'axis-label'},nf.format(v))}
   const path=vals.map((v,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2)).join(' ');
   mk('path',{d:path,class:'plot-line'});
   rows.forEach((d,i)=>{const cx=x(i),cy=y(vals[i]);
      const point=mk('circle',{cx,cy,r:4.2,class:'plot-point',tabindex:'0'});
      const tip=document.createElementNS('http://www.w3.org/2000/svg','title');tip.textContent=(d.year||d.name)+': '+nf.format(vals[i])+(isTemp?' °C':' mm');point.append(tip);
      if(view==='monthly'||rows.length<=13||i%Math.ceil(rows.length/10)===0||i===rows.length-1)mk('text',{x:cx,y:H-18,'text-anchor':'middle',class:'axis-label'},d.year||d.name);
   });
   const container=$('#climateChart');container.replaceChildren(el);
 }
 function render(){if(!hasData)return;
   const series=view==='annual'?yearly:monthly;
   chartSvg(series);
   annualBtn.classList.toggle('active',view==='annual');annualBtn.setAttribute('aria-pressed',String(view==='annual'));
   monthBtn.classList.toggle('active',view==='monthly');monthBtn.setAttribute('aria-pressed',String(view==='monthly'));
   $('#climateChartEyebrow').textContent=view==='annual'?'ANNUAL TIME SERIES':'MONTHLY SEASONAL CYCLE';
   const isTemp=metric.value==='temperature';
   const values=yearly.map(d=>isTemp?d.temp:d.rain).filter(Number.isFinite);
   const statistic=values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
   $('#climateStatLabel').textContent=isTemp?'PERIOD MEAN TEMPERATURE':'MEAN ANNUAL PRECIPITATION';
   $('#climateStat').textContent=statistic!==null?nf.format(statistic)+(isTemp?' °C':' mm'):'—';
   $('#climateNote').textContent=view==='annual'?'Annual mean 2 m temperature or annual sum of precipitation; hover/focus points for values.':'Seasonal-cycle values average each calendar month across selected years; precipitation is the average monthly total.';
 }
 function renderTable(){const body=$('#climateRows');body.replaceChildren();
   for(const y of yearly){const tr=document.createElement('tr');for(const x of [y.year,y.temp===null?'—':nf.format(y.temp),y.rain===null?'—':nf.format(y.rain),y.validDays]){const td=document.createElement('td');td.textContent=String(x);tr.append(td)}body.append(tr)}
 }
 function escapeCsv(v){const s=String(v??'');return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s}
 $('#downloadClimate').addEventListener('click',()=>{
   if(!yearly.length)return;
   const rows=[['Year','Mean temperature (C)','Total precipitation (mm)','Days returned'],...yearly.map(x=>[x.year,x.temp??'',x.rain??'',x.validDays])];
   const text=['# Source: ERA5 reanalysis via Open-Meteo Historical Weather API','# Location: '+currentPlace,'# Period: '+currentPeriod,'# Interpret as point-grid reanalysis, not observations',...rows.map(r=>r.map(escapeCsv).join(','))].join('\r\n');
   const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='majidfarooq-era5-'+currentPeriod.replace(/\s/g,'')+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
 });
 annualBtn.addEventListener('click',()=>{view='annual';render()});monthBtn.addEventListener('click',()=>{view='monthly';render()});
 metric.addEventListener('change',()=>render());
 form.addEventListener('submit',async e=>{
   e.preventDefault();const a=Number(start.value),b=Number(end.value),p=config[$('#climatePlace').value];
   if(!p||!Number.isInteger(a)||!Number.isInteger(b)||a>b||a<1940||b>2025){notify('Choose a valid location and years, with start year not later than end year.',true);return}
   const button=$('#climateLoad');button.disabled=true;button.textContent='Loading reanalysis…';notify('Retrieving historical ERA5 temperature and precipitation; no local observations are used.');
   const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),30000);
   try{
     const u=new URL('https://archive-api.open-meteo.com/v1/archive');
     const params={latitude:p.lat,longitude:p.lon,start_date:a+'-01-01',end_date:b+'-12-31',daily:'temperature_2m_mean,precipitation_sum',timezone:'GMT',models:'era5'};
     Object.entries(params).forEach(([k,v])=>u.searchParams.set(k,String(v)));
     const res=await fetch(u.toString(),{signal:ctrl.signal,headers:{Accept:'application/json'}});
     if(!res.ok)throw Error('Climate API HTTP '+res.status);
     const payload=await res.json();if(payload.error)throw Error(payload.reason||'Climate API error');
     if(!payload.daily||!Array.isArray(payload.daily.time))throw Error('Daily data missing from response');
     const {annuals,seasonal}=summarize(payload.daily);
     if(!annuals.length)throw Error('No daily values returned for selected period');
     yearly=annuals;monthly=seasonal;hasData=true;view='annual';
     currentPlace=p.name;currentPeriod=a+'-'+b;
     $('#climateLocation').textContent=p.name;$('#climatePeriod').textContent=currentPeriod;
     $('#downloadClimate').disabled=false;notify('ERA5 daily reanalysis loaded: '+p.name+' · '+a+'–'+b+'. Reference grid approximately 0.25°; results are exploratory.');
     renderTable();render();
   }catch(err){notify('Unable to retrieve climate data: '+err.message+'. Please retry or choose a shorter period; no substitute values are displayed.',true)}
   finally{clearTimeout(timer);button.disabled=false;button.textContent='Load climate data ↗'}
 });
})();
