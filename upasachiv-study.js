/* उपसचिव ७-दिने अध्ययन सहायक — मूल Dashboard को सामग्री नबदली थपिएको panel */
(() => {
  'use strict';
  if (window.__PSC_UPASACHIV_STUDY__) return;
  window.__PSC_UPASACHIV_STUDY__ = true;
  const css = document.createElement('style');
  css.textContent = `
  #psc-us-launch{position:fixed;right:14px;top:14px;z-index:10040;border:0;border-radius:999px;padding:10px 15px;background:#173f70;color:#fff;font:800 14px system-ui;box-shadow:0 4px 18px #0003;cursor:pointer}
  #psc-us-panel{position:fixed;right:14px;top:62px;z-index:10041;width:min(430px,calc(100vw - 28px));max-height:calc(100vh - 80px);overflow:auto;background:#fff;color:#202033;border:1px solid #d8dce7;border-radius:16px;box-shadow:0 12px 42px #0004;padding:16px;font:14px/1.6 system-ui,sans-serif}
  #psc-us-panel[hidden]{display:none}#psc-us-panel h2{font-size:18px;margin:0 0 8px}#psc-us-panel h3{font-size:15px;margin:14px 0 6px}
  #psc-us-panel .us-muted{color:#62677a;font-size:12px}#psc-us-panel .us-card{background:#f3f6fb;border-radius:10px;padding:11px;margin:9px 0}
  #psc-us-panel .us-actions{display:flex;gap:7px;flex-wrap:wrap}#psc-us-panel button{border:0;border-radius:8px;padding:8px 11px;background:#173f70;color:#fff;font-weight:700;cursor:pointer}
  #psc-us-panel button.alt{background:#e9edf5;color:#202033}#psc-us-panel .us-topic{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid #eceef3}
  #psc-us-panel input[type=checkbox]{margin-top:5px;accent-color:#176a45}#psc-us-panel .us-progress{height:8px;background:#e7eaf0;border-radius:9px;overflow:hidden}#psc-us-panel .us-progress>i{display:block;height:100%;background:#20845b;width:0}
  #psc-us-panel .us-tabs{display:flex;gap:6px;margin:10px 0}#psc-us-panel .us-tabs button[aria-pressed=true]{background:#176a45}
  @media(prefers-color-scheme:dark){#psc-us-panel{background:#1b1d28;color:#f0eff7;border-color:#44485b}#psc-us-panel .us-card{background:#292d3b}#psc-us-panel button.alt{background:#363b4b;color:#f0eff7}#psc-us-panel .us-topic{border-color:#383d4c}}
  `;
  document.head.append(css);
  const launch=document.createElement('button'); launch.id='psc-us-launch'; launch.textContent='📚 ७-दिने उपसचिव अध्ययन';
  const panel=document.createElement('section'); panel.id='psc-us-panel'; panel.hidden=true;
  panel.innerHTML=`
    <div class="us-actions" style="justify-content:space-between;align-items:center"><h2>उपसचिव — ७ दिने अध्ययन</h2><button id="psc-us-close" class="alt">बन्द</button></div>
    <div class="us-muted">प्रथम पत्र: प्रशासन र व्यवस्थापन · द्वितीय पत्र: प्रशासन · द्वितीय पत्र: लेखा</div>
    <div class="us-card"><b>आजको पाठ — प्रथम पत्र १.१</b><br>संविधान, संवैधानिक विकास र समीक्षा<br><span class="us-muted">फ्रेम: संविधानको सफलताका ५ आयाम · प्राथमिकता A</span>
      <div class="us-actions" style="margin-top:8px"><button id="psc-us-open-topic">Dashboard मा पाठ खोल्नुहोस्</button><button id="psc-us-revision" class="alt">पुनरावृत्ति</button></div>
    </div>
    <div class="us-tabs"><button id="psc-us-study" aria-pressed="true">अध्ययन</button><button id="psc-us-revise" class="alt" aria-pressed="false">पुनरावृत्ति</button><button id="psc-us-hide" class="alt" aria-pressed="false">स्मरण संकेत लुकाउने</button></div>
    <div id="psc-us-topic-tools" class="us-card"><b>आजको स्मरण खाका</b><div>वैधता/स्वीकार्यता → शासकीय स्थिरता → मौलिक हक → संघीयता/समावेशिता → लचकता/संशोधन</div>
      <p class="us-muted">पाठ पढेपछि स्क्रिन नहेरी पाँच आयाम, संवैधानिक विकासक्रम र धारा २७४ सम्झनुहोस्।</p>
    </div>
    <h3>७-दिने टपिक ट्र्याकर</h3>
    <div id="psc-us-count" class="us-muted">Dashboard का पाठहरू लोड हुँदैछन्…</div>
    <div class="us-progress"><i id="psc-us-bar"></i></div>
    <div id="psc-us-days"></div>
    <p class="us-muted">यस Dashboard मा उपसचिवका १३५ अन्तिम पाठ छन्; ७ दिनमा औसत १९–२० पाठ/दिन पर्छ। प्रगति यही उपकरणको browser मा सुरक्षित हुन्छ।</p>
  `;
  document.body.append(launch,panel);
  const $=id=>document.getElementById(id);
  launch.addEventListener('click',()=>{panel.hidden=!panel.hidden;});
  $('psc-us-close').addEventListener('click',()=>panel.hidden=true);
  function findTopic(){
    const q=document.querySelector('#q');
    if(q){q.value='१.१ संविधान, संवैधानिक विकास र समीक्षा';q.dispatchEvent(new Event('input',{bubbles:true}));q.focus();}
    panel.hidden=true;
  }
  $('psc-us-open-topic').addEventListener('click',findTopic);
  $('psc-us-revision').addEventListener('click',()=>{setMode('revision');findTopic();});
  let mode='study';
  function setMode(v){mode=v;[['psc-us-study','study'],['psc-us-revise','revision'],['psc-us-hide','hide']].forEach(([id,m])=>{const b=$(id);b.setAttribute('aria-pressed',String(v===m));b.classList.toggle('alt',v!==m);});$('psc-us-topic-tools').hidden=(v==='hide');}
  $('psc-us-study').addEventListener('click',()=>setMode('study'));
  $('psc-us-revise').addEventListener('click',()=>setMode('revision'));
  $('psc-us-hide').addEventListener('click',()=>setMode('hide'));
  const STORE='psc-us-7day-v1';
  const saved=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'{}')}catch(_){return {}}};
  const persist=x=>localStorage.setItem(STORE,JSON.stringify(x));
  function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open('mero-dashboard',3);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
  async function load(){
    try{
      const db=await openDB();const tx=db.transaction('nodes','readonly');const req=tx.objectStore('nodes').getAll();
      req.onsuccess=()=>{const all=req.result||[];db.close();render(all);};
      req.onerror=()=>{db.close();$('psc-us-count').textContent='Dashboard का पाठ लोड हुन सकेन।';};
    }catch(e){$('psc-us-count').textContent='पहिले Dashboard खुल्न दिनुहोस्, त्यसपछि फेरि यो panel खोल्नुहोस्।';}
  }
  function render(all){
    const map={};all.forEach(n=>map[n.id]=n);
    const root=map.n7;if(!root){$('psc-us-count').textContent='उपसचिव पाठ्यक्रम भेटिएन।';return;}
    const leaves=[];
    function walk(id){const n=map[id];if(!n)return;if(n.ch&&n.ch.length)n.ch.forEach(walk);else if(n.id!=='n7')leaves.push({id:n.id,t:n.t||n.id});}
    walk('n7');
    const progress=saved();const done=Object.values(progress).filter(Boolean).length;
    $('psc-us-count').textContent=leaves.length+' अन्तिम पाठ · '+done+' पूरा · '+Math.max(0,leaves.length-done)+' बाँकी';
    $('psc-us-bar').style.width=(leaves.length?done/leaves.length*100:0)+'%';
    const days=Array.from({length:7},()=>[]);leaves.forEach((x,i)=>days[Math.min(6,Math.floor(i*7/leaves.length))].push(x));
    $('psc-us-days').innerHTML=days.map((items,i)=>'<details '+(i===0?'open':'')+'><summary><b>दिन '+(i+1)+'</b> — '+items.length+' पाठ</summary>'+items.map(x=>'<label class="us-topic"><input type="checkbox" data-topic="'+x.id+'" '+(progress[x.id]?'checked':'')+'><span>'+x.t+'</span><button type="button" class="alt" data-find="'+x.id+'" style="margin-left:auto;padding:5px 8px">खोल्नुहोस्</button></label>').join('')+'</details>').join('');
    $('psc-us-days').querySelectorAll('input[data-topic]').forEach(el=>el.addEventListener('change',()=>{const p=saved();p[el.dataset.topic]=el.checked;persist(p);render(all);}));
    $('psc-us-days').querySelectorAll('button[data-find]').forEach(el=>el.addEventListener('click',()=>{const topic=map[el.dataset.find];const q=document.querySelector('#q');if(q&&topic){q.value=topic.t;q.dispatchEvent(new Event('input',{bubbles:true}));q.focus();panel.hidden=true;}}));
  }
  launch.addEventListener('click',()=>{if(!panel.hidden)load();});
  $('psc-us-study').click();
  load();

  // सुरक्षित माइग्रेशन: प्रथम पत्र–खण्ड १ का पूरक सामग्री पुरानो IndexedDB मेटाईनबिना अद्यावधिक गर्ने।
  function refreshFirstSectionPacks(){
    if(window.__PSC_SECTION_REFRESH_V1__)return;
    window.__PSC_SECTION_REFRESH_V1__=true;
    const seedEl=document.getElementById('seed');if(!seedEl)return;
    let seed;try{seed=JSON.parse(seedEl.textContent)}catch(e){return}
    const wanted=new Set(['fed-14','fed-15','fed-15kh','fed-16']);
    const patches=(seed.patches||[]).filter(p=>wanted.has(p.key)&&p.sec);
    if(!patches.length||!window.indexedDB)return;
    const req=indexedDB.open('mero-dashboard',3);
    req.onerror=()=>{};
    req.onsuccess=()=>{
      const db=req.result;
      if(!db.objectStoreNames.contains('nodes')||!db.objectStoreNames.contains('meta')){db.close();return}
      let changed=false,reloaded=false;
      const tx=db.transaction(['nodes','meta'],'readwrite');
      const ns=tx.objectStore('nodes'),ms=tx.objectStore('meta');
      const nr=ns.getAll(),mr=ms.get('meta');
      let all=null,meta=null;
      function removeDivBlock(h,at){
        let p=at,depth=0,end=-1;
        while(p<h.length){
          const a=h.indexOf('<div',p),b=h.indexOf('</div>',p);
          if(a>=0&&(b<0||a<b)){depth++;const gt=h.indexOf('>',a);if(gt<0)break;p=gt+1}
          else if(b>=0){depth--;p=b+6;if(depth===0){end=p;break}}
          else break;
        }
        return end>at?h.slice(0,at)+h.slice(end):h;
      }
      function addOrReplace(h,k,v,marker){
        let i=h.indexOf('<h3 class="s '+k+'"'),start=i<0?0:i;
        let end=i<0?h.length:h.indexOf('<h3',i+5);if(end<0)end=h.length;
        const label='<p class="tlbl">📌 तालिम सामग्रीबाट थपिएको</p>';
        const labelAt=h.indexOf(label,start);
        if(labelAt>=0&&labelAt<end){
          const blockAt=h.lastIndexOf('<div class="tadd"',labelAt);
          if(blockAt>=start)h=removeDivBlock(h,blockAt);
        }
        if(h.includes(v))return h;
        const box='<div class="tadd" data-patch="'+marker+':'+k+'">'+label+v+'</div>';
        i=h.indexOf('<h3 class="s '+k+'"');
        if(k==='s6'||i<0)return h+box;
        let j=h.indexOf('<h3',i+5);if(j<0)return h+box;
        return h.slice(0,j)+box+h.slice(j);
      }
      function apply(){
        if(!all||meta===null)return;
        meta.packs=Array.isArray(meta.packs)?meta.packs:[];
        const byId={},parent={};all.forEach(n=>byId[n.id]=n);
        all.forEach(n=>(n.ch||[]).forEach(c=>parent[c]=n.id));
        function under(id,prefix){
          let x=parent[id],guard=0;
          while(x&&guard++<all.length){if(byId[x]&&String(byId[x].t||'').startsWith(prefix))return true;x=parent[x]}
          return false;
        }
        patches.forEach(pt=>{
          const marker=pt.key+'-refresh-v1';if(meta.packs.includes(marker))return;
          const n=all.find(x=>x.t&&x.t.startsWith(pt.find)&&x.h!=null&&under(x.id,pt.under));
          if(!n)return;
          let h=n.h;
          Object.entries(pt.sec).forEach(([k,v])=>{h=addOrReplace(h,k,v,marker)});
          if(h!==n.h){n.h=h;ns.put(n)}
          meta.packs.push(marker);changed=true;
        });
        if(changed){meta.edits=(meta.edits||0)+1;ms.put(meta,'meta')}
      }
      nr.onsuccess=()=>{all=nr.result;apply()};
      mr.onsuccess=()=>{meta=mr.result||{};apply()};
      tx.oncomplete=()=>{
        db.close();
        if(changed&&!reloaded){reloaded=true;setTimeout(()=>location.reload(),250)}
      };
      tx.onerror=()=>db.close();
    };
  }
  setTimeout(refreshFirstSectionPacks,1200);
})();

/* Load the one-time first-paper note migration without replacing the main dashboard. */
(()=>{const s=document.createElement('script');s.src='./upasachiv-note-integration.js?v=1';s.defer=true;document.head.appendChild(s)})();
