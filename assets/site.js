(()=>{'use strict';
  const $=(sel,root=document)=>root.querySelector(sel), $$=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const safeUrl=s=>{try{const u=new URL(String(s));return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
  const format=n=>new Intl.NumberFormat('en-US').format(n);
  const BASE={orcid:'0000-0002-7813-3474'};
  const initNav=()=>{
    const menu=$('#menu'),nav=$('#nav'),theme=$('#theme');
    if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');document.body.classList.toggle('nav-open',open)});$$('a',nav).forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');document.body.classList.remove('nav-open');menu.setAttribute('aria-expanded','false')}));document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');document.body.classList.remove('nav-open');menu.setAttribute('aria-expanded','false')}});window.addEventListener('resize',()=>{if(innerWidth>920){nav.classList.remove('open');document.body.classList.remove('nav-open');menu.setAttribute('aria-expanded','false')}})}
    if(theme){const sync=()=>{let d=document.documentElement.dataset.theme==='dark';theme.setAttribute('aria-label',d?'Enable light mode':'Enable dark mode');theme.setAttribute('aria-pressed',String(d));theme.innerHTML=d?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>':'<svg viewBox="0 0 24 24"><path d="M20.5 14.4A8.5 8.5 0 0 1 9.6 3.5 8.7 8.7 0 1 0 20.5 14.4Z"/></svg>'};sync();theme.addEventListener('click',()=>{let v=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=v;try{localStorage.setItem('mf-theme-v2',v)}catch{}sync()})}
    const year=$('#year');if(year)year.textContent=new Date().getFullYear();
  };
  const locations=Array.isArray(window.ATLAS_LOCATIONS)?window.ATLAS_LOCATIONS:[];
  const initMap=()=>{
    const maps=$$('.atlas-layout');if(!maps.length)return;
    const setLocation=(layout,id)=>{
      const l=locations.find(x=>x.id===id);if(!l)return;
      $('#mapCategory',layout).textContent=l.category+' / '+l.kind;
      $('#mapTitle',layout).textContent=l.name;
      $('#mapQuestion',layout).textContent=l.question;
      $('#mapStudy',layout).textContent=l.study;
      $('#mapCoordinates',layout).textContent=l.lat.toFixed(2)+'° N / '+l.lon.toFixed(2)+'° E';
      const link=$('#mapLink',layout);
      if(link){link.href=l.kind==='Project'?'projects.html':'publications.html?q='+encodeURIComponent(l.study.slice(0,80));link.textContent=l.kind==='Project'?'View related projects ↗':'Find related publication ↗'}
      $$('.pin',layout).forEach(p=>{let a=p.dataset.location===id;p.classList.toggle('active',a);p.setAttribute('aria-pressed',String(a))});
    };
    maps.forEach(layout=>{$$('.pin',layout).forEach(p=>p.addEventListener('click',()=>setLocation(layout,p.dataset.location)));setLocation(layout,'kashmir')});
    $$('[data-visit]').forEach(b=>b.addEventListener('click',()=>{maps.forEach(m=>setLocation(m,b.dataset.visit));maps[0].scrollIntoView({behavior:'smooth',block:'center'})}));
  };
  let pubs=Array.isArray(window.CV_WORKS)?[...window.CV_WORKS]:[];
  let filter='all',q='',year='all',limit=12,currentBib='';
  const typeLabel=t=>({journal:'Journal article',conference:'Conference paper',chapter:'Book chapter',book:'Book',preprint:'Preprint'})[t]||'Publication';
  const doiUrl=s=>{let v=String(s||'').trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i,'');return /^10\.\d{4,9}\/[^\s]+$/i.test(v)?'https://doi.org/'+encodeURIComponent(v).replaceAll('%2F','/'):''};
  const typeMatch=p=>filter==='all'||(filter==='books'?['book','chapter'].includes(p.type):p.type===filter);
  const workKey=p=>norm(p.title);
  const searchLink=p=>'https://scholar.google.com/scholar?q='+encodeURIComponent('"'+p.title+'"');
  const pubSort=(a,b)=>(Number(b.year)||0)-(Number(a.year)||0)||String(a.title).localeCompare(String(b.title));
  function bib(p){
    const type=({journal:'article',conference:'inproceedings',book:'book',chapter:'incollection',preprint:'misc'})[p.type]||'misc';
    const key='Farooq'+(p.year||'nd')+norm(p.title).split(' ').slice(0,3).join('');
    const clean=s=>String(s??'').replace(/[{}]/g,'').replace(/\s+/g,' ').trim();
    const lines=[`  title = {${clean(p.title)}}`,`  year = {${p.year||'n.d.'}}`];
    if(p.authors)lines.push(`  author = {${clean(p.authors)}}`);
    if(p.venue)lines.push(`  ${p.type==='journal'?'journal':'booktitle'} = {${clean(p.venue)}}`);
    if(p.doi)lines.push(`  doi = {${clean(p.doi)}}`);
    return `@${type}{${key},\n${lines.join(',\n')}\n}`;
  }
  const initPublications=()=>{
    if(!$('#publicationList'))return;
    const list=$('#publicationList'),state=$('#pubState'),more=$('#more'),search=$('#search'),years=$('#yearFilter'),dlg=$('#bibDialog');
    const selectYears=()=>{
      const prev=years.value||'all';const yr=[...new Set(pubs.map(x=>Number(x.year)).filter(Boolean))].sort((a,b)=>b-a);
      years.innerHTML='<option value="all">All years</option>'+yr.map(y=>`<option value="${y}">${y}</option>`).join('');years.value=yr.map(String).includes(prev)?prev:'all';year=years.value;
    };
    const render=()=>{
      const result=pubs.filter(p=>typeMatch(p)&&(year==='all'||String(p.year)===year)&&(!q||norm([p.title,p.authors,p.venue,p.year].join(' ')).includes(norm(q)))).sort(pubSort);
      let show=result.slice(0,limit);
      list.innerHTML=show.map((p,i)=>{
        const doi=doiUrl(p.doi),title=esc(p.title),u=doi||searchLink(p),lbl=doi?'DOI ↗':'Find article ↗';
        return `<article class="publication"><div class="n">${String(i+1).padStart(2,'0')}</div><div><div class="label">${esc(typeLabel(p.type))} / ${esc(p.year||'Year not listed')}</div><h3><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${title} ↗</a></h3><p class="authors">${esc(p.authors||'Authors not supplied in ORCID work summary')}</p><p class="venue">${esc(p.venue||'Journal or venue not listed in record')}</p><div class="pub-actions"><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${lbl}</a>${safeUrl(p.pdf)?`<a href="${esc(safeUrl(p.pdf))}" target="_blank" rel="noopener noreferrer">PDF ↗</a>`:''}<button type="button" data-bib="${esc(p.id)}" aria-label="Generate BibTeX for ${title}">BibTeX { }</button>${p.source==='ORCID'?'<span class="fine">ORCID record</span>':''}</div></div></article>`
      }).join('')||'<p class="state">No matching records. Adjust the keyword, category or year.</p>';
      state.textContent=`Showing ${format(show.length)} of ${format(result.length)} matching works · ${format(pubs.length)} total unique records. CV-derived data with live ORCID enrichment when available.`;
      more.hidden=show.length>=result.length;
    };
    selectYears();render();
    const qp=new URLSearchParams(location.search).get('q');if(qp){q=qp;search.value=qp;render()}
    search.addEventListener('input',()=>{q=search.value;limit=12;render()});
    years.addEventListener('change',()=>{year=years.value;limit=12;render()});
    $$('.tab').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.type;limit=12;$$('.tab').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',String(x===b))});render()}));
    more.addEventListener('click',()=>{limit+=15;render()});
    list.addEventListener('click',e=>{const b=e.target.closest('[data-bib]');if(!b)return;const p=pubs.find(x=>x.id===b.dataset.bib);if(!p)return;currentBib=bib(p);$('#bibName').textContent=p.title;$('#bibCode').textContent=currentBib;dlg.showModal()});
    $('#bibClose').addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
    $('#bibCopy').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(currentBib);b.textContent='Copied ✓';setTimeout(()=>b.textContent='Copy BibTeX',1500)}catch{b.textContent='Select and copy text above'}});
    async function loadOrcid(){
      const c=new AbortController(),timer=setTimeout(()=>c.abort(),8500);
      try{
        const r=await fetch(`https://pub.orcid.org/v3.0/${BASE.orcid}/works`,{headers:{'Accept':'application/json'},signal:c.signal});
        if(!r.ok)throw Error('ORCID status '+r.status);
        const body=await r.json();const groups=Array.isArray(body.group)?body.group:[];
        let added=0,changed=0;
        for(const group of groups){
          const summary=(group['work-summary']||[]).find(x=>x?.title?.title?.value);if(!summary)continue;
          const title=summary.title.title.value;const journal=summary['journal-title']?.value||'';
          const doi=summary['external-ids']?.['external-id']?.find(x=>String(x['external-id-type']).toLowerCase()==='doi')?.['external-id-value']||'';
          const yr=Number(summary['publication-date']?.year?.value)||null;
          const ot=String(summary['publication-type']||'').toLowerCase();const type=ot.includes('preprint')?'preprint':ot.includes('conference')?'conference':ot.includes('book-chapter')?'chapter':ot==='book'?'book':'journal';
          const idx=pubs.findIndex(p=>workKey(p)===norm(title));
          if(idx>=0){if(!pubs[idx].doi&&doiUrl(doi)){pubs[idx].doi=doi;changed++}if(!pubs[idx].venue&&journal){pubs[idx].venue=journal;changed++}}
          else{pubs.push({id:'orcid-'+(summary['put-code']||added),title,year:yr,venue:journal,doi:doiUrl(doi)?doi:'',type,authors:'',source:'ORCID'});added++}
        }
        $('#orcidCount').textContent=format(groups.length)+' public works';
        $('#orcidLabel').textContent=`ORCID checked successfully. ${added} new record${added===1?'':'s'} and ${changed} metadata update${changed===1?'':'s'} added to the CV archive.`;
        selectYears();render();
      }catch(e){$('#orcidCount').textContent='Open ORCID ↗';$('#orcidLabel').textContent='Live ORCID request unavailable; the locally stored CV archive remains fully searchable.'}
      finally{clearTimeout(timer)}
    }
    loadOrcid();
  };
  initNav();initMap();initPublications();
})();
