/* PSC Dashboard cloud sync v1.
 * Stores one private JSON snapshot per authenticated user and attachments in a private bucket.
 * Conflict policy is intentionally explicit: never silently overwrite the other device.
 */
(() => {
  'use strict';
  const CFG = window.PSC_SUPABASE_CONFIG || {};
  const ready = CFG.url && CFG.anonKey && !/YOUR_PROJECT|YOUR_SUPABASE/.test(CFG.url + CFG.anonKey);
  const style = `
  #psc-cloud{position:fixed;right:14px;bottom:14px;z-index:10020;font:14px/1.55 system-ui,sans-serif;color:#202033}
  #psc-cloud details{width:min(360px,calc(100vw - 28px));background:#fff;border:1px solid #d9d9e5;border-radius:14px;box-shadow:0 8px 32px #0002;overflow:hidden}
  #psc-cloud summary{cursor:pointer;padding:12px 15px;font-weight:800;background:#262a6b;color:white;list-style:none}
  #psc-cloud summary::-webkit-details-marker{display:none}#psc-cloud .body{padding:14px;display:grid;gap:9px}
  #psc-cloud input{width:100%;padding:10px;border:1px solid #c9c9d5;border-radius:8px;font:inherit}
  #psc-cloud button{border:0;border-radius:8px;padding:10px 12px;background:#262a6b;color:#fff;font-weight:700;cursor:pointer}
  #psc-cloud button.alt{background:#ececf4;color:#24243a}#psc-cloud button:disabled{opacity:.5;cursor:wait}
  #psc-cloud .row{display:flex;gap:8px;flex-wrap:wrap}#psc-cloud .row button{flex:1}
  #psc-cloud .status{background:#f4f4fa;border-radius:8px;padding:9px;color:#33334b;overflow-wrap:anywhere}
  #psc-cloud small{color:#5d5d70}#psc-cloud .danger{color:#9a2d24}#psc-cloud[hidden]{display:none}
  `;
  const css = document.createElement('style'); css.textContent = style; document.head.append(css);
  const studyLoader = document.createElement('script'); studyLoader.src = './upasachiv-study.js'; studyLoader.defer = true; document.head.append(studyLoader);
  const root = document.createElement('div'); root.id = 'psc-cloud';
  root.innerHTML = `<details><summary>☁️ Cloud Sync <span id="psc-cloud-dot">●</span></summary><div class="body">
    <div class="status" id="psc-cloud-status">${ready ? 'Supabase configuration भेटियो।' : 'पहिले public-config.js मा Supabase Project URL र anon key राख्नुहोस्।'}</div>
    <div id="psc-cloud-auth"><label for="psc-cloud-email"><b>आफ्नो इमेल</b></label><input id="psc-cloud-email" type="email" autocomplete="email" placeholder="name@example.com"><button id="psc-cloud-login">Login link पठाउनुहोस्</button><small>इमेलमा आएको सुरक्षित link खोलेर यही Dashboard मा फर्कनुहोस्।</small></div>
    <div class="row" id="psc-cloud-actions" hidden><button id="psc-cloud-sync">Sync जाँच</button><button id="psc-cloud-push" class="alt">यो उपकरण Cloud मा पठाउने</button></div>
    <div class="row" id="psc-cloud-restore-row" hidden><button id="psc-cloud-restore" class="alt">Cloud बाट Restore</button><button id="psc-cloud-out" class="alt">Logout</button></div>
    <small>सुरक्षा: यो App मा Supabase anon/publishable key मात्र राख्नुहोस्। service_role key नराख्नुहोस्।</small>
  </div></details>`;
  document.body.append(root);
  const $ = id => document.getElementById(id);
  const status = msg => { $('psc-cloud-status').textContent = msg; };
  let client = null, user = null, busy = false, localTimer = null;
  const setBusy = v => { busy = v; ['psc-cloud-login','psc-cloud-sync','psc-cloud-push','psc-cloud-restore','psc-cloud-out'].forEach(id => { const b=$(id); if(b)b.disabled=v; }); };
  const showAuth = signed => { $('psc-cloud-auth').hidden=signed; $('psc-cloud-actions').hidden=!signed; $('psc-cloud-restore-row').hidden=!signed; $('psc-cloud-dot').textContent=signed?'●':'○'; };
  if (!ready) { showAuth(false); return; }
  if (!window.supabase || !window.supabase.createClient) { status('Supabase SDK लोड भएन। इन्टरनेट जाँच्नुहोस्।'); return; }
  client = window.supabase.createClient(CFG.url, CFG.anonKey, { auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } });
  window.PSC_SUPABASE_CLIENT = client;
  const aiLoader = document.createElement('script'); aiLoader.src = './ai-assistant.js'; document.head.append(aiLoader);

  const openDB = () => new Promise((resolve,reject)=>{const r=indexedDB.open('mero-dashboard',3);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  const req = r => new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  async function localSnapshot(){
    const db=await openDB();
    const tx=db.transaction(['nodes','meta','days','kv','files'],'readonly');
    const [nodes,meta,days,kvKeys,kvVals,files]=await Promise.all([
      req(tx.objectStore('nodes').getAll()), req(tx.objectStore('meta').get('meta')),
      req(tx.objectStore('days').getAll()), req(tx.objectStore('kv').getAllKeys()),
      req(tx.objectStore('kv').getAll()), req(tx.objectStore('files').getAll())
    ]); db.close();
    const kv={}; kvKeys.forEach((k,i)=>kv[k]=kvVals[i]);
    return {schema_version:1, app:'mero-dashboard', type:'cloud-snapshot', captured_at:new Date().toISOString(), root:meta&&meta.root||'n1', meta:meta||{}, nodes, days, kv, files};
  }
  async function uploadSnapshot(){
    if(!user) throw new Error('पहिले Login गर्नुहोस्।');
    const snap=await localSnapshot();
    const fileMeta=[];
    for(const f of snap.files){
      if(!f.blob) continue;
      const path=`${user.id}/${encodeURIComponent(f.id)}-${encodeURIComponent(f.name).replace(/%/g,'_')}`;
      const {error}=await client.storage.from('psc-user-files').upload(path,f.blob,{upsert:true,contentType:f.type||'application/octet-stream'});
      if(error) throw error;
      fileMeta.push({id:f.id,node:f.node,name:f.name,type:f.type,size:f.size,added:f.added,storage_path:path});
    }
    snap.files=fileMeta;
    const {error}=await client.from('psc_user_snapshots').upsert({user_id:user.id,schema_version:1,payload:snap,updated_at:new Date().toISOString()},{onConflict:'user_id'});
    if(error) throw error;
    status('✓ यो उपकरणको डाटा Cloud मा सुरक्षित भयो ('+new Date().toLocaleString()+')');
  }
  async function cloudRecord(){
    const {data,error}=await client.from('psc_user_snapshots').select('payload,updated_at').eq('user_id',user.id).maybeSingle();
    if(error) throw error; return data;
  }
  async function restoreSnapshot(snap){
    if(!snap || snap.app!=='mero-dashboard' || !Array.isArray(snap.nodes) || !snap.meta) throw new Error('Cloud backup को ढाँचा मिलेन।');
    const db=await openDB();
    const fileRows=[];
    for(const f of (snap.files||[])){
      if(!f.storage_path) continue;
      const {data,error}=await client.storage.from('psc-user-files').download(f.storage_path);
      if(error) throw error;
      fileRows.push({...f,blob:data});
    }
    const tx=db.transaction(['nodes','meta','days','kv','files'],'readwrite');
    ['nodes','days','kv','files'].forEach(s=>tx.objectStore(s).clear());
    snap.nodes.forEach(n=>tx.objectStore('nodes').put(n));
    tx.objectStore('meta').put(snap.meta,'meta');
    (snap.days||[]).forEach(d=>tx.objectStore('days').put(d));
    Object.entries(snap.kv||{}).forEach(([k,v])=>tx.objectStore('kv').put(v,k));
    fileRows.forEach(f=>tx.objectStore('files').put(f));
    await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});
    db.close(); location.reload();
  }
  async function compare(){
    const rec=await cloudRecord();
    if(!rec){status('Cloud मा backup छैन। पहिलो पटक यो उपकरणको डाटा पठाउन सक्नुहुन्छ।');return;}
    const local=await localSnapshot();
    status('Cloud backup भेटियो: '+new Date(rec.updated_at).toLocaleString()+'। स्थानीय डाटा: '+local.nodes.length+' विषय। कुन संस्करण राख्ने भनेर आफैँ छान्नुहोस्।');
  }
  $('psc-cloud-login').onclick=async()=>{try{setBusy(true);const email=$('psc-cloud-email').value.trim();if(!email)throw new Error('इमेल लेख्नुहोस्।');const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname}});if(error)throw error;status('Login link इमेलमा पठाइयो। इमेल खोलेर link थिच्नुहोस्।')}catch(e){status('त्रुटि: '+e.message)}finally{setBusy(false)}};
  $('psc-cloud-sync').onclick=async()=>{try{setBusy(true);await compare()}catch(e){status('Sync जाँच असफल: '+e.message)}finally{setBusy(false)}};
  $('psc-cloud-push').onclick=async()=>{if(!confirm('यस उपकरणको हालको डाटाले Cloud backup बदल्नेछ। पहिले JSON Backup राख्नुभएको छ? अघि बढ्ने?'))return;try{setBusy(true);await uploadSnapshot()}catch(e){status('Upload असफल: '+e.message)}finally{setBusy(false)}};
  $('psc-cloud-restore').onclick=async()=>{if(!confirm('Cloud को backup ले यस उपकरणको हालको सबै स्थानीय डाटा बदल्नेछ। पहिले स्थानीय JSON Backup डाउनलोड गर्नुभएको छ?'))return;try{setBusy(true);const rec=await cloudRecord();if(!rec)throw new Error('Cloud backup भेटिएन।');await restoreSnapshot(rec.payload)}catch(e){status('Restore असफल: '+e.message);setBusy(false)}};
  $('psc-cloud-out').onclick=async()=>{await client.auth.signOut();user=null;showAuth(false);status('Logout भयो।')};
  client.auth.onAuthStateChange((_event,session)=>{user=session&&session.user||null;showAuth(!!user);if(user)status('Login भयो: '+user.email+'. Sync जाँच थिच्नुहोस्।')});
  client.auth.getSession().then(({data})=>{user=data.session&&data.session.user||null;showAuth(!!user);if(user)status('Login भयो: '+user.email+'. Sync जाँच थिच्नुहोस्।')});
  window.addEventListener('psc-local-change',()=>{if(!user||busy)return;clearTimeout(localTimer);localTimer=setTimeout(()=>status('स्थानीय डाटा परिवर्तन भयो। Sync जाँच गरेर सुरक्षित रूपमा Cloud मा पठाउनुहोस्।'),2500)});
})();
/* Load the one-time first-paper note migration after the dashboard has initialized. */
(()=>{const s=document.createElement('script');s.src='./upasachiv-note-integration.js?v=1';s.defer=true;document.head.appendChild(s)})();
