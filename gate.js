/* PSC Dashboard पासवर्ड ताल्चा
 * GATE_CODE खाली हुँदा ताल्चा बन्द रहन्छ (Dashboard सिधै खुल्छ)।
 * ताल्चा लगाउन: Dashboard को ठेगानाको अन्त्यमा ?gate=setup थपेर खोल्नुहोस्,
 * आफ्नो पासवर्ड हालेर बनेको कोड तलको '' भित्र राख्नुहोस्।
 * पासवर्ड आफैँ यहाँ कहिल्यै नलेख्नुहोस्। कोड मात्र राख्नुहोस्।
 * ध्यान: यो ताल्चाले साइट खोल्नेलाई मात्र रोक्छ; GitHub को कोडमा नोट अझै खुला रहन्छन्।
 */
const GATE_CODE = '';
(()=>{'use strict';
const OK_KEY='psc-gate-ok';
const setup=/[?&]gate=setup\b/.test(location.search);
if(!setup&&!GATE_CODE)return;
if(!setup&&localStorage.getItem(OK_KEY)===GATE_CODE)return;
async function derive(pw){
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('psc-dashboard-gate-v1'),iterations:250000,hash:'SHA-256'},key,256);
 return [...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
const st=document.createElement('style');
st.textContent=`html.psc-gated body>*:not(#psc-gate){visibility:hidden!important}
#psc-gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#262a6b;font:16px/1.5 "Mukta","Noto Sans Devanagari",system-ui,sans-serif;padding:16px}
#psc-gate form{background:#fff;color:#1d1b26;border-radius:14px;padding:22px;width:min(380px,100%);box-shadow:0 10px 40px #0005}
#psc-gate h2{margin:0 0 6px;font-size:20px}#psc-gate p{margin:6px 0;font-size:14px;color:#5b5868}
#psc-gate input{width:100%;box-sizing:border-box;font:inherit;padding:10px 12px;border:1px solid #c9c6d6;border-radius:8px;margin:8px 0}
#psc-gate button{width:100%;font-family:inherit;font-weight:700;font-size:16px;padding:10px;border:0;border-radius:8px;background:#262a6b;color:#fff;cursor:pointer}
#psc-gate .err{color:#b3261e;min-height:1.4em}#psc-gate textarea{width:100%;box-sizing:border-box;font:13px monospace;padding:8px;border-radius:8px;border:1px solid #c9c6d6;margin:6px 0}`;
document.head.append(st);
document.documentElement.classList.add('psc-gated');
function mount(html,onsubmit){
 const run=()=>{const g=document.createElement('div');g.id='psc-gate';g.innerHTML=html;document.body.append(g);
  const f=g.querySelector('form');f.onsubmit=e=>{e.preventDefault();onsubmit(g,f)};const i=g.querySelector('input');if(i)i.focus()};
 if(document.body)run();else document.addEventListener('DOMContentLoaded',run,{once:true});
}
function unlock(g){g.remove();document.documentElement.classList.remove('psc-gated')}
if(setup){
 mount(`<form autocomplete="off"><h2>🔐 पासवर्डको कोड बनाउने</h2><p>नयाँ पासवर्ड दुईपटक लेख्नुहोस्। पासवर्ड कतै पठाइँदैन, यही उपकरणमा कोड बन्छ।</p>
 <input type="password" name="a" placeholder="नयाँ पासवर्ड (कम्तीमा ८ अक्षर)" autocomplete="new-password"><input type="password" name="b" placeholder="फेरि उही पासवर्ड" autocomplete="new-password">
 <div class="err"></div><button>कोड बनाउनुहोस्</button><div class="out" hidden><p>यो कोड gate.js को GATE_CODE मा राख्नुहोस् (पासवर्ड होइन, कोड मात्र):</p><textarea rows="3" readonly></textarea><p>पासवर्ड नबिर्सनुहोस्। बिर्सिए GATE_CODE लाई '' बनाएर ताल्चा हटाउन सकिन्छ।</p></div>
 <p><a href="./" style="color:#2a6db5">← Dashboard मा फर्कनुहोस्</a></p></form>`,async(g,f)=>{
  const A=f.querySelector('[name=a]'),Bx=f.querySelector('[name=b]'),a=A.value,b=Bx.value,err=g.querySelector('.err');err.textContent='';
  if(a.length<8){err.textContent='पासवर्ड कम्तीमा ८ अक्षरको हुनुपर्छ।';return}
  if(a!==b){err.textContent='दुवै पासवर्ड मिलेनन्।';return}
  try{const code=await derive(a);A.value='';Bx.value='';const o=g.querySelector('.out');o.hidden=false;const t=o.querySelector('textarea');t.value=code;t.select()}
  catch(e){err.textContent='यो ब्राउजरमा कोड बन्न सकेन: '+e.message}
 });
 return;
}
mount(`<form><h2>🔒 मेरो ड्यासबोर्ड</h2><p>खोल्न पासवर्ड लेख्नुहोस्।</p><input type="password" name="p" placeholder="पासवर्ड" autocomplete="current-password"><div class="err"></div><button>खोल्नुहोस्</button></form>`,async(g,f)=>{
 const err=g.querySelector('.err'),P=f.querySelector('[name=p]');err.textContent='जाँच्दैछ…';
 try{const code=await derive(P.value);if(code===GATE_CODE){localStorage.setItem(OK_KEY,GATE_CODE);unlock(g)}else{err.textContent='पासवर्ड मिलेन।';P.value='';P.focus()}}
 catch(e){err.textContent='त्रुटि: '+e.message}
});
})();
