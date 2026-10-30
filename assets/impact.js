/* Research Impact — OpenAlex live indicators with honest CV fallback.
   Identifies author via verified ORCID; never invents bibliometrics. */
(()=>{'use strict';
 const ORCID='0000-0002-7813-3474';
 const $=(s)=>document.querySelector(s);
 const nf=new Intl.NumberFormat('en-US');
 const works=Array.isArray(window.CV_WORKS)?window.CV_WORKS:[];
 const $status=$('#impactStatus'); if(!$status)return;
 const groups=new Map();
 for(const w of works){const y=Number(w.year);if(y>=1900&&y<=2100)groups.set(y,(groups.get(y)||0)+1)}
 $('#cvWorksCount').textContent=nf.format(works.length);
 const chart=$('#impactChart'); const pubBtn=$('#pubChartBtn'),citeBtn=$('#citeChartBtn');
 let citationSeries=null, view='pub';
 function barChart(source,unit){
   const arr=source.slice().sort((a,b)=>a.year-b.year);
   chart.replaceChildren();
   if(!arr.length){chart.textContent='No dated records are available for this view.';return}
   const m=Math.max(1,...arr.map(d=>d.value));
   for(const d of arr){
     const col=document.createElement('div');col.className='bar-column';col.setAttribute('aria-label',d.year+': '+nf.format(d.value)+' '+unit);
     const num=document.createElement('span');num.className='bar-value';num.textContent=nf.format(d.value);
     const track=document.createElement('div');track.className='bar-track';
     const bar=document.createElement('div');bar.className='bar-fill';bar.style.height=Math.max(3,Math.round(d.value/m*100))+'%';bar.title=d.year+': '+nf.format(d.value)+' '+unit;
     track.append(bar);const year=document.createElement('span');year.className='bar-year';year.textContent=d.year;
     col.append(num,track,year);chart.append(col);
   }
 }
 function setView(next){
   if(next==='citations'&&!citationSeries)return;
   view=next;
   pubBtn.classList.toggle('active',next==='pub');pubBtn.setAttribute('aria-pressed',String(next==='pub'));
   citeBtn.classList.toggle('active',next==='citations');citeBtn.setAttribute('aria-pressed',String(next==='citations'));
   if(next==='pub'){
     $('#impactChartTitle').textContent='CV publications by year';
     $('#impactChartNote').textContent='Publication years as listed in the CV; counts include journal articles, conference papers, book chapters and books (deduplicated).';
     barChart([...groups].map(([year,value])=>({year,value})).filter(x=>x.year>=2010),'works');
   }else{
     $('#impactChartTitle').textContent='Citations received by year';
     $('#impactChartNote').textContent='OpenAlex counts_by_year: citations received in that calendar year to any indexed work of the matched author, regardless of publication date.';
     barChart(citationSeries,'citations');
   }
 }
 pubBtn.addEventListener('click',()=>setView('pub'));citeBtn.addEventListener('click',()=>setView('citations'));setView('pub');
 function showStatus(message,isError=false){$status.textContent=message;$status.classList.toggle('is-error',isError)}
 function exactMatch(p){
   const ids=p?.ids||{};
   const vals=[ids.orcid,...(Array.isArray(ids.observed_orcids)?ids.observed_orcids:[])].filter(Boolean);
   return vals.some(v=>String(v).replace(/^https?:\/\/(www\.)?orcid\.org\//i,'')===ORCID);
 }
 const abortFetch=async(url)=>{
   const ctrl=new AbortController(); const tm=setTimeout(()=>ctrl.abort(),14000);
   try{const r=await fetch(url,{headers:{Accept:'application/json'},signal:ctrl.signal});if(!r.ok)throw Error('OpenAlex HTTP '+r.status);return await r.json()}finally{clearTimeout(tm)}
 };
 const loadCache=()=>{try{const raw=JSON.parse(localStorage.getItem('mf-openalex-cache-v3')||'null');return raw&&Date.now()-raw.at<24*60*60*1000?raw:null}catch{return null}};
 const saveCache=data=>{try{localStorage.setItem('mf-openalex-cache-v3',JSON.stringify({at:Date.now(),data}))}catch{}};
 function renderTop(rows){
   const el=$('#topCited');el.replaceChildren();
   if(!Array.isArray(rows)||!rows.length){const l=document.createElement('li');l.textContent='No indexed work list was returned for this author.';el.append(l);return}
   for(const item of rows){
     const li=document.createElement('li'),title=document.createElement('a'),cite=document.createElement('span');
     title.textContent=String(item.title||'Untitled');
     let url=String(item.doi||item.id||'');
     if(!/^https:\/\/(doi\.org|openalex\.org)\//.test(url))url='https://openalex.org';
     title.href=url;title.target='_blank';title.rel='noopener noreferrer';
     cite.textContent=nf.format(Math.max(0,Number(item.cited_by_count)||0))+' OpenAlex citations · '+(item.publication_year||'Year unavailable');
     li.append(title,cite);el.append(li);
   }
 }
 function update(record,cached){
   const a=record.author;
   $('#oaWorks').textContent=nf.format(Number(a.works_count)||0);
   $('#oaCitations').textContent=nf.format(Number(a.cited_by_count)||0);
   $('#oaHindex').textContent=a.summary_stats&&Number.isFinite(Number(a.summary_stats.h_index))?nf.format(Number(a.summary_stats.h_index)):'—';
   const counts=Array.isArray(a.counts_by_year)?a.counts_by_year:[];
   citationSeries=counts.filter(x=>Number.isFinite(Number(x.year))).map(x=>({year:Number(x.year),value:Number(x.cited_by_count)||0})).sort((a,b)=>a.year-b.year).slice(-12);
   citeBtn.disabled=citationSeries.length===0;
   renderTop(record.top);
   showStatus((cached?'Recently cached OpenAlex snapshot':'OpenAlex author record loaded')+' · '+a.display_name+' · '+(a.updated_date||'update date not supplied')+'. Citation counts are OpenAlex estimates, not Google Scholar figures.');
 }
 async function init(){
   const c=loadCache();if(c){update(c.data,true);return}
   try{
     const url='https://api.openalex.org/authors?filter='+encodeURIComponent('orcid:'+ORCID)+'&per_page=10';
     const body=await abortFetch(url);
     const matched=(Array.isArray(body.results)?body.results:[]).filter(exactMatch);
     // If disambiguation produced multiple possible author records, do not arbitrarily combine or select them.
     if(matched.length!==1)throw Error(matched.length?'More than one ORCID-matched author profile returned':'No exactly ORCID-matched author profile found');
     const author=matched[0];
     if(!/^https:\/\/openalex\.org\/A\d+$/.test(String(author.id||'')))throw Error('Invalid author identifier');
     let top=[];
     try{
       const authorId=author.id.split('/').pop();
       const result=await abortFetch('https://api.openalex.org/works?filter='+encodeURIComponent('author.id:'+authorId)+'&sort=-cited_by_count&per_page=5&select='+encodeURIComponent('id,title,doi,cited_by_count,publication_year'));
       top=Array.isArray(result.results)?result.results:[];
     }catch(e){top=[]}
     const record={author,top};saveCache(record);update(record,false);
   }catch(e){
     $('#oaWorks').textContent='—';$('#oaCitations').textContent='—';$('#oaHindex').textContent='—';
     renderTop([]);
     $('#topCited').querySelector('li').textContent='Live OpenAlex work rankings are unavailable. View your verified list in Publications.';
     showStatus('OpenAlex metrics are unavailable ('+e.message+'). CV-based publication charts remain available; no citation values have been guessed.',true);
   }
 }
 init();
})();
