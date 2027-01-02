(function(){

const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,d=0)=>{const n=parseFloat(v);return isFinite(n)?n:d};
const r2=v=>Math.round(num(v)*100)/100;
const fmt=v=>r2(v).toLocaleString('en-US',{maximumFractionDigits:2});
const money=v=>`<bdi class="num">${fmt(v)}</bdi> <small>د.ج</small>`;
const fdate=d=>{if(!d)return '';const p=String(d).split('-');return p.length===3?`${p[2]}/${p[1]}/${p[0]}`:d};
const today=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const yearOf=d=>parseInt(String(d||'').slice(0,4),10)||0;
const KINDS={rehearsal:'تدريب',camp:'تربص',local:'حفلة محلية',travel:'حفلة سفرية'},TRAIN_K=['rehearsal','camp'],SHOW_K=['local','travel'],isTrain=k=>TRAIN_K.includes(k);
const STAT={present:'حاضر',late:'متأخر',excused:'غياب بعذر',absent:'غائب'};
const CATS0={camp:'تربص',trip:'رحلة',gear:'عتاد',other:'أخرى'},CATS={...CATS0};
function syncCats(){const c=cfg().expCats,src=c&&typeof c==='object'&&Object.keys(c).length?c:CATS0;for(const k of Object.keys(CATS))if(!(k in src))delete CATS[k];for(const k in src)CATS[k]=src[k]}
const TABS=[['home','الرئيسية'],['community','فضاء الأعضاء'],['soirees','السهرات'],['expenses','المصاريف'],['grant','المنحة'],['bank','البنك'],['attendance','الحضور'],['camp','التربصات'],['trips','الخرجات والسفريات'],['ann','الإعلانات'],['mc','المنشطون'],['analytics','التحليلات'],['members','الأعضاء'],['repertoire','المحفوظات'],['gear','العتاد'],['meetings','الجلسات'],['forms','الاستمارات'],['whatsapp','واتساب'],['archive','الأرشيف'],['io','استيراد وتصدير'],['settings','الإعدادات']];
const TGRP={home:'g1',community:'g1',soirees:'g2',attendance:'g2',camp:'g2',trips:'g2',ann:'g2',mc:'g2',repertoire:'g2',gear:'g2',expenses:'g3',grant:'g3',bank:'g3',analytics:'g3',members:'g4',meetings:'g4',forms:'g4',whatsapp:'g4',archive:'g4',io:'g4',settings:'g4'};
const TGN={g1:'عام',g2:'النشاط الفني',g3:'المالية',g4:'الإدارة والتواصل'};
let TGC={};try{TGC=JSON.parse(localStorage.getItem('tgc')||'{}')}catch(e){}
let TSEEN={};try{TSEEN=JSON.parse(localStorage.getItem('tseen')||'{}')}catch(e){}
const NEWTABS={camp:1,trips:1,mc:1,io:1,ann:1};
const TABFULL={home:'الرئيسية — ملخص اليوم',community:'فضاء الأعضاء — محادثات ومهامي',soirees:'السهرات والإيرادات',expenses:'المصاريف',grant:'المنحة السنوية',bank:'الرصيد البنكي',attendance:'الحضور والغياب',camp:'التربصات — برمجة التربص',trips:'الخرجات والسفريات التنزهية',ann:'الإعلانات',mc:'المنشطون — الكلمات والأدبيات',analytics:'القراءات التحليلية',members:'الأعضاء',repertoire:'المحفوظات والأناشيد',gear:'العتاد والعُهَد',meetings:'جلسات المكتب والجمعية',forms:'استمارات أصحاب السهرات',whatsapp:'إشعارات واتساب',archive:'الأرشيف',io:'استيراد وتصدير — ملفات Excel وPDF',settings:'الإعدادات'};
const ICONS={
 community:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
 home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 soirees:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
 expenses:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
 grant:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>',
 bank:'<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
 attendance:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',
 members:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.7 0 4.5 1.8 4.5 5"/>',
 repertoire:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 ann:'<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
 io:'<path d="M7 4v12M3 12l4 4 4-4"/><path d="M17 20V8M13 12l4-4 4 4"/>',
 mc:'<path d="M3 10v4h4l8 4V6L7 10z"/><path d="M18 9a4 4 0 0 1 0 6"/><path d="M6 14l1 5h2l-1-5"/>',
 trips:'<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M3 11h18M7 17v3M17 17v3"/><circle cx="7.5" cy="14" r=".7"/><circle cx="16.5" cy="14" r=".7"/>',
 camp:'<path d="M2 20 12 4l10 16z"/><path d="M12 4v16M8.5 20 12 13l3.5 7"/>',
 gear:'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M8 8V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3M3 13h18"/>',
 meetings:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/>',
 forms:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
 whatsapp:'<path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3 21l1.6-5.4A8.5 8.5 0 1 1 21 12z"/><path d="M9 9c0 3 3 6 6 6l1.2-1.4-2-1-1 .8c-.9-.4-1.700-1.200-2.100-2.100l.8-1-1-2z"/>',
 analytics:'<path d="M3 3v18h18"/><path d="M8 16v-4M13 16V8M18 16v-7"/>',
 archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'};
const TC={home:'#4f46e5',community:'#0e9f8e',soirees:'#6250d6',expenses:'#e0561f',grant:'#c98500',bank:'#2a78d6',attendance:'#159a69',camp:'#a16207',trips:'#0a8a8f',ann:'#c2410c',mc:'#b7791f',analytics:'#d23b3a',members:'#d6538c',whatsapp:'#1fa855',forms:'#0e9aa7',meetings:'#8a5cd6',repertoire:'#c2410c',gear:'#0e7490',archive:'#5f6f8a',io:'#2f7d6d',settings:'#0f8b8d'};
const SOSUB=['so_requests','so_planning','so_appointments','so_execution'];
const SECS=[...SOSUB,'expenses','grant','bank','attendance','camp','trips','ann','mc','analytics','members','repertoire','gear','meetings','forms','archive'];
const so=n=>Object.fromEntries(SOSUB.map(k=>[k,n]));
const SECNAME={so_requests:'السهرات — الطلبات',so_planning:'السهرات — التخطيط',so_appointments:'السهرات — المواعيد',so_execution:'السهرات — التنفيذ'};
const secName=k=>SECNAME[k]||TABFULL[k]||k;
const permLvl=(p,sec)=>{p=p||{};if(sec==='soirees')return Math.max(...SOSUB.map(k=>permLvl(p,k)));if(SOSUB.includes(sec)&&p[sec]===undefined)return num(p.soirees);if((sec==='camp'||sec==='trips')&&p[sec]===undefined)return num(p.attendance);if(sec==='ann'&&p.ann===undefined)return num(p.members);if(sec==='mc'&&p.mc===undefined)return permLvl(p,'soirees');return num(p[sec])};
const mkp=o=>Object.fromEntries(SECS.map(k=>[k,o[k]||0]));
const PRESETS={
 admin:{perms:mkp(Object.fromEntries(SECS.map(k=>[k,2]))),flags:{fin:1,exp:1,imp:1,del:1,arc:1,cats:1,gcat:1,wa:1}},
 treasurer:{perms:mkp({...so(2),expenses:2,grant:2,bank:1,attendance:1,camp:1,analytics:1,members:1,meetings:2,repertoire:1,gear:2,forms:2,archive:1}),flags:{fin:1,exp:1,imp:1,del:1,arc:1,cats:1,gcat:1,wa:1}},
 bank:{perms:mkp({...so(1),expenses:1,grant:1,bank:2,attendance:1,analytics:1,repertoire:1,gear:1,archive:1}),flags:{fin:1,exp:1,imp:1,del:0,arc:1}},
 attendance:{perms:mkp({attendance:2,camp:2,members:1,meetings:2,repertoire:2,gear:1,forms:1,analytics:1,archive:1}),flags:{exp:1,imp:1,del:1,arc:1,wa:1}},
 member:{perms:mkp({...so(1),expenses:1,grant:1,bank:1,attendance:1,camp:1,analytics:1,members:1,meetings:1,repertoire:1,gear:1,archive:1}),flags:{exp:1,imp:0,del:0,arc:0}}};
const ROLES={admin:'المدير',treasurer:'أمين المال',bank:'مسؤول الرصيد البنكي',attendance:'مسؤول الحضور',member:'عضو (قراءة فقط)',custom:'صلاحيات مخصّصة'};
const DEF_ROLES=['treasurer','bank','attendance','member'].map(k=>({id:k,name:ROLES[k],perms:PRESETS[k].perms,flags:PRESETS[k].flags}));
const roleList=()=>[{id:'admin',name:'المدير',perms:PRESETS.admin.perms,flags:PRESETS.admin.flags,fixed:true},...(Array.isArray(cfg().roles)?cfg().roles:DEF_ROLES)];
const roleName=id=>{const r=roleList().find(x=>x.id===id);return r?r.name:(id==='custom'?'صلاحيات مخصّصة':(id||''))};
const LV={0:'لا يظهر',1:'عرض فقط',2:'عرض وتعديل'};
const FLAGS={exp:'التصدير',imp:'الاستيراد',del:'الحذف',arc:'الحفظ في الأرشيف',cats:'تحرير فئات المصاريف',gcat:'تحرير فئات العتاد وقطعها',wa:'الإرسال عبر واتساب',sort:'ترتيب الأعضاء',tabs:'ترتيب التبويبات',brand:'تغيير اسم المنصة وعنوانها',codes:'توليد رموز دخول الأعضاء (فضاء الأعضاء)',groups:'إنشاء مجموعات المحادثة وتغيير عناوينها',fin:'رؤية الإحصاءات المالية (الصندوق والإيرادات والمصاريف والرصيد)'};
const CATM={primary:'أساسي',secondary:'ثانوي',external:'خارجي'};
const COLS=['members','events','att','soirees','expenses','bank','grantpay','users','archive','pools','meetings','repertoire','gear','tasks','watpl','hosts','hreq','mmsg','camps','trips','mctx','ann'];
const DATA_COLS=COLS.filter(c=>c!=='users');
const S={members:[],events:[],att:[],soirees:[],expenses:[],bank:[],grantpay:[],users:[],archive:[],pools:[],meetings:[],repertoire:[],gear:[],tasks:[],watpl:[],hosts:[],hreq:[],camps:[],trips:[],ann:[],mctx:[],settings:{},mgrs:[]};
const DEF={name:'',fundPct:10,weights:{rehearsal:1,camp:2,local:2,travel:3},factors:{present:1,late:.5,excused:.75,absent:0},threshold:50,pools:{}};
let db=null,dls=null,BOOT=null,verCur=0,pollT=0,perms={edit:false,bank:false,admin:false,del:false,known:false},adminLvl=false,archFilter='all',logoDraft,fails=0,lockUntil=0,auth=null,landSig='',IMP=null;
let tab=(location.hash||'').slice(1),year=new Date().getFullYear(),selEv=null,CM={ch:'g',users:[],msgs:[],groups:[],can:false,ver:0,me:'',admin:false,view:'chat',conv:false,draft:'',mine:null,unread:0,err:''},landReg=false,attSub='train',mtSub='office',homeSeen=0,expFilter='all',ready=0,loadErr=false;
const names={},pending=new Set();
if(!TABS.some(t=>t[0]===tab))tab='soirees';
let WIN=TABS.some(t=>t[0]===(location.hash||'').slice(1)),winPrev=false;
{const rs=history.replaceState.bind(history);history.replaceState=function(st,ti,u){if(typeof u==='string'&&u.charAt(0)==='#'&&TABS.some(t=>t[0]===u.slice(1)))WIN=true;return rs(st,ti,u)}}
function winClose(){try{history.replaceState(null,'','#')}catch(e){}WIN=false;render()}

const cfg=()=>{const s=S.settings||{};return{...DEF,...s,logo:s.logo||'logo.png?v=4',weights:{...DEF.weights,...s.weights},factors:{...DEF.factors,...s.factors},pools:{...(s.pools||{})}}};
/* ---------- الاتصال بخادم Supabase ---------- */
const GS=null,API_URL=(window.TROUPE&&TROUPE.apiUrl)||'';
let SYN=0,synT=0;
function syncSet(k,t){const d=document.getElementById('syncDot'),x=document.getElementById('syncTxt');if(!d)return;d.className='dot'+(k?' '+k:'');x.textContent=t}
function srv(fn,...a){const quiet=fn==='pull'||fn==='chatPull'||fn==='ping'||fn==='annList';if(!quiet){SYN++;clearTimeout(synT);syncSet('busy','جارٍ الحفظ…')}
  const p=Promise.resolve(srv0(fn,...a));
  if(!quiet)p.then(()=>{if(--SYN<=0){SYN=0;syncSet('','تم الحفظ');synT=setTimeout(()=>syncSet('','جاهز'),2500)}},()=>{if(--SYN<=0)SYN=0;syncSet('err','تعذّر الاتصال');synT=setTimeout(()=>syncSet('','جاهز'),5000)});
  return p}
async function srv0(fn,...a){
  let res;
  try{res=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fn,args:a})})}
  catch(e){throw new Error('تعذّر الاتصال بالخادم. تحقق من الإنترنت.')}
  let j=null;try{j=await res.json()}catch(e){}
  if(!res.ok)throw new Error((j&&j.error)||('خطأ في الخادم ('+res.status+')'));
  return j}

const newUid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const parsePath=p=>{const i=p.indexOf('/');return[p.slice(0,i),p.slice(i+1)]};
function localApply(o,p,d){const[c,id]=parsePath(p);
  if(c==='settings'){S.settings=o==='delete'?{}:o==='set'?{...d}:{...S.settings,...d};return}
  if(c==='users'||!S[c])return;const a=S[c],i=a.findIndex(x=>x.id===id);
  if(o==='delete'){if(i>=0)a.splice(i,1);return}
  const nv=o==='set'?{id,...d}:{...(i>=0?a[i]:{}),id,...d};if(i>=0)a[i]=nv;else a.push(nv)}
let inflight=0,wseq=0,wq=Promise.resolve(),rt=0;
async function send(ops){
  if(!auth)throw new Error('انتهت الجلسة');
  ops.forEach(([o,p,d])=>localApply(o,p,d));render();
  wseq++;inflight++;
  const job=wq.then(()=>srv('write',auth.token,ops));wq=job.catch(()=>{});
  let r_=null;try{const r=await job;r_=r;if(r&&r.ok===false)throw new Error(r.msg||'ليس لديك صلاحية.');if(r&&r.ver)verCur=r.ver}
  catch(e){inflight--;HAVE={};clearTimeout(rt);rt=setTimeout(()=>pull(true),300);throw e}
  if(auth&&r_&&r_.st&&r_.pv)for(const c in r_.st){if(c==='users')delete HAVE.users;else if(HAVE[c]===r_.pv[c])HAVE[c]=r_.st[c]}
  inflight--;clearTimeout(rt);rt=setTimeout(()=>{if(!inflight)pull(true)},900)}
db={doc:p=>({set:d=>send([['set',p,d]]),update:d=>send([['update',p,d]]),delete:()=>send([['delete',p]])}),
  collection:c=>({doc:()=>({id:newUid()}),add:d=>send([['set',c+'/'+newUid(),d]])}),batch:ops=>ops.length?send(ops):Promise.resolve()};
dls={async save({filename,data}){const ty=/\.pdf$/i.test(filename)?'application/pdf':/\.docx$/i.test(filename)?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const blob=data instanceof Blob?data:new Blob([data],{type:ty}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=filename;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000)}};
let HAVE={},pSig='',dirtyR=false;
const typing=()=>{const ae=document.activeElement;return !!(ae&&((ae.tagName==='INPUT'&&!/checkbox|radio|button/.test(ae.type))||/SELECT|TEXTAREA/.test(ae.tagName)))};
async function pull(force){if(!auth)return;
  try{const my=wseq,r=await srv('pull',auth.token,force?0:verCur,HAVE);if(my!==wseq||inflight>0)return;
    if(r.auth===false){stopSync();auth=null;clearAuth();landSig='';toast('انتهت الجلسة، سجّل الدخول من جديد');render();return}
    if(r.same){if(dirtyR&&!typing()){dirtyR=false;render()}return}
    verCur=r.ver;let ch=!r.st;
    for(const c of COLS){if(r.st){if(c in r.data){S[c]=r.data[c];HAVE[c]=r.st[c];ch=true}}else S[c]=r.data[c]||[]}
    S.settings=r.settings||{};const sg=JSON.stringify([r.settings,r.mgrs,r.me]);if(sg!==pSig){pSig=sg;ch=true}
    if(BOOT){BOOT.name=S.settings.name||'';BOOT.logo=S.settings.logo||'logo.png?v=4'}
    S.mgrs=r.mgrs||[];if(auth.kind==='user')auth.user=r.me;ready=COLS.length+1;
    PFAIL=0;if(ch||dirtyR){if(typing())dirtyR=true;else{dirtyR=false;render()}}}
  catch(e){PFAIL++;if(PFAIL===3)toast('تعذّر الاتصال بالخادم. تُعاد المحاولة تلقائيًا، وتأكد من الإنترنت قبل إدخال بيانات جديدة.')}}
let PFAIL=0;
function stopSync(){clearInterval(pollT);pollT=0}
/* زر الخروج بضغطة واحدة حتى لو كانت نافذة مفتوحة تغطيه */
document.addEventListener('click',e=>{try{if(!document.body.classList.contains('win')||!e.target||e.target.id!=='wback')return;const b=document.getElementById('outbtn');if(!b)return;const r=b.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){e.stopPropagation();b.click()}}catch(_){}},true);
let RT=null,RTT=0;
function rtStart(){
  if(RT||!window.TROUPE||!TROUPE.supabaseUrl||!TROUPE.anonKey)return;
  const go=()=>{try{
    const cl=window.supabase.createClient(TROUPE.supabaseUrl,TROUPE.anonKey,{auth:{persistSession:false,autoRefreshToken:false}});
    RT=cl.channel('troupe-meta').on('postgres_changes',{event:'*',schema:'public',table:'meta'},()=>{clearTimeout(RTT);RTT=setTimeout(()=>{if(auth&&!document.hidden){pull();cmPoll(false)}},250)}).subscribe(st=>{RTOK=(st==='SUBSCRIBED')});
  }catch(e){RT=null}};
  if(window.supabase)return go();
  const sc=document.createElement('script');sc.src='vendor/supabase.js';sc.onload=go;sc.onerror=()=>{};document.head.appendChild(sc)}
let RTOK=false,PN=0;
async function startSync(){stopSync();verCur=0;HAVE={};pSig='';await pull(true);rtStart();pollT=setInterval(()=>{PN++;if(!document.hidden&&(!RTOK||PN%4===0))pull()},30000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&auth&&pollT)pull()});
function resetUI(){
  try{const m=document.getElementById('modal');if(m){m.hidden=true;const sh=m.querySelector('.sheet');if(sh)sh.remove()}}catch(e){}
  try{document.querySelectorAll('#bakbar,.sysbar').forEach(x=>x.remove());const tt=document.querySelector('#toast span');if(tt){tt.textContent='';tt.classList.remove('on')}}catch(e){}
  try{WIN=false;tab='home';homeSeen=0;selEv=null;attDrafts={};campSel='';campV='';tripSel='';tripV='prog';soTab='requests';waSo='';waCamp=''}catch(e){}
  try{for(const k of Object.keys(CD))delete CD[k]}catch(e){}
  try{MS={view:'chats',q:'',up:'',prof:null,pr:0,pph:undefined}}catch(e){}
  try{document.body.classList.remove('win');history.replaceState(null,'',location.pathname+location.search.replace(/[?&](go|item|ch)=[^&]*/g,'').replace(/^&/,'?'))}catch(e){}
  try{const V=document.getElementById('view');if(V)V.innerHTML='';const L=document.getElementById('launch');if(L){L.innerHTML='';delete L.dataset.h}}catch(e){}
}
function wipe(){HAVE={};pSig='';for(const c of COLS)S[c]=[];S.settings=BOOT?{name:BOOT.name,logo:BOOT.logo}:{};S.mgrs=[]}
const SESS=(()=>{try{sessionStorage.removeItem('troupe_auth');return localStorage}catch(e){return null}})();
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
const unhex=h=>new Uint8Array((h.match(/../g)||[]).map(x=>parseInt(x,16)));
async function derive(code,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations:150000},k,256)))}
const genPin=()=>String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
const officeOK=()=>{if(isAdminU())return true;const u=curUser(),m=u&&u.mid&&S.members.find(x=>x.id===u.mid);return !!(m&&m.office===true&&m.active!==false)};
const curUser=()=>auth&&auth.kind==='user'&&auth.user&&auth.user.active!==false?auth.user:null;
const isAdminU=()=>!!auth&&(auth.kind==='owner'||(!!curUser()&&curUser().role==='admin'));
const lvl=sec=>{if(!auth)return 0;if(sec==='home'||sec==='community')return 1;if(sec==='io')return (flag('exp')||flag('imp'))?1:0;if(sec==='whatsapp')return flag('wa')&&lvl('members')>=1?1:0;if(isAdminU())return 2;const u=curUser();return u?permLvl(u.perms,sec):0};
const flag=f=>{if(isAdminU())return true;const u=curUser();return !!(u&&u.flags&&u.flags[f])};
const can=a=>lvl(a)>=2;
const curName=()=>auth?(auth.kind==='owner'?'المالك':(curUser()?curUser().name:'')):'';
const roleLabel=()=>auth?(auth.kind==='owner'?'المدير (المالك)':roleName((curUser()||{}).role)):'';
function computePerms(){perms.admin=isAdminU();perms.edit=(tab==='soirees'?lvl('so_'+soTab):lvl(tab))>=2;perms.bank=lvl('bank')>=2;perms.del=perms.edit&&flag('del');perms.known=true}
const saveAuth=()=>{try{SESS&&SESS.setItem('troupe_auth',JSON.stringify({kind:auth.kind,token:auth.token}))}catch(e){}};
const clearAuth=()=>{try{SESS&&SESS.removeItem('troupe_auth')}catch(e){}};
async function restoreAuth(){let a=null;try{a=JSON.parse(SESS&&SESS.getItem('troupe_auth')||'null')}catch(e){}
  if(!a||!a.token)return;try{const r=await srv('whoami',a.token);if(r&&r.ok){auth={kind:r.kind,token:a.token,user:r.user};landSig='';await startSync()}else clearAuth()}catch(e){}}
const poolDoc=y=>S.pools.find(x=>x.id===String(y))||{};
const thOf=y=>{const d=poolDoc(y);return d.threshold!=null&&d.threshold!==''?num(d.threshold):cfg().threshold};
const poolOf=y=>{const p=S.pools.find(x=>x.id===String(y));return p?num(p.amount):0};
const stamp=ms=>{const d=new Date(num(ms)),p=n=>String(n).padStart(2,'0');return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`};
const memName=id=>{const m=S.members.find(x=>x.id===id);return m?m.name:'عضو محذوف'};
const activeMembers=()=>S.members.filter(m=>m.active!==false);
const coreMembers=()=>S.members.filter(m=>m.active!==false&&m.cat!=='external');
const byDateDesc=(a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.id).localeCompare(String(a.id));
const toast=(t,act)=>{let e=$('#toast span');if(!e){let b=document.getElementById('toast');if(!b){b=document.createElement('div');b.id='toast';b.setAttribute('aria-live','polite');document.body.appendChild(b)}b.innerHTML='<span></span>';e=b.firstChild}e.textContent=t;if(act){const u=document.createElement('button');u.type='button';u.className='tundo';u.textContent=act.label;u.onclick=()=>{e.classList.remove('on');act.fn()};e.appendChild(u)}e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),act?6500:2200)};

/* ---------- حسابات ---------- */
function soireeParts(s){if(s.amts){const net=r2(Object.values(s.amts).reduce((a,b)=>a+num(b),0));return{fund:r2(num(s.amount)-net),net}}const fund=r2(num(s.amount)*num(s.fundPct)/100);return{fund,net:r2(num(s.amount)-fund)}}
const DS=()=>S.soirees.filter(s=>(s.st||'done')==='done');
const memberAmt=(s,k)=>s.amts?num(s.amts[k]):soireeParts(s).net*num((s.dist||{})[k])/100;
function memberSoireeTotals(y,from,to){const t={};for(const s of DS()){if(from?!(s.date>=from&&s.date<=to):yearOf(s.date)!==y)continue;for(const k of Object.keys(s.dist||s.amts||{})){t[k]=t[k]||{sum:0,n:0};t[k].sum+=memberAmt(s,k);t[k].n++}}return t}

const WILAYAS=[[1,'أدرار',27.87,-0.29],[2,'الشلف',36.16,1.33],[3,'الأغواط',33.80,2.88],[4,'أم البواقي',35.88,7.11],[5,'باتنة',35.56,6.17],[6,'بجاية',36.75,5.06],[7,'بسكرة',34.85,5.73],[8,'بشار',31.62,-2.22],[9,'البليدة',36.47,2.83],[10,'البويرة',36.37,3.90],[11,'تمنراست',22.79,5.52],[12,'تبسة',35.40,8.12],[13,'تلمسان',34.88,-1.32],[14,'تيارت',35.37,1.32],[15,'تيزي وزو',36.72,4.05],[16,'الجزائر',36.75,3.06],[17,'الجلفة',34.67,3.25],[18,'جيجل',36.82,5.77],[19,'سطيف',36.19,5.41],[20,'سعيدة',34.83,0.15],[21,'سكيكدة',36.88,6.91],[22,'سيدي بلعباس',35.19,-0.63],[23,'عنابة',36.90,7.77],[24,'قالمة',36.46,7.43],[25,'قسنطينة',36.37,6.61],[26,'المدية',36.27,2.75],[27,'مستغانم',35.93,0.09],[28,'المسيلة',35.70,4.54],[29,'معسكر',35.40,0.14],[30,'ورقلة',31.95,5.32],[31,'وهران',35.70,-0.63],[32,'البيض',33.68,1.02],[33,'إليزي',26.51,8.48],[34,'برج بوعريريج',36.07,4.76],[35,'بومرداس',36.76,3.48],[36,'الطارف',36.77,8.31],[37,'تندوف',27.67,-8.15],[38,'تيسمسيلت',35.61,1.81],[39,'الوادي',33.37,6.87],[40,'خنشلة',35.43,7.14],[41,'سوق أهراس',36.29,7.95],[42,'تيبازة',36.59,2.45],[43,'ميلة',36.45,6.26],[44,'عين الدفلى',36.26,2.22],[45,'النعامة',33.27,-0.31],[46,'عين تموشنت',35.30,-1.14],[47,'غرداية',32.49,3.67],[48,'غليزان',35.74,0.56],[49,'تيميمون',29.26,0.23],[50,'برج باجي مختار',21.33,0.95],[51,'أولاد جلال',34.43,5.07],[52,'بني عباس',30.13,-2.17],[53,'عين صالح',27.20,2.48],[54,'عين قزام',19.57,5.77],[55,'تقرت',33.10,6.07],[56,'جانت',24.55,9.48],[57,'المغير',33.95,5.92],[58,'المنيعة',30.58,2.88]];
const PRAYERS={fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
/* حساب المواقيت بمعايير وزارة الشؤون الدينية والأوقاف الجزائرية: الفجر ١٨° والعشاء ١٧°، التوقيت UTC+1 */
function prayTimes(date,lat,lng,tz=1){
  const R=Math.PI/180,sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),tan=x=>Math.tan(x*R),asin=x=>Math.asin(x)/R,acos=x=>Math.acos(x)/R,atan2=(y,x)=>Math.atan2(y,x)/R,acot=x=>Math.atan(1/x)/R;
  const fa=a=>{a=a-360*Math.floor(a/360);return a<0?a+360:a},fh=h=>h-24*Math.floor(h/24);
  const [Y,M,D]=String(date).split('-').map(Number);if(!Y||!M||!D)return{};
  let y=Y,m=M;if(m<=2){y-=1;m+=12}
  const A=Math.floor(y/100),B=2-A+Math.floor(A/4),jd=Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+D+B-1524.5-lng/360;
  const sp=j=>{const d=j-2451545,g=fa(357.529+.98560028*d),q=fa(280.459+.98564736*d),L=fa(q+1.915*sin(g)+.02*sin(2*g)),e=23.439-3.6e-7*d,RA=fh(atan2(cos(e)*sin(L),cos(L))/15);return{decl:asin(sin(e)*sin(L)),eq:q/15-RA}};
  const mid=t=>fh(12-sp(jd+t).eq);
  const ang=(a,t,ccw)=>{const dc=sp(jd+t).decl,x=(-sin(a)-sin(dc)*sin(lat))/(cos(dc)*cos(lat));if(Math.abs(x)>1)return NaN;const h=acos(x)/15;return mid(t)+(ccw?-h:h)};
  const asrT=t=>{const dc=sp(jd+t).decl;return ang(-acot(1+tan(Math.abs(lat-dc))),t,false)};
  let T={fajr:5,dhuhr:12,asr:13,maghrib:18,isha:18};for(const k in T)T[k]/=24;
  for(let i=0;i<2;i++)T={fajr:ang(18,T.fajr,true)/24,dhuhr:mid(T.dhuhr)/24,asr:asrT(T.asr)/24,maghrib:ang(.833,T.maghrib,false)/24,isha:ang(17,T.isha,false)/24};
  const out={};for(const k in T){const h=T[k]*24+tz-lng/15;out[k]=isNaN(h)?null:Math.round(fh(h)*60)}
  return out}
const hmOf=mn=>{mn=((Math.round(mn)%1440)+1440)%1440;return String(Math.floor(mn/60)).padStart(2,'0')+':'+String(mn%60).padStart(2,'0')};
const wilOf=id=>WILAYAS.find(w=>String(w[0])===String(id))||WILAYAS[46];
const addDaysStr=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const remDays=()=>Math.max(0,Math.min(14,Math.round(num(cfg().remDays==null||cfg().remDays===''?2:cfg().remDays))));
function evTimeCalc(date,wil,pr,pm){const w=wilOf(wil),t=prayTimes(date,w[2],w[3],1);if(t[pr]==null)return null;return{adhan:hmOf(t[pr]),start:hmOf(t[pr]+num(pm)),all:t}}
function remDue(){const t=today(),end=addDaysStr(t,remDays());return S.events.filter(e=>e.remind===true&&!e.remSent&&e.date>=t&&e.date<=end).sort((a,b)=>String(a.date).localeCompare(String(b.date)))}
const DEF_REM='السلام عليكم ورحمة الله {الاسم} \u{1F319}\n\n\u{1F399}\u{FE0F} تذكير من {الفرقة}\n\u{1F4CC} {العنوان}\n\u{1F4C5} {التاريخ}\n\u{23F0} الساعة: {الساعة}\n\u{1F4CD} المكان: {المكان}\n\n\u{2705} نرجو الحضور في الموعد.\nجزاكم الله خيرًا \u{1F932}';
const MSORTS=[['name','أبجدية الاسم'],['role','الدور (الصفة)'],['rate','الالتزام (الأعلى أولًا)'],['cat','الصنف: أساسي ثم ثانوي ثم خارجي']],CATO={primary:0,secondary:1,external:2};
function sortedMembers(list){const k=cfg().memSort||'name',nm=(a,b)=>String(a.name).localeCompare(String(b.name),'ar'),act=(a,b)=>(a.active===false)-(b.active===false);let rt={};
  if(k==='rate')attStats(year).rows.forEach(r=>{rt[r.m.id]=r.rate});
  return[...list].sort((a,b)=>act(a,b)||(k==='role'?((!a.role)-(!b.role))||String(a.role||'').localeCompare(String(b.role||''),'ar')||nm(a,b):k==='rate'?((rt[b.id]==null?-1:rt[b.id])-(rt[a.id]==null?-1:rt[a.id]))||nm(a,b):k==='cat'?(CATO[a.cat||'primary']-CATO[b.cat||'primary'])||nm(a,b):nm(a,b)))}
const orderTabs=v=>{const o=cfg().tabOrder;if(!Array.isArray(o)||!o.length)return v;const ix=id=>{const i=o.indexOf(id);return i<0?999:i};return[...v].sort((a,b)=>ix(a[0])-ix(b[0]))};
let TO=[],TO0=new Set();
function toDraw(){const c=$('#to_list');if(c)c.innerHTML=TO.map((id,i)=>`<div class="todo" style="padding:6px 0"><span><bdi class="num">${i+1}</bdi>. ${esc(TABFULL[id].split(' — ')[0])}</span><span class="rowact"><button class="btn ghost sm" type="button" data-act="tomv" data-id="${i}" data-d="-1" ${i?'':'disabled'} aria-label="تقديم">↑</button><button class="btn ghost sm" type="button" data-act="tomv" data-id="${i}" data-d="1" ${i<TO.length-1?'':'disabled'} aria-label="تأخير">↓</button></span></div>`).join('')}
function brandModal(){const c=cfg();
  openModal({title:'اسم المنصة وعنوانها',label:'حفظ',html:`${fld('عنوان المنصة (الكبير في أعلى الصفحة)','b_t','text',c.appTitle||'','placeholder="دفتر الفرقة"')}${fld('العنوان الفرعي (السطر الصغير فوقه)','b_s','text',c.appSub||'','placeholder="التسيير المالي للفرقة الإنشادية"')}<p class="hint">اتركهما فارغين للعودة إلى النص الافتراضي. يظهر الاسمان في الواجهة وصفحة الدخول.</p>`,
  save:async()=>{if(await wr(()=>db.doc('settings/main').update({appTitle:v('b_t'),appSub:v('b_s')}))){closeModal();toast('حُفظ')}}})}
function tabOrderModal(){const vis=orderTabs(TABS.filter(t=>lvl(t[0])>=1)).map(t=>t[0]);TO=[...vis];TO0=new Set(vis);
  openModal({title:'ترتيب التبويبات',label:'حفظ الترتيب',html:'<p class="hint" style="margin-top:0">حرّك التبويب بالأسهم. يظهر الترتيب نفسه لكل من يرى هذه التبويبات.</p><div id="to_list"></div><button class="btn ghost sm" type="button" data-act="toreset" style="margin-top:8px">الترتيب الافتراضي</button>',onOpen:toDraw,
  save:async()=>{const cur=orderTabs(TABS).map(t=>t[0]),q=[...TO],full=cur.map(id=>TO0.has(id)?q.shift():id);if(await wr(()=>db.doc('settings/main').update({tabOrder:full})))closeModal()}})}
function attStats(y,from,to){
  const cf=cfg(),rec=new Set(S.att.map(a=>a.eventId)),am={},mm={};
  for(const a of S.att){am[a.eventId+'_'+a.memberId]=a.status;mm[a.eventId+'_'+a.memberId]=num(a.mins)}
  const evs=S.events.filter(e=>(from?(e.date>=from&&e.date<=to):yearOf(e.date)===y)&&rec.has(e.id));
  const withRec=new Set(S.att.filter(a=>evs.some(e=>e.id===a.eventId)).map(a=>a.memberId));
  const list=S.members.filter(m=>(m.active!==false&&m.cat!=='external')||withRec.has(m.id));
  const rows=list.map(m=>{
    const by={};for(const k in KINDS)by[k]={present:0,late:0,excused:0,absent:0,total:0};
    let pts=0,max=0,mins=0;
    for(const e of evs){if(m.cat==='external'&&!am[e.id+'_'+m.id])continue;const st=am[e.id+'_'+m.id]||'absent',w=num(cf.weights[e.kind],1),k=KINDS[e.kind]?e.kind:'rehearsal';
      by[k][st]++;by[k].total++;if(st==='late')mins+=mm[e.id+'_'+m.id]||0;pts+=w*num(cf.factors[st]);max+=w}
    const tot=n=>Object.values(by).reduce((a,b)=>a+b[n],0);
    return{m,by,pts,max,mins,rate:max?pts/max*100:null,late:tot('late'),absent:tot('absent'),excused:tot('excused'),present:tot('present')}});
  return{rows,evs}}
function grantRows(y){
  const cf=cfg(),st0=attStats(y),rows=st0.rows.filter(r=>r.m.cat!=='external'),evs=st0.evs,pool=poolOf(y);
  const pd=poolDoc(y),actives=rows.filter(r=>r.m.active!==false),auto=actives.length?pool/actives.length:0,base=num(pd.base)>0?num(pd.base):auto,th=pd.threshold!=null&&pd.threshold!==''?num(pd.threshold):cf.threshold;
  return{rows:rows.map(r=>({...r,base,amount:r.m.active!==false&&r.rate!=null&&r.rate>=th?r2(base*r.rate/100):0})),pool,base,auto,th,manualBase:num(pd.base)>0,manualTh:pd.threshold!=null&&pd.threshold!=='',evs}}
const cashOut=()=>r2(S.bank.filter(t=>t.type==='withdraw').reduce((a,t)=>a+num(t.amount),0)),cashAvail=()=>r2(cashOut()-S.expenses.reduce((a,x)=>a+num(x.amount),0)),soDep=id=>r2(S.bank.filter(t=>t.type==='deposit'&&t.sid===id).reduce((a,t)=>a+num(t.amount),0));
function bankLedger(){const l=[...S.bank].sort((a,b)=>String(a.date).localeCompare(String(b.date))||num(a.createdAt)-num(b.createdAt));let bal=0;
  for(const t of l){bal+=t.type==='deposit'?num(t.amount):-num(t.amount);t.bal=r2(bal)}return{list:l,balance:r2(bal)}}
const years=()=>{const s=new Set([new Date().getFullYear(),year]);for(const c of [S.soirees,S.expenses,S.events,S.bank])for(const x of c){const y=yearOf(x.date);if(y)s.add(y)}return[...s].sort((a,b)=>b-a)};

/* ---------- عرض ---------- */
let TCH=false,TPEND=false,TT=0;
{const hold=()=>{TCH=true;clearTimeout(TT);TT=setTimeout(()=>{TCH=false;if(TPEND){TPEND=false;render()}},1200)};
 const rel=()=>{clearTimeout(TT);TT=setTimeout(()=>{TCH=false;if(TPEND){TPEND=false;render()}},450)};
 addEventListener('click',()=>{if(TCH){TCH=false;clearTimeout(TT)}},true);
 addEventListener('touchstart',hold,{passive:true,capture:true});addEventListener('touchmove',hold,{passive:true,capture:true});
 addEventListener('touchend',rel,{passive:true,capture:true});addEventListener('touchcancel',rel,{passive:true,capture:true})}
function tabsSet(h){const t=$('#tabs');if(t&&t.dataset.h!==h){t.dataset.h=h;t.innerHTML=h}}
function brandBar(){const h=document.querySelector('header.top'),w=document.querySelector('.clockbar');if(h&&w&&h.parentNode!==w)w.insertBefore(h,w.querySelector('.gsearch'));if(h)h.hidden=!auth||msgrOn()}
function render(){
  if(TCH){TPEND=true;return}
  $('#app').hidden=!auth;$('#landing').hidden=!!auth;brandBar();
  {const mg=$('#msgr');if(mg)mg.hidden=!msgrOn()}
  if(!auth){document.body.classList.remove('win');renderLanding();return}
  if(msgrOn()){document.body.classList.remove('win');$('#app').hidden=true;msgrRender();return}
  syncCats();syncGCat();
  const ys=years(),ysel=$('#year');
  if(ysel.dataset.sig!==ys.join()){ysel.innerHTML=ys.map(y=>`<option value="${y}">${y}</option>`).join('');ysel.dataset.sig=ys.join()}
  ysel.value=year;
  const vis=TABS.filter(t=>lvl(t[0])>=1&&(!SPACE||isAdminU()||t[0]==='community'));if(!homeSeen){homeSeen=1;if(!(location.hash||'').slice(1)){tab=vis.length<=2&&vis.some(t=>t[0]==='community')?'community':'home';WIN=tab==='community'&&vis.length<=2}}if(!vis.some(t=>t[0]===tab))tab=vis[0]?vis[0][0]:tab;
  if(tab==='soirees'){const a=SO_TABS.filter(t=>lvl('so_'+t[0])>=1);if(a.length&&!a.some(t=>t[0]===soTab))soTab=a[0][0]}
  computePerms();
  const lg=cfg().logo,im=$('#logo');if(lg){if(im.getAttribute('src')!==lg)im.src=lg;im.hidden=false}else{im.hidden=true;im.removeAttribute('src')}
  $('#orgline').textContent=cfg().appSub||cfg().name||'التسيير المالي للفرقة الإنشادية';$('#apptitle').textContent=(cfg().appTitle||'دفتر الفرقة')+(SPACE&&!isAdminU()?' — فضاء الأعضاء':'');$('#brandbtn').hidden=!(auth&&flag('brand'));$('#rolebadge').textContent=curName()+' — '+roleLabel();
  const inY=c=>c.filter(x=>yearOf(x.date)===year);
  const gross=inY(DS()).reduce((a,s)=>a+num(s.amount),0);
  const exp=inY(S.expenses).reduce((a,x)=>a+num(x.amount),0),bal=bankLedger().balance;
  const fundIn=DS().reduce((a,s)=>a+soireeParts(s).fund,0),expAll=S.expenses.reduce((a,x)=>a+num(x.amount),0),paidAll=S.grantpay.filter(p=>p.paid).reduce((a,p)=>a+num(p.amount),0),fb=r2(fundIn-expAll-paidAll);
  const T=[];
  const cu=curUser(),FIN=flag('fin')||!!(cu&&cu.flags&&cu.flags.fin===undefined&&['treasurer','bank'].includes(cu.role));
  if(FIN&&lvl('soirees')>=1&&lvl('expenses')>=1&&lvl('grant')>=1)T.push(`<div class="kpi" style="--k:var(--k1)"><div class="l">صندوق الجمعية</div><div class="v ${fb<0?'neg':'pos'}">${money(fb)}</div><div class="s">صندوق واحد لكل السنوات: الباقي من السهرات − المصاريف − المنح المصروفة</div></div>`);
  if(FIN&&lvl('bank')>=1)T.push(`<div class="kpi" style="--k:var(--k2)"><div class="l">الرصيد البنكي الحالي</div><div class="v ${bal<0?'neg':''}">${money(bal)}</div><div class="s">كل السنوات</div></div>`);
  if(FIN&&lvl('soirees')>=1)T.push(`<div class="kpi" style="--k:var(--k3)"><div class="l">إيرادات السهرات ${year}</div><div class="v">${money(gross)}</div><div class="s">${inY(DS()).length} سهرة</div></div>`);
  if(FIN&&lvl('expenses')>=1)T.push(`<div class="kpi" style="--k:var(--k4)"><div class="l">مصاريف ${year}</div><div class="v">${money(exp)}</div><div class="s">${inY(S.expenses).length} عملية</div></div>`);
  $('#kpis').innerHTML=T.join('');$('#kpis').hidden=!T.length;
  const cnt={community:CM.unread||0,soirees:inY(DS()).length,expenses:inY(S.expenses).length,bank:S.bank.length,attendance:inY(S.events).length,members:activeMembers().length,meetings:inY(S.meetings).length,repertoire:S.repertoire.length,gear:S.gear.length,camp:S.camps.filter(c=>(c.end||c.start)>=today()).length,forms:S.hreq.filter(r=>(r.st||'new')==='new').length,archive:S.archive.length};
  const wasNew=NEWTABS[tab]&&!TSEEN[tab];if(wasNew){TSEEN[tab]=1;try{localStorage.setItem('tseen',JSON.stringify(TSEEN))}catch(e){}}
  const GON=!(Array.isArray(cfg().tabOrder)&&cfg().tabOrder.length),ot=orderTabs(vis),ords=GON?[...ot].sort((a,b)=>String(TGRP[a[0]]||'g4').localeCompare(TGRP[b[0]]||'g4')):ot;let tlg=null;tabsSet(ords.map(([id,l])=>{const g=TGRP[id]||'g4',hd=g!==tlg&&GON?`<button type="button" class="tgh" data-grp="${g}" aria-expanded="${!TGC[g]}"><span>${TGN[g]}</span><i aria-hidden="true">${TGC[g]?'\u25C2':'\u25BE'}</i></button>`:'';tlg=g;
   return hd+`<button role="tab" style="--tc:${TC[id]}" data-act="tab" data-id="${id}" data-g="${g}"${TGC[g]&&id!==tab&&GON?' hidden':''} aria-selected="${id===tab}" aria-label="${TABFULL[id]}" title="${TABFULL[id]}"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg></span><span>${l}</span>${NEWTABS[id]&&!TSEEN[id]?'<span class="nw">جديد</span>':''}${cnt[id]?`<span class="n num">${cnt[id]}</span>`:''}</button>`}).join('')+(flag('tabs')?'<button class="btn ghost sm" data-act="tabord" title="ترتيب التبويبات" aria-label="ترتيب التبويبات" style="flex:none;align-self:center">⇅ ترتيب</button>':''));
  const y=window.scrollY;
  if(!vis.length){$('#view').innerHTML='<div class="empty"><b>لا توجد أقسام متاحة لك</b>تواصل مع المدير ليمنحك صلاحية الاطلاع.</div>';return}
  launchRender(ords,cnt);
  document.body.classList.toggle('win',!!WIN);document.body.classList.toggle('wmax',!!WMAX);
  const V=$('#view'),vst=winPrev&&WIN?V.scrollTop:0;
  if(WIN){V.innerHTML=`<div class="wbar"><span class="wic" style="--tc:${TC[tab]}" aria-hidden="true"><i>${emoImg(tab)}</i></span><h2>${esc(TABFULL[tab]||'')}</h2>${tab==='camp'?'<button type="button" class="wh" data-act="cstyle" title="تخصيص الخط والألوان">\u{1F3A8} تخصيص</button>':''}<button type="button" class="wh" data-act="winclose" title="العودة إلى الصفحة الرئيسية">\u{1F3E0} الرئيسية</button><button type="button" class="wm" data-act="winmax" aria-label="توسيع النافذة" title="توسيع / تصغير">${WMAX?'\u2922':'\u26F6'}</button><button type="button" class="wx" data-act="winclose" aria-label="إغلاق النافذة" title="إغلاق (Esc)">\u2715</button></div><div class="wbody">`+({home:()=>annBox()+vHome(),community:vCommunity,soirees:vSoirees,expenses:vExpenses,grant:vGrant,bank:vBank,attendance:vAttendance,members:vMembers,archive:vArchive,analytics:vAnalytics,settings:vSettings,whatsapp:vWhatsapp,meetings:vMeetings,repertoire:vRepertoire,gear:vGear,camp:vCamp,trips:vTrips,mc:vMC,io:vIO,ann:vAnn,forms:vForms}[tab])()+'</div>';
    V.scrollTop=vst;if(!winPrev){const x=V.querySelector('.wx');if(x)x.focus({preventScroll:true})}}
  else V.innerHTML='';
  winPrev=!!WIN;
  campSkin(WIN&&tab==='camp');if(!(WIN&&tab==='camp')){const cp=$('#cstyle');if(cp)cp.remove()}
  if(WIN)repaintWin();
  window.scrollTo(0,y);bnavSync();annLoad();bakNudge();newsOnce();pushOnce()}

const CSK='troupe_campstyle',CFONTS=[['Tajawal','تجوال'],['IBM Plex Sans Arabic','IBM Plex'],['Cairo','القاهرة'],['Amiri','أميري (نسخ)'],['Tahoma','تاهوما']];
const campStyleGet=()=>{try{return JSON.parse(localStorage.getItem(CSK)||'{}')}catch(e){return{}}};
function campSkin(on){const V=$('#view');if(!V)return;V.classList.toggle('lt',!!on);
  for(const p of ['--bg','--surface','--ink','--accent','--f-body','--f-display'])V.style.removeProperty(p);V.style.fontSize='';
  if(!on)return;const o=campStyleGet();
  if(o.bg)V.style.setProperty('--bg',o.bg);if(o.card)V.style.setProperty('--surface',o.card);if(o.ink)V.style.setProperty('--ink',o.ink);
  if(o.accent)V.style.setProperty('--accent',o.accent);
  if(o.font){const f="'"+o.font+"',Tahoma,sans-serif";V.style.setProperty('--f-body',f);V.style.setProperty('--f-display',f)}
  if(o.size)V.style.fontSize=o.size+'px'}
function campStyleOpen(){let P=$('#cstyle');if(P){P.remove();return}
  const o=campStyleGet();P=document.createElement('div');P.id='cstyle';
  P.innerHTML=`<h4>🎨 تخصيص مظهر التربص</h4>
  <label>الخط<select data-k="font"><option value="">الافتراضي</option>${CFONTS.map(f=>`<option value="${f[0]}"${o.font===f[0]?' selected':''}>${f[1]}</option>`).join('')}</select></label>
  <label>حجم الخط<input type="range" data-k="size" min="12" max="22" step="1" value="${o.size||15}"></label>
  <label>لون الخلفية<input type="color" data-k="bg" value="${o.bg||'#eef1f6'}"></label>
  <label>لون البطاقات<input type="color" data-k="card" value="${o.card||'#ffffff'}"></label>
  <label>لون النص<input type="color" data-k="ink" value="${o.ink||'#1b2433'}"></label>
  <label>اللون الرئيسي (الأزرار)<input type="color" data-k="accent" value="${o.accent||'#2a78d6'}"></label>
  <div class="row"><button type="button" data-r="1">إعادة الضبط</button><button type="button" class="p" data-x="1">تم</button></div>
  <p style="margin:8px 0 0;font-size:12px;color:#667085">تُحفظ الإعدادات على هذا الجهاز فقط.</p>`;
  document.body.appendChild(P);
  const save=(k,v)=>{const c=campStyleGet();if(v===''||v==null)delete c[k];else c[k]=v;try{localStorage.setItem(CSK,JSON.stringify(c))}catch(e){}campSkin(WIN&&tab==='camp')};
  P.addEventListener('input',e=>{const k=e.target.dataset.k;if(k)save(k,e.target.value)});
  P.addEventListener('click',e=>{if(e.target.dataset.x)P.remove();if(e.target.dataset.r){try{localStorage.removeItem(CSK)}catch(x){}campSkin(WIN&&tab==='camp');P.remove();campStyleOpen()}})}
document.addEventListener('change',async e=>{const t=e.target;if(t&&t.id==='cv_p'&&t.files&&t.files[0]){try{window.CHP=await readPhoto(t.files[0])||'';const im=document.getElementById('cv_pv');if(im){im.src=window.CHP;im.style.display=''}}catch(x){toast('تعذّرت قراءة الصورة.')}}});
document.addEventListener('click',e=>{if(e.target&&e.target.id==='cv_px'){window.CHP='';const im=document.getElementById('cv_pv');if(im)im.style.display='none';const f=document.getElementById('cv_p');if(f)f.value=''}});
document.addEventListener('input',e=>{if(e.target.id!=='cq')return;const q=e.target.value.trim().toLowerCase();document.querySelectorAll('#view .dr').forEach(r=>{let any=false;r.querySelectorAll('.cit').forEach(x=>{const m=!q||x.textContent.toLowerCase().includes(q);x.hidden=!m;if(m)any=true});r.hidden=!!q&&!any;if(q&&any)r.classList.add('open')})});
document.addEventListener('change',e=>{if(e.target.id!=='cjump'||!e.target.value)return;const k=e.target.value;CO.add(k);render();setTimeout(()=>{const r=document.querySelector('#view .dr[data-dk="'+k+'"]');if(r)r.scrollIntoView({behavior:'smooth',block:'start'})},60)});

const EMO_CATS=[['\u{1F60A}',['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','😉','😍','🥰','😘','😋','😎','🤩','🥳','🤗','🤔','😌','😴','😢','😭','😮','🤝','🙏','🤲','👍','👏','🙌','💪','👋','✌️','👌','🫶','❤️','🧡','💛','💚','💙','💜','🤍','💖','✨','🌟','⭐','🔥','💯','✅','❌','⚠️','❗','❓']],
 ['\u{1F319}',['🌙','☪️','🕌','📿','🤲','🕋','🌹','🌸','🌷','🌼','🌿','🍃','☀️','🌤️','⛅','🌧️','🌈','🌴','🏕️','⛺','🏞️','🌄','🐪','🕊️','🦋']],
 ['\u{1F3A4}',['🎤','🎶','🎵','🎼','🎧','🥁','🎻','🎹','🪘','📣','📢','🔔','🎉','🎊','🎁','🎂','🏆','🥇','🏅','🎭','🎬','📸','📷','🎙️']],
 ['\u{1F4C5}',['📅','📆','🗓️','⏰','⏱️','🕐','📍','📌','📎','📝','📋','📂','🗂️','📊','📈','💰','💵','💳','🧾','🏦','📞','☎️','📱','💬','📩','✉️','🔗','🚌','🚗','✈️','🏠','🏢','🏟️']],
 ['\u{1F37D}️',['🍽️','🍲','🍛','🍗','🥘','🍞','🥖','🧀','🍎','🍊','🍇','🍉','🍌','🥤','☕','🍵','💧','🍰','🍪','🍬','🍫','🍯','🥜','🌰']]];
let emoT=null,emoCat=0;
function emoShow(el){let b=$('#emobtn');if(!b){b=document.createElement('button');b.id='emobtn';b.type='button';b.textContent='😊';b.title='إدراج إيموجي';b.setAttribute('aria-label','إدراج إيموجي');b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('click',e=>{e.preventDefault();emoPick()});document.body.appendChild(b)}
  const r=el.getBoundingClientRect();b.style.top=Math.max(6,r.top-30)+'px';b.style.left=Math.max(6,r.left)+'px';b.hidden=false;emoT=el}
function emoHide(){const b=$('#emobtn');if(b)b.hidden=true}
function emoPick(){let P=$('#emopick');if(P){P.remove();return}
  P=document.createElement('div');P.id='emopick';P.addEventListener('mousedown',e=>e.preventDefault());
  const draw=()=>{P.innerHTML=`<div class="et">${EMO_CATS.map((c,i)=>`<button type="button" data-ec="${i}" class="${i===emoCat?'on':''}">${c[0]}</button>`).join('')}<button type="button" data-ex="1" aria-label="إغلاق">✕</button></div><div class="eg">${EMO_CATS[emoCat][1].map(x=>`<button type="button" data-e="${x}">${x}</button>`).join('')}</div>`};
  draw();document.body.appendChild(P);
  const b=$('#emobtn').getBoundingClientRect();P.style.top=Math.min(innerHeight-300,b.bottom+6)+'px';P.style.left=Math.max(6,Math.min(innerWidth-300,b.left))+'px';
  P.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.ec!==undefined){emoCat=+t.dataset.ec;draw();return}if(t.dataset.ex){P.remove();return}
    if(t.dataset.e&&emoT){const el=emoT,x=t.dataset.e,st=el.selectionStart==null?el.value.length:el.selectionStart,en=el.selectionEnd==null?st:el.selectionEnd;el.value=el.value.slice(0,st)+x+el.value.slice(en);const p=st+x.length;try{el.setSelectionRange(p,p)}catch(_){}el.focus();el.dispatchEvent(new Event('input',{bubbles:true}))}})}
const emoOk=el=>el&&((el.tagName==='TEXTAREA'&&!el.readOnly)||(el.tagName==='INPUT'&&(!el.type||el.type==='text')&&!el.readOnly&&!el.dataset.noemo&&!/^(wa_cc|cq|f_(u|code)|login)/.test(el.id||'')));
document.addEventListener('focusin',e=>{if(emoOk(e.target))emoShow(e.target);else if(!e.target.closest||!e.target.closest('#emopick,#emobtn')){emoHide();const p=$('#emopick');if(p)p.remove()}});
document.addEventListener('mousedown',e=>{if(!e.target.closest('#emopick,#emobtn')&&!emoOk(e.target)){const p=$('#emopick');if(p)p.remove()}});
addEventListener('scroll',()=>{if(emoT&&document.activeElement===emoT)emoShow(emoT)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const p=$('#emopick');if(p)p.remove()}});
function repaintWin(){const V=$('#view');if(!V)return;requestAnimationFrame(()=>{V.style.transform='translateZ(0)';requestAnimationFrame(()=>{V.style.transform=''})})}
let WMAX=false;try{WMAX=localStorage.getItem('wmax')==='1'}catch(e){}
let TUSE={},LMODE='smart';try{TUSE=JSON.parse(localStorage.getItem('tuse')||'{}');LMODE=localStorage.getItem('lmode')==='all'?'all':'smart'}catch(e){}
const EMOF={home:'1f3e0',community:'1f4ac',soirees:'1f3a4',expenses:'1f9fe',grant:'1f3c5',bank:'1f3e6',attendance:'1f4c5',camp:'26fa',trips:'1f68c',ann:'1f4e2',mc:'1f399-fe0f',analytics:'1f4ca',members:'1f465',repertoire:'1f3b5',gear:'1f9f0',meetings:'1f91d',forms:'1f4cb',whatsapp:'1f4f2',waHosts:'1f91d',waGen:'1f4e2',archive:'1f5c2-fe0f',io:'1f504',settings:'2699-fe0f'};const emoImg=id=>`<img src="emoji/${EMOF[id]||'1f4c1'}.webp?v=6" alt="" width="64" height="64" decoding="async">`;
const todayBox=()=>{if(lvl('soirees')<1)return '';const td=today(),L=S.soirees.filter(x=>stOf(x)==='accepted'&&(x.date===td||x.date===addDaysStr(td,1))).sort((a,b)=>String(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')));if(!L.length)return '';
  return `<section class="lgrp nowbox"><h3>\u{1F3A4} سهرات قريبة</h3>${L.map(x=>{const r=soReady(x),meta=[x.hn&&'\u{1F464} '+esc(x.hn),x.venue&&'\u{1F4CD} '+esc(x.venue),x.time&&'\u{1F551} '+esc(x.time),r.tot?'\u2705 '+r.y+'/'+r.tot:''].filter(Boolean).join(' · ');return `<button type="button" class="nowrow" data-act="soview" data-id="${esc(x.id)}"><span class="nwd">${x.date===td?'اليوم':'غدًا'}</span><b>${esc(x.title||'سهرة')}</b><small>${meta}</small></button>`}).join('')}</section>`};
const monthLink=()=>'<p style="text-align:center;margin:14px 0;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'+((lvl('attendance')>=1||lvl('expenses')>=1)?'<button type="button" class="btn ghost sm" data-act="monthsum">\u{1F4CA} ملخص الشهر ولوحة الشرف</button>':'')+'<button type="button" class="btn ghost sm" data-act="ics">\u{1F4C6} إضافة المواعيد إلى تقويم الهاتف</button></p>';
function launchRender(ords,cnt){
  const L=$('#launch');if(!L)return;
  const TD={home:'ملخص اليوم والخطوات',community:'محادثات ومهامّي',soirees:'الطلبات والإيرادات',expenses:'سجلّ المصاريف',grant:'المنحة السنوية',bank:'حركة الرصيد',attendance:'التدريب والحفلات',camp:'برمجة التربصات',trips:'خرجات ورحلات الفرقة',ann:'لوحة إعلانات تظهر لكل الأعضاء',mc:'كلمات التنشيط والأدبيات',analytics:'قراءات وأرقام',members:'القائمة والبيانات',repertoire:'الأناشيد والمحفوظات',gear:'عتاد الفرقة',meetings:'الجلسات والمحاضر',forms:'بوابة أصحاب السهرات',whatsapp:'رسائل وقوالب',archive:'نسخ محفوظة',io:'تصدير واستيراد البيانات',settings:'الصلاحيات والإعدادات'};
  const tile=([id,l])=>`<button type="button" class="tile" style="--tc:${TC[id]}" data-act="tab" data-id="${id}" aria-label="${esc(TABFULL[id]||l)}"><span class="tic" aria-hidden="true"><i>${emoImg(id)}</i></span><b>${esc(l)}</b><small>${esc(TD[id]||'')}</small>${cnt[id]?`<span class="tn num">${cnt[id]}</span>`:''}${NEWTABS[id]&&!TSEEN[id]?'<span class="tw">جديد</span>':''}</button>`;
  const seg=`<div class="lseg" role="tablist" aria-label="طريقة العرض"><button type="button" role="tab" data-act="lmode" data-id="smart" aria-selected="${LMODE==='smart'}">✨ العرض الذكي</button><button type="button" role="tab" data-act="lmode" data-id="all" aria-selected="${LMODE==='all'}">▦ عرض جميع الأقسام</button></div>`;
  let body='';
  if(LMODE==='smart'){
    const base=['soirees','attendance','members','expenses','camp','community','home','whatsapp'];
    const sc=([id])=>(TUSE[id]||0)*3+(cnt[id]?2:0)+(NEWTABS[id]&&!TSEEN[id]?2:0)+(base.includes(id)?(8-base.indexOf(id))/10:0);
    const top=[...ords].sort((a,b)=>sc(b)-sc(a)).slice(0,6),used=Object.keys(TUSE).length>0;
    body=`<section class="lgrp"><h3>${used?'الأكثر استخدامًا وما يحتاج انتباهك':'اقتراحات للبدء'}</h3><div class="tiles">${top.map(tile).join('')}</div></section><p class="lhint">يتعلّم العرض الذكي من استخدامك ويُظهر الأقسام الأهم أولًا. اضغط «عرض جميع الأقسام» لرؤية كل شيء.</p>`}
  else{
    const gs={};for(const x of ords){const g=TGRP[x[0]]||'g4';(gs[g]=gs[g]||[]).push(x)}
    body=Object.keys(TGN).filter(g=>gs[g]).map(g=>`<section class="lgrp"><h3>${TGN[g]}</h3><div class="tiles">${gs[g].map(tile).join('')}</div></section>`).join('')}
  const h=seg+body;
  const h2=roleStrip()+annBox()+todayBox()+h+monthLink()+fontCtl();if(L.dataset.h!==h2){L.innerHTML=h2;L.dataset.h=h2}}

const addBtn=(act,label,id='')=>perms.edit?`<button class="btn" data-act="${act}" data-id="${id}">${label}</button>`:'';
const archBtn=()=>flag('arc')&&lvl(tab)>=1&&tab!=='archive'&&tab!=='settings'&&tab!=='whatsapp'&&tab!=='forms'?'<button class="btn ghost" data-act="archive">حفظ في الأرشيف</button>':'';
const readOnly=()=>!perms.edit?`<div class="notice info">لا تملك صلاحية التعديل في هذا القسم (${esc(roleLabel())}).</div>`:'';

const hostSt=s=>{if(s.hostPaid===undefined||s.hostPaid===null)return['','غير محدد'];const a=num(s.amount),p=num(s.hostPaid);return p<=0?['bad','لم يدفع']:p+0.005<a?['warn','دفع جزئيًا']:['good','دفع كاملًا']};
function vSoExec(){
  const list=DS().filter(s=>yearOf(s.date)===year).sort(byDateDesc),tot=memberSoireeTotals(year);
  const g=list.reduce((a,s)=>a+num(s.amount),0),f=list.reduce((a,s)=>a+soireeParts(s).fund,0);
  const cards=list.map(s=>{const p=soireeParts(s),rows=Object.entries(s.dist||s.amts||{}).sort((a,b)=>memberAmt(s,b[0])-memberAmt(s,a[0]));
    return`<article class="soiree"><div class="hd">
      <div class="tt"><b>${esc(s.title)}</b><span><span class="chip ${s.kind}">${KINDS[s.kind]||''}</span>${s.style?` <span class="chip">${STYLE[s.style]}</span>`:''} <small class="num">${fdate(s.date)}</small>${s.venue?` <small>· ${esc(s.venue)}</small>`:''}</span></div>
      <div class="amt"><div><span>المبلغ المقبوض</span><b>${money(s.amount)}</b></div><div><span>الباقي لصندوق الجمعية</span><b>${money(p.fund)}</b></div><div><span>الموزَّع على الأعضاء</span><b>${money(p.net)}</b></div></div>
      ${perms.edit?`<div class="rowact"><button class="btn ghost sm" data-act="soiree" data-id="${s.id}">تعديل</button>${perms.del?`<button class="btn danger sm" data-act="del" data-c="soirees" data-id="${s.id}">حذف</button>`:''}</div>`:''}</div>
      ${(()=>{const h=hostSt(s),rec=rows.filter(([k])=>(s.mpaid||{})[k]).length,left=num(s.amount)-num(s.hostPaid);return`${!s.amts&&!s.dist?`<div class="soi-meta"><span class="chip warn">بانتظار تقسيم الأجور</span>${perms.edit?` <button class="btn sm" data-act="soiree" data-id="${s.id}">تقسيم الأجور</button>`:''}</div>`:''}<div class="soi-meta"><span><span class="k">المكان:</span> ${s.venue?esc(s.venue):'—'}</span><span><span class="k">صاحب السهرة:</span> ${s.hn?esc(s.hn):'—'}${s.hp?` · <bdi class="num" dir="ltr">${esc(s.hp)}</bdi>`:''}${s.ha?` · ${esc(s.ha)}`:''}</span><span><span class="k">دفع صاحب السهرة:</span> <span class="chip ${h[0]}">${h[1]}</span>${s.hostPaid!==undefined&&s.hostPaid!==null?` <small>(<bdi class="num">${fmt(num(s.hostPaid))}</bdi>${left>0.005?' · الباقي <bdi class="num">'+fmt(left)+'</bdi>':''})</small>`:''}${perms.edit?` <button class="btn ghost sm" data-act="hostpay" data-id="${s.id}">${num(s.hostPaid)>=num(s.amount)&&num(s.amount)>0?'إلغاء الدفع':'تسجيل دفع كامل'}</button>`:''}</span>${lvl('bank')>=1?`<span><span class="k">دفعات البنك:</span> <b class="num">${fmt(soDep(s.id))}</b> / <bdi class="num">${fmt(num(s.amount))}</bdi>${lvl('bank')>=2?` <button class="btn ghost sm" data-act="sobank" data-id="${s.id}">تسجيل دفعة في البنك</button>`:''}</span>`:''}<span><span class="k">استلموا أجورهم:</span> <b class="num">${rec}/${rows.length}</b></span></div>`})()}
      <details><summary>توزيع الحصص على ${rows.length} أعضاء</summary><div class="tablewrap"><table><thead><tr><th>العضو</th><th class="r">النسبة من الثمن</th><th class="r">المبلغ</th><th>الأجر</th></tr></thead><tbody>
      ${rows.map(([k])=>{const got=!!(s.mpaid||{})[k];return`<tr><td>${esc(memName(k))}</td><td class="r num">${fmt(num(s.amount)?memberAmt(s,k)/num(s.amount)*100:0)}٪</td><td class="r">${money(memberAmt(s,k))}</td><td><span class="chip ${got?'good':'bad'}">${got?'استلم':'لم يستلم'}</span>${perms.edit?` <button class="btn ghost sm" data-act="mpay" data-id="${s.id}" data-m="${k}">${got?'إلغاء':'تسجيل الاستلام'}</button>`:''}</td></tr>`}).join('')}
      </tbody><tfoot><tr><td>مجموع الأعضاء</td><td class="r num">${fmt(num(s.amount)?p.net/num(s.amount)*100:0)}٪</td><td class="r">${money(p.net)}</td><td></td></tr><tr><td>صندوق الجمعية</td><td class="r num">${fmt(num(s.amount)?p.fund/num(s.amount)*100:0)}٪</td><td class="r">${money(p.fund)}</td><td></td></tr></tfoot></table></div></details></article>`}).join('');
  const mt=activeMembers().map(m=>({m,t:tot[m.id]||{sum:0,n:0}})).concat(Object.keys(tot).filter(k=>!S.members.some(m=>m.id===k)).map(k=>({m:{id:k,name:'عضو محذوف'},t:tot[k]})));
  return`${readOnly()}
  <div class="bar-row"><p>السهرات المنفَّذة وأجورها. تحدّد حصة كل عضو بالمبلغ أو بالنسبة، وما يبقى من الثمن يدخل صندوق الجمعية. تنتقل السهرة إلى هنا من «المواعيد» بزر «نفذ»، ولا تُضاف مباشرة.</p></div>
  ${list.length?`<div class="cards">${cards}</div>`:`<div class="panel"><div class="empty"><b>لا سهرات في ${year}</b>${perms.edit?'أضف أول سهرة لتُوزَّع حصصها على الأعضاء.':'لم تُسجَّل سهرات لهذه السنة بعد.'}${perms.admin&&!S.members.length?'':''}</div></div>`}
  ${list.length?`<section class="panel"><header><h3>مجموع ما استحقه كل عضو في ${year}</h3><small>إجمالي ${money(g-f)}</small></header><div class="tablewrap"><table><thead><tr><th>العضو</th><th class="r">عدد السهرات</th><th class="r">المجموع</th></tr></thead><tbody>
  ${mt.map(x=>`<tr><td>${esc(x.m.name)}</td><td class="r num">${x.t.n}</td><td class="r">${money(x.t.sum)}</td></tr>`).join('')}</tbody></table></div></section>`:''}`}

let soTab='requests';
const SO_TABS=[['requests','الطلبات'],['planning','التخطيط'],['appointments','المواعيد'],['execution','التنفيذ']];
const stOf=s=>s.st||'done',STSO={request:'قيد الدراسة',accepted:'مقبولة',rejected:'مرفوضة',cancelled:'ملغاة',done:'منفذة'},STYLE={rhythm:'بالإيقاع',plain:'بدون إيقاع'};
function vSoirees(){
  const c={requests:S.soirees.filter(x=>stOf(x)==='request').length,planning:S.soirees.filter(x=>stOf(x)==='request'||(stOf(x)==='accepted'&&!x.planned)).length,appointments:S.soirees.filter(x=>stOf(x)==='accepted'&&x.planned).length,execution:DS().filter(x=>yearOf(x.date)===year).length};
  const nav=`<div class="subtabs" role="tablist">${SO_TABS.filter(([k])=>lvl('so_'+k)>=1).map(([k,l])=>`<button class="btn ${k===soTab?'':'ghost'}" role="tab" aria-selected="${k===soTab}" data-act="sotab" data-id="${k}">${l}${c[k]?` <span class="num">(${c[k]})</span>`:''}</button>`).join('')}</div><div class="rowact" style="margin:10px 0">${archBtn()}</div>${mcBanner()}`;
  return nav+({requests:vSoReq,planning:vSoPlan,appointments:vSoApp,execution:vSoExec}[soTab])()}
const soHead=(s,extra='')=>`<div class="hd"><div class="tt"><b>${esc(s.title)}</b><span><span class="chip ${s.kind}">${KINDS[s.kind]||''}</span> <span class="chip">${STYLE[s.style]||'—'}</span> <small class="num">${fdate(s.date)}${s.time?' · '+esc(s.time):''}</small></span></div>${extra}</div>`;
const MAQAMS=['راست','بيات','صبا','حجاز','نهاوند','سيكاه','عجم','كرد','رست','نوا','أصفهان','حسيني','مستعار','زنجران','ماهور'],TEMPOS=['بطيء جدًا','بطيء','متوسط','سريع','سريع جدًا'],RTYPES=['دف','بندير','طار','طبلة','دربوكة','رق','مروان','تصفيق','بدون إيقاع','مزيج'];
const LYT={ف:'solo',فنان:'solo',منشد:'solo',ج:'group',م:'group',مجموعة:'group',كورال:'group',ك:'all',الكل:'all'},LYN={solo:'الفنان',group:'المجموعة',all:'الكل'};
function lyParse(t){const out=[];String(t||'').split(/\r?\n/).forEach(raw=>{const ln=raw.trim();if(!ln){out.push({k:'sp'});return}
  let m=ln.match(/^#\s*(.+)$/);if(m){out.push({k:'t',x:m[1]});return}
  let perf='';m=ln.match(/^(ف|فنان|منشد|ج|م|مجموعة|كورال|ك|الكل)\s*[:：]\s*(.*)$/);let body=ln;if(m){perf=LYT[m[1]];body=m[2]}
  const parts=body.split(/\s+\*\s+|\s*\|\s*/).map(x=>x.trim()).filter(Boolean);out.push({k:'l',p:perf,h:parts})});return out}
const lyHtml=t=>{const L=lyParse(t);if(!L.some(x=>x.k==='l'))return '<small>لا كلمات بعد.</small>';return`<div class="poem">${L.map(x=>x.k==='sp'?'<div class="sp"></div>':x.k==='t'?`<div class="pt">${esc(x.x)}</div>`:`<div class="pl ${x.p}">${x.p?`<span class="tg">${LYN[x.p]}</span>`:''}${x.h.map(h=>`<span class="h">${esc(h)}</span>`).join('')}</div>`).join('')}</div>`};
const NP=[['ln','اللقب'],['fn','الاسم'],['fa','اسم الأب'],['gf','اسم الجد']];
const nameFlds=(idp,o,kp,legacy)=>{const has=NP.some(([k])=>o[kp+k]);return NP.map(([k,l])=>fld(l,idp+k,'text',o[kp+k]||(!has&&k==='fn'?(legacy||''):''))).join('')+sel('الجنس',idp+'sx',[['m','ذكر (بن)'],['f','أنثى (بنت)']],o[kp+'sx']||'m')};
const nameGet=idp=>{const g=k=>v(idp+k),lk=g('sx')==='f'?'بنت':'بن';let r=[g('ln'),g('fn')].filter(Boolean).join(' ');if(g('fa'))r+=(r?' '+lk+' ':'')+g('fa');if(g('gf'))r+=(r?' بن ':'')+g('gf');return r},nameParts=(idp,kp)=>({...Object.fromEntries(NP.map(([k])=>[kp+k,v(idp+k)])),[kp+'sx']:v(idp+'sx')||'m'});
const REPL={new:'جديد',training:'قيد التدريب',ready:'جاهز للأداء'},GCAT0={sound:'صوتيات',rhythm:'إيقاع وآلات',outfit:'لباس وتجهيز',other:'أخرى'},GCAT={...GCAT0},GITEMS={},GCOND={good:'جيد',repair:'يحتاج إصلاحًا (بأجل)',broken:'معطّل',ruined:'فاسدة (إلى السلة)'};
function syncGCat(){const c=cfg().gearCats,src=c&&typeof c==='object'&&Object.keys(c).length?c:null;for(const k of Object.keys(GCAT))delete GCAT[k];for(const k of Object.keys(GITEMS))delete GITEMS[k];if(src)for(const k in src){const o=src[k];GCAT[k]=typeof o==='string'?o:(o.n||k);GITEMS[k]=o&&Array.isArray(o.i)?o.i:[]}else Object.assign(GCAT,GCAT0)}
const SND={none:'لا يوجد',host:'عند صاحب السهرة',own:'جهاز الفرقة',rent:'كراء جهاز صوت'},engOk=s=>!!((s.engM&&S.members.some(m=>m.id===s.engM))||(s.engExt&&s.engName&&s.engPhone)||s.eng==='yes'),sndBlock=s=>s.snd!==undefined&&(s.snd==='none'||!engOk(s)),engLabel=s=>s.engM?memName(s.engM):(s.engExt?s.engName+(s.engPhone?' · '+s.engPhone:''):(s.eng==='yes'?(s.engName||'متوفر'):''));
const PRK=[['local_rhythm','محلية · بالإيقاع'],['local_plain','محلية · بدون إيقاع'],['travel_rhythm','سفرية · بالإيقاع'],['travel_plain','سفرية · بدون إيقاع']];
const priceFor=(k,st)=>{const p=cfg().prices||{},v=p[(k==='travel'?'travel':'local')+'_'+(st==='plain'?'plain':'rhythm')];return v===''||v==null?'':num(v)};
const isMC=m=>/منشط/.test(String(m.role||'').replace(/[ً-ٰٟـ]/g,''));
const noMC=x=>!planNames(x).some(k=>{const m=S.members.find(y=>y.id===k);return !!m&&isMC(m)});
const noMCList=()=>{const td=today();return S.soirees.filter(x=>['request','accepted'].includes(stOf(x))&&x.date>=td&&noMC(x)).sort((a,b)=>String(a.date).localeCompare(String(b.date)))};
const mcBanner=()=>{const l=noMCList();return l.length?`<div class="notice warn"><b>⚠️ تنبيه: ${l.length} ${l.length===1?'سهرة قادمة':'سهرات قادمة'} بلا منشّط</b><br>${l.map(x=>`${esc(x.title||'سهرة')} <small class="num">(${fdate(x.date)})</small>`).join(' · ')}<br><small>أسنِد عضوًا صفته «منشط» من تبويب «التخطيط».</small>${soTab!=='planning'?` <button class="btn ghost sm" data-act="sotab" data-id="planning">اذهب إلى التخطيط</button>`:''}</div>`:''};
const priceBar=()=>{const p=cfg().prices||{},has=PRK.some(([k])=>p[k]!==undefined&&p[k]!=='');return `<div class="soi-meta" style="margin:6px 0 10px"><span class="k">\u{1F4B2} أسعار السهرات:</span> ${has?PRK.map(([k,l])=>`<span class="chip">${l}: <b class="num">${p[k]===''||p[k]==null?'—':money(p[k])}</b></span>`).join(' ')+(p.upd?` <small>(حُدّث ${fdate(p.upd)})</small>`:''):'<small>لم يُحدَّد جدول الأسعار بعد.</small>'}${isAdminU()?' <button class="btn ghost sm" data-act="sprices">تعديل جدول الأسعار</button>':''}</div>`};
const soInfo=s=>`<div class="soi-meta">${s.free?'<span class="chip good">سهرة مجانية</span>':''}${['request','accepted'].includes(stOf(s))&&s.date>=today()&&noMC(s)?'<span class="chip bad">⚠️ بلا منشّط</span>':''}${s.reqId?'<span class="chip good">من استمارة صاحب السهرة</span>':''}<span><span class="k">المكان:</span> ${s.venue?esc(s.venue):'—'}</span><span><span class="k">صاحب السهرة:</span> ${s.hn?esc(s.hn):'—'}${s.hp?` · <bdi class="num" dir="ltr">${esc(s.hp)}</bdi>`:''}${s.ha?` · ${esc(s.ha)}`:''}</span>${num(s.amount)?`<span><span class="k">الثمن المتفق عليه:</span> ${money(s.amount)}</span>`:''}${s.snd!==undefined?`<span><span class="k">الصوت:</span> ${s.snd==='none'?'<span class="chip bad">لا يوجد جهاز</span>':(SND[s.snd]||'')}${s.snd==='rent'&&num(s.sndPrice)?` · كراء ${money(s.sndPrice)}`:''} · <span class="k">مهندس الصوت:</span> ${engOk(s)?'<span class="chip good">'+esc(engLabel(s))+(s.engExt?' (من خارج الفرقة)':'')+'</span>':'<span class="chip bad">لا يوجد</span>'}</span>`:''}${s.note?`<span><span class="k">ملاحظة:</span> ${esc(s.note)}</span>`:''}</div>`;
const planNames=s=>Object.keys(s.plan||{}).filter(k=>s.plan[k]);
// المشاركون أولًا بحسب وقت مشاركتهم (الأسبق أولًا) ثم بقية الأعضاء بترتيبهم المعتاد
const planOrd=(s,ms)=>{const pl=s.plan||{},at=s.planAt||{};return ms.map((m,i)=>[m,i]).sort((a,b)=>{const x=!!pl[a[0].id],y=!!pl[b[0].id];if(x!==y)return x?-1:1;if(x)return (at[a[0].id]||1e15)-(at[b[0].id]||1e15)||a[1]-b[1];return a[1]-b[1]}).map(z=>z[0])};
function vSoReq(){
  const l=S.soirees.filter(x=>stOf(x)==='request').sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  return`${readOnly()}${priceBar()}<div class="bar-row"><p>تُسجَّل هنا كل سهرة مطلوبة: مكانها وموعدها وصاحبها ونوعها. ثم تُدرس في «التخطيط».</p><div class="rowact">${addBtn('request','إضافة طلب')}</div></div>
  ${l.length?`<div class="cards">${l.map(x=>`<article class="soiree">${soHead(x,perms.edit?`<div class="rowact"><button class="btn ghost sm" data-act="request" data-id="${x.id}">تعديل</button><button class="btn ghost sm" data-act="plpost" data-k="soiree" data-id="${x.id}">استطلاع للأعضاء</button>${perms.del?`<button class="btn danger sm" data-act="del" data-c="soirees" data-id="${x.id}">حذف</button>`:''}</div>`:'')}${soInfo(x)}</article>`).join('')}</div>`:'<div class="panel"><div class="empty"><b>لا طلبات بانتظار الدراسة</b>أضف طلب سهرة جديدًا لتبدأ.</div></div>'}`}
function vSoPlan(){
  const l=S.soirees.filter(x=>['request','accepted','rejected'].includes(stOf(x))&&!(stOf(x)==='accepted'&&x.planned)).sort((a,b)=>({request:0,accepted:1,rejected:2}[stOf(a)]-{request:0,accepted:1,rejected:2}[stOf(b)])||String(a.date).localeCompare(String(b.date)));
  const mems=activeMembers().sort((a,b)=>(a.cat==='external')-(b.cat==='external')||String(a.name).localeCompare(String(b.name),'ar'));
  const conf=(x,k)=>S.soirees.some(o=>o.id!==x.id&&['request','accepted'].includes(stOf(o))&&o.date===x.date&&(o.plan||{})[k]);
  return`${readOnly()}<div class="bar-row"><p>وزّع الأعضاء على السهرة ثم اضغط «تم التخطيط» فتُقبل وتنتقل إلى «المواعيد»، أو ارفضها. علامة \u{26A0} تعني أن العضو مُسنَد لسهرة أخرى في اليوم نفسه.</p></div>
  ${l.length?`<div class="cards">${l.map(x=>{const st=stOf(x),pn=planNames(x);
   return`<article class="soiree">${soHead(x,`<span class="chip ${st==='accepted'?'good':st==='rejected'?'bad':'warn'}">${STSO[st]}</span>`)}${soInfo(x)}
   ${st!=='rejected'?`<div class="soi-meta" style="flex-direction:column;align-items:flex-start"><span><span class="k">الأعضاء المسنَدون:</span> <b class="num">${pn.length}</b>${perms.edit?` <button class="btn ghost sm" data-act="planall" data-id="${x.id}">إسناد كل الأساسيين</button><button class="btn ghost sm" data-act="plannone" data-id="${x.id}">مسح</button>`:''}</span>
   <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px 14px;width:100%">${planOrd(x,mems).map(m=>{const on=!!(x.plan||{})[m.id],cf=conf(x,m.id);return`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-act="plantog" data-id="${x.id}" data-m="${m.id}" ${on?'checked':''} ${perms.edit?'':'disabled'}> ${esc(m.name)}${m.cat==='external'?' <small>(خارجي)</small>':''}${cf?' \u{26A0}':''}</label>`}).join('')||'<small>لا أعضاء.</small>'}</div></div>`:''}
   ${perms.edit?`<div class="soi-meta">${st==='request'?`${sndBlock(x)?'<span class="chip bad">لا يُقبل: ينقص جهاز الصوت أو مهندس الصوت</span> ':''}<button class="btn" data-act="soplanned" data-id="${x.id}" ${sndBlock(x)?'disabled':''}>تم التخطيط</button><button class="btn danger" data-act="soreject" data-id="${x.id}">رفض</button>`:''}${perms.edit?`<button class="btn ghost" data-act="request" data-id="${x.id}">تعديل</button>`:''}${st==='accepted'?`${sndBlock(x)?'<span class="chip bad">ينقص جهاز الصوت أو مهندس الصوت</span> ':''}<button class="btn" data-act="soplanned" data-id="${x.id}" ${sndBlock(x)?'disabled':''}>تم التخطيط</button><button class="btn ghost" data-act="soreopen" data-id="${x.id}">إرجاع للدراسة</button>`:''}${st==='rejected'?`<button class="btn ghost" data-act="soreopen" data-id="${x.id}">إعادة للدراسة</button>`:''}${perms.del?`<button class="btn danger" data-act="del" data-c="soirees" data-id="${x.id}">حذف السهرة</button>`:''}</div>`:''}</article>`}).join('')}</div>`:'<div class="panel"><div class="empty"><b>لا سهرات للتخطيط</b>أضف طلبات من قسم «الطلبات».</div></div>'}`}
function vSoApp(){
  const ok=S.soirees.filter(x=>stOf(x)==='accepted'&&x.planned).sort((a,b)=>String(a.date+(a.time||'')).localeCompare(String(b.date+(b.time||'')))),no=S.soirees.filter(x=>stOf(x)==='cancelled').sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const names=x=>planNames(x).map(k=>`<span class="chip good">${esc(memName(k))}</span>`).join(' ')||'<small>لم يُسنَد أعضاء بعد (من «التخطيط»).</small>';
  return`${readOnly()}<div class="bar-row"><p>السهرات المقبولة التي سنعمل عليها. اضغط «نفذ» بعد إتمامها لتنتقل إلى التنفيذ وتُقسَّم أجورها، أو «ألغِ» إن أُلغيت.</p></div>
  ${ok.length?`<div class="cards">${ok.map(x=>`<article class="soiree">${soHead(x,perms.edit?`<div class="rowact"><button class="btn" data-act="sodo" data-id="${x.id}">نفذ</button><button class="btn ghost" data-act="request" data-id="${x.id}">تعديل</button><button class="btn ghost" data-act="soreplan" data-id="${x.id}">إرجاع للتخطيط</button><button class="btn danger" data-act="socancel" data-id="${x.id}">ألغِ</button>${perms.del?`<button class="btn danger" data-act="del" data-c="soirees" data-id="${x.id}">حذف السهرة</button>`:''}</div>`:'')}${soInfo(x)}<div class="soi-meta"><span class="k">الأعضاء المشاركون:</span> ${names(x)}</div></article>`).join('')}</div>`:'<div class="panel"><div class="empty"><b>لا مواعيد قادمة</b>تظهر هنا السهرات بعد الضغط على «تم التخطيط».</div></div>'}
  ${no.length?`<section class="panel"><header><h3>السهرات الملغاة</h3><small>${no.length}</small></header><div class="tablewrap"><table><thead><tr><th>التاريخ</th><th>السهرة</th><th>المكان</th><th>الأعضاء</th><th></th></tr></thead><tbody>${no.map(x=>`<tr><td class="num">${fdate(x.date)}</td><td>${esc(x.title)}</td><td>${esc(x.venue||'')}</td><td>${planNames(x).map(k=>esc(memName(k))).join('، ')||'—'}</td><td>${perms.edit?`<button class="btn ghost sm" data-act="soreopen2" data-id="${x.id}">إعادة للمواعيد</button>${perms.del?` <button class="btn danger sm" data-act="del" data-c="soirees" data-id="${x.id}">حذف</button>`:''}`:''}</td></tr>`).join('')}</tbody></table></div></section>`:''}`}
function requestModal(id){
  const s=S.soirees.find(x=>x.id===id)||{title:'',date:today(),time:'',kind:'local',style:'rhythm',venue:'',hn:'',hp:'',ha:'',amount:'',note:''};
  openModal({title:id?'تعديل السهرة':'إضافة طلب سهرة',label:id?'حفظ التعديل':'حفظ الطلب',html:`<div class="grid2">${fld('عنوان السهرة','f_t','text',s.title,'placeholder="مثال: عرس في وهران"')}${fld('الموعد (اليوم)','f_d','date',s.date)}${fld('الساعة','f_time','time',s.time||'')}${sel('النوع','f_k',[['local','محلية'],['travel','سفرية']],s.kind)}${sel('نوع السهرة','f_style',[['rhythm','بالإيقاع'],['plain','بدون إيقاع']],s.style||'rhythm')}${fld('المكان','f_venue','text',s.venue||'')}</div>
   <h3 style="margin:14px 0 8px">صاحب السهرة</h3><div class="grid2">${nameFlds('f_h',s,'h',s.hn)}${fld('الهاتف','f_hp','tel',s.hp||'','dir="ltr"')}${fld('العنوان','f_ha','text',s.ha||'')}${fld('الثمن المتفق عليه (د.ج، اختياري)','f_a','number',s.free?0:(s.amount===''||s.amount==null?(id?'':priceFor(s.kind,s.style)):s.amount),'min="0" step="any"'+(s.free?' disabled':''))}</div><label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="f_free" ${s.free?'checked':''}> سهرة مجانية (لا تدخل الصندوق)</label><p class="hint">يُملأ الثمن تلقائيًا من «جدول الأسعار» حسب النوع (محلية/سفرية) ونوع السهرة (بالإيقاع/بدون)، ويمكنك تعديله.</p>
   <h3 style="margin:14px 0 8px">الصوت</h3><div class="grid2">${sel('الجهاز الصوتي','f_snd',[['none','لا يوجد'],['host','يوفّره صاحب السهرة'],['own','جهاز الفرقة'],['rent','كراء جهاز صوت']],s.snd||'none')}${fld('ثمن كراء جهاز الصوت (د.ج)','f_sndp','number',s.sndPrice||'','min="0" step="any"')}${sel('مهندس الصوت','f_engm',[['','لا يوجد'],...S.members.filter(m=>m.sound&&(m.active!==false||m.id===s.engM)).map(m=>[m.id,m.name]),['ext','من خارج الفرقة']],s.engM||(s.engExt?'ext':''))}</div><div class="grid2" id="eng_ext" ${(s.engM==='ext'||(!s.engM&&s.engExt))?'':'hidden'}>${fld('اسم المهندس (من الخارج)','f_engn','text',s.engName||'')}${fld('هاتف المهندس (مطلوب)','f_engp','tel',s.engPhone||'','dir="ltr"')}</div><p class="hint">لا تُقبل السهرة إلا بوجود جهاز صوت ومهندس صوت. حدّد مهندسي الصوت من ملف العضو (مهندس صوت؟ نعم).</p>${fld('ملاحظات','f_note','text',s.note||'')}${id?'':`<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="f_pollp" checked> انشر استطلاع المشاركة في المحادثة العامة للأعضاء</label>`}`,
  save:async()=>{if(!v('f_t')||!v('f_d'))return merr('العنوان والموعد مطلوبان.');
    if(v('f_engm')==='ext'&&(!v('f_engn')||!v('f_engp')))return merr('مهندس الصوت من خارج الفرقة: اكتب اسمه ورقم هاتفه للتواصل.');
    const wantPoll=!id&&!!($('#f_pollp')&&$('#f_pollp').checked),base={...s};delete base.id;const d={...base,title:v('f_t'),date:v('f_d'),time:v('f_time'),kind:v('f_k'),style:v('f_style'),venue:v('f_venue'),hn:nameGet('f_h'),...nameParts('f_h','h'),hp:v('f_hp'),ha:v('f_ha'),amount:($('#f_free')&&$('#f_free').checked)?0:num(v('f_a')),free:!!($('#f_free')&&$('#f_free').checked),note:v('f_note'),snd:v('f_snd'),sndPrice:num(v('f_sndp')),engM:v('f_engm')==='ext'?'':v('f_engm'),engExt:v('f_engm')==='ext',engName:v('f_engm')==='ext'?v('f_engn'):'',engPhone:v('f_engm')==='ext'?v('f_engp'):'',eng:'',st:s.st||'request',plan:s.plan||{}};
    const sid=id||db.collection('soirees').doc().id;if(await wr(()=>db.doc('soirees/'+sid).set(d))){closeModal();if(wantPoll)setTimeout(()=>postPoll('soiree',sid),1200)}}})}
function vExpenses(){
  const all=S.expenses.filter(x=>yearOf(x.date)===year),list=all.filter(x=>expFilter==='all'||x.cat===expFilter).sort(byDateDesc);
  const by=c=>all.filter(x=>x.cat===c).reduce((a,x)=>a+num(x.amount),0);
  return`${readOnly()}
  ${lvl('bank')>=1?`<div class="kpis"><div class="kpi"><div class="l">المسحوب من البنك</div><div class="v" style="font-size:20px">${money(cashOut())}</div></div><div class="kpi"><div class="l">المتاح للمصاريف من المسحوب</div><div class="v ${cashAvail()<0?'neg':'pos'}" style="font-size:20px">${money(cashAvail())}</div></div></div>${cashAvail()<0?'<div class="notice info">المصاريف تجاوزت المبلغ المسحوب من البنك. سجّل سحبًا في قسم البنك.</div>':''}`:''}
  <div class="bar-row"><p>تُصرف المصاريف من الرصيد المسحوب من البنك، فسجّل سحبًا أولًا ثم أضف المصروف.</p><div class="rowact">${addBtn('expense','إضافة مصروف')}${perms.edit&&flag('cats')?'<button class="btn ghost" data-act="expcats">تحرير الفئات</button>':''}${archBtn()}</div></div>
  <div class="kpis">${Object.entries(CATS).map(([k,l])=>`<div class="kpi"><div class="l">${l}</div><div class="v" style="font-size:20px">${money(by(k))}</div></div>`).join('')}</div>
  <section class="panel"><header><h3>سجل المصاريف</h3><div class="field" style="flex-direction:row;align-items:center"><label for="expf">الفئة</label><select id="expf" data-act="expf"><option value="all">الكل</option>${Object.entries(CATS).map(([k,l])=>`<option value="${k}" ${expFilter===k?'selected':''}>${l}</option>`).join('')}</select></div></header>
  ${list.length?`<div class="tablewrap"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>الفئة</th><th>المستلم</th><th>المنفِّذ</th><th class="r">المبلغ</th><th></th></tr></thead><tbody>
  ${list.map(x=>`<tr><td class="num">${fdate(x.date)}</td><td>${esc(x.title)}${x.note?`<br><small>${esc(x.note)}</small>`:''}</td><td><span class="chip">${esc(CATS[x.cat]||'')}</span></td><td>${esc(x.rcp||'')}</td><td>${esc(x.exe||'')}</td><td class="r">${money(x.amount)}</td>
  <td>${perms.edit?`<div class="rowact"><button class="btn ghost sm" data-act="expense" data-id="${x.id}">تعديل</button>${perms.del?`<button class="btn danger sm" data-act="del" data-c="expenses" data-id="${x.id}">حذف</button>`:''}</div>`:''}</td></tr>`).join('')}</tbody>
  <tfoot><tr><td colspan="5">المجموع</td><td class="r">${money(list.reduce((a,x)=>a+num(x.amount),0))}</td><td></td></tr></tfoot></table></div>`
  :'<div class="empty"><b>لا مصاريف</b>لم تُسجَّل مصاريف في هذه الفئة لهذه السنة.</div>'}</section>`}

function vGrant(){
  const cf=cfg(),g=grantRows(year),paid=id=>S.grantpay.some(p=>p.id===year+'_'+id&&p.paid);
  const total=g.rows.reduce((a,r)=>a+r.amount,0);
  return`${readOnly()}
  <div class="bar-row"><p>المنحة السنوية = حصة العضو الأساسية (المنحة ÷ عدد الأعضاء) × نسبة التزامه. تُحسب النسبة من الحصص المسجَّلة في قسم الحضور، وتُوزَّن الحفلات المحلية والسفرية أكثر من التدريبات.</p>${archBtn()}</div>
  <section class="panel"><header><h3>منحة ${year}</h3></header><div class="body"><div class="grid2">
   <div class="field"><label for="pool">المبلغ الإجمالي للمنحة (د.ج)</label><input id="pool" type="number" min="0" step="any" value="${g.pool||''}" ${perms.edit?'':'disabled'} placeholder="0"></div>
   <div class="field"><label for="gbase">الحصة الأساسية للعضو (د.ج)</label><input id="gbase" type="number" min="0" step="any" value="${g.manualBase?g.base:''}" ${perms.edit?'':'disabled'} placeholder="تلقائي: ${fmt(g.auto)}"><span class="hint">${g.manualBase?'محدَّدة يدويًا':'تلقائية = المنحة ÷ عدد الأعضاء النشطين'}. اتركها فارغة للحساب التلقائي.</span></div>
   <div class="field"><label for="gth">الحد الأدنى للالتزام ٪</label><input id="gth" type="number" min="0" max="100" step="any" value="${g.manualTh?g.th:''}" ${perms.edit?'':'disabled'} placeholder="الافتراضي: ${fmt(cf.threshold)}"><span class="hint">${g.manualTh?'محدَّد لهذه السنة':'من قواعد الاحتساب'}. اتركه فارغًا لاستعمال الافتراضي.</span></div></div>
   ${perms.edit?`<div class="rowact" style="margin-top:12px"><button class="btn" data-act="savepool">حفظ</button>${perms.admin?'<button class="btn ghost" data-act="rules">قواعد الاحتساب</button>':''}</div>`:''}</div></section>
  <section class="panel"><header><h3>حصص الأعضاء</h3><small>${g.evs.length} حصة مسجَّلة في ${year}</small></header>
  ${g.rows.length&&g.evs.length?`<div class="tablewrap"><table><thead><tr><th>العضو</th><th>الالتزام</th><th class="r">النقاط</th><th class="r">المنحة المستحقة</th><th>الصرف</th></tr></thead><tbody>
  ${g.rows.map(r=>`<tr><td>${esc(r.m.name)}</td><td><div class="ratecell"><span class="bar ${r.rate<g.th?'low':''}"><i style="width:${Math.min(100,r.rate)}%"></i></span><b class="num">${fmt(r.rate)}٪</b></div></td>
  <td class="r num">${fmt(r.pts)} / ${fmt(r.max)}</td><td class="r">${r.amount?money(r.amount):`<span class="chip bad">دون الحد الأدنى</span>`}</td>
  <td>${r.amount?(perms.edit?`<button class="btn sm ${paid(r.m.id)?'':'ghost'}" data-act="paid" data-id="${r.m.id}" data-amt="${r.amount}">${paid(r.m.id)?'تم الصرف \u{2713}':'تعليم كمصروفة'}</button>`:(paid(r.m.id)?'<span class="chip good">تم الصرف</span>':'<span class="chip warn">لم تُصرف</span>')):''}</td></tr>`).join('')}</tbody>
  <tfoot><tr><td colspan="3">المجموع الموزَّع</td><td class="r">${money(total)}</td><td>${g.pool?`<small>يبقى للفرقة ${money(g.pool-total)}</small>`:''}</td></tr></tfoot></table></div>`
  :'<div class="empty"><b>لا حصص مسجَّلة</b>سجّل الحضور والغياب في قسم «الحضور والغياب» لتُحتسب المنحة.</div>'}</section>
  <p class="hint">العضو غير المسجَّل في حصة مسجَّلة يُحتسب غائبًا. الأعضاء المعطَّلون لا يدخلون في قسمة المنحة. المنح المعلَّمة «مصروفة» تُخصم من صندوق الجمعية.</p>`}

function vBank(){
  const{list,balance}=bankLedger(),mname=(S.mgrs||[]).join('، ')||'لم يُحدَّد بعد';
  return`${perms.known&&!perms.bank?'<div class="notice info">يسجّل مسؤول الرصيد وحده الدفعات والسحوبات.</div>':''}
  <section class="panel"><div class="bankhero"><div><small>الرصيد الحالي</small><div class="big ${balance<0?'neg':''}">${money(balance)}</div></div>
  <div><small>مسؤول الرصيد</small><div style="font-weight:600">${esc(mname)}</div></div>
  <div class="rowact">${perms.bank?`<button class="btn" data-act="bank" data-t="deposit">تسجيل دفعة</button><button class="btn ghost" data-act="bank" data-t="withdraw">تسجيل سحب</button>`:''}${archBtn()}</div></div></section>
  <section class="panel"><header><h3>كشف الحساب</h3><small>${list.length} حركة</small></header>
  ${list.length?`<div class="tablewrap"><table><thead><tr><th>التاريخ</th><th>البيان</th><th class="r">دفعة</th><th class="r">سحب</th><th class="r">الرصيد</th><th></th></tr></thead><tbody>
  ${[...list].reverse().map(t=>`<tr><td class="num">${fdate(t.date)}</td><td>${esc(t.note||(t.type==='deposit'?'دفعة':'سحب'))}</td>
   <td class="r pos">${t.type==='deposit'?`<bdi class="num">+${fmt(t.amount)}</bdi>`:''}</td><td class="r neg">${t.type==='withdraw'?`<bdi class="num">−${fmt(t.amount)}</bdi>`:''}</td><td class="r"><bdi class="num">${fmt(t.bal)}</bdi></td>
   <td>${perms.edit?`${perms.del?`<button class="btn danger sm" data-act="del" data-c="bank" data-id="${t.id}">حذف</button>`:''}`:''}</td></tr>`).join('')}</tbody></table></div>`
  :'<div class="empty"><b>لا حركات بعد</b>يبدأ مسؤول الرصيد بتسجيل الرصيد الافتتاحي كدفعة.</div>'}</section>`}

let attDrafts={},attFloat=false;
const attSo=evId=>String(evId).startsWith('s:')?S.soirees.find(x=>x.id===String(evId).slice(2)):S.soirees.find(x=>x.eventId===evId);
const attMeta=e=>{const so=attSo(e.id);return{host:(so&&so.hn)||'',place:(so&&so.venue)||e.place||''}};
const attPlan=evId=>{const so=attSo(evId),pl=so&&so.plan||{};return Object.keys(pl).some(k=>pl[k])?pl:null};
const attIds=(evId,dm)=>{const pl=attPlan(evId);return S.members.filter(m=>(pl?pl[m.id]:(m.active!==false&&m.cat!=='external'))||(dm&&dm[m.id])||S.att.some(x=>x.id===evId+'_'+m.id)).map(m=>m.id)};
function vAttendance(){
  const SUBK=attSub==='show'?SHOW_K:TRAIN_K,evsR=S.events.filter(e=>yearOf(e.date)===year&&SUBK.includes(KINDS[e.kind]?e.kind:'rehearsal')),
  virt=attSub==='show'?S.soirees.filter(x=>['accepted','done'].includes(stOf(x))&&yearOf(x.date)===year&&!S.events.some(e=>e.id===x.eventId)).map(x=>({id:'s:'+x.id,title:x.title||'سهرة',date:x.date,time:x.time||'',place:x.venue||'',kind:KINDS[x.kind]?x.kind:'local',virt:true})):[],evs=[...evsR,...virt].sort(byDateDesc);
  if(!evs.some(e=>e.id===selEv))selEv=evs[0]?evs[0].id:null;
  const ev=evs.find(e=>e.id===selEv),am={},mm={},rm={};for(const a of S.att){am[a.eventId+'_'+a.memberId]=a.status;mm[a.eventId+'_'+a.memberId]=num(a.mins);rm[a.eventId+'_'+a.memberId]=a.reason||''}
  const rec=new Set(S.att.map(a=>a.eventId));
  if(ev&&perms.edit&&!rec.has(ev.id)&&!attDrafts[ev.id])attDrafts[ev.id]={map:{}};
  const dr=ev&&perms.edit?attDrafts[ev.id]:null;
  if(dr)for(const m of S.members){const k=ev.id+'_'+m.id;if(am[k]&&!dr.map[m.id]&&dr.fromSaved&&!(dr.rm&&dr.rm[m.id]))dr.map[m.id]={s:am[k],mins:mm[k]||0,reason:rm[k]||''}}
  const gs=m=>dr?(dr.map[m.id]||{}).s:am[ev.id+'_'+m.id],gm=m=>dr?num((dr.map[m.id]||{}).mins):(mm[ev.id+'_'+m.id]||0);
  const inD=m=>!!(dr&&dr.map[m.id]),rmd=m=>!!(dr&&dr.rm&&dr.rm[m.id]);
  const pln=ev?attPlan(ev.id):null,roster=ev?sortedMembers(S.members).filter(m=>!rmd(m)&&((pln?pln[m.id]:(m.active!==false&&m.cat!=='external'))||am[ev.id+'_'+m.id]||inD(m))):[],extAvail=ev?S.members.filter(m=>m.active!==false&&(pln?true:m.cat==='external')&&(rmd(m)||(!roster.includes(m)&&!am[ev.id+'_'+m.id]&&!inD(m)))):[];
  const cnt=ev?Object.keys(STAT).map(k=>[k,roster.filter(m=>gs(m)===k).length]):[];
  const st=attStats(year);
  const k3=(r,k)=>{const b=r.by[k];return b.total?`<bdi class="num">${b.present+b.late}/${b.total}</bdi>`:'—'};
  const sub=(r,q)=>SUBK.reduce((a,k)=>a+r.by[k][q],0),subMins=r=>{let t=0;for(const e of evs){if(am[e.id+'_'+r.m.id]==='late')t+=mm[e.id+'_'+r.m.id]||0}return t};
  return`${readOnly()}
  <div class="subtabs" role="tablist" style="margin-bottom:10px"><button class="btn ${attSub==='train'?'':'ghost'}" role="tab" aria-selected="${attSub==='train'}" data-act="attsub" data-id="train">حضور التداريب والتربصات</button><button class="btn ${attSub==='show'?'':'ghost'}" role="tab" aria-selected="${attSub==='show'}" data-act="attsub" data-id="show">حضور السهرات والحفلات</button></div>
  ${remBanner()}
  <div class="bar-row"><p>${attSub==='show'?'السهرات والحفلات المحلية والسفرية. اختر حفلة وسجّل حالة كل عضو.':'التداريب والتربصات. اختر حصة وسجّل حالة كل عضو.'}</p><div class="rowact">${addBtn('event',attSub==='show'?'إضافة حفلة':'إضافة حصة تدريب')}${perms.admin&&attSub==='train'?'<button class="btn ghost" data-act="remcfg">التذكير والمواقيت</button>':''}${archBtn()}</div></div>
  ${evs.length?`<div class="split"><section class="panel"><header><h3>حصص ${year}</h3></header><div class="evlist">
   ${evs.map(e=>`<button data-act="selev" data-id="${e.id}" aria-current="${e.id===selEv}"><b>${esc(e.title)}</b><span><span class="chip ${e.kind}">${KINDS[e.kind]}</span> <small class="num">${fdate(e.date)}${e.time?' · '+esc(e.time):''}</small>${attMeta(e).place?` <small>· ${esc(attMeta(e).place)}</small>`:''}${attMeta(e).host?`<br><small>\u{1F464} صاحب السهرة: <b>${esc(attMeta(e).host)}</b></small>`:''}${attSo(e.id)?' <span class="chip">\u{1F3A4} سهرة'+(attPlan(e.id)?' · '+Object.keys(attPlan(e.id)).filter(k=>attPlan(e.id)[k]).length+' مخطَّط':'')+'</span>':''}${rec.has(e.id)?'':' <span class="chip warn">غير مسجَّلة</span>'}</span></button>`).join('')}</div></section>
  <section class="panel${attFloat?' attfloat':''}">${attFloat?'<button class="attx" data-act="attclose" aria-label="إغلاق">✕</button>':''}<header><div><h3>${esc(ev.title)}</h3><small><span class="chip ${ev.kind}">${KINDS[ev.kind]}</span> <span class="num">${fdate(ev.date)}</span>${ev.time?` · <bdi class="num">${esc(ev.time)}</bdi>`:''}${attMeta(ev).place?` · \u{1F4CD} ${esc(attMeta(ev).place)}`:''}${attMeta(ev).host?` · \u{1F464} صاحب السهرة: <b>${esc(attMeta(ev).host)}</b>`:''}</small></div>
   ${perms.edit?`<div class="rowact">${dr?`<button class="btn sm" data-act="attsave">حفظ</button>${rec.has(ev.id)?'<button class="btn ghost sm" data-act="attcancel">إلغاء التعديل</button>':''}<button class="btn ghost sm" data-act="attscan" type="button">\u{1F4F7} مسح بطاقة</button><button class="btn ghost sm" data-act="allpresent">الكل حاضر</button>`:'<button class="btn sm" data-act="attedit">تعديل الحضور</button>'}${ev.virt?`<button class="btn ghost sm" data-act="soiree" data-id="${ev.id.slice(2)}">فتح السهرة</button>`:`<button class="btn ghost sm" data-act="event" data-id="${ev.id}">تعديل الحصة</button><button class="btn ghost sm" data-act="plpost" data-k="event" data-id="${ev.id}">استطلاع للأعضاء</button>${perms.del?`<button class="btn danger sm" data-act="delevent" data-id="${ev.id}">حذف</button>`:''}`}</div>`:''}</header>
   ${attSo(ev.id)?`<div class="body"><small class="hint">${pln?'الأعضاء المخطَّط حضورهم لهذه السهرة ('+roster.length+'). لإضافة عضو آخر استعمل «استدعاء».':'لم تُحدَّد خطة حضور لهذه السهرة بعد، فتظهر قائمة الأعضاء كاملة.'}</small></div>`:''}<div class="tablewrap"><table class="atttbl"><tbody>${roster.map(m=>{const v=gs(m);return`<tr><td><span class="nm">${esc(m.name)}</span>${m.cat==='external'?' <span class="chip warn">خارجي</span>':''}${dr&&pln?` <button class="btn danger sm attx2" data-act="attrm" data-m="${m.id}" aria-label="إزالة ${esc(m.name)} من السهرة">\u2715</button>`:''}</td><td class="r"><div class="seg" role="group" aria-label="حالة ${esc(m.name)}">
   ${Object.entries(STAT).map(([k,l])=>`<button class="${k}" data-act="att" data-m="${m.id}" data-s="${k}" aria-pressed="${v===k}" ${dr?'':'disabled'}>${l}</button>`).join('')}</div>${v==='absent'||v==='excused'?(dr?`<input class="reason" data-reason="${m.id}" value="${esc((dr.map[m.id]||{}).reason||'')}" placeholder="${v==='excused'?'العذر':'سبب الغياب (اختياري)'}" aria-label="عذر ${esc(m.name)}">`:(rm[ev.id+'_'+m.id]?`<div class="reason-t"><small>${v==='excused'?'العذر':'السبب'}: ${esc(rm[ev.id+'_'+m.id])}</small></div>`:'')):''}${v==='late'?`<label class="mins"><input type="number" min="0" step="1" data-mins="${m.id}" value="${gm(m)||''}" placeholder="0" ${dr?'':'disabled'} aria-label="دقائق تأخر ${esc(m.name)}"> دقيقة</label>`:''}</td></tr>`}).join('')||'<tr><td>لا أعضاء مضافون بعد.</td></tr>'}</tbody></table></div>
   ${dr&&extAvail.length?`<div class="body" style="border-top:1px solid var(--line);display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label for="extsel">${pln?'استدعاء عضو غير مخطَّط':'استدعاء عضو خارجي'}</label><select id="extsel">${extAvail.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><button class="btn ghost sm" data-act="callext">استدعاء</button></div>`:''}
   <div class="body" style="display:flex;gap:8px;flex-wrap:wrap;border-top:1px solid var(--line)">${cnt.map(([k,n])=>`<span class="chip ${k==='present'?'good':k==='absent'?'bad':k==='late'?'warn':''}">${STAT[k]}: <bdi class="num">${n}</bdi></span>`).join('')}<span class="chip warn">مجموع التأخر: <bdi class="num">${roster.reduce((a,m)=>a+(gs(m)==='late'?gm(m):0),0)}</bdi> دقيقة</span></div>
   <div class="body" style="border-top:1px solid var(--line)"><div class="field"><label for="ev_report">تقرير الحصة (ما تمّ العمل عليه، الملاحظات، المتابعة)</label>${perms.edit?`<textarea id="ev_report" rows="4" style="width:100%">${esc(ev.report||'')}</textarea><div class="rowact" style="margin-top:8px"><button class="btn sm" data-act="repsave">حفظ التقرير</button></div>`:`<div>${ev.report?esc(ev.report).replace(/\n/g,'<br>'):'<small>لا تقرير.</small>'}</div>`}</div></div></section></div>`
  :`<div class="panel"><div class="empty"><b>${attSub==='show'?'لا حفلات في':'لا حصص تدريب في'} ${year}</b>${perms.edit?(attSub==='show'?'أضف أول حفلة لتسجيل الحضور.':'أضف أول تدريب أو تربص لتسجيل الحضور.'):'لم تُسجَّل حصص لهذه السنة بعد.'}</div></div>`}
  ${st.rows.length&&st.evs.length?`<section class="panel"><header><h3>ملخص الالتزام في ${year}</h3><small>الحضور يشمل المتأخر</small></header><div class="tablewrap"><table><thead><tr><th>العضو</th>${SUBK.map(k=>`<th class="r">${KINDS[k]}</th>`).join('')}<th class="r">مرات التأخر</th><th class="r">دقائق التأخر</th><th class="r">غياب</th><th class="r">بعذر</th><th>الالتزام العام</th></tr></thead><tbody>
  ${st.rows.map(r=>`<tr><td>${esc(r.m.name)}</td>${SUBK.map(k=>`<td class="r">${k3(r,k)}</td>`).join('')}<td class="r num">${sub(r,'late')}</td><td class="r num">${subMins(r)}</td><td class="r num">${sub(r,'absent')}</td><td class="r num">${sub(r,'excused')}</td>
  <td><div class="ratecell"><span class="bar ${r.rate<thOf(year)?'low':''}"><i style="width:${Math.min(100,r.rate||0)}%"></i></span><b class="num">${fmt(r.rate)}٪</b></div></td></tr>`).join('')}</tbody></table></div></section>`:''}`}

function vMembers(){
  const cf=cfg(),ms=sortedMembers(S.members),totW=coreMembers().reduce((a,m)=>a+num(m.weight,1),0);
  const hasDemo=COLS.some(c=>S[c].some(x=>x.demo));
  return`${readOnly()}
  <div class="bar-row"><p>الوزن هو أساس النسبة المقترحة لكل عضو في توزيع السهرات. يمكن تعديل النسب لكل سهرة عند تسجيلها.</p><div class="rowact">${flag('sort')?`<label class="inl" style="display:flex;gap:6px;align-items:center">ترتيب <select id="mem_sort" aria-label="ترتيب الأعضاء">${MSORTS.map(([k,l])=>`<option value="${k}" ${(cfg().memSort||'name')===k?'selected':''}>${l}</option>`).join('')}</select></label>`:''}${perms.edit?'<button class="btn ghost" data-act="mlall">روابط الفضاء لكل الأعضاء</button>':''}${addBtn('member','إضافة عضو')}${archBtn()}</div></div>
  <section class="panel"><header><h3>أعضاء الفرقة</h3><small>${activeMembers().length} نشط</small></header>
  ${ms.length?`<div class="dlist">${ms.map(m=>`<details class="drow"><summary><b>${esc(m.name)}</b>${m.office?' <span class="chip local">مكتب</span>':''}${m.active===false?' <span class="chip">معطَّل</span>':''}</summary><div class="dbody"><div class="dgrid"><span>الصفة</span><b>${esc(m.role||'—')}</b><span>الصنف</span><b>${CATM[m.cat||'primary']}</b><span>الوزن</span><b class="num">${fmt(num(m.weight,1))}</b><span>النسبة المقترحة</span><b class="num">${m.active!==false&&m.cat!=='external'&&totW?fmt(num(m.weight,1)/totW*100)+'٪':'—'}</b></div><div class="rowact"><button class="btn ghost sm" data-act="mcard" data-id="${m.id}">البطاقة والسجل</button>${waNum(m.phone)?`<a class="btn ghost sm" href="${waLink(m.phone,'')}" rel="noopener">واتساب</a>`:''}${perms.edit?`<button class="btn ghost sm" data-act="member" data-id="${m.id}">تعديل</button>${perms.del?`<button class="btn danger sm" data-act="del" data-c="members" data-id="${m.id}">حذف</button>`:''}`:''}</div></div></details>`).join('')}</div>`
  :`<div class="empty"><b>لا أعضاء بعد</b>أضف أعضاء الفرقة لتبدأ.${perms.admin?'':''}</div>`}</section>
`}


function hmTimes(){const w=wilOf(cfg().wil||47),d=today(),t=prayTimes(d,w[2],w[3],1),n=new Date(),nowm=n.getHours()*60+n.getMinutes();let nx=null;for(const k of Object.keys(PRAYERS)){if(t[k]!=null&&t[k]>nowm){nx=k;break}}return{w,t,nx}}
function hijriStr(){try{return new Intl.DateTimeFormat('ar-DZ-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric'}).format(new Date())}catch(e){return''}}
function flowCard(){
  const adm=isAdminU(),ST=[['members',2,'أضف الأعضاء وأرقام هواتفهم','يبدأ كل شيء من قائمة الأعضاء',S.members.length>0],['repertoire',2,'سجّل المحفوظات والأناشيد','لتُبرمج بها الحصص والتربصات',S.repertoire.length>0],['attendance',2,'جدول حصة تدريب وسجّل الحضور','يظهر الغياب في التحليلات',S.events.length>0&&S.att.length>0],['soirees',2,'سجّل طلبات السهرات والإيرادات','تُحسب منها المنحة والرصيد',S.soirees.length>0],['expenses',2,'سجّل المصاريف','تربص، رحلة، عتاد…',S.expenses.length>0],['camp',2,'برمج التربص: البرنامج والمهام والأناشيد','ثم أرسله PDF أو واتساب',S.camps.length>0],['whatsapp',1,'أرسل تذكيرات واتساب للأعضاء','برنامج، مهام، سهرات',false],['analytics',1,'اطّلع على القراءات التحليلية','للمقارنة بين السنوات',false]].filter(x=>lvl(x[0])>=x[1]);
  if(ST.length<2)return'';const done=ST.filter(x=>x[4]).length;
  return`<section class="panel"><header><h3>مسار العمل ${adm?'للمدير':'حسب صلاحياتك'}</h3><small><bdi class="num">${done}/${ST.length}</bdi> خطوات مُنجزة</small></header><div class="flow">${ST.map((x,i)=>`<button type="button" class="st ${x[4]?'ok':''}" data-act="tab" data-id="${x[0]}"><span class="no num">${x[4]?'✓':String(i+1).padStart(2,'0')}</span><span><b>${x[2]}</b><small>${x[3]}</small></span></button>`).join('')}</div></section>`}
function vHome(){
  const td=today(),adm=isAdminU(),L=[],nm=curName();
  const recd=new Set(S.att.map(a=>a.eventId));
  if(lvl('attendance')>=1){
    const rem=remDue();if(rem.length)L.push({t:`تذكير ${rem.length} حصة قريبة بالموعد`,s:rem.map(e=>e.title+' · '+fdate(e.date)).join(' — '),a:'tab',id:'attendance',b:'افتح الحضور',w:1});
    if(lvl('attendance')>=2)S.events.filter(e=>e.date<td&&e.date>=addDaysStr(td,-60)&&!recd.has(e.id)&&!e.demo).sort(byDateDesc).slice(0,3).forEach(e=>L.push({t:`لم يُسجَّل حضور «${e.title}»`,s:fdate(e.date)+' · '+KINDS[e.kind],a:'gosel',id:e.id,b:'سجّل الحضور'}))}
  if(adm){const n=S.users.filter(u=>u.pending).length;if(n)L.push({t:`${n} حساب عضو بانتظار موافقتك`,s:'أنشأه الأعضاء من صفحة الدخول',a:'tab',id:'settings',b:'راجعها',w:1})}
  if(lvl('members')>=1){const n=S.mmsg.filter(r=>!r.reply&&r.st!=='read').length;if(n)L.push({t:`${n} رسالة من الأعضاء بلا رد`,s:'وصلت من فضاء الأعضاء',a:'tab',id:'members',b:'اقرأها',w:1})}
  if(lvl('forms')>=1){const n=S.hreq.filter(r=>(r.st||'new')==='new').length;if(n)L.push({t:`${n} طلب سهرة جديد من الاستمارات`,s:'بانتظار المراجعة',a:'tab',id:'forms',b:'راجعها',w:1})}
  if(lvl('meetings')>=1){const o=S.tasks.filter(k=>!k.done),late=o.filter(k=>k.due&&k.due<td).length;if(o.length)L.push({t:`${o.length} مهمة مفتوحة من قرارات المكتب`,s:late?late+' منها تجاوزت أجلها':'',a:'tab',id:'meetings',b:'المهام',w:late?1:0})}
  if(lvl('gear')>=1){const bad=S.gear.filter(g=>g.cond&&g.cond!=='good'),late=bad.filter(g=>g.cond==='repair'&&g.rdue&&g.rdue<td).length;if(bad.length)L.push({t:`${bad.length} قطعة عتاد تحتاج إصلاحًا أو معطّلة`,s:late?late+' تجاوزت أجل الإصلاح':'',a:'tab',id:'gear',b:'العتاد',w:late?1:0})}
  if(lvl('camp')>=1){const nx=campsSorted().filter(c=>campState(c)!=='done')[0];if(nx){const st=campState(nx),d=st==='now'?0:Math.round((new Date(nx.start+'T12:00:00Z')-new Date(td+'T12:00:00Z'))/864e5),no=(nx.tasks||[]).filter(k=>!k.mid).length;if(d<=21)L.push({t:st==='now'?`التربص «${nx.title}» جارٍ الآن`:`تربص «${nx.title}» يبدأ ${d===1?'غدًا':'بعد '+d+' يوم'}`,s:no?no+' مهمة بلا مسؤول':'',a:'tab',id:'camp',b:'البرنامج',w:no?1:0})}}
  if(lvl('members')>=1){const n=activeMembers().filter(m=>!waNum(m.phone)).length;if(n)L.push({t:`${n} عضو بلا رقم هاتف صالح`,s:'لن تصلهم تذكيرات واتساب',a:'tab',id:'members',b:'الأعضاء'})}
  if(lvl('soirees')>=1){const n=noMCList().length;if(n)L.push({t:`${n} ${n===1?'سهرة قادمة':'سهرات قادمة'} بلا منشّط`,s:'أسنِد عضوًا صفته «منشط» من التخطيط',a:'tab',id:'soirees',b:'السهرات'})}
  if(lvl('soirees')>=1)S.soirees.filter(x=>stOf(x)==='accepted'&&(x.date===td||x.date===addDaysStr(td,1))).forEach(x=>{const r=soReady(x);L.unshift({t:(x.date===td?'سهرة اليوم: ':'سهرة غدًا: ')+(x.title||'سهرة'),s:[x.time,x.venue,x.hn&&('صاحبها: '+x.hn),r.tot?`${r.y}/${r.tot} أكّدوا`:''].filter(Boolean).join(' · '),a:'soview',id:x.id,b:'افتح',w:1})});
  if(lvl('attendance')>=1||lvl('expenses')>=1)L.push({t:'ملخص الشهر ولوحة الشرف',s:'السهرات والإيرادات والمصاريف وأكثر الأعضاء حضورًا',a:'monthsum',b:'اعرضه'});
  const up=[];
  if(lvl('attendance')>=1)S.events.filter(e=>e.date>=td).forEach(e=>up.push({d:e.date,tm:e.time,t:e.title,k:KINDS[e.kind],c:e.kind,p:e.place,a:'gosel',id:e.id}));
  if(lvl('trips')>=1)S.trips.filter(t=>(t.end||t.start||'')>=td&&t.st!=='cancel').forEach(t=>up.push({d:t.start>td?t.start:td,tm:t.depTime||'',t:(TRK[t.kind]||TRK.outing)[0]+': '+t.title,k:'خرجة',c:'camp',p:t.dest,a:'tab',id:'trips'}));
  if(lvl('camp')>=1)S.camps.filter(c=>(c.end||c.start)>=td).forEach(c=>up.push({d:c.start>td?c.start:td,tm:'',t:'تربص: '+c.title,k:'تربص',c:'camp',p:c.place,a:'tab',id:'camp'}));
  if(lvl('soirees')>=1)S.soirees.filter(x=>['accepted','request'].includes(stOf(x))&&x.date>=td).forEach(x=>up.push({d:x.date,tm:x.time,t:x.title||'سهرة',k:STSO[stOf(x)],c:'local',p:x.venue,a:'soview',id:x.id}));
  up.sort((a,b)=>String(a.d).localeCompare(String(b.d))||String(a.tm||'').localeCompare(String(b.tm||'')));
  const H=hmTimes(),days=d=>Math.round((new Date(d+'T12:00:00Z')-new Date(td+'T12:00:00Z'))/864e5),dl=d=>{const n=days(d);return n===0?'اليوم':n===1?'غدًا':n===2?'بعد غد':'بعد '+n+' يومًا'};
  const QA=[['attendance',2,'event','حصة تدريب','<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'],['soirees',2,'request','طلب سهرة',ICONS.soirees],['expenses',2,'expense','مصروف',ICONS.expenses],['members',2,'member','عضو جديد',ICONS.members],['meetings',2,'meeting','جلسة مكتب',ICONS.meetings],['repertoire',2,'rep','نشيد',ICONS.repertoire]].filter(q=>lvl(q[0])>=q[1]);
  const CK=adm?[['اسم الفرقة',!!cfg().name,'settings','الإعدادات'],['شعار الفرقة',!!cfg().logo,'settings','الإعدادات'],['ولاية الفرقة (لمواقيت الأذان)',cfg().wil!=null,'remcfg','اضبطها'],['إضافة الأعضاء',S.members.length>0,'members','الأعضاء'],['أرقام هواتف الأعضاء',S.members.length>0&&S.members.every(m=>waNum(m.phone)),'members','الأعضاء'],['رابط خاص لصاحب سهرة',S.hosts.length>0,'forms','الاستمارات'],['ربط واتساب للأعمال (للإرسال التلقائي)',!!S.settings.waDirect,'whatsapp','واتساب'],['تفعيل التذكير التلقائي',!!S.settings.remAuto,'remcfg','فعّله']]:[],ckDone=CK.filter(c=>c[1]).length;
  return`<div class="hm-hero"><div><h2>السلام عليكم${nm?'، '+esc(nm):''}</h2><small>${new Intl.DateTimeFormat('ar-DZ-u-nu-latn',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())}${hijriStr()?' · '+hijriStr():''}</small></div></div>
  <div class="hm-grid">
   <section class="panel"><header><h3>مواقيت الصلاة اليوم</h3><small>${esc(H.w[1])} — بحساب وزارة الشؤون الدينية</small></header><div class="body"><div class="hm-pr">${Object.entries(PRAYERS).map(([k,l])=>`<div class="${H.nx===k?'nx':''}">${l}<b class="num">${H.t[k]==null?'—':hmOf(H.t[k])}</b></div>`).join('')}</div></div></section>
   ${QA.length?`<section class="panel"><header><h3>إجراءات سريعة</h3></header><div class="qa">${QA.map(q=>`<button class="btn ghost" data-act="qa" data-id="${q[2]}"><svg viewBox="0 0 24 24" aria-hidden="true">${q[4]}</svg>${q[3]}</button>`).join('')}</div></section>`:''}
  </div>
  <div class="hm-grid">
   <section class="panel"><header><h3>يستحق انتباهك</h3><small>${L.length?L.length+' بند':'كل شيء على ما يرام'}</small></header>${L.length?L.map(x=>`<div class="todo"><div class="tx"><b>${esc(x.t)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}</div><button class="btn ${x.w?'':'ghost'} sm" data-act="${x.a}" data-id="${x.id}">${x.b}</button></div>`).join(''):'<div class="empty" style="padding:18px"><b>لا شيء معلَّق</b>لا تذكيرات ولا مهام متأخرة.</div>'}</section>
   <section class="panel"><header><h3>القادم</h3><small>حصص وسهرات</small></header>${up.length?up.slice(0,7).map(x=>`<div class="todo"><div class="tx"><b>${esc(x.t)}</b><small><span class="chip ${x.c}">${esc(x.k||'')}</span> <bdi class="num">${fdate(x.d)}${x.tm?' · '+esc(x.tm):''}</bdi>${x.p?' · '+esc(x.p):''}</small></div><span class="chip ${days(x.d)<=2?'warn':''}">${dl(x.d)}</span></div>`).join(''):'<div class="empty" style="padding:18px"><b>لا شيء قادم</b>لا حصص ولا سهرات مجدولة بعد.</div>'}</section>
  </div>
  ${flowCard()}
  ${adm&&ckDone<CK.length?`<section class="panel"><header><h3>تهيئة المنصة</h3><small><bdi class="num">${ckDone}/${CK.length}</bdi></small></header><div class="prog" role="progressbar" aria-valuenow="${ckDone}" aria-valuemax="${CK.length}"><i style="width:${Math.round(ckDone/CK.length*100)}%"></i></div>${CK.map(c=>`<div class="chk ${c[1]?'ok':''}"><span class="dot">${c[1]?'✓':''}</span><span class="tx">${c[0]}</span>${c[1]?'':`<button class="btn ghost sm" data-act="${c[2]==='remcfg'?'remcfg':'tab'}" data-id="${c[2]}">${c[3]}</button>`}</div>`).join('')}</section>`:''}`}

/* ===== المساعدة وما الجديد + النسخ الاحتياطي ===== */

/* ===== الرجوع: زر التطبيق + إيماءة/زر الرجوع في الهاتف (يغلق الطبقة العليا بدل إغلاق التطبيق) ===== */
let HD=0,HIGN=0,HLAST=0;
const hModalOpen=()=>{const m=$('#modal');return !!(m&&!m.hidden&&m.querySelector('.sheet'))};
const hSub=()=>{try{if(msgrOn())return MS.view!=='chats'||!!CM.conv;return tab==='community'&&WIN&&!!CM.conv}catch(e){return false}};
const hLayers=()=>{if(!auth)return 0;let n=0;if(WIN&&tab!=='home'&&!msgrOn())n++;if(hSub())n++;if(hModalOpen())n++;return n};
function hClose(){try{if(hModalOpen()){const b=document.querySelector('#modal [data-act=mclose]');if(b)b.click();else{$('#modal').hidden=true;$('#modal').innerHTML='';cur=null}return}
  if(hSub()){CM.conv=false;if(msgrOn())MS.view='chats';return render()}
  if(WIN&&tab!=='home')return winClose()}catch(e){}}
function hSync(){const L=hLayers();
  while(HD<L){try{const u=location.href;if(HD===0)history.replaceState({L:0},'',location.pathname+location.search);history.pushState({L:HD+1},'',u)}catch(e){break}HD++}
  if(HD>L){const k=HD-L;HD=L;HIGN+=k;try{history.go(-k)}catch(e){HIGN=0}}}
function hInit(){try{history.replaceState({L:-1},'',location.href);history.pushState({L:0},'',location.href)}catch(e){return}
  addEventListener('popstate',()=>{
    if(HIGN>0){HIGN--;return}
    if(HD>0){HD--;hClose();return}
    if(Date.now()-HLAST<2200){HLAST=0;history.back();return}
    HLAST=Date.now();toast('اضغط رجوع مرة أخرى للخروج من التطبيق');try{history.pushState({L:0},'',location.href)}catch(e){}});
  setInterval(hSync,350);document.addEventListener('click',()=>setTimeout(hSync,40),true)}
hInit();
/* ===== الإشعارات الذكية ===== */
const PUSHOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&location.protocol!=='file:';
const b64u=x=>{const r=atob((x+'='.repeat((4-x.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
const pushSubCur=async()=>{try{const r=await navigator.serviceWorker.ready;return await r.pushManager.getSubscription()}catch(e){return null}};
const pushPrefsL=()=>{try{return{msg:true,ev:true,req:true,...JSON.parse(localStorage.getItem('troupe_pp')||'{}')}}catch(e){return{msg:true,ev:true,req:true}}};
async function bellRefresh(){const on=PUSHOK()&&Notification.permission==='granted'&&!!(await pushSubCur());document.querySelectorAll('[data-act=bell]').forEach(b=>{b.textContent=on?'\u{1F514}':'\u{1F515}';b.title=on?'الإشعارات مفعّلة':'تفعيل الإشعارات'})}
async function pushModal(){
  let html='';const pr=pushPrefsL();
  if(!PUSHOK())html=`<p>هذا المتصفح لا يدعم الإشعارات.</p><p class="hint">على الآيفون: ثبّت المنصة أولًا من زر المشاركة ← «إضافة إلى الشاشة الرئيسية»، ثم افتحها من الأيقونة وفعّل الإشعارات (يتطلب iOS 16.4 فما فوق).</p>`;
  else if(Notification.permission==='denied')html=`<p>الإشعارات محظورة لهذا الموقع.</p><p class="hint">فعّلها من إعدادات المتصفح أو الجهاز (إعدادات الموقع ← الإشعارات ← سماح) ثم أعد فتح هذه النافذة.</p>`;
  else{const sub=await pushSubCur(),on=!!sub&&Notification.permission==='granted';
    html=on?`<p>الإشعارات <b style="color:var(--good,#15803d)">مفعّلة</b> على هذا الجهاز.</p><div class="pf-f" style="gap:10px;margin:10px 0"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-act="pushpref" data-id="msg" ${pr.msg?'checked':''}> الرسائل الجديدة</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-act="pushpref" data-id="ev" ${pr.ev?'checked':''}> ملخص المواعيد والمناسبات (صباحًا لليوم، ومساءً لليوم التالي)</label>${perms.admin?`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-act="pushpref" data-id="req" ${pr.req?'checked':''}> طلبات السهرات الجديدة</label>`:''}</div><div class="rowact"><button class="btn" data-act="pushtest">إرسال إشعار تجريبي</button><button class="btn ghost" data-act="pushoff">إيقاف على هذا الجهاز</button></div>`
      :`<p>فعّل الإشعارات لتصلك الرسائل الجديدة والمواعيد القادمة حتى والتطبيق مغلق.</p><button class="btn" data-act="pushon">\u{1F514} تفعيل الإشعارات</button>`;
    html+=`<ul class="hint" style="margin:14px 0 0;padding-inline-start:18px;line-height:1.9"><li>لا تصلك إلا الإشعارات التي تخصّك (مواعيدك ومهامك ومحادثاتك).</li><li>الإشعارات تعمل على مدار الساعة (24/24)، بما فيها الرسائل والمهام. أما ملخص المواعيد فيصل مرة صباحًا ومرة مساءً.</li><li>الرسائل المتتابعة في المحادثة نفسها تُدمج في إشعار واحد.</li><li>لا يظهر إشعار والتطبيق مفتوح أمامك.</li></ul>`}
  openModal({title:'الإشعارات',label:'تم',html,save:async()=>closeModal()})}
async function pushOn(){try{const k=await srv('pushKey');if(!k||!k.ok)return toast('الإشعارات لم تُفعَّل على الخادم بعد.');const perm=await Notification.requestPermission();if(perm!=='granted')return toast('لم يُسمح بالإشعارات.');
  const r=await navigator.serviceWorker.ready;let sub=await r.pushManager.getSubscription();if(!sub)sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(k.key)});
  const x=await srv('pushSub',auth.token,sub.toJSON(),pushPrefsL());if(!x||!x.ok)return toast((x&&x.msg)||'تعذّر التفعيل.');toast('فُعّلت الإشعارات ✓');await bellRefresh();closeModal();pushModal()}catch(e){toast('تعذّر التفعيل: '+(e.message||''))}}
async function pushOff(){try{const sub=await pushSubCur();if(sub){try{await srv('pushUnsub',auth.token,sub.endpoint)}catch(e){}await sub.unsubscribe()}toast('أُوقفت الإشعارات على هذا الجهاز.');await bellRefresh();closeModal();pushModal()}catch(e){toast('تعذّر الإيقاف.')}}
let _pOnce=false;
async function pushOnce(){if(_pOnce||!auth)return;_pOnce=true;
  try{const q=new URLSearchParams(location.search),g=q.get('go');if(g){history.replaceState(null,'',location.pathname+(g!=='home'?'#'+g:''));goItem(g,q.get('item')||'',q.get('ch')||'')}}catch(e){}
  try{if(PUSHOK()&&Notification.permission==='granted'){const sub=await pushSubCur();if(sub)await srv('pushSub',auth.token,sub.toJSON(),pushPrefsL())}}catch(e){}
  bellRefresh()}
const BN_ITEMS=['home','soirees','attendance','community','members'],BN_L={home:'الرئيسية',soirees:'السهرات',attendance:'الحضور',community:'الفضاء',members:'الأعضاء'};
function bnavSync(){let n=document.getElementById('bnav');const on=false;/* أُزيل الشريط السفلي بطلب المالك */
  if(!on){document.body.classList.remove('hasbn');if(n)n.hidden=true;return}
  if(!n){n=document.createElement('nav');n.id='bnav';n.setAttribute('aria-label','تنقّل سريع');document.body.appendChild(n)}
  n.hidden=false;const cur=(!WIN&&tab==='home')?'home':(WIN?tab:'');
  n.innerHTML=BN_ITEMS.filter(id=>lvl(id)>=1).map(id=>`<button type="button" data-bn="${id}" aria-current="${id===cur}">${emoImg(id)}<span>${BN_L[id]}</span></button>`).join('');
  document.body.classList.add('hasbn')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-bn]');if(b){e.preventDefault();goTo(b.dataset.bn)}});
addEventListener('resize',()=>{try{bnavSync()}catch(e){}});
let ANN=[],annT=0;
const ANNK={info:['\u{1F4E2}','إعلان'],urgent:['\u{1F6A8}','عاجل'],event:['\u{1F389}','مناسبة'],thanks:['\u{1F490}','شكر وتهنئة']};
let RSD=null;
function restoreOpen(f){const rd=new FileReader();rd.onload=()=>{let d;try{d=JSON.parse(rd.result)}catch(e){return toast('الملف ليس نسخة صالحة.')}
  const src=d&&d.data&&typeof d.data==='object'?d.data:d,cols=COLS.filter(c=>c!=='users'&&Array.isArray(src[c])&&src[c].length);
  if(!cols.length)return toast('لا توجد بيانات قابلة للاستعادة في هذا الملف.');
  RSD={src,cols};const tot=cols.reduce((n,c)=>n+src[c].length,0);
  openModal({title:'استعادة النسخة',html:`<p>وُجد في الملف <b>${tot}</b> سجلًّا في ${cols.length} قسمًا${d.at?' (بتاريخ '+esc(String(d.at).slice(0,10))+')':''}:</p><div class="hint" style="line-height:2">${cols.map(c=>esc(TABFULL[c]||SECNAME[c]||c)+' ('+src[c].length+')').join(' · ')}</div><label style="display:flex;gap:8px;align-items:center;margin:12px 0"><input type="checkbox" id="rs_rep"> استبدال: احذف الموجود في هذه الأقسام قبل الاستعادة</label><p class="hint">بدون الاستبدال تُضاف السجلات وتُحدَّث المتطابقة دون حذف شيء.</p>`,label:'استعادة الآن',
    save:async()=>{const rep=$('#rs_rep').checked;let n=0;try{for(const c of cols){const L=src[c];let first=true;if(!L.length&&rep){await srv('restoreDocs',auth.token,c,[],true)}
      for(let i=0;i<L.length;i+=150){merr('جارٍ الاستعادة… '+(TABFULL[c]||c)+' '+Math.min(i+150,L.length)+'/'+L.length);const r=await srv('restoreDocs',auth.token,c,L.slice(i,i+150),rep&&first);first=false;if(!r||!r.ok)throw new Error((r&&r.msg)||'فشل');n+=r.imported}}
      toast('تمت استعادة '+n+' سجلًّا ✓');closeModal();setTimeout(()=>location.reload(),900)}catch(e){merr('توقفت الاستعادة: '+(e.message||'خطأ'))}}})};
  rd.readAsText(f)}
document.addEventListener('change',e=>{if(e.target.id==='rs_file'){const f=e.target.files&&e.target.files[0];e.target.value='';if(f)restoreOpen(f)}});
function bakNudge(){try{const old=document.getElementById('bakbar');
  const last=+localStorage.getItem('troupe_lastbak')||0,snz=+localStorage.getItem('troupe_bakz')||0,has=['members','soirees','expenses'].some(k=>(S[k]||[]).length>0);
  const need=!!auth&&!SPACE&&perms.admin&&has&&Date.now()-last>7*864e5&&Date.now()>snz;
  if(!need){if(old)old.remove();return}
  if(old)return;const d=document.createElement('div');d.id='bakbar';d.className='sysbar';d.setAttribute('role','alert');
  d.innerHTML='<span>\u{1F4BE} مرّ أكثر من أسبوع على آخر نسخة احتياطية. نزّل نسخة الآن لحماية بياناتك.</span><button class="btn sm" data-act="bakgo">تنزيل</button><button class="btn ghost sm" data-act="bakz">لاحقًا</button>';
  document.body.appendChild(d)}catch(e){}}
function annLoad(force){if(!force&&Date.now()-annT<60000)return;annT=Date.now();srv('annList').then(r=>{if(r&&r.ok&&Array.isArray(r.ann)&&JSON.stringify(r.ann)!==JSON.stringify(ANN)){ANN=r.ann;landSig='';render()}}).catch(()=>{})}
function annSeenGet(){try{return num(localStorage.getItem('troupe_annseen'))}catch(e){return 0}}
function annUnseen(){const sn=annSeenGet();return ANN.filter(x=>num(x.at)>sn).length}
function annSeen(){try{localStorage.setItem('troupe_annseen',String(Math.max(0,...ANN.map(x=>num(x.at)))))}catch(e){}}
function annBox(inner){if(!ANN.length)return '';
  const h=ANN.map(x=>{const k=ANNK[x.kind]||ANNK.info;return `<button type="button" class="annrow ann-${esc(x.kind||'info')}" data-act="annview" data-id="${esc(x.id)}"><span class="annic">${k[0]}</span><b>${esc(x.title)}${x.pin?' <i title="مثبّت">\u{1F4CC}</i>':''}</b><small>${esc(x.date?fdate(x.date):'')}</small><em aria-hidden="true">\u{2039}</em></button>`}).join('');
  return inner?`<div class="annlist">${h}</div>`:`<section class="annbox" aria-label="إعلانات الفرقة"><h3>\u{1F4E2} إعلانات الفرقة</h3><div class="annlist">${h}</div></section>`}
function annView(id){const x=ANN.find(y=>y.id===id)||S.ann.find(y=>y.id===id);if(!x)return;const k=ANNK[x.kind]||ANNK.info;
  openModal({title:k[0]+' '+x.title,label:'إغلاق',html:`<div class="annd"><div class="rowact" style="margin-bottom:8px"><span class="chip">${esc(k[1])}</span>${x.date?`<span class="chip">${esc(fdate(x.date))}</span>`:''}${x.until?`<span class="chip warn">حتى ${esc(fdate(x.until))}</span>`:''}${x.pin?'<span class="chip good">\u{1F4CC} مثبّت</span>':''}</div>${x.text?`<p style="white-space:pre-wrap;line-height:1.9;margin:0">${esc(x.text)}</p>`:'<p class="hint">لا تفاصيل إضافية.</p>'}</div>`,save:async()=>closeModal()})}
function annState(x){const td=today();return x.draft?['مسودة','']:x.start&&x.start>td?['مجدول','warn']:x.until&&x.until<td?['منتهٍ','']:['منشور','good']}
function vAnn(){const ed=perms.edit&&lvl('ann')>=2,L=[...S.ann].sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||String(b.date||'').localeCompare(String(a.date||'')));
  return `<div class="bar-row"><p>الإعلانات تظهر لجميع الأعضاء: في صفحة الدخول، وفي الصفحة الرئيسية، وفي «الإعلانات» داخل فضاء الأعضاء. أنشئ إعلانًا واضغط «نشر» وسيصل إشعار لمن فعّل الإشعارات.</p>${ed?'<button class="btn" data-act="annnew">+ إعلان جديد</button>':''}</div>
  ${L.length?L.map(x=>{const k=ANNK[x.kind]||ANNK.info,st=annState(x);return `<section class="card" style="margin-bottom:12px"><div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap"><b>${k[0]} ${esc(x.title)}${x.pin?' \u{1F4CC}':''}</b><span class="chip ${st[1]}">${st[0]}</span></div>${x.text?`<p style="white-space:pre-wrap;margin:8px 0">${esc(x.text)}</p>`:''}<small class="hint">${esc(k[1])}${x.date?' · '+esc(fdate(x.date)):''}${x.until?' · ينتهي '+esc(fdate(x.until)):''}</small>${ed?`<div class="rowact" style="margin-top:8px"><button class="btn ghost sm" data-act="annedit" data-id="${x.id}">تعديل</button><button class="btn ghost sm" data-act="annpin" data-id="${x.id}">${x.pin?'إلغاء التثبيت':'تثبيت'}</button><button class="btn ghost sm" data-act="anndraft" data-id="${x.id}">${x.draft?'نشر':'إخفاء'}</button><button class="btn ghost sm" data-act="anndel" data-id="${x.id}">حذف</button></div>`:''}</section>`}).join(''):'<div class="note">لا إعلانات بعد. اضغط «+ إعلان جديد».</div>'}`}
function annModal(id){const x=id?S.ann.find(y=>y.id===id):null,o=x||{title:'',text:'',kind:'info',until:'',pin:0,draft:0};
  openModal({title:id?'تعديل الإعلان':'إعلان جديد',html:`${fld('العنوان','an_t','text',o.title,'maxlength="120" placeholder="مثال: تغيير موعد حصة الجمعة"')}<div class="field"><label for="an_x">النص</label><textarea id="an_x" rows="5" maxlength="1500" placeholder="اكتب تفاصيل الإعلان…">${esc(o.text||'')}</textarea></div><div class="grid2">${sel('النوع','an_k',Object.entries(ANNK).map(([k,v])=>[k,v[1]]),o.kind||'info')}${fld('ينتهي عرضه بتاريخ (اختياري)','an_u','date',o.until||'')}</div><label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="an_p" ${o.pin?'checked':''}> تثبيت في أعلى القائمة</label>${id?'':'<label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="an_n" checked> إرسال إشعار للأعضاء الآن</label>'}`,
  save:async()=>{const title=v('an_t');if(!title)return merr('اكتب عنوان الإعلان.');
    const d={...(x||{createdAt:Date.now()}),title,text:v('an_x'),kind:v('an_k'),until:v('an_u'),pin:$('#an_p').checked?1:0,date:(x&&x.date)||today(),at:Date.now()};if(!id)d.notify=$('#an_n')&&$('#an_n').checked?1:0;delete d.id;
    const nid=id||newId('ann');merr('جارٍ الحفظ…');if(await wr(()=>db.doc('ann/'+nid).set(d))){closeModal();annLoad(true)}}})}
async function annAct(a,id,b){const x=S.ann.find(y=>y.id===id);
  if(a==='annnew')return annModal('');
  if(a==='annview')return annView(id);
  if(!x)return;
  if(a==='annedit')return annModal(id);
  const upd=p=>wr(()=>db.doc('ann/'+id).update(p)).then(ok=>{if(ok){toast('تم');annLoad(true)}});
  if(a==='annpin')return upd({pin:x.pin?0:1,at:Date.now()});
  if(a==='anndraft')return upd({draft:x.draft?0:1,at:Date.now()});
  if(a==='anndel'){if(b.dataset.arm!=='1'){b.dataset.arm='1';const o=b.textContent;b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent=o}},3000);return}
    if(await wr(()=>db.doc('ann/'+id).delete())){toast('حُذف');annLoad(true)}}}

/* ===== لمسات إضافية: جاهزية، تجهيز، تأكيد حضور، عرض سعر، ملخص شهري، لوحة شرف، بطاقة عضو ===== */
const rsvpOf=(so,mid)=>(so.rsvp&&so.rsvp[mid])||'';
function soReady(so){const ids=Object.keys(so.plan||{}).filter(k=>so.plan[k]);let y=0,n=0;ids.forEach(k=>{const r=rsvpOf(so,k);if(r==='y')y++;else if(r==='n')n++});
  const conf=[];ids.forEach(k=>{S.soirees.filter(o=>o.id!==so.id&&o.date===so.date&&['accepted','done'].includes(stOf(o))&&o.plan&&o.plan[k]).forEach(o=>{const m=S.members.find(x=>x.id===k);conf.push((m?m.name:'')+' ← '+(o.title||'سهرة أخرى'))})});
  return{ids,tot:ids.length,y,n,w:ids.length-y-n,conf}}
function soExtra(so){const r=soReady(so),ed=perms.edit,mn=k=>{const m=S.members.find(x=>x.id===k);return m?esc(m.name):''},need=num(so.need);
  let h='<div class="ms-sec" style="margin-top:14px;font-weight:700">جاهزية الفرقة</div><div style="padding:6px 0;line-height:1.9">'+
   (r.tot?`<b>${r.y}</b> مؤكد · <b>${r.n}</b> معتذر · <b>${r.w}</b> لم يجب — من ${r.tot} مخطَّط`+(need?` · المطلوب <b>${need}</b> ${r.y<need?`<span class="chip bad">ينقص ${need-r.y}</span>`:'<span class="chip">مكتمل ✓</span>'}`:''):'<small>لم يُخطَّط أعضاء لهذه السهرة بعد.</small>')+
   (r.conf.length?`<div class="chip bad" style="margin-top:6px;white-space:normal">⚠ تعارض موعد: ${esc(r.conf.join('، '))}</div>`:'')+
   (r.tot?`<div style="margin-top:6px;font-size:13px">${r.ids.map(k=>`${mn(k)} ${rsvpOf(so,k)==='y'?'✅':rsvpOf(so,k)==='n'?'❌':'⏳'}`).join(' · ')}</div>`:'')+'</div>';
  const ck=so.chk||[];
  h+='<div class="ms-sec" style="margin-top:10px;font-weight:700">قائمة التجهيز</div>'+(ck.length?ck.map((x,i)=>`<label style="display:flex;gap:8px;align-items:center;padding:4px 0"><input type="checkbox" ${x.d?'checked':''} ${ed?`data-act="chktog" data-id="${so.id}" data-i="${i}"`:'disabled'}><span style="flex:1;${x.d?'text-decoration:line-through;opacity:.6':''}">${esc(x.t)}</span>${ed?`<button class="btn danger sm" data-act="chkdel" data-id="${so.id}" data-i="${i}" type="button">✕</button>`:''}</label>`).join(''):'<small>لا عناصر بعد (عتاد، لباس، …).</small>');
  const tel=waNum(so.hp),map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([so.venue,so.ha].filter(Boolean).join(' '));
  h+=`<div class="rowact" style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px">${tel?`<a class="btn ghost sm" href="tel:+${tel.replace(/\D/g,'')}">📞 اتصال</a>`:''}${so.venue||so.ha?`<a class="btn ghost sm" href="${map}" target="_blank" rel="noopener">🗺️ الخريطة</a>`:''}`+
   (ed?`<button class="btn ghost sm" data-act="chkadd" data-id="${so.id}" type="button">＋ عنصر تجهيز</button><button class="btn ghost sm" data-act="soneed" data-id="${so.id}" type="button">🎯 العدد المطلوب</button><button class="btn ghost sm" data-act="soask" data-id="${so.id}" type="button">🔔 اطلب تأكيد الحضور</button><button class="btn ghost sm" data-act="soquote" data-id="${so.id}" type="button">🧾 عرض سعر PDF</button><button class="btn ghost sm" data-act="socontract" data-id="${so.id}" type="button">\u{1F4DD} عقد بتوقيع</button><button class="btn ghost sm" data-act="sopub" data-id="${so.id}" type="button">${so.pub?'🚫 إزالة من الجدول العام':'📢 نشر في الجدول العام'}</button>`:'')+'</div>';
  return h}
const ymOf=d=>String(d||'').slice(0,7),ymAdd=(ym,k)=>{const[y,m]=ym.split('-').map(Number),t=new Date(Date.UTC(y,m-1+k,1));return t.getUTCFullYear()+'-'+String(t.getUTCMonth()+1).padStart(2,'0')};
const MONTHS=['جانفي','فيفري','مارس','أفريل','ماي','جوان','جويلية','أوت','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function monthData(ym){const sos=S.soirees.filter(x=>stOf(x)==='done'&&ymOf(x.date)===ym),inc=sos.reduce((a,x)=>a+num(x.amount),0),exp=S.expenses.filter(x=>ymOf(x.date)===ym).reduce((a,x)=>a+num(x.amount),0);
  const evs=S.events.filter(e=>ymOf(e.date)===ym&&S.att.some(a=>a.eventId===e.id)),evIds=new Set(evs.map(e=>e.id));
  const rank=activeMembers().map(m=>{const rs=S.att.filter(a=>a.memberId===m.id&&evIds.has(a.eventId)),ok=rs.filter(a=>a.status==='present'||a.status==='late').length;return{m,ok,tot:evs.length,rate:evs.length?ok/evs.length:0}}).filter(x=>x.ok>0).sort((a,b)=>b.ok-a.ok||b.rate-a.rate);
  return{sos,inc,exp,evs,rank}}
function monthSum(ym){ym=ym||today().slice(0,7);const d=monthData(ym),[y,m]=ym.split('-').map(Number),top=d.rank.slice(0,6),medal=['🥇','🥈','🥉'];
  openModal({title:'ملخص '+MONTHS[m-1]+' '+y,label:'إغلاق',html:`<div class="rowact" style="display:flex;gap:6px;justify-content:space-between"><button class="btn ghost sm" data-act="monthsum" data-ym="${ymAdd(ym,-1)}" type="button">‹ الشهر السابق</button><button class="btn ghost sm" data-act="monthsum" data-ym="${ymAdd(ym,1)}" type="button">الشهر التالي ›</button></div>
   <div class="grid2" style="margin-top:10px"><div class="card"><small>السهرات المنفذة</small><div style="font-size:26px;font-weight:800">${d.sos.length}</div></div><div class="card"><small>الحصص المسجَّل حضورها</small><div style="font-size:26px;font-weight:800">${d.evs.length}</div></div><div class="card"><small>إيراد السهرات</small><div style="font-size:20px;font-weight:800">${money(d.inc)}</div></div><div class="card"><small>المصاريف</small><div style="font-size:20px;font-weight:800">${money(d.exp)}</div></div></div>
   <div class="ms-sec" style="margin-top:14px;font-weight:700">🏆 لوحة شرف الحضور</div>${top.length?top.map((x,i)=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><span style="width:28px;text-align:center">${medal[i]||i+1}</span><b style="flex:1">${esc(x.m.name)}${i===0&&d.evs.length>=2?' <span class="chip warn">عضو الشهر</span>':''}</b><small>${x.ok}/${x.tot}</small><button class="btn ghost sm" data-act="mcard" data-id="${x.m.id}" type="button">🪪 بطاقة</button></div>`).join(''):'<p class="hint">لا حضور مسجَّل في هذا الشهر.</p>'}
   <div class="rowact" style="margin-top:12px"><button class="btn ghost sm" data-act="monthpdf" data-ym="${ym}" type="button">📄 تصدير PDF</button></div>`,save:async()=>closeModal()})}
async function monthPdf(ym){const d=monthData(ym),[y,m]=ym.split('-').map(Number),rows=d.rank.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.m.name)}</td><td>${x.ok} / ${x.tot}</td></tr>`).join('');
  const h=`<h3>ملخص ${MONTHS[m-1]} ${y}</h3><table><tbody><tr><td>السهرات المنفذة</td><td>${d.sos.length}</td></tr><tr><td>إيراد السهرات</td><td>${fmt(d.inc)} د.ج</td></tr><tr><td>المصاريف</td><td>${fmt(d.exp)} د.ج</td></tr><tr><td>الحصص المسجَّلة</td><td>${d.evs.length}</td></tr></tbody></table><h3>لوحة شرف الحضور</h3><table><thead><tr><th>#</th><th>العضو</th><th>الحضور</th></tr></thead><tbody>${rows||'<tr><td colspan=3>لا حضور</td></tr>'}</tbody></table>`;
  await exportPdf((cfg().name||'الفرقة')+' — ملخص '+MONTHS[m-1]+' '+y,[],'ملخص-'+ym+'.pdf',h)}
async function soQuote(id){const so=S.soirees.find(x=>x.id===id);if(!so)return;const tot=num(so.amount),dep=S.bank.filter(t=>t.type==='deposit'&&t.sid===id).reduce((a,t)=>a+num(t.amount),0),row=(k,v)=>v?`<tr><td style="width:34%"><b>${k}</b></td><td>${v}</td></tr>`:'';
  const h=`<h3>عرض سعر / فاتورة سهرة</h3><p>رقم: ${esc(String(id).slice(-6))} · بتاريخ ${fdate(today())}</p><table><tbody>${row('السهرة',esc(so.title||''))}${row('التاريخ والوقت',esc(fdate(so.date))+(so.time?' · '+esc(so.time):''))}${row('المكان',esc([so.venue,so.ha].filter(Boolean).join(' — ')))}${row('صاحب السهرة',esc(so.hn||''))}${row('المبلغ الإجمالي',tot?fmt(tot)+' د.ج':'')}${row('العربون المدفوع',dep?fmt(dep)+' د.ج':'')}${row('المتبقي',tot?fmt(Math.max(0,tot-dep))+' د.ج':'')}</tbody></table><p style="margin-top:14px;color:#555">شكرًا لثقتكم. هذا العرض مرتبط بالتاريخ والمكان المذكورين أعلاه.</p>`;
  await exportPdf((cfg().name||'الفرقة')+' — عرض سعر',[],'عرض-سعر-'+(so.title||id).replace(/[^\p{L}\p{N} ._-]/gu,'')+'.pdf',h)}
async function memberCard(mid){const m=S.members.find(x=>x.id===mid);if(!m)return;try{await loadLib('h2c')}catch(e){return toast('تعذّر تحميل أداة الصور')}let qrImg='';try{await loadLib('qr');const q=qrcode(0,'M');q.addData('TL:'+m.id);q.make();qrImg=q.createDataURL(4,0)}catch(e){}const o=cfg(),host=document.createElement('div');host.style.cssText='position:fixed;left:-9999px;top:0;width:520px';
  host.innerHTML=`<div style="width:520px;height:300px;border-radius:22px;background:linear-gradient(135deg,#0B2A4A,#1B5E86);color:#fff;direction:rtl;font-family:'Tajawal',sans-serif;padding:26px;box-sizing:border-box;position:relative;overflow:hidden"><img src="${esc(o.logo)}" alt="" style="width:64px;height:64px;object-fit:contain;border-radius:14px;background:rgba(255,255,255,.12);padding:6px"><div style="font-size:15px;opacity:.85;margin-top:8px">${esc(o.appTitle||o.name||'الفرقة')}</div><div style="position:absolute;bottom:58px;right:26px;left:26px"><div style="font-size:32px;font-weight:800">${esc(m.name)}</div><div style="font-size:17px;color:#F5C453;margin-top:4px">${esc(m.role||'عضو')}</div></div>${qrImg?`<img src="${qrImg}" alt="" style="position:absolute;top:22px;left:22px;width:96px;height:96px;border-radius:10px;background:#fff;padding:5px">`:''}<div style="position:absolute;bottom:20px;right:26px;font-size:12px;opacity:.7">بطاقة عضوية · ${today().slice(0,4)}</div></div>`;
  document.body.appendChild(host);
  try{const im=host.querySelector('img');if(im&&im.decode)await im.decode().catch(()=>{});const c=await html2canvas(host.firstChild,{scale:2,backgroundColor:null,useCORS:true}),blob=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([blob],'card.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:m.name});else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='بطاقة-'+m.name+'.png';a.click()}}catch(e){if(!(e&&e.name==='AbortError'))toast('تعذّر إنشاء البطاقة')}finally{host.remove()}}
async function creAct(a,id,b){const so=S.soirees.find(x=>x.id===id),up=p=>wr(()=>db.doc('soirees/'+id).update(p)),re=()=>viewItem('soirees',id);
  if(a==='soview')return viewItem('soirees',id);
  if(a==='monthsum')return monthSum(b.dataset.ym);
  if(a==='monthpdf')return monthPdf(b.dataset.ym);
  if(a==='mcard')return memberCard(id);
  if(a==='rsvp'){try{const r=await srv('rsvp',auth.token,id,b.dataset.a);if(!r||!r.ok)return toast((r&&r.msg)||'تعذّر الحفظ');const x=CM.mine&&CM.mine.soirees&&CM.mine.soirees.find(k=>k.id===id);if(x)x.rsvp=r.ans;msMine('appts');toast(r.ans==='y'?'سُجّل تأكيد حضورك ✅':'سُجّل اعتذارك')}catch(e){toast('تعذّر الاتصال')}return}
  if(!so)return;
  if(a==='soask'){const r=await srv('askRsvp',auth.token,id);return toast(r&&r.ok?(r.asked?`طُلب التأكيد من ${r.asked} عضو (وصل ${r.n} إشعار)`:'كل المخطَّطين أجابوا أو لا حساب لهم'):((r&&r.msg)||'تعذّر الإرسال'))}
  if(a==='soneed'){const v=prompt('كم عضوًا تحتاج هذه السهرة؟',so.need||'');if(v===null)return;if(await up({need:Math.max(0,Math.round(num(v)))}))re();return}
  if(a==='chkadd'){const t=(prompt('عنصر جديد في قائمة التجهيز (عتاد، لباس…)')||'').trim();if(!t)return;if(await up({chk:[...(so.chk||[]),{t:t.slice(0,80),d:false}]}))re();return}
  if(a==='chktog'||a==='chkdel'){const i=+b.dataset.i,c=[...(so.chk||[])];if(!c[i])return;if(a==='chktog')c[i]={...c[i],d:!c[i].d};else c.splice(i,1);if(await up({chk:c}))re();return}
  if(a==='sopub'){const nv=!so.pub;if(await up({pub:nv})){toast(nv?'ستظهر في الجدول العام للاستمارة (إن كانت مقبولة وقادمة)':'أُزيلت من الجدول العام');re()}return}
  if(a==='soquote')return soQuote(id)}
function viewItem(g,it){
  const row=(k,v)=>v===''||v==null?'':`<div style="display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--line)"><b style="min-width:96px">${emo(k)}</b><span style="flex:1">${v}</span></div>`;
  let title='',body='',edit='';
  if(g==='soirees'){const so=S.soirees.find(x=>x.id===it);if(!so)return false;
    const pl=S.members.filter(m=>so.plan&&so.plan[m.id]).map(m=>esc(m.name)).join('، ');
    title=so.title||'سهرة';edit=(so.st==='request'?'request':'soiree');
    body=row('الحالة',esc(STSO[stOf(so)]||''))+row('التاريخ',esc(fdate(so.date))+(so.time?' · '+esc(so.time):''))+row('النوع',esc(KINDS[so.kind]||''))+row('صاحب السهرة',esc(so.hn||''))+row('الهاتف',so.hp?`<bdi dir="ltr">${esc(so.hp)}</bdi>`:'')+row('المكان',esc(so.venue||''))+row('العنوان',esc(so.ha||''))+row('المبلغ',so.amount!==''&&so.amount!=null?money(so.amount):'')+row('الأعضاء المخطَّطون',pl)+row('ملاحظة',esc(so.note||''))+soExtra(so)}
  else if(g==='attendance'){const e=S.events.find(x=>x.id===it);if(!e)return false;
    const rs=(S.att||[]).filter(a=>a.eventId===it);title=e.title||'حصة';edit='event';
    const names=()=>rs.filter(a=>a.status==='present'||a.status==='late').map(a=>{const m=S.members.find(x=>x.id===a.memberId);return m?esc(m.name):''}).filter(Boolean).join('، ');
    body=row('التاريخ',esc(fdate(e.date))+(e.time?' · '+esc(e.time):''))+row('النوع',esc(KINDS[e.kind]||''))+row('المكان',esc(e.place||''))+row('المسجَّلون',String(rs.length))+row('الحاضرون',names())}
  else return false;
  openModal({title,label:'إغلاق',html:`<div>${body||'<p class="hint">لا تفاصيل.</p>'}</div>${perms.edit&&edit?`<div class="rowact" style="margin-top:14px"><button class="btn ghost sm" data-act="${edit}" data-id="${esc(it)}">تعديل</button></div>`:''}`,save:async()=>closeModal()});
  return true}
function goItem(g,it,ch){
  if(ch){CM.ch=ch;CM.conv=true;CM.view='chat';if(msgrOn()){MS.view='chats';try{msgrDraw()}catch(e){}return}return goTo('community')}
  goTo(g);if(!it)return;let n=0;
  const t=setInterval(()=>{n++;try{
    const L={soirees:S.soirees,attendance:S.events,trips:S.trips,forms:S.hreq,camp:S.camps}[g]||[];
    if(L.find(x=>x.id===it)){clearInterval(t);
      if(g==='trips'){tripSel=it;render()}
      else if(g==='soirees'||g==='attendance')viewItem(g,it);
      setTimeout(()=>{const e=document.querySelector('[data-id="'+it+'"]');if(e&&e.scrollIntoView)e.scrollIntoView({block:'center'})},250)}
    else if(n>25)clearInterval(t)}catch(e){clearInterval(t)}},300)}
function goTo(id){if(auth&&id==='ann'&&msgrOn()){MS.view='ann';CM.conv=false;return msgrDraw()}if(!auth||!TABS.some(t=>t[0]===id)||lvl(id)<1||msgrOn())return;if(id==='home'){WIN=false;tab='home';try{history.replaceState(null,'','#')}catch(e){}return render()}tab=id;WIN=true;try{history.replaceState(null,'','#'+id)}catch(e){}render()}
try{if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.go)goItem(e.data.go,e.data.item||'',e.data.ch||'')})}catch(e){}

const APPV='2026.12.12';
const NEWS=[['\u{1F4F2}','تثبيت المنصة كتطبيق','تظهر لك أيقونة بشعار الجمعية على الهاتف والحاسوب (من خيار «تثبيت» أو «إضافة إلى الشاشة الرئيسية»).'],['\u{1F4AC}','فضاء الأعضاء بنمط الواتساب','بحث ومرشحات وصور للأعضاء والمجموعات وملف شخصي يملؤه كل عضو.'],['\u{1F68C}','الخرجات والسفريات','برنامج ومشاركون ومدفوعات وميزانية ونقل وتجهيزات ودعوة جاهزة للواتساب.'],['\u{1F399}\u{FE0F}','تبويب المنشطين','20 نموذج كلمة تنشيط و33 عبارة وأبيات، تُملأ بيانات صاحب الحفل تلقائيًا.'],['\u{1F4B0}','أسعار السهرات والتنبيهات','جدول أسعار حسب النوع، وتنبيه للسهرات بلا منشّط، وسهرات مجانية.'],['\u{1F310}','رابط عام لطلب سهرة','يُنشر للناس ويصلك الطلب في «بوابة أصحاب السهرات».'],['\u{1F4BE}','نسخة احتياطية كاملة','من الإعدادات: تنزيل ملف بكل بيانات الفرقة بضغطة.']];
const HELP=[['\u{1F680}','البداية السريعة','أضف الأعضاء، ثم سجّل التدريبات من «الحضور»، وأنشئ السهرات من «السهرات»، وتابع المصاريف والمنحة والصندوق من أقسامها.'],['\u{1F465}','أعطِ كل عضو فضاءه','من «الأعضاء» انسخ رابط الفضاء وأرسله بواتساب؛ يرى العضو مهامه ومواعيده ويراسل الفرقة ويكمل ملفه.'],['\u{1F4F2}','واتساب','قوالب جاهزة تُملأ بياناتها تلقائيًا، وللرد على أصحاب السهرات قسم خاص.'],['\u{1F512}','الأمان','الرموز السرية مشفّرة. إن نسي مستخدم رمزه فاضغط «رمز جديد» عنده. لا تشارك مفتاح المالك.'],['\u{1F4BE}','النسخ الاحتياطي','يأخذ الخادم نسخة أسبوعية تلقائيًا، ويمكنك تنزيل نسخة كاملة بنفسك من «الإعدادات».'],['\u{1F50E}','بحث سريع','اضغط Ctrl+K للبحث عن عضو أو سهرة أو تربص أو نشيد من أي صفحة.']];
function helpModal(){const sec=(t,L)=>`<h3 style="margin:14px 0 6px">${t}</h3>${L.map(([i,h,b])=>`<div style="display:flex;gap:10px;padding:7px 0;border-top:1px solid var(--line)"><span style="font-size:22px">${i}</span><div><b>${h}</b><div class="hint" style="line-height:1.7">${b}</div></div></div>`).join('')}`;
  try{localStorage.setItem('troupe_news',APPV)}catch(e){}
  openModal({title:'مساعدة وما الجديد',label:'تم',html:`<div style="max-height:62vh;overflow:auto">${sec('ما الجديد',NEWS)}${sec('أساسيات الاستعمال',HELP)}<p class="hint" style="margin-top:12px">رقم الإصدار: ${APPV}</p></div>`,save:async()=>closeModal()})}
let _newsDone=false;
function newsOnce(){if(_newsDone||!auth||!perms.admin)return;_newsDone=true;let seen='';try{seen=localStorage.getItem('troupe_news')||''}catch(e){}if(seen===APPV)return;if(!seen){try{localStorage.setItem('troupe_news',APPV)}catch(e){}return}setTimeout(()=>{if(!$('#modal .sheet'))helpModal()},1200)}
function backupDownload(){if(!perms.admin)return toast('للمدير فقط.');const d={app:'دفتر الفرقة',version:APPV,at:new Date().toISOString(),settings:S.settings||{},data:{}};COLS.filter(c=>c!=='users').forEach(c=>{d.data[c]=S[c]||[]});
  try{const b=new Blob([JSON.stringify(d)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='نسخة-دفتر-الفرقة-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);try{localStorage.setItem('troupe_lastbak',String(Date.now()))}catch(e){}toast('نُزِّلت النسخة الاحتياطية ✓');if(tab==='settings'||tab==='io')render()}catch(e){toast('تعذّر إنشاء النسخة.')}}
const bakInfo=()=>{let t=0;try{t=+localStorage.getItem('troupe_lastbak')||0}catch(e){}if(!t)return'لم تُنزَّل نسخة من هذا الجهاز بعد.';const days=Math.floor((Date.now()-t)/864e5);return 'آخر نسخة من هذا الجهاز: '+(days<=0?'اليوم':'قبل '+days+' يومًا')+(days>30?' — يُنصح بنسخة جديدة':'')};
function vSettings(){
  const cf=cfg(),hasDemo=COLS.some(c=>S[c].some(x=>x.demo));
  if(!perms.admin)return '<div class="empty"><b>للمدير فقط</b></div>';
  return`<section class="panel"><header><h3>إعدادات الفرقة</h3></header><div class="body"><div class="grid2">
   <div class="field"><label>اسم الفرقة</label><div style="font-weight:600">${esc(cf.name||'غير مسمّاة')}</div></div>
   <div class="field"><label>نسبة الصندوق المقترحة</label><div style="font-weight:600"><bdi class="num">${fmt(cf.fundPct)}٪</bdi></div></div>
   <div class="field"><label>الشعار</label>${cf.logo?`<img class="logoprev" src="${esc(cf.logo)}" alt="الشعار">`:'<div style="font-weight:600">لم يُرفع</div>'}</div></div>
   ${perms.admin?`<div class="rowact" style="margin-top:12px"><button class="btn" data-act="settings">الإعدادات والشعار</button><button class="btn ghost" data-act="tabord">ترتيب التبويبات</button><button class="btn ghost" data-fxopen type="button">\u{1F3A8} خيارات الإصدار (خطوط وألوان وتنسيق)</button><button class="btn ghost" data-act="brand">اسم المنصة وعنوانها</button>${hasDemo?'':''}</div>`:''}</div></section>${vRoles()}${vUsers()}`}



/* ---------- المحفوظات ---------- */
let repF='all';
function vRepertoire(){
  const all=[...S.repertoire].sort((a,b)=>String(a.title).localeCompare(String(b.title),'ar')),l=all.filter(r=>repF==='all'||r.level===repF);
  const c=k=>all.filter(r=>r.level===k).length;
  return`${readOnly()}
  <div class="bar-row"><p>مكتبة الفرقة من الأناشيد: من يؤدّيها، ونوعها، ومستوى الجاهزية. اختر الجاهزة منها عند التحضير للسهرات.</p><div class="rowact">${addBtn('rep','إضافة نشيد')}${archBtn()}</div></div>
  <div class="rowact" style="margin:0 0 10px"><button class="btn ${repF==='all'?'':'ghost'} sm" data-act="repf" data-id="all">الكل (${all.length})</button>${Object.entries(REPL).map(([k,lb])=>`<button class="btn ${repF===k?'':'ghost'} sm" data-act="repf" data-id="${k}">${lb} (${c(k)})</button>`).join('')}</div>
  <section class="panel"><header><h3>الأناشيد</h3><small>${l.length}</small></header>
  ${l.length?`<div class="tablewrap"><table><thead><tr><th>النشيد</th><th>الشاعر / المؤلف</th><th>المؤدّي</th><th>النوع والمقام والريتم</th><th class="r">المدة</th><th>الجاهزية</th><th></th></tr></thead><tbody>${l.map(r=>`<tr><td><b>${esc(r.title)}</b>${r.link?` <a href="${esc(r.link)}" target="_blank" rel="noopener">رابط</a>`:''}${r.note?`<br><small>${esc(r.note)}</small>`:''}</td><td>${esc(r.poet||'')}</td><td>${esc(r.by||'')}</td><td>${STYLE[r.style]||''}${r.rtype?`<br><small>${esc(r.rtype)}</small>`:''}${r.maqam?`<br><small>المقام: ${esc(r.maqam)}</small>`:''}${r.tempo?`<br><small>الريتم: ${esc(r.tempo)}${/^\d+(\.\d+)?$/.test(String(r.tempo))?' نبضة/د':''}</small>`:''}</td><td class="r num">${r.dur?esc(r.dur)+' د':''}</td><td><span class="chip ${r.level==='ready'?'good':r.level==='training'?'warn':''}">${REPL[r.level]||'جديد'}</span></td>
  <td>${perms.edit?`<div class="rowact"><button class="btn ghost sm" data-act="lyview" data-id="${r.id}">${r.lyrics?'الكلمات':'الكلمات (فارغة)'}</button><button class="btn ghost sm" data-act="rep" data-id="${r.id}">تعديل</button>${perms.del?`<button class="btn danger sm" data-act="del" data-c="repertoire" data-id="${r.id}">حذف</button>`:''}</div>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><b>لا أناشيد</b>أضف أول نشيد إلى مكتبة الفرقة.</div>'}</section>`}
function repModal(id){
  const r=S.repertoire.find(x=>x.id===id)||{title:'',poet:'',by:'',style:'rhythm',dur:'',level:'new',link:'',note:'',maqam:'',tempo:'',rtype:'',lyrics:''};
  const dl=(i,a)=>`<datalist id="${i}">${a.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`;
  openModal({title:id?'تعديل نشيد':'إضافة نشيد',html:`<div class="grid2">${fld('عنوان النشيد','r_t','text',r.title)}${fld('الشاعر / المؤلف','r_p','text',r.poet||'')}${fld('المؤدّي (المنشد)','r_b','text',r.by||'','list="r_dl"')}<datalist id="r_dl">${S.members.map(m=>`<option value="${esc(m.name)}">`).join('')}</datalist>${fld('الملحّن','r_cm','text',r.comp||'')}${sel('النوع','r_s',[['rhythm','بالإيقاع'],['plain','بدون إيقاع']],r.style||'rhythm')}${fld('المقام','r_mq','text',r.maqam||'','list="r_mql" placeholder="اختر أو اكتب"')}${dl('r_mql',MAQAMS)}${fld('الريتم (عدد النبضات في الدقيقة)','r_tp','number',/^\d+(\.\d+)?$/.test(String(r.tempo||''))?r.tempo:'','min="20" max="300" step="1" inputmode="numeric" placeholder="'+(r.tempo&&!/^\d/.test(String(r.tempo))?'سابقًا: '+esc(r.tempo)+' — أدخل رقمًا':'مثال: 90')+'"')}${fld('نوع الإيقاع','r_rt','text',r.rtype||'','list="r_rtl" placeholder="مثال: دف + بندير"')}${dl('r_rtl',RTYPES)}${fld('المدة (دقائق)','r_d','number',r.dur||'','min="0" step="any"')}${sel('الجاهزية','r_l',Object.entries(REPL),r.level||'new')}</div>
   <div class="field"><label for="r_ly">الكلمات (تُنسَّق شعرًا)</label>
    <div class="rowact" style="margin-bottom:6px"><button class="btn ghost sm" type="button" data-act="lyins" data-v="ف: ">أداء الفنان</button><button class="btn ghost sm" type="button" data-act="lyins" data-v="ج: ">أداء المجموعة</button><button class="btn ghost sm" type="button" data-act="lyins" data-v="ك: ">الكل معًا</button><button class="btn ghost sm" type="button" data-act="lyins" data-v="# ">عنوان مقطع</button><button class="btn ghost sm" type="button" data-act="lyins" data-v=" * " data-end="1">فاصل الشطرين *</button></div>
    <textarea id="r_ly" rows="11" style="width:100%;font-family:inherit;line-height:1.9" placeholder="# المطلع&#10;ف: يا نور الهدى * يا خير الورى&#10;ج: صلّوا عليه * صلّوا عليه">${esc(r.lyrics||'')}</textarea>
    <span class="hint">كل سطر = بيت. اكتب الشطرين مفصولين بـ <b>*</b>. ابدأ السطر بـ <b>ف:</b> للفنان أو <b>ج:</b> للمجموعة أو <b>ك:</b> للجميع. السطر الفارغ يفصل المقاطع، وسطر يبدأ بـ <b>#</b> عنوان مقطع.</span></div>
   <div class="field"><label>معاينة بالتنسيق الشعري</label><div class="lyleg"><span><i style="background:#c2410c"></i>الفنان</span><span><i style="background:#0e7490"></i>المجموعة</span><span><i style="background:#6d28d9"></i>الكل</span></div><div id="r_lyprev" style="border:1px solid var(--line);border-radius:10px;padding:10px;max-height:300px;overflow:auto">${lyHtml(r.lyrics)}</div></div>
   ${fld('رابط التسجيل','r_k','url',r.link||'','dir="ltr"')}${fld('ملاحظات (التوزيع...)','r_n','text',r.note||'')}`,
  save:async()=>{if(!v('r_t'))return merr('اكتب عنوان النشيد.');const lk=v('r_k');if(lk&&!/^https?:\/\//i.test(lk))return merr('الرابط يبدأ بـ https://');
    const ly=document.getElementById('r_ly').value.replace(/\s+$/,'');if(ly.length>30000)return merr('الكلمات طويلة جدًا.');
    const d={title:v('r_t'),poet:v('r_p'),by:v('r_b'),comp:v('r_cm'),style:v('r_s'),maqam:v('r_mq'),tempo:(()=>{const t=String(v('r_tp')||'').trim();if(!t)return(r.tempo&&!/^\d/.test(String(r.tempo)))?r.tempo:'';const n=Math.round(num(t));return n>=20&&n<=300?String(n):t})(),rtype:v('r_rt'),dur:v('r_d'),level:v('r_l'),link:lk,note:v('r_n'),lyrics:ly};
    if(await wr(()=>db.doc('repertoire/'+(id||db.collection('repertoire').doc().id)).set(d)))closeModal()}})}
function lyViewModal(id){const r=S.repertoire.find(x=>x.id===id);if(!r)return;
  openModal({title:'كلمات: '+r.title,label:'تنزيل PDF',html:`<div style="text-align:center;margin-bottom:6px"><b>${esc(r.title)}</b>${r.poet?`<div><small>${esc(r.poet)}</small></div>`:''}${r.by?`<div><small>أداء: ${esc(r.by)}</small></div>`:''}<div class="rowact" style="justify-content:center;margin-top:4px">${r.maqam?`<span class="chip">المقام: ${esc(r.maqam)}</span>`:''}${r.tempo?`<span class="chip">الريتم: ${esc(r.tempo)}</span>`:''}${r.rtype?`<span class="chip">${esc(r.rtype)}</span>`:''}</div></div>
   <div class="lyleg" style="justify-content:center"><span><i style="background:#c2410c"></i>الفنان</span><span><i style="background:#0e7490"></i>المجموعة</span><span><i style="background:#6d28d9"></i>الكل</span></div>${lyHtml(r.lyrics)}<div class="rowact" style="justify-content:center;margin-top:10px"><button class="btn ghost sm" type="button" data-act="lyword" data-id="${r.id}">تنزيل Word</button></div>`,
  save:async()=>{if(!r.lyrics)return merr('لا كلمات لتنزيلها.');merr('جارٍ التجهيز…');try{await repExport([r],'pdf');closeModal()}catch(e){merr(e.message||'تعذّر التصدير.')}}})}
/* ---------- التربصات ---------- */
const CAMP_T={arrive:['دخول / وصول','\u{1F6AA}'],meal:['وجبة','\u{1F37D}\u{FE0F}'],prayer:['صلاة','\u{1F54C}'],train:['تدريب','\u{1F3A4}'],rest:['راحة / نوم','\u{1F6CF}\u{FE0F}'],fun:['نشاط / ترفيه','\u{1F3AF}'],meet:['جلسة / اجتماع','\u{1F4CB}'],leave:['مغادرة','\u{1F68C}'],other:['أخرى','\u{1F4CC}']};
const CAMP_TC={arrive:'#0e7490',meal:'#c98500',prayer:'#0e9f6e',train:'#6250d6',rest:'#5f6f8a',fun:'#e0561f',meet:'#2a78d6',leave:'#d23b3a',other:'#64748b'};
const CAMP_DAY=[['05:15','','prayer','صلاة الفجر'],['07:30','08:15','meal','الفطور'],['09:00','12:00','train','تدريب صباحي'],['12:30','','prayer','صلاة الظهر'],['13:00','14:00','meal','الغداء'],['14:00','16:00','rest','راحة'],['15:45','','prayer','صلاة العصر'],['16:30','19:00','train','تدريب مسائي'],['19:30','','prayer','صلاة المغرب'],['20:00','21:00','meal','العشاء وصلاة العشاء'],['21:15','22:30','fun','سمر ونشاط'],['23:00','','rest','النوم']];
const CAMP_TASKS0=['الإشراف على الطعام','الصوتيات والتجهيز','النقل والتنقل','الإسعافات الأولية','النظافة والترتيب','المشتريات والمالية','الاستقبال والتسجيل','التوثيق والتصوير','تنظيم الصلوات','متابعة الأناشيد والبروفات'];
const CAMP_WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
let campSel='',campV='';
const cUid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const cMem=id=>{const m=S.members.find(x=>x.id===id);return m?m.name:''};
const cDays=c=>{if(!c.start)return 1;const n=Math.round((new Date((c.end||c.start)+'T12:00:00Z')-new Date(c.start+'T12:00:00Z'))/864e5)+1;return Math.min(31,Math.max(1,isFinite(n)?n:1))};
const cDayLbl=(c,i)=>{const d=addDaysStr(c.start,i);return CAMP_WD[new Date(d+'T12:00:00Z').getUTCDay()]+' '+fdate(d)};
const campState=c=>{const td=today();return (c.end||c.start)<td?'done':c.start>td?'soon':'now'};
const campsSorted=()=>{const td=today(),k=c=>String(c.start||'');return[...campList().filter(c=>(c.end||c.start)>=td).sort((a,b)=>k(a).localeCompare(k(b))),...campList().filter(c=>(c.end||c.start)<td).sort((a,b)=>k(b).localeCompare(k(a)))]};
const campCur=()=>{const l=campsSorted();return l.find(c=>c.id===campSel)||l[0]||null};
const cSort=(a,b)=>String(a.time||'99:99').localeCompare(String(b.time||'99:99'))||String(a.title).localeCompare(String(b.title),'ar');
const CD={}; // تعديلات التربصات غير المحفوظة (تُحفظ بزر «حفظ التربص»)
const campList=()=>S.camps.map(c=>CD[c.id]?{...c,...CD[c.id]}:c);
const campGet=id=>{const c=S.camps.find(x=>x.id===id);return c?(CD[id]?{...c,...CD[id]}:c):null};
const campDirtyN=()=>Object.keys(CD).filter(id=>S.camps.some(c=>c.id===id)).length;
const campUpd=(cid,patch)=>{CD[cid]={...(CD[cid]||{}),...patch};render();return Promise.resolve(true)};
async function campSave(id){const pt=CD[id];if(!pt)return;try{merr('')}catch(e){}if(await wr(()=>db.doc('camps/'+id).update(pt))){delete CD[id];toast('حُفظ التربص');render()}}
window.addEventListener('beforeunload',e=>{if(campDirtyN()){e.preventDefault();e.returnValue=''}});
/* ===== الخرجات والسفريات التنزهية ===== */
const TRK={outing:['خرجة','\u{1F333}'],trip:['سفرية تنزهية','\u{1F68C}'],hike:['رحلة جبلية','\u{26F0}\u{FE0F}'],picnic:['نزهة وغداء','\u{1F9FA}'],beach:['رحلة شاطئية','\u{1F3D6}\u{FE0F}'],visit:['زيارة ومعالم','\u{1F54C}']};
const TRST={plan:['قيد التخطيط','warn'],open:['التسجيل مفتوح','good'],full:['اكتمل العدد','warn'],done:['انتهت',''],cancel:['ملغاة','bad']};
const TRTR={bus:'حافلة',minibus:'حافلة صغيرة',car:'سيارات خاصة',train:'قطار',other:'أخرى'};
const TRCL=['الوثائق والبطاقات الشخصية','ماء وعصائر','وجبات وأطعمة','أدوية وإسعافات أولية','لباس مناسب للطقس','مظلات / واقٍ شمسي','حقائب وأكياس نفايات','شواحن وبطاريات','لباس الفرقة وأدواتها','تصاريح الخروج أو الأولياء'];
let tripSel='',tripV='prog',tripF='up';
const tripGet=id=>S.trips.find(x=>x.id===id);
const tripGo=t=>Object.entries(t.ppl||{}).filter(([k,v])=>v&&v.go).map(([k,v])=>({k,m:true,name:memName(k),paid:num(v.paid),note:v.note||''})).concat((t.gst||[]).map(g=>({k:g.id,m:false,name:g.name,paid:num(g.paid),note:g.note||'',phone:g.phone||''})));
const tripCost=t=>(t.exp||[]).reduce((a,x)=>a+num(x.amt),0)+num(t.transCost)+num(t.lodgeCost);
const tripIn=t=>tripGo(t).reduce((a,p)=>a+p.paid,0);
const tripState=t=>{if(t.st==='cancel')return'cancel';if((t.end||t.start||'9999')<today())return'done';return t.st||'plan'};
const tripDays=t=>{if(!t.start)return 1;const e=t.end||t.start;return Math.max(1,Math.round((new Date(e+'T12:00:00Z')-new Date(t.start+'T12:00:00Z'))/864e5)+1)};
const tripDate=t=>t.start?(t.end&&t.end!==t.start?fdate(t.start)+' ← '+fdate(t.end):fdate(t.start)):'غير محدد';
const tripSorted=()=>{const td=today(),k=t=>String(t.start||'9999');const up=S.trips.filter(t=>(t.end||t.start||'9999')>=td).sort((a,b)=>k(a).localeCompare(k(b))),dn=S.trips.filter(t=>(t.end||t.start||'9999')<td).sort((a,b)=>k(b).localeCompare(k(a)));return tripF==='up'?up:tripF==='done'?dn:[...up,...dn]};
const tripCur=()=>{const l=tripSorted();return l.find(t=>t.id===tripSel)||l[0]||null};
function tripInvite(t){const org=(cfg().name||'الجمعية'),k=(TRK[t.kind]||TRK.outing),n=tripGo(t).length;
  return `السلام عليكم ورحمة الله \u{1F319}\n\n${k[1]} *${t.title}* — ${org}\n\n\u{1F4CD} الوجهة: ${t.dest||'—'}\n\u{1F4C5} التاريخ: ${tripDate(t)}\n${t.meetPlace?`\u{1F68F} نقطة الانطلاق: ${t.meetPlace}${t.depTime?' على الساعة '+t.depTime:''}\n`:''}${t.retTime?`\u{1F3E0} العودة المتوقعة: ${t.retTime}\n`:''}${num(t.price)?`\u{1F4B0} المساهمة: ${fmt(num(t.price))} د.ج للفرد\n`:''}${num(t.seats)?`\u{1F4BA} عدد الأماكن: ${t.seats}${n?' (المسجَّلون '+n+')':''}\n`:''}${t.deadline?`\u{23F3} آخر أجل للتسجيل: ${fdate(t.deadline)}\n`:''}${(t.chk||[]).length?`\n\u{1F392} المطلوب إحضاره:\n${t.chk.map(x=>'• '+x.t).join('\n')}\n`:''}${t.contact||t.lead?`\n\u{260E}\u{FE0F} للتسجيل والاستفسار: ${t.lead?memName(t.lead):''} ${t.contact||''}\n`:''}\nنسأل الله لنا ولكم رحلة طيبة وسلامة \u{1F932}`}
function vTrips(){
  const l=tripSorted(),t=tripCur(),td=today();
  const upN=S.trips.filter(x=>(x.end||x.start||'9999')>=td&&x.st!=='cancel').length;
  const head=`${readOnly()}<div class="bar-row"><p>تنظيم الخرجات والسفريات التنزهية: البرنامج الزمني، المشاركون وما دفعوه، الميزانية (المداخيل والمصاريف)، النقل والإقامة، قائمة التجهيزات، ودعوة جاهزة للواتساب.</p><div class="rowact">${addBtn('tripnew','+ خرجة / سفرية جديدة')}</div></div>
  <div class="rowact" style="margin:14px 0 12px">${[['up','القادمة'],['done','السابقة'],['all','الكل']].map(([k,lb])=>`<button class="btn ${tripF===k?'':'ghost'} sm" data-act="tripf" data-id="${k}">${lb}</button>`).join('')}<span class="chip good">${upN} قادمة</span></div>`;
  if(!t)return head+`<div class="empty"><b>لا خرجات ${tripF==='up'?'قادمة ':''}بعد</b>أنشئ أول خرجة أو سفرية، ثم أضف برنامجها ومشاركيها وميزانيتها.</div>`;
  const chips=`<div class="rowact" style="margin:0 0 12px;overflow:auto;flex-wrap:nowrap">${l.map(x=>{const st=tripState(x),k=TRK[x.kind]||TRK.outing;return`<button class="btn ${x.id===t.id?'':'ghost'} sm" data-act="tripsel" data-id="${x.id}" style="white-space:nowrap">${k[1]} ${esc(x.title)}${st==='cancel'?' (ملغاة)':''}</button>`}).join('')}</div>`;
  const go=tripGo(t),inn=tripIn(t),cost=tripCost(t),exp=go.length*num(t.price),k=TRK[t.kind]||TRK.outing,st=tripState(t),seatsLeft=num(t.seats)?num(t.seats)-go.length:null;
  const card=(lb,v,sub,cl)=>`<div class="kpi"><div class="l">${lb}</div><div class="v ${cl||''}">${v}</div>${sub?`<div class="s">${sub}</div>`:''}</div>`;
  const top=`<section class="panel"><header><h3>${k[1]} ${esc(t.title)} <span class="chip ${TRST[st][1]}">${TRST[st][0]}</span> <span class="chip">${k[0]}</span></h3><div class="rowact">${perms.edit?`<button class="btn ghost sm" data-act="tripedit" data-id="${t.id}">تعديل</button>`:''}<button class="btn ghost sm" data-act="tripcopyinv" data-id="${t.id}">نسخ الدعوة</button>${perms.edit?`<button class="btn ghost sm" data-act="tripdup" data-id="${t.id}">نسخ الرحلة</button><button class="btn danger sm" data-act="tripdel" data-id="${t.id}">حذف</button>`:''}</div></header>
  <div class="soi-meta"><span><span class="k">الوجهة:</span> ${esc(t.dest||'—')}</span><span><span class="k">التاريخ:</span> ${tripDate(t)} (${tripDays(t)} ${tripDays(t)>2?'أيام':tripDays(t)===2?'يومان':'يوم'})</span>${t.meetPlace?`<span><span class="k">الانطلاق:</span> ${esc(t.meetPlace)}${t.depTime?' — '+esc(t.depTime):''}</span>`:''}${t.retTime?`<span><span class="k">العودة:</span> ${esc(t.retTime)}</span>`:''}${t.lead?`<span><span class="k">المسؤول:</span> ${esc(memName(t.lead))}</span>`:''}${t.contact?`<span dir="ltr" class="num">${esc(t.contact)}</span>`:''}${t.deadline?`<span><span class="k">آخر أجل للتسجيل:</span> ${fdate(t.deadline)}</span>`:''}</div>
  <div class="stats" style="padding:12px 16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">${card('المشاركون',go.length+(num(t.seats)?' / '+t.seats:''),seatsLeft!=null?(seatsLeft>0?'متبقٍّ '+seatsLeft+' مكان':seatsLeft===0?'اكتمل العدد':'تجاوز العدد بـ '+(-seatsLeft)):'','')}${card('المحصَّل',money(inn),exp?'من '+fmt(exp)+' د.ج متوقعة':'')}${card('المصاريف',money(cost),'')}${card('الرصيد',money(inn-cost),go.length?'تكلفة الفرد الفعلية: '+fmt(Math.round(cost/go.length))+' د.ج':'',inn-cost>=0?'ok':'bad')}</div>
  <div class="ctabs" role="tablist">${[['prog','البرنامج','\u{1F5D3}\u{FE0F}',(t.items||[]).length],['ppl','المشاركون','\u{1F465}',go.length],['bud','الميزانية','\u{1F4B0}',(t.exp||[]).length],['logi','النقل والإقامة','\u{1F68C}',''],['chk','التجهيزات','\u{1F392}',(t.chk||[]).filter(x=>!x.done).length||''],['note','ملاحظات','\u{1F4DD}','']].map(([id,lb,ic,n])=>`<button class="ctab${tripV===id?' on':''}" role="tab" data-act="tripv" data-id="${id}" aria-selected="${tripV===id}"><span>${ic} ${lb}</span><b class="num">${n===''?'':n}</b><i aria-hidden="true">${tripV===id?'▴':'▾'}</i></button>`).join('')}</div></section>`;
  return head+chips+top+tripBody(t,go)}
function tripBody(t,go){const ed=perms.edit,rm=(a,i)=>ed?`<button class="btn ghost sm" data-act="${a}" data-id="${t.id}" data-i="${i}">تعديل</button>`:'',del=(a,i)=>ed?`<button class="btn danger sm" data-act="${a}" data-id="${t.id}" data-i="${i}">حذف</button>`:'';
  const P=(h,btn,body)=>`<section class="panel" style="margin-top:12px"><header><h3>${h}</h3><div class="rowact">${btn||''}</div></header>${body}</section>`,E=m=>`<div class="empty" style="padding:18px"><b>${m}</b></div>`;
  if(tripV==='prog'){const it=[...(t.items||[])].sort((a,b)=>num(a.d)-num(b.d)||String(a.time||'99').localeCompare(String(b.time||'99')));
    let h='',last=-1;it.forEach(x=>{const d=num(x.d);if(d!==last){last=d;h+=`<div class="ms-sec" style="padding:10px 16px 4px">${tripDays(t)>1?'اليوم '+(d+1)+(t.start?' — '+fdate(new Date(new Date(t.start+'T12:00:00Z').getTime()+d*864e5).toISOString().slice(0,10)):''):'برنامج اليوم'}</div>`}
      h+=`<div class="rowitem" style="display:flex;gap:12px;align-items:center;padding:8px 16px;border-top:1px solid var(--line)"><b class="num" style="min-width:56px">${esc(x.time||'—')}</b><div style="flex:1;min-width:0"><b>${esc(x.t)}</b>${x.place?` <small>\u{1F4CD} ${esc(x.place)}</small>`:''}${x.note?`<div class="hint">${esc(x.note)}</div>`:''}</div>${rm('tripitem',x.id)}${del('tripitemdel',x.id)}</div>`});
    return P('البرنامج الزمني',ed?`<button class="btn sm" data-act="tripitem" data-id="${t.id}">+ فقرة</button><button class="btn ghost sm" data-act="tripitemtpl" data-id="${t.id}">قالب يوم نزهة</button>`:'',it.length?h:E('لا فقرات بعد. أضف التوقيت والنشاط والمكان.'))}
  if(tripV==='ppl'){const q=go.slice().sort((a,b)=>a.name.localeCompare(b.name,'ar')),pr=num(t.price);
    const row=p=>{const rest=pr-p.paid,ch=!pr?'':rest<=0?'<span class="chip good">مسدَّد</span>':p.paid>0?`<span class="chip warn">متبقٍّ ${fmt(rest)}</span>`:'<span class="chip bad">لم يدفع</span>';
      return`<tr><td><b>${esc(p.name)}</b>${p.m?'':' <small class="chip">ضيف</small>'}${p.note?`<div class="hint">${esc(p.note)}</div>`:''}</td><td class="num">${money(p.paid)}</td><td>${ch}</td><td>${ed?`<div class="rowact"><button class="btn ghost sm" data-act="trippay" data-id="${t.id}" data-i="${esc(p.k)}">دفعة</button><button class="btn danger sm" data-act="tripprm" data-id="${t.id}" data-i="${esc(p.k)}">إزالة</button></div>`:''}</td></tr>`};
    return P('المشاركون ('+go.length+')',ed?`<button class="btn sm" data-act="tripmem" data-id="${t.id}">+ أعضاء</button><button class="btn ghost sm" data-act="tripgst" data-id="${t.id}">+ ضيف</button>`:'',q.length?`<div class="tablewrap"><table><thead><tr><th>الاسم</th><th>المدفوع</th><th>الحالة</th><th></th></tr></thead><tbody>${q.map(row).join('')}</tbody></table></div>`:E('لم يُسجَّل أحد بعد.'))}
  if(tripV==='bud'){const ex=t.exp||[],inn=tripIn(t),tc=num(t.transCost),lc=num(t.lodgeCost);
    const body=`<div class="tablewrap"><table><thead><tr><th>البند</th><th>المبلغ</th><th></th></tr></thead><tbody>${tc?`<tr><td>النقل (${esc(TRTR[t.trans]||'')})</td><td class="num">${money(tc)}</td><td><small class="hint">من «النقل والإقامة»</small></td></tr>`:''}${lc?`<tr><td>الإقامة (${esc(t.lodge||'')})</td><td class="num">${money(lc)}</td><td><small class="hint">من «النقل والإقامة»</small></td></tr>`:''}${ex.map(x=>`<tr><td>${esc(x.t)}${x.note?`<div class="hint">${esc(x.note)}</div>`:''}</td><td class="num">${money(num(x.amt))}</td><td>${ed?`<div class="rowact">${rm('tripexp',x.id)}${del('tripexpdel',x.id)}</div>`:''}</td></tr>`).join('')}<tr><td><b>مجموع المصاريف</b></td><td class="num"><b>${money(tripCost(t))}</b></td><td></td></tr><tr><td><b>المحصَّل من المشاركين</b></td><td class="num"><b>${money(inn)}</b></td><td></td></tr><tr><td><b>الرصيد</b></td><td class="num"><b class="${inn-tripCost(t)>=0?'ok':'bad'}">${money(inn-tripCost(t))}</b></td><td></td></tr></tbody></table></div>
    <div class="hint" style="padding:8px 16px 14px">${go.length?`سعر الفرد المقترح لتغطية المصاريف دون خسارة: <b>${fmt(Math.ceil(tripCost(t)/go.length/50)*50)} د.ج</b> (السعر الحالي ${fmt(num(t.price))} د.ج).`:'أضف المشاركين لحساب تكلفة الفرد.'}</div>`;
    return P('الميزانية',ed?`<button class="btn sm" data-act="tripexp" data-id="${t.id}">+ مصروف</button>`:'',body)}
  if(tripV==='logi'){const row=(k,v)=>v?`<div style="display:flex;gap:10px;padding:6px 16px"><span class="k" style="min-width:110px;color:var(--muted)">${k}</span><span>${v}</span></div>`:'';
    return P('النقل والإقامة',ed?`<button class="btn sm" data-act="trippl" data-id="${t.id}">تعديل</button>`:'',(t.trans||t.lodge)?`<div class="ms-sec" style="padding:8px 16px 0">النقل</div>${row('الوسيلة',esc(TRTR[t.trans]||''))}${row('الناقل / السائق',esc(t.transCo||''))}${row('هاتفه',t.transPhone?`<span dir="ltr" class="num">${esc(t.transPhone)}</span>`:'')}${row('رقم الحافلة / اللوحة',esc(t.plate||''))}${row('التكلفة',num(t.transCost)?money(num(t.transCost)):'')}<div class="ms-sec" style="padding:12px 16px 0">الإقامة والوجبات</div>${row('المكان',esc(t.lodge||''))}${row('العنوان',esc(t.lodgeAddr||''))}${row('هاتف',t.lodgePhone?`<span dir="ltr" class="num">${esc(t.lodgePhone)}</span>`:'')}${row('التكلفة',num(t.lodgeCost)?money(num(t.lodgeCost)):'')}<div style="height:10px"></div>`:E('لم تُدخَل بيانات النقل والإقامة بعد.'))}
  if(tripV==='chk'){const c=t.chk||[];
    return P('قائمة التجهيزات ('+c.filter(x=>x.done).length+'/'+c.length+')',ed?`<button class="btn sm" data-act="tripchk" data-id="${t.id}">+ بند</button><button class="btn ghost sm" data-act="tripchktpl" data-id="${t.id}">قائمة مقترحة</button>`:'',c.length?c.map(x=>`<div style="display:flex;gap:10px;align-items:center;padding:8px 16px;border-top:1px solid var(--line)"><input type="checkbox" data-act="tripchkdone" data-id="${t.id}" data-i="${x.id}" ${x.done?'checked':''} ${ed?'':'disabled'} aria-label="${esc(x.t)}"><span style="flex:1;${x.done?'text-decoration:line-through;opacity:.6':''}">${esc(x.t)}${x.mid?` <small class="chip">${esc(memName(x.mid))}</small>`:''}</span>${rm('tripchk',x.id)}${del('tripchkdel',x.id)}</div>`).join(''):E('لا بنود بعد.'))}
  return P('ملاحظات وشروط المشاركة',ed?`<button class="btn sm" data-act="tripnotesave" data-id="${t.id}">حفظ</button>`:'',`<div style="padding:12px 16px"><textarea id="tr_note" rows="7" style="width:100%" ${ed?'':'readonly'} placeholder="شروط المشاركة، تعليمات السلامة، أرقام الطوارئ، مواعيد الصلاة…">${esc(t.note||'')}</textarea></div>`)}
function tripModal(id){const t=id?tripGet(id):null,o=t||{title:'',kind:'outing',st:'plan',dest:'',start:today(),end:'',meetPlace:'',depTime:'07:00',retTime:'',lead:'',contact:'',seats:'',price:'',deadline:''};
  openModal({title:id?'تعديل الخرجة':'خرجة / سفرية جديدة',html:`<div class="grid2">${fld('العنوان','t_title','text',o.title,'placeholder="مثال: رحلة إلى الشلالات"')}${sel('النوع','t_kind',Object.entries(TRK).map(([k,v])=>[k,v[0]]),o.kind)}${fld('الوجهة','t_dest','text',o.dest,'placeholder="المدينة أو المعلم"')}${sel('الحالة','t_st',[['plan','قيد التخطيط'],['open','التسجيل مفتوح'],['full','اكتمل العدد'],['cancel','ملغاة']],o.st==='done'?'plan':o.st)}${fld('تاريخ الانطلاق','t_start','date',o.start)}${fld('تاريخ العودة (اتركه فارغًا ليوم واحد)','t_end','date',o.end||'')}${fld('نقطة الانطلاق','t_meet','text',o.meetPlace||'','placeholder="أمام مقر الجمعية"')}${fld('ساعة الانطلاق','t_dep','time',o.depTime||'')}${fld('العودة المتوقعة','t_ret','time',o.retTime||'')}${sel('المسؤول عن الرحلة','t_lead',[['','—'],...coreMembers().map(m=>[m.id,m.name])],o.lead||'')}${fld('هاتف التواصل','t_contact','tel',o.contact||'','dir="ltr"')}${fld('عدد الأماكن (اختياري)','t_seats','number',o.seats||'','min="0"')}${fld('مساهمة الفرد (د.ج)','t_price','number',o.price||'','min="0" step="50"')}${fld('آخر أجل للتسجيل','t_dead','date',o.deadline||'')}</div>`,
  save:async()=>{const title=v('t_title');if(!title)return merr('اكتب عنوان الخرجة.');if(!v('t_start'))return merr('اختر تاريخ الانطلاق.');if(v('t_end')&&v('t_end')<v('t_start'))return merr('تاريخ العودة قبل الانطلاق.');
    const d={...(t||{items:[],exp:[],chk:[],ppl:{},gst:[],createdAt:Date.now()}),title,kind:v('t_kind'),st:v('t_st'),dest:v('t_dest'),start:v('t_start'),end:v('t_end'),meetPlace:v('t_meet'),depTime:v('t_dep'),retTime:v('t_ret'),lead:v('t_lead'),contact:v('t_contact'),seats:v('t_seats'),price:v('t_price'),deadline:v('t_dead')};delete d.id;
    const nid=id||db.collection('trips').doc().id;merr('جارٍ الحفظ…');if(await wr(()=>db.doc('trips/'+nid).set(d))){tripSel=nid;closeModal()}}})}
function tripSimple(t,title,fields,cur,apply){openModal({title,html:`<div class="grid2">${fields(cur||{})}</div>`,save:async()=>{const r=apply(cur);if(typeof r==='string')return merr(r);merr('جارٍ الحفظ…');if(await wr(()=>db.doc('trips/'+t.id).update(r)))closeModal()}})}
async function tripAct(a,id,b){const t=tripGet(id)||tripGet(tripSel),i=b.dataset.i,ed=perms.edit;
  const arm=()=>{if(b.dataset.arm!=='1'){b.dataset.arm='1';const o=b.textContent;b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent=o}},3000);return false}return true};
  const upd=p=>wr(()=>db.doc('trips/'+t.id).update(p)).then(ok=>{if(ok)toast('تم');return ok});
  if(a==='tripf'){tripF=id;return render()}
  if(a==='tripsel'){tripSel=id;return render()}
  if(a==='tripv'){tripV=id;return render()}
  if(a==='tripnew')return tripModal('');
  if(!t)return;
  if(a==='tripedit')return tripModal(t.id);
  if(a==='tripcopyinv'){try{await navigator.clipboard.writeText(tripInvite(t));toast('نُسخت الدعوة ✓')}catch(e){openModal({title:'نص الدعوة',label:'تم',html:`<textarea rows="14" style="width:100%" readonly>${esc(tripInvite(t))}</textarea>`,save:async()=>closeModal()})}return}
  if(!ed)return;
  if(a==='tripdup'){const d={...t,title:t.title+' (نسخة)',st:'plan',ppl:{},gst:[],start:'',end:'',createdAt:Date.now(),exp:(t.exp||[]).map(x=>({...x})),chk:(t.chk||[]).map(x=>({...x,done:false}))};delete d.id;const nid=db.collection('trips').doc().id;if(await wr(()=>db.doc('trips/'+nid).set(d))){tripSel=nid;toast('نُسخت الرحلة — حدّد التاريخ الجديد');tripModal(nid)}return}
  if(a==='tripdel'){if(!arm())return;if(await wr(()=>db.doc('trips/'+t.id).delete())){tripSel='';toast('حُذفت')}return}
  if(a==='tripnotesave'){const e=$('#tr_note');return void upd({note:e?e.value.trim():''})}
  /* البرنامج */
  if(a==='tripitem'||a==='tripitemdel'){const it=t.items||[];
    if(a==='tripitemdel'){if(!arm())return;return void upd({items:it.filter(x=>x.id!==i)})}
    const x=it.find(y=>y.id===i);return tripSimple(t,x?'تعديل فقرة':'فقرة جديدة',o=>`${tripDays(t)>1?sel('اليوم','i_d',Array.from({length:tripDays(t)},(_,k)=>[String(k),'اليوم '+(k+1)]),String(num(o.d))):''}${fld('الوقت','i_time','time',o.time||'')}${fld('النشاط','i_t','text',o.t||'','placeholder="الانطلاق، غداء، زيارة…"')}${fld('المكان','i_place','text',o.place||'')}${fld('ملاحظة','i_note','text',o.note||'')}`,x||{},()=>{if(!v('i_t'))return'اكتب النشاط.';const n={id:x?x.id:'i'+Date.now().toString(36),d:num(v('i_d')),time:v('i_time'),t:v('i_t'),place:v('i_place'),note:v('i_note')};return{items:x?it.map(y=>y.id===x.id?n:y):[...it,n]}})}
  if(a==='tripitemtpl'){const T=[['07:00','الانطلاق من نقطة التجمع'],['09:30','الوصول واستراحة قصيرة'],['10:30','نشاط / زيارة'],['13:00','غداء وصلاة الظهر'],['15:30','نشاط حر وأناشيد'],['17:30','صلاة العصر والعودة']];return void upd({items:[...(t.items||[]),...T.map(([time,tt],k)=>({id:'i'+Date.now().toString(36)+k,d:0,time,t:tt,place:'',note:''}))]})}
  /* المشاركون */
  if(a==='tripmem'){const have=t.ppl||{},L=coreMembers().sort((x,y)=>x.name.localeCompare(y.name,'ar'));
    return openModal({title:'إضافة مشاركين من الأعضاء',html:`<div class="rowact"><button class="btn ghost sm" type="button" data-gr="all">تحديد الكل</button><button class="btn ghost sm" type="button" data-gr="none">إلغاء</button></div><div style="max-height:50vh;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px 12px;margin-top:8px">${L.map(m=>`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" class="g_m" value="${esc(m.id)}" ${have[m.id]&&have[m.id].go?'checked':''}> ${esc(m.name)}</label>`).join('')}</div>`,
      save:async()=>{const sel=new Set([...document.querySelectorAll('.g_m:checked')].map(x=>x.value)),pp={...have};L.forEach(m=>{if(sel.has(m.id))pp[m.id]={...(pp[m.id]||{paid:0}),go:true};else if(pp[m.id]&&!num(pp[m.id].paid))delete pp[m.id];else if(pp[m.id])pp[m.id]={...pp[m.id],go:false}});merr('جارٍ الحفظ…');if(await wr(()=>db.doc('trips/'+t.id).update({ppl:pp})))closeModal()}})}
  if(a==='tripgst')return tripSimple(t,'إضافة ضيف',o=>`${fld('الاسم','g_name','text','')}${fld('الهاتف','g_phone','tel','','dir="ltr"')}${fld('المدفوع (د.ج)','g_paid','number','','min="0"')}`,{},()=>{if(!v('g_name'))return'اكتب الاسم.';return{gst:[...(t.gst||[]),{id:'g'+Date.now().toString(36),name:v('g_name'),phone:v('g_phone'),paid:num(v('g_paid'))}]}});
  if(a==='trippay'){const m=!!(t.ppl||{})[i],cur=m?(t.ppl[i]||{}):(t.gst||[]).find(g=>g.id===i)||{};
    return tripSimple(t,'دفعة — '+(m?memName(i):cur.name),o=>`${fld('إجمالي المدفوع (د.ج)','p_paid','number',num(o.paid),'min="0" step="50"')}${fld('ملاحظة','p_note','text',o.note||'')}`,cur,()=>m?{ppl:{...t.ppl,[i]:{...cur,go:true,paid:num(v('p_paid')),note:v('p_note')}}}:{gst:(t.gst||[]).map(g=>g.id===i?{...g,paid:num(v('p_paid')),note:v('p_note')}:g)})}
  if(a==='tripprm'){if(!arm())return;if((t.ppl||{})[i]){const pp={...t.ppl};delete pp[i];return void upd({ppl:pp})}return void upd({gst:(t.gst||[]).filter(g=>g.id!==i)})}
  /* الميزانية */
  if(a==='tripexp'||a==='tripexpdel'){const ex=t.exp||[];
    if(a==='tripexpdel'){if(!arm())return;return void upd({exp:ex.filter(x=>x.id!==i)})}
    const x=ex.find(y=>y.id===i);return tripSimple(t,x?'تعديل مصروف':'مصروف جديد',o=>`${fld('البند','e_t','text',o.t||'','list="trexp" placeholder="وقود، رسوم دخول، وجبات…"')}<datalist id="trexp"><option value="وقود"><option value="رسوم دخول"><option value="وجبات"><option value="مشروبات"><option value="تأمين"><option value="رسوم طريق"><option value="مرشد"></datalist>${fld('المبلغ (د.ج)','e_amt','number',o.amt||'','min="0"')}${fld('ملاحظة','e_note','text',o.note||'')}`,x||{},()=>{if(!v('e_t'))return'اكتب البند.';const n={id:x?x.id:'x'+Date.now().toString(36),t:v('e_t'),amt:num(v('e_amt')),note:v('e_note')};return{exp:x?ex.map(y=>y.id===x.id?n:y):[...ex,n]}})}
  /* النقل والإقامة */
  if(a==='trippl')return tripSimple(t,'النقل والإقامة',o=>`${sel('وسيلة النقل','l_tr',[['','—'],...Object.entries(TRTR)],o.trans||'')}${fld('الناقل / السائق','l_co','text',o.transCo||'')}${fld('هاتفه','l_tph','tel',o.transPhone||'','dir="ltr"')}${fld('رقم الحافلة / اللوحة','l_pl','text',o.plate||'')}${fld('تكلفة النقل (د.ج)','l_tc','number',o.transCost||'','min="0"')}${fld('مكان الإقامة / الإطعام','l_lo','text',o.lodge||'')}${fld('العنوان','l_la','text',o.lodgeAddr||'')}${fld('هاتف المكان','l_lp','tel',o.lodgePhone||'','dir="ltr"')}${fld('تكلفة الإقامة (د.ج)','l_lc','number',o.lodgeCost||'','min="0"')}`,t,()=>({trans:v('l_tr'),transCo:v('l_co'),transPhone:v('l_tph'),plate:v('l_pl'),transCost:v('l_tc'),lodge:v('l_lo'),lodgeAddr:v('l_la'),lodgePhone:v('l_lp'),lodgeCost:v('l_lc')}));
  /* التجهيزات */
  if(a==='tripchkdone')return void upd({chk:(t.chk||[]).map(x=>x.id===i?{...x,done:b.checked}:x)});
  if(a==='tripchktpl'){const have=new Set((t.chk||[]).map(x=>x.t));return void upd({chk:[...(t.chk||[]),...TRCL.filter(x=>!have.has(x)).map((x,k)=>({id:'c'+Date.now().toString(36)+k,t:x,mid:'',done:false}))]})}
  if(a==='tripchk'||a==='tripchkdel'){const c=t.chk||[];
    if(a==='tripchkdel'){if(!arm())return;return void upd({chk:c.filter(x=>x.id!==i)})}
    const x=c.find(y=>y.id===i);return tripSimple(t,x?'تعديل بند':'بند جديد',o=>`${fld('البند','c_t','text',o.t||'')}${sel('المسؤول','c_m',[['','—'],...coreMembers().map(m=>[m.id,m.name])],o.mid||'')}`,x||{},()=>{if(!v('c_t'))return'اكتب البند.';const n={id:x?x.id:'c'+Date.now().toString(36),t:v('c_t'),mid:v('c_m'),done:x?!!x.done:false};return{chk:x?c.map(y=>y.id===x.id?n:y):[...c,n]}})}
}
/* ===== تبويب المنشطين ===== */
const MCCAT={open:['الافتتاح والترحيب','\u{1F3A4}'],wed:['حفلات الزفاف','\u{1F492}'],kids:['الختان والعقيقة والمواليد','\u{1F476}'],succ:['النجاح والتخرج والتكريم','\u{1F393}'],relg:['المناسبات الدينية','\u{1F319}'],eng:['الخطوبة والملاك','\u{1F48D}'],assoc:['حفلات الجمعيات والمهرجانات','\u{1F3AD}'],close:['الختام والشكر','\u{1F932}']};
const MCSN={dua:['أدعية وافتتاحيات','\u{1F932}'],wis:['حكم وأمثال','\u{1F4A1}'],wel:['عبارات ترحيب','\u{1F44B}'],link:['عبارات ربط وانتقال','\u{1F501}'],tnx:['تهنئة وشكر','\u{1F389}'],poem:['أبيات للتنشيط','\u{1F4DC}']};
const MCPH={'صاحب_الحفل':'hn','المناسبة':'title','التاريخ':'date','الساعة':'time','المكان':'venue','العنوان':'ha','الفرقة':'org','المنشط':'mc'};
const MCLIB=[
{id:'L1',c:'open',t:'افتتاح عام للسهرة',b:`بسم الله الرحمن الرحيم، والصلاة والسلام على أشرف المرسلين.\nسلامٌ من الله عليكم ورحمة وبركات، وأهلًا ومرحبًا بكم في سهرة {المناسبة} التي يُحييها لكم {الفرقة}، في ضيافة الأخ الكريم {صاحب_الحفل}.\nنجتمع الليلة على المحبة والذكر الحسن، فاجعلوا من وقتكم نورًا ومن حضوركم بهجة.\nفأعيرونا قلوبكم قبل أسماعكم، ونحن بعون الله ننطلق.`},
{id:'L2',c:'open',t:'ترحيب بالحضور والضيوف',b:`أيها الحضور الكرام، يا أهل الفضل والوجاهة،\nيسعدنا ويشرّفنا أن نرحّب بكم أجمل ترحيب في بيت الأخ {صاحب_الحفل}، وقد أبى إلا أن يجمعنا في هذا المقام الطيّب.\nمرحبًا بكم جميعًا، كبيرًا وصغيرًا، ضيفًا ومضيفًا.\nحيّاكم الله وبيّاكم، وجعل مجلسنا هذا مجلس خير وبركة.`},
{id:'L3',c:'open',t:'تعريف بالفرقة ومقدّمة المنشط',b:`يطيب لي أنا {المنشط} أن أقف بين أيديكم الليلة نيابةً عن {الفرقة}، وهي ثُلّة من أبناء هذه المدينة جمعهم حبّ الإنشاد والتراث، يؤدّون رسالتهم بصدق ويحملون الكلمة الطيبة والنغمة الأصيلة إلى كل بيت.\nنسأل الله أن يجعل ما نقدّمه خالصًا لوجهه، وأن يكتب لنا ولكم القبول.`},
{id:'L4',c:'open',t:'تقديم أعضاء الفرقة',b:`وها هم فرسان الليلة يعتلون المنصّة لتبدأ الفقرات…\nنقدّم لكم أعضاء {الفرقة}، رجالًا عرفتهم الميادين وحفظتهم الأعراس والمناسبات.\nصفّقوا لهم تشجيعًا، فالتصفيق وقود الأصوات!`},
{id:'L5',c:'wed',t:'ترحيب في حفل زفاف',b:`الحمد لله الذي جمع بين القلبين على مودّة ورحمة، والصلاة والسلام على نبيّه الكريم.\nنجتمع اليوم {التاريخ} في {المكان} لنشهد فرحة العمر، فرحة العريس {العريس} والعروس {العروس}.\nبارك الله لهما وبارك عليهما وجمع بينهما في خير.\nمبارك للأهل والأحباب، والبشائر تتوالى بإذن الله.`},
{id:'L6',c:'wed',t:'زفّة العريس',b:`ها هو فارس الليلة يُقبل بين أهله وأحبّته…\nأفسحوا الطريق للعريس {العريس}، والزغاريد تعلو والقلوب تفرح!\nيا ليلة صفا ويا ساعة هنا، قدّموا له الورد والدعاء.\nبارك الله لك وبارك عليك وجمع بينكما في خير.`},
{id:'L7',c:'wed',t:'استقبال العروس',b:`وهنا يُضيء المكان وتتوهّج الأنوار، فقد حلّت العروس {العروس} كالبدر في ليلة تمامه.\nاستقبلوها بالزغاريد والدعوات الطيبة، واجعلوا الطريق وردًا وياسمينًا.\nبالرفاء والبنين، وبالتوفيق والسعادة الدائمة.`},
{id:'L8',c:'wed',t:'دعاء للعروسين',b:`اللهم ألّف بين قلبيهما، وبارك في عمرهما، وارزقهما ذرية صالحة وبيتًا عامرًا بالإيمان والمودّة.\nاللهم اجعل بيت {العريس} و{العروس} سكنًا وأمانًا، وأدِم بينهما الرحمة والتفاهم.\nوآمِنوا معي أيها الحضور: آمين.`},
{id:'L9',c:'kids',t:'حفل ختان',b:`الحمد لله على نعمة الأبناء، وعلى سنّة نبيّه الكريم.\nنحتفل اليوم عند الأخ {صاحب_الحفل} بطهور ابنه {الطفل}، فاللهم اجعله من الصالحين، وقرّة عين لوالديه.\nمبروك للأهل والأحبّة، وكلّ عام وأنتم بخير. فلنُعطِ الصغير حقّه من الفرحة والدعاء.`},
{id:'L10',c:'kids',t:'عقيقة ومولود جديد',b:`وُلد الفرح في هذا البيت الكريم، وأطلّ علينا {الطفل} بوجهه المبارك.\nنهنّئ الوالدين {الوالدان} بهذه الهدية الربّانية، سائلين الله أن يُنبته نباتًا حسنًا ويجعله قرّة عين لهما.\nبارك الله لكم في الموهوب وشكرتم الواهب وبلغ أشدّه ورُزقتم برّه.`},
{id:'L11',c:'succ',t:'حفل نجاح وتخرّج',b:`ما أجمل أن نحتفل بثمرة الجدّ والسهر والمثابرة!\nنهنّئ الأخ/الأخت {الناجح} بالنجاح والتفوّق، ونهنّئ أسرته الكريمة التي كانت له السند والعون.\nإن أول الغيث قطرة، والمشوار لا يزال طويلًا، فلنبارك له وندعو له بالمزيد من العلم والتوفيق.`},
{id:'L12',c:'succ',t:'تكريم شخصية أو عضو',b:`من حقّ الأوفياء علينا أن نذكرهم بالخير ونُكرمهم بالكلمة الطيبة.\nفي هذه الليلة نقف إجلالًا لـ {الناجح}، الذي أعطى بلا حدود وبذل بلا انتظار مقابل.\nنُهديه شكرنا وامتناننا، ونسأل الله أن يجزيه عنّا خير الجزاء.`},
{id:'L13',c:'relg',t:'ليلة المولد النبوي',b:`في ليلة يتجدّد فيها العهد بحبّ خير الأنام صلى الله عليه وسلم، نرحّب بكم في سهرة {المناسبة}.\nحبّه نور في القلوب، وذكره شفاء للنفوس.\nفاللهم صلّ وسلّم على سيّدنا محمد وعلى آله وصحبه أجمعين، ولنُنشد في مدحه ما تطيب به الأرواح.`},
{id:'L14',c:'relg',t:'سهرة رمضانية',b:`أهلًا بكم في ليالي الشهر الفضيل، ليالي الذكر والقرآن والإنشاد.\nنجتمع الليلة في {المكان} بدعوة من الأخ {صاحب_الحفل}، فتقبّل الله منّا ومنكم الصيام والقيام، وجعلنا من عتقائه من النار.\nولنستفتح سهرتنا بالصلاة على النبي المختار.`},
{id:'L15',c:'relg',t:'أمسية عيد',b:`عيدكم مبارك وكلّ عام وأنتم إلى الله أقرب، وعلى الخير أدوم.\nنلتقي في أجواء العيد لنُعيد للفرحة حقّها، ولنجعل من تواصلنا زادًا من المحبة والتسامح.\nتقبّل الله طاعاتكم، ولنبدأ فقرات أمسيتنا في أحسن حال.`},
{id:'L16',c:'eng',t:'حفل خطوبة وفاتحة',b:`بسم الله، وبعد قراءة الفاتحة نشهد الليلة بداية رباط جميل بين أسرتين كريمتين.\nنبارك للخطيبين {العريس} و{العروس} هذا الاتفاق الميمون، وندعو الله أن يُتمّه على خير.\nعقبى للزفاف قريبًا بإذن الله، وبالرفاء والبنين.`},
{id:'L17',c:'assoc',t:'افتتاح حفل جمعية أو مهرجان',b:`باسم {الفرقة} أرحّب بكم أجمل ترحيب في {المناسبة}.\nنسأل الله أن يجعل هذا اللقاء بابًا للخير والتعاون، وأن يخدم تراثنا وثقافتنا وفنّنا الأصيل.\nنشكر السلطات المحلية والشركاء والمتطوّعين وكل من ساهم في هذه الليلة.\nوأعلن عن انطلاق الفقرات الأولى، فتابعونا.`},
{id:'L18',c:'assoc',t:'شكر الداعمين والمتطوعين',b:`ولا يفوتنا في هذا المقام أن نخصّ بالشكر والتقدير كلّ من دعم هذه الليلة ماديًا أو معنويًا، وكلّ يد بيضاء ساهمت في إنجاحها.\nجعلها الله في ميزان حسناتكم، ودمتم داعمين لكل عمل خيّر.`},
{id:'L19',c:'close',t:'ختام السهرة',b:`وها نحن نصل إلى ختام سهرتنا {المناسبة}، وقد كانت ليلة طيبة بين أهل الخير والفضل.\nنشكر الأخ الكريم {صاحب_الحفل} على حفاوة الاستقبال وكرم الضيافة، ونشكر الحضور الكريم على حسن الاستماع.\nنستودعكم الله الذي لا تضيع ودائعه، والسلام عليكم ورحمة الله وبركاته.`},
{id:'L20',c:'close',t:'ختام بالدعاء والتحية',b:`اللهم اجعل هذا المجلس مجلس خير وبركة، واحفظ صاحب الدار {صاحب_الحفل} وأهله، وأدِم عليهم نعمة الفرح والسلامة.\nشكرًا لكم أيها الأحبّة، وإلى لقاء قريب في مناسبات سعيدة إن شاء الله.\nمع تحيّات {المنشط} وفرقة {الفرقة}.`}
];
const MCSNIP=[
['dua','اللهم صلّ وسلّم على سيدنا محمد وعلى آله وصحبه أجمعين.'],['dua','اللهم بارك لنا في مجلسنا هذا واجعله مجلس خير ورحمة.'],['dua','اللهم اجعل هذه الليلة نورًا على أهلها، ولا تحرمنا بركتها.'],['dua','نسأل الله أن يجمعنا دائمًا على الخير وفي الأفراح.'],['dua','اللهم احفظ ضيوفنا الكرام وردّهم إلى ديارهم سالمين غانمين.'],
['wis','من جدّ وجد ومن زرع حصد.'],['wis','الكلمة الطيبة صدقة.'],['wis','الجار قبل الدار والرفيق قبل الطريق.'],['wis','اليد الواحدة لا تصفّق.'],['wis','الصبر مفتاح الفرج.'],['wis','أهل الخير للخير يسعون، وأهل الفضل للفضل يعرفون.'],['wis','لا يشكر الله من لا يشكر الناس.'],
['wel','مرحبًا بكم، حللتم أهلًا ونزلتم سهلًا.'],['wel','أهلًا بالوجوه الطيبة والقلوب المُحبّة.'],['wel','أهلًا بضيوف الليلة وزينة المجلس.'],['wel','بكم تحلو السهرات وتزدان المنصّات.'],['wel','يا مرحبا مليون بمن شرّفنا بحضوره.'],
['link','وبعد هذه الفقرة الجميلة، ننتقل بكم إلى فقرة أخرى لا تقلّ جمالًا.'],['link','فلنُنصت إلى الفقرة التالية بقلوب حاضرة.'],['link','نأخذ استراحة قصيرة ونعود إليكم بإذن الله.'],['link','والآن، أترككم مع صوت ينساب كالنسيم في المقام الرفيع.'],['link','فاصل قصير ثم نواصل رحلتنا الإنشادية.'],['link','بعد الطلب ننتقل إلى فقرة المديح، فأحسنوا الاستماع.'],
['tnx','ألف مبروك وألف ألف مبروك، وبالرفاء والبنين.'],['tnx','نبارك لكم هذه المناسبة السعيدة، وكل عام وأنتم بخير.'],['tnx','جزاكم الله خيرًا على كرم الاستقبال وطيب المقام.'],['tnx','شكرًا لكم على حسن الإصغاء وجميل التفاعل.'],['tnx','تقبّل الله منكم، وجعلها الله في ميزان حسناتكم.'],
['poem','يا ليلةً طابَ فيها اللقاءُ وازدانَ بالصفوِ هذا المقامُ'],['poem','فرحُ القلوبِ إذا اجتمعنا هنا وصفاءُ نيّاتٍ ووِدٌّ تَمامُ'],['poem','يا ضيفَنا أهلًا بكم وسهلا زيّنتم هذا المجلسَ والمحفلا'],['poem','نشدو بحبٍّ للتراثِ وأهلِه ونَسيرُ بالأنغامِ نحو الأجملِ'],['poem','يا ربِّ بارِكْ في الدارِ وأهلها واجعلْ لهم في الفرحِ كلَّ سَناءِ']
];
let mcV='lib',mcCat='all',mcQ='';
const mcAll=()=>MCLIB.map(x=>({...x,own:false})).concat((S.mctx||[]).map(x=>({id:x.id,c:x.c||'open',t:x.t,b:x.b,own:true})));
function mcCtx(so){const m=S.members.find(x=>isMC(x)&&x.active!==false),o={org:cfg().name||'الفرقة',mc:m?m.name:''};if(so)Object.assign(o,{hn:so.hn||'',title:so.title||'',date:so.date?fdate(so.date):'',time:so.time||'',venue:so.venue||'',ha:so.ha||''});return o}
function mcFill(t,vals){return String(t).replace(/\{([^}]+)\}/g,(m,k)=>{const v=vals[k];return v?v:m})}
function vMC(){
  const tabs=[['lib','مكتبة النماذج',MCLIB.length],['mine','نصوصي',(S.mctx||[]).length],['snip','أدبيات وعبارات',MCSNIP.length],['cue','ورقة السهرة','']];
  const t=`<div class="ctabs" role="tablist">${tabs.map(([id,lb,n])=>`<button class="ctab${mcV===id?' on':''}" role="tab" data-act="mnv" data-id="${id}" aria-selected="${mcV===id}"><span>${lb}</span><b class="num">${n}</b><i aria-hidden="true">${mcV===id?'▴':'▾'}</i></button>`).join('')}</div>`;
  const head=`${readOnly()}<div class="bar-row"><p>مكتبة المنشّط: نماذج كلمات جاهزة لكل مناسبة، وأدبيات وعبارات للتنشيط، مع إدراج اسم صاحب الحفل والمكان والتاريخ تلقائيًا من السهرة.</p><div class="rowact">${perms.edit?'<button class="btn" data-act="mnnew">+ نص جديد</button>':''}</div></div>`;
  return head+t+`<div style="margin-top:12px">${mcV==='snip'?mcSnip():mcV==='cue'?mcCue():mcList()}</div>`}
function mcList(){const own=mcV==='mine',q=mcQ.toLowerCase(),L=mcAll().filter(x=>own?x.own:true).filter(x=>(mcCat==='all'||x.c===mcCat)&&(!q||(x.t+' '+x.b).toLowerCase().includes(q)));
  const chips=`<div class="rowact" style="margin:0 0 10px;flex-wrap:wrap"><button class="btn ${mcCat==='all'?'':'ghost'} sm" data-act="mncat" data-id="all">الكل</button>${Object.entries(MCCAT).map(([k,v])=>`<button class="btn ${mcCat===k?'':'ghost'} sm" data-act="mncat" data-id="${k}">${v[1]} ${v[0]}</button>`).join('')}</div><input id="mcq" type="search" placeholder="\u{1F50E} ابحث في النصوص" value="${esc(mcQ)}" style="width:100%;margin-bottom:12px" autocomplete="off">`;
  const card=x=>`<section class="panel" style="margin-bottom:10px"><header><h3>${(MCCAT[x.c]||MCCAT.open)[1]} ${esc(x.t)} ${x.own?'<span class="chip good">نصّي</span>':''}</h3><div class="rowact"><button class="btn sm" data-act="mnuse" data-id="${x.id}">استعمال</button><button class="btn ghost sm" data-act="mnview" data-id="${x.id}">عرض</button>${x.own?(perms.edit?`<button class="btn ghost sm" data-act="mnedit" data-id="${x.id}">تعديل</button><button class="btn danger sm" data-act="mndel" data-id="${x.id}">حذف</button>`:''):(perms.edit?`<button class="btn ghost sm" data-act="mncopy" data-id="${x.id}">نسخ إلى نصوصي</button>`:'')}</div></header><div style="padding:6px 16px 14px;white-space:pre-line;line-height:1.9;color:var(--muted);max-height:5.7em;overflow:hidden">${esc(x.b)}</div></section>`;
  return chips+(L.length?L.map(card).join(''):`<div class="empty"><b>${own?'لا نصوص خاصة بعد':'لا نتائج'}</b>${own?'انسخ نموذجًا من المكتبة أو أنشئ نصًّا جديدًا.':''}</div>`)}
function mcSnip(){const q=mcQ.toLowerCase();let h=`<input id="mcq" type="search" placeholder="\u{1F50E} ابحث في العبارات" value="${esc(mcQ)}" style="width:100%;margin-bottom:12px" autocomplete="off">`;
  Object.entries(MCSN).forEach(([k,[lb,ic]])=>{const L=MCSNIP.filter(x=>x[0]===k&&(!q||x[1].includes(q)));if(!L.length)return;h+=`<section class="panel" style="margin-bottom:10px"><header><h3>${ic} ${lb}</h3></header>${L.map(x=>`<div style="display:flex;gap:10px;align-items:center;padding:8px 16px;border-top:1px solid var(--line)"><span style="flex:1;line-height:1.8">${esc(x[1])}</span><button class="btn ghost sm" data-act="mncp" data-id="${encodeURIComponent(x[1])}">نسخ</button></div>`).join('')}</section>`});return h}
let mcCs={so:'',sel:[]};
function mcCue(){const sos=[...S.soirees].filter(s=>(s.date||'')>=today()).sort((a,b)=>String(a.date).localeCompare(String(b.date))),all=mcAll();
  const so=sos.find(s=>s.id===mcCs.so);
  return`<section class="panel"><header><h3>\u{1F4CB} ورقة تنشيط السهرة</h3></header><div style="padding:12px 16px">
  <p class="hint">اختر السهرة ثم ضع علامة على النصوص بالترتيب الذي تريده؛ تُركَّب ورقة واحدة جاهزة للنسخ أو الطباعة، وتُملأ فيها بيانات صاحب السهرة تلقائيًا.</p>
  <label class="pf-f" style="display:block;margin-bottom:10px"><span>السهرة</span><select id="mc_so" style="width:100%"><option value="">— بلا سهرة (إدخال يدوي) —</option>${sos.map(s=>`<option value="${s.id}" ${s.id===mcCs.so?'selected':''}>${esc(s.title||'سهرة')} — ${fdate(s.date)}${s.hn?' — '+esc(s.hn):''}</option>`).join('')}</select></label>
  <div style="max-height:36vh;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px">${all.map(x=>`<label style="display:flex;gap:8px;align-items:center;padding:5px 4px"><input type="checkbox" class="mc_pick" value="${x.id}" ${mcCs.sel.includes(x.id)?'checked':''}> <span>${(MCCAT[x.c]||MCCAT.open)[1]} ${esc(x.t)}</span></label>`).join('')}</div>
  <div class="rowact" style="margin-top:12px"><button class="btn" data-act="mnbuild">تركيب الورقة</button></div></div></section>`}
function mcUse(texts,title,soId){const sos=[...S.soirees].sort((a,b)=>String(b.date).localeCompare(String(a.date))),raw=texts.join('\n\n— — —\n\n'),keys=[...new Set([...raw.matchAll(/\{([^}]+)\}/g)].map(m=>m[1]))];
  let so=soId?S.soirees.find(s=>s.id===soId):null;
  const base=()=>mcCtx(so),val=k=>{const c=base();return MCPH[k]?c[MCPH[k]]||'':''};
  openModal({title,label:'إغلاق',html:`<label class="pf-f" style="display:block;margin-bottom:10px"><span>السهرة (لتعبئة البيانات تلقائيًا)</span><select id="mcu_so" style="width:100%"><option value="">— إدخال يدوي —</option>${sos.map(s=>`<option value="${s.id}" ${so&&s.id===so.id?'selected':''}>${esc(s.title||'سهرة')} — ${fdate(s.date)}${s.hn?' — '+esc(s.hn):''}</option>`).join('')}</select></label>
  <div class="grid2" id="mcu_f">${keys.map(k=>`<label class="pf-f"><span>${esc(k.replace(/_/g,' '))}</span><input class="mcu_i" data-k="${esc(k)}" value="${esc(val(k))}"></label>`).join('')}</div>
  <textarea id="mcu_out" rows="14" style="width:100%;margin-top:10px;line-height:1.9" readonly></textarea>
  <div class="rowact" style="margin-top:10px"><button class="btn" type="button" data-act="mnoutcopy">نسخ</button><button class="btn ghost" type="button" data-act="mnoutprint">طباعة</button></div>`,save:async()=>closeModal()});
  window.__mcu={raw,refresh(){const v={};document.querySelectorAll('.mcu_i').forEach(i=>{if(i.value.trim())v[i.dataset.k]=i.value.trim()});const o=$('#mcu_out');if(o)o.value=mcFill(raw,v)},setSo(id){so=S.soirees.find(s=>s.id===id)||null;document.querySelectorAll('.mcu_i').forEach(i=>{i.value=val(i.dataset.k)});this.refresh()}};
  window.__mcu.refresh()}
function mcPrint(t){const w=window.open('','_blank');if(!w)return toast('اسمح بالنوافذ المنبثقة للطباعة.');w.document.write(`<!doctype html><meta charset="utf-8"><title>ورقة التنشيط</title><body dir="rtl" style="font:18px/2 Tahoma,Arial;padding:28px;white-space:pre-wrap">${esc(t)}</body>`);w.document.close();w.focus();setTimeout(()=>w.print(),300)}
function mcEditModal(x){const cat=Object.entries(MCCAT).map(([k,v])=>[k,v[0]]);openModal({title:x?'تعديل النص':'نص جديد',html:`${fld('العنوان','m_t','text',x?x.t:'','placeholder="مثال: ترحيب خاص بعائلة…"')}${sel('الفئة','m_c',cat,x?x.c:'open')}<div class="rowact" style="margin:6px 0">${Object.keys(MCPH).map(k=>`<button class="btn ghost sm" type="button" data-act="mnins" data-id="${k}">+ ${k.replace(/_/g,' ')}</button>`).join('')}</div><textarea id="m_b" rows="12" style="width:100%;line-height:1.9" placeholder="اكتب الكلمة هنا… ويمكنك إدراج {صاحب_الحفل} و{المكان} وغيرهما بالأزرار أعلاه">${esc(x?x.b:'')}</textarea>`,
  save:async()=>{const t=v('m_t'),b=($('#m_b')||{}).value||'';if(!t||!b.trim())return merr('اكتب العنوان والنص.');const id=x?x.id:db.collection('mctx').doc().id,d={t,c:v('m_c'),b:b.trim(),at:x?x.at:Date.now()};merr('جارٍ الحفظ…');if(await wr(()=>db.doc('mctx/'+id).set(d)))closeModal()}})}
async function mcAct(a,id,b){const x=mcAll().find(y=>y.id===id);
  if(a==='mnv'){mcV=id;mcQ='';return render()}
  if(a==='mncat'){mcCat=id;return render()}
  if(a==='mnnew')return mcEditModal(null);
  if(a==='mncp'){try{await navigator.clipboard.writeText(decodeURIComponent(id));toast('نُسخت العبارة ✓')}catch(e){toast('تعذّر النسخ')}return}
  if(a==='mnins'){const t=$('#m_b');if(!t)return;const s=t.selectionStart,e=t.selectionEnd,ph='{'+id+'}';t.value=t.value.slice(0,s)+ph+t.value.slice(e);t.focus();t.selectionStart=t.selectionEnd=s+ph.length;return}
  if(a==='mnuse'&&x)return mcUse([x.b],x.t);
  if(a==='mnview'&&x)return openModal({title:x.t,label:'إغلاق',html:`<div style="white-space:pre-line;line-height:2">${esc(x.b)}</div>`,save:async()=>closeModal()});
  if(a==='mnedit'&&x)return mcEditModal(x);
  if(a==='mncopy'&&x){const nid=db.collection('mctx').doc().id;if(await wr(()=>db.doc('mctx/'+nid).set({t:x.t,c:x.c,b:x.b,at:Date.now()})))toast('نُسخ إلى «نصوصي» — يمكنك تعديله');return}
  if(a==='mndel'&&x){if(b.dataset.arm!=='1'){b.dataset.arm='1';const o=b.textContent;b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent=o}},3000);return}await wr(()=>db.doc('mctx/'+id).delete());return}
  if(a==='mnbuild'){const sel=[...document.querySelectorAll('.mc_pick:checked')].map(e=>e.value);if(!sel.length)return toast('اختر نصًّا واحدًا على الأقل.');mcCs.sel=sel;mcCs.so=($('#mc_so')||{}).value||'';const all=mcAll();return mcUse(sel.map(i=>(all.find(y=>y.id===i)||{}).b||''),'ورقة التنشيط',mcCs.so)}
  if(a==='mnoutcopy'){const o=$('#mcu_out');try{await navigator.clipboard.writeText(o.value);toast('نُسخ النص ✓')}catch(e){o.select();toast('حدّد النص وانسخه يدويًا')}return}
  if(a==='mnoutprint'){mcPrint(($('#mcu_out')||{}).value||'');return}
}
document.addEventListener('input',e=>{if(e.target.id==='mcq'){mcQ=e.target.value.trim();const p=e.target.selectionStart;render();const n=$('#mcq');if(n){n.focus();n.selectionStart=n.selectionEnd=p}}if(e.target.classList&&e.target.classList.contains('mcu_i')&&window.__mcu)window.__mcu.refresh()});
document.addEventListener('change',e=>{if(e.target.id==='mcu_so'&&window.__mcu)window.__mcu.setSo(e.target.value)});
function vCamp(){
  const l=campsSorted(),c=campCur();
  const head=`${readOnly()}<div class="bar-row"><p>برمجة التربصات التدريبية: البرنامج العام (الدخول والمغادرة والوجبات والصلوات والتدريب)، والأناشيد المقترحة، والمهام مع مسؤوليها من الأعضاء. يُحفظ كل تربص بتاريخه ليبقى مرجعًا للتربصات القادمة، ويمكنك نسخ تربص سابق وتعديله.</p><div class="rowact">${addBtn('campnew','تربص جديد')}${perms.edit&&l.length?'<button class="btn ghost" data-act="campclone">نسخ من تربص سابق</button>':''}${archBtn()}</div></div>`;
  if(!c)return head+`<div class="empty"><b>لا تربصات بعد</b>أنشئ أول تربص ثم أضف برنامجه ومهامه وأناشيده.</div>`;
  const chips=`<div class="rowact" style="margin:0 0 12px">${l.map(x=>{const st=campState(x);return`<button class="btn ${x.id===c.id?'':'ghost'} sm" data-act="campsel" data-id="${x.id}">${CD[x.id]?'\u{25CF} ':''}${esc(x.title)} · ${fdate(x.start)} <small>${st==='done'?'منتهٍ':st==='now'?'جارٍ':'قادم'}</small></button>`}).join('')}</div>`;
  const bar=CD[c.id]&&perms.edit?`<div class="notice warn" style="position:sticky;top:8px;z-index:6;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>تعديلات غير محفوظة في «${esc(c.title)}»</b><span style="flex:1"></span><button class="btn" data-act="campsave" data-id="${c.id}">\u{1F4BE} حفظ التربص</button><button class="btn ghost" data-act="campdiscard" data-id="${c.id}">تجاهل التعديلات</button></div>`:'';
  return head+chips+bar+campSummary(c)+(campV&&({prog:campProg,songs:campSongs,tasks:campTasks,ppl:campPpl}[campV])?({prog:campProg,songs:campSongs,tasks:campTasks,ppl:campPpl}[campV])(c):'')}
function campSummary(c){
  const td=today(),st=campState(c),n=cDays(c),tasks=c.tasks||[],done=tasks.filter(k=>k.done).length,noOwn=tasks.filter(k=>!k.mid).length,ppl=Object.keys(c.ppl||{}).filter(k=>c.ppl[k]).length;
  const left=st==='soon'?Math.round((new Date(c.start+'T12:00:00Z')-new Date(td+'T12:00:00Z'))/864e5):0;
  return`<section class="panel"><header><h3>${esc(c.title)}</h3><span class="chip ${st==='now'?'good':st==='soon'?'warn':''}">${st==='done'?'منتهٍ':st==='now'?'جارٍ الآن':left===1?'يبدأ غدًا':'يبدأ بعد '+left+' يوم'}</span></header>
  <div class="soi-meta" style="padding:0 16px 12px"><span><span class="k">من:</span> <b>${fdate(c.start)}</b></span><span><span class="k">إلى:</span> <b>${fdate(c.end||c.start)}</b></span><span><span class="k">المدة:</span> <b class="num">${n}</b> ${n===1?'يوم':'أيام'}</span>${c.place?`<span><span class="k">المكان:</span> ${esc(c.place)}</span>`:''}${c.lead?`<span><span class="k">المشرف العام:</span> ${esc(cMem(c.lead)||c.lead)}</span>`:''}<span><span class="k">المشاركون:</span> <b class="num">${ppl}</b></span><span><span class="k">المهام:</span> <b class="num">${done}/${tasks.length}</b></span>${noOwn?`<span class="chip warn">${noOwn} مهمة بلا مسؤول</span>`:''}</div>
  ${c.note?`<p class="hint" style="padding:0 16px">${esc(c.note)}</p>`:''}
  <div class="rowact" style="padding:0 16px 14px">${perms.edit?`<button class="btn ${CD[c.id]?'':'ghost'} sm" data-act="campsave" data-id="${c.id}" ${CD[c.id]?'':'disabled'}>\u{1F4BE} حفظ التربص</button>`:''}<button class="btn ghost sm" data-act="camppdf" data-id="${c.id}">إصدار PDF</button>${lvl('whatsapp')>=0&&(flag('wa')||perms.edit)?``:''}<button class="btn ghost sm" data-act="campcopy" data-id="${c.id}">نسخ البرنامج كنص</button>${perms.edit?`<button class="btn ghost sm" data-act="campnew" data-id="${c.id}">تعديل بيانات التربص</button>`:''}${perms.del?`<button class="btn danger sm" data-act="del" data-c="camps" data-id="${c.id}">حذف التربص</button>`:''}</div>${campTabs(c)}</section>`}
const campTabs=c=>`<div class="ctabs" role="tablist">${[['prog','\u{1F4C5} البرنامج العام',(c.items||[]).length],['songs','\u{1F3B5} الأناشيد المقترحة',(c.songs||[]).length],['tasks','✅ المهام والمسؤولون',(c.tasks||[]).length],['ppl','\u{1F465} المشاركون والحضور',Object.keys(c.ppl||{}).filter(k=>c.ppl[k]).length]].map(([k,lb,n])=>`<button class="ctab${campV===k?' on':''}" role="tab" aria-selected="${campV===k}" data-act="campv" data-id="${k}"><span>${lb}</span><b class="num">${n}</b><i aria-hidden="true">${campV===k?'▴':'▾'}</i></button>`).join('')}</div>`
function campProg(c){const n=cDays(c),items=c.items||[];let h=`<div class="drtools"><input id="cq" type="search" placeholder="\u{1F50E} ابحث عن فقرة (صلاة، وجبة، تدريب…)" autocomplete="off"><select id="cjump" aria-label="انتقال سريع إلى يوم"><option value="">انتقال سريع إلى يوم…</option>${Array.from({length:n},(_,i)=>`<option value="d${c.id}_${i}">اليوم ${i+1} — ${esc(cDayLbl(c,i))}</option>`).join('')}</select><button type="button" class="btn ghost sm" data-act="campall" data-id="open">فتح الكل</button><button type="button" class="btn ghost sm" data-act="campall" data-id="close">طي الكل</button></div>`;
  for(let i=0;i<n;i++)h+=campDay(c,i,items.filter(x=>+x.d===i).sort(cSort));
  const out=items.filter(x=>!(+x.d>=0&&+x.d<n));if(out.length)h+=campDay(c,-1,out.sort(cSort),'فقرات خارج أيام التربص (تغيّرت التواريخ؟ عدّل اليوم أو احذف)');
  return h}
function campDay(c,i,L,lbl){const ed=perms.edit,k='d'+c.id+'_'+i,o=CO.has(k);
  const title=lbl?esc(lbl):`\u{1F4C5} اليوم ${i+1} — ${cDayLbl(c,i)}`;
  const tools=ed&&i>=0?`<div class="rowact" style="padding:0 0 10px"><button class="btn sm" data-act="campitem" data-id="${c.id}" data-d="${i}">+ إضافة فقرة</button>${L.length?'':`<button class="btn ghost sm" data-act="campday" data-id="${c.id}" data-d="${i}">قالب يوم (صلوات ووجبات وتدريب)</button>`}${i>0?`<button class="btn ghost sm" data-act="campdaycp" data-id="${c.id}" data-d="${i}">نسخ فقرات اليوم السابق</button>`:''}${L.length?`<button class="btn danger sm" data-act="campdayclr" data-id="${c.id}" data-d="${i}">تفريغ اليوم</button>`:''}</div>`:'';
  const items=L.length?`<div class="cards">${L.map(x=>{const t=CAMP_T[x.type]||CAMP_T.other;return`<article class="soiree cit"><div class="hd"><div class="tt"><b>${esc(x.title)}</b><span><span class="chip" style="color:${CAMP_TC[x.type]||CAMP_TC.other}">${t[1]} ${t[0]}</span> <bdi class="num" style="margin-inline-start:6px">${esc(x.time||'—')}${x.end?' ← '+esc(x.end):''}</bdi></span></div>${ed?`<div class="rowact"><button class="btn ghost sm" data-act="campitem" data-id="${c.id}" data-i="${x.id}" data-d="${x.d}">تعديل</button><button class="btn danger sm" data-act="campitemdel" data-id="${c.id}" data-i="${x.id}">حذف</button></div>`:''}</div>${x.note?`<div class="soi-meta"><span><span class="k">ملاحظة:</span> ${esc(x.note)}</span></div>`:''}</article>`}).join('')}</div>`:`<div class="empty"><small>لا فقرات لهذا اليوم بعد.</small></div>`;
  return`<div class="dr${o?' open':''}" data-dk="${k}"><button type="button" class="drh" data-act="campopen" data-id="${c.id}" data-k="${k}" aria-expanded="${o}"><span class="drt">${title}</span><span class="drn num">${L.length}</span><i aria-hidden="true">▾</i></button><div class="drb">${tools}${items}</div></div>`}
const CO=new Set();
const campCurId=()=>{const c=campCur();return c?c.id:''};
const campDayOpts=(c,cur,blank)=>[...(blank?[['',blank]]:[]),...Array.from({length:cDays(c)},(_,i)=>[String(i),'اليوم '+(i+1)+' — '+cDayLbl(c,i)])].map(([k,l])=>`<option value="${k}" ${String(cur)===k?'selected':''}>${esc(l)}</option>`).join('');
function campItemModal(cid,iid,d0){
  const c=campGet(cid);if(!c)return;const items=c.items||[],x=items.find(y=>y.id===iid),n=cDays(c);
  const def=x||{d:d0,type:(d0===0&&!items.some(y=>y.type==='arrive'))?'arrive':(d0===n-1&&n>1&&!items.some(y=>y.type==='leave'))?'leave':'train',title:'',time:'',end:'',note:''};
  const sug=['صلاة الفجر','صلاة الظهر','صلاة العصر','صلاة المغرب','صلاة العشاء','الفطور','الغداء','العشاء','وجبة خفيفة','تدريب صباحي','تدريب مسائي','بروفة عامة','الدخول وتوزيع الغرف','المغادرة','جلسة تقييم','سمر ونشاط'];
  openModal({title:iid?'تعديل فقرة':'إضافة فقرة',html:`<div class="grid2">${sel('النوع','ci_t',Object.entries(CAMP_T).map(([k,a])=>[k,a[1]+' '+a[0]]),def.type)}<div class="field"><label for="ci_d">اليوم</label><select id="ci_d">${campDayOpts(c,String(def.d))}</select></div>${fld('من الساعة','ci_a','time',def.time||'')}${fld('إلى الساعة (اختياري)','ci_b','time',def.end||'')}</div>${fld('الفقرة (اختر أو اكتب)','ci_n','text',def.title,'list="ci_l" placeholder="مثال: صلاة الفجر"')}<datalist id="ci_l">${sug.map(s=>`<option value="${esc(s)}">`).join('')}</datalist>${fld('ملاحظة (اختياري)','ci_o','text',def.note||'')}<p class="hint">أوقات الصلاة تختلف بين المدن والفصول، فاكتبها بحسب موقع التربص.</p>`,
  save:async()=>{const t=v('ci_n');if(!t)return merr('اكتب عنوان الفقرة.');const a=v('ci_a'),b=v('ci_b');if(a&&b&&b<a)return merr('وقت النهاية قبل البداية.');
    const rec={id:iid||cUid(),d:+v('ci_d'),type:v('ci_t'),title:t,time:a,end:b,note:v('ci_o')};
    const fi=(campGet(cid)||c).items||[],nl=iid?fi.map(y=>y.id===iid?rec:y):[...fi,rec];merr('جارٍ الحفظ…');CO.delete('i:'+iid);if(await campUpd(cid,{items:nl}))closeModal()}})}
function campSongs(c){const L=[...(c.songs||[])].sort((a,b)=>(a.d===''||a.d==null?99:+a.d)-(b.d===''||b.d==null?99:+b.d)),ed=perms.edit,done=L.filter(x=>x.done).length;
  const info=x=>{const r=S.repertoire.find(y=>y.id===x.rid)||S.repertoire.find(y=>y.title===x.title);return r?`${r.level?`<span class="chip ${r.level==='ready'?'good':r.level==='training'?'warn':''}">${esc(REPL[r.level]||'')}</span> `:''}${r.maqam?`<small>${esc(r.maqam)}</small> `:''}${r.rtype?`<small>${esc(r.rtype)}</small>`:''}`:'<small>خارج المحفوظات</small>'};
  return`<section class="panel"><header><h3>الأناشيد المقترحة للتدريب</h3><small>${done}/${L.length} تمت مراجعتها</small></header>
  ${ed?`<div class="rowact" style="padding:0 16px 8px"><button class="btn sm" data-act="campsongs" data-id="${c.id}">+ إضافة من المحفوظات</button><button class="btn ghost sm" data-act="campsong" data-id="${c.id}">+ نشيد يدوي</button></div>`:''}
  ${L.length?`<div class="cards" style="padding:0 16px 16px">${L.map(x=>`<article class="soiree"><div class="hd"><div class="tt" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" data-act="campsongdone" data-id="${c.id}" data-i="${x.id}" ${x.done?'checked':''} ${ed?'':'disabled'} aria-label="تمت مراجعته"><div class="tt"><b${x.done?' style="text-decoration:line-through;opacity:.65"':''}>${esc(x.title)}</b><span><span class="chip">${x.d===''||x.d==null?'عام':'اليوم '+(+x.d+1)}</span> ${info(x)}</span></div></div>${ed?`<div class="rowact"><button class="btn ghost sm" data-act="campsong" data-id="${c.id}" data-i="${x.id}">تعديل</button><button class="btn danger sm" data-act="campsongdel" data-id="${c.id}" data-i="${x.id}">حذف</button></div>`:''}</div>${x.note?`<div class="soi-meta"><span><span class="k">ملاحظة:</span> ${esc(x.note)}</span></div>`:''}</article>`).join('')}</div>`:`<div class="empty"><b>لا أناشيد مقترحة</b>اختر أناشيد من المحفوظات لتتدرب عليها في هذا التربص.</div>`}</section>`}
function campSongsModal(cid){
  const c=campGet(cid);if(!c)return;const have=new Set((c.songs||[]).map(s=>s.rid||s.title)),l=S.repertoire.filter(r=>!have.has(r.id)&&!have.has(r.title)).sort((a,b)=>String(a.title).localeCompare(String(b.title),'ar'));
  openModal({title:'إضافة أناشيد من المحفوظات',label:'إضافة المحدَّدة',html:`${l.length?`<div class="grid2"><div class="field"><label for="cs_q">بحث</label><input id="cs_q" type="search" placeholder="اكتب جزءًا من العنوان"></div><div class="field"><label for="cs_d">اليوم</label><select id="cs_d">${campDayOpts(c,'','عام (دون يوم محدد)')}</select></div></div><div id="cs_l" style="max-height:46vh;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px 12px">${l.map(r=>`<label data-t="${esc(r.title)}" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-csr="${r.id}"> ${esc(r.title)}${r.level==='ready'?' <small>✓</small>':''}</label>`).join('')}</div>`:'<p class="hint">كل المحفوظات مضافة أو لا محفوظات بعد. أضف أناشيد من قسم «المحفوظات» أو استعمل «نشيد يدوي».</p>'}`,
  save:async()=>{const ids=[...document.querySelectorAll('#cs_l [data-csr]:checked')].map(i=>i.dataset.csr);if(!ids.length)return merr('حدّد نشيدًا واحدًا على الأقل.');const d=v('cs_d');
    const add=ids.map(id=>{const r=S.repertoire.find(x=>x.id===id);return{id:cUid(),rid:id,title:r?r.title:'',d:d===''?'':+d,note:'',done:false}});merr('جارٍ الحفظ…');if(await campUpd(cid,{songs:[...((campGet(cid)||c).songs||[]),...add]})){toast('أُضيف '+add.length+' نشيد');closeModal()}}})}
function campSongModal(cid,iid){
  const c=campGet(cid);if(!c)return;const L=c.songs||[],x=L.find(y=>y.id===iid)||{title:'',d:'',note:''};
  openModal({title:iid?'تعديل نشيد':'إضافة نشيد',html:`${fld('عنوان النشيد (من المحفوظات أو نص حر)','sg_n','text',x.title,'list="sg_l"')}<datalist id="sg_l">${S.repertoire.map(r=>`<option value="${esc(r.title)}">`).join('')}</datalist><div class="grid2"><div class="field"><label for="sg_d">اليوم</label><select id="sg_d">${campDayOpts(c,x.d===''||x.d==null?'':String(x.d),'عام (دون يوم محدد)')}</select></div>${fld('ملاحظة (اختياري)','sg_o','text',x.note||'','placeholder="مثال: مع الإيقاع / للأداء الختامي"')}</div>`,
  save:async()=>{const t=v('sg_n');if(!t)return merr('اكتب عنوان النشيد.');const r=S.repertoire.find(y=>y.title===t),d=v('sg_d'),rec={id:iid||cUid(),rid:r?r.id:'',title:t,d:d===''?'':+d,note:v('sg_o'),done:!!x.done};
    merr('جارٍ الحفظ…');CO.delete('s:'+iid);if(await campUpd(cid,{songs:(fl=>iid?fl.map(y=>y.id===iid?rec:y):[...fl,rec])((campGet(cid)||c).songs||[])}))closeModal()}})}
function campTasks(c){const L=c.tasks||[],ed=perms.edit,by={};L.forEach(k=>{const key=k.mid||'';(by[key]=by[key]||[]).push(k)});
  const keys=Object.keys(by).sort((a,b)=>(a===''?1:0)-(b===''?1:0)||(cMem(a)||'').localeCompare(cMem(b)||'','ar'));
  const load=keys.filter(k=>k).map(k=>{const t=by[k],d=t.filter(x=>x.done).length;return`<span class="chip ${d===t.length?'good':''}">${esc(cMem(k)||'—')} <b class="num">${d}/${t.length}</b></span>`}).join('');
  return`<section class="panel"><header><h3>المهام ومسؤولوها</h3><small>${L.filter(x=>x.done).length}/${L.length} منجزة</small></header>
  ${ed?`<div class="rowact" style="padding:0 16px 8px"><button class="btn sm" data-act="camptask" data-id="${c.id}">+ إضافة مهمة</button></div>`:''}
  ${load||by['']?`<div class="rowact" style="padding:0 16px 8px">${load}${by['']?`<span class="chip warn">${by[''].length} بلا مسؤول</span>`:''}</div>`:''}
  ${L.length?`<div class="cards" style="padding:0 16px 16px">${keys.map(key=>by[key].sort((a,b)=>(a.d===''||a.d==null?99:+a.d)-(b.d===''||b.d==null?99:+b.d)||String(a.time||'').localeCompare(String(b.time||''))).map(k=>`<article class="soiree"><div class="hd"><div class="tt" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" data-act="camptaskdone" data-id="${c.id}" data-i="${k.id}" ${k.done?'checked':''} ${ed?'':'disabled'} aria-label="أُنجزت"><div class="tt"><b${k.done?' style="text-decoration:line-through;opacity:.65"':''}>${esc(k.title)}</b><span>${k.mid?`<span class="chip good">${esc(cMem(k.mid)||'—')}</span>`:'<span class="chip warn">بلا مسؤول</span>'} <bdi class="num">${k.d===''||k.d==null?'طوال التربص':'اليوم '+(+k.d+1)}${k.time?' · '+esc(k.time):''}</bdi></span></div></div>${ed?`<div class="rowact"><button class="btn ghost sm" data-act="camptask" data-id="${c.id}" data-i="${k.id}">تعديل</button><button class="btn danger sm" data-act="camptaskdel" data-id="${c.id}" data-i="${k.id}">حذف</button></div>`:''}</div>${k.note?`<div class="soi-meta"><span><span class="k">ملاحظة:</span> ${esc(k.note)}</span></div>`:''}</article>`).join('')).join('')}</div>`:`<div class="empty"><b>لا مهام بعد</b>أضف مهمة وحدّد مسؤولها من الأعضاء. تظهر المهمة في «مهامي» عند العضو داخل فضاء الأعضاء.</div>`}</section>`}
function campTaskModal(cid,iid){
  const c=campGet(cid);if(!c)return;const L=c.tasks||[],x=L.find(y=>y.id===iid)||{title:'',mid:'',d:'',time:'',note:''};
  const prev=[...new Set([...CAMP_TASKS0,...campList().flatMap(y=>(y.tasks||[]).map(k=>k.title))].filter(Boolean))];
  const mems=S.members.filter(m=>m.active!==false||m.id===x.mid).sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar'));
  openModal({title:iid?'تعديل مهمة':'إضافة مهمة',html:`${fld('المهمة (اختر من مهام التربصات السابقة أو اكتب)','tk_n','text',x.title,'list="tk_l"')}<datalist id="tk_l">${prev.map(s=>`<option value="${esc(s)}">`).join('')}</datalist><div class="grid2"><div class="field"><label for="tk_m">المسؤول (من الأعضاء)</label><select id="tk_m"><option value="">— بلا مسؤول —</option>${mems.map(m=>`<option value="${m.id}" ${m.id===x.mid?'selected':''}>${esc(m.name)}</option>`).join('')}</select></div><div class="field"><label for="tk_d">اليوم</label><select id="tk_d">${campDayOpts(c,x.d===''||x.d==null?'':String(x.d),'طوال التربص / غير محدد')}</select></div>${fld('الساعة (اختياري)','tk_t','time',x.time||'')}${fld('ملاحظة (اختياري)','tk_o','text',x.note||'')}</div>`,
  save:async()=>{const t=v('tk_n');if(!t)return merr('اكتب المهمة.');const d=v('tk_d'),rec={id:iid||cUid(),title:t,mid:v('tk_m'),d:d===''?'':+d,time:v('tk_t'),note:v('tk_o'),done:!!x.done};
    merr('جارٍ الحفظ…');CO.delete('t:'+iid);if(await campUpd(cid,{tasks:(fl=>iid?fl.map(y=>y.id===iid?rec:y):[...fl,rec])((campGet(cid)||c).tasks||[])}))closeModal()}})}
function campPpl(c){const ed=perms.edit,p=c.ppl||{},ms=[...S.members.filter(m=>m.active!==false||p[m.id])].sort((a,b)=>(a.cat==='external')-(b.cat==='external')||String(a.name).localeCompare(String(b.name),'ar'));
  return`<section class="panel"><header><h3>المشاركون في التربص</h3><small>${ms.filter(m=>p[m.id]).length} من ${ms.length}</small></header>
  ${ed?`<div class="rowact" style="padding:0 16px 8px"><button class="btn ghost sm" data-act="campppl" data-id="${c.id}" data-m="*core">كل الأساسيين والثانويين</button><button class="btn ghost sm" data-act="campppl" data-id="${c.id}" data-m="*none">مسح</button></div>`:''}
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px 14px;padding:0 16px 16px">${ms.map(m=>`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-act="campppl" data-id="${c.id}" data-m="${m.id}" ${p[m.id]?'checked':''} ${ed?'':'disabled'}> ${esc(m.name)}${m.cat==='external'?' <small>(خارجي)</small>':''}</label>`).join('')||'<small>لا أعضاء.</small>'}</div></section>`}
function campModal(id){
  const c=campGet(id)||{title:'',start:today(),end:addDaysStr(today(),2),place:'',lead:'',note:''};
  const mems=S.members.filter(m=>m.active!==false||m.id===c.lead).sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar'));
  openModal({title:id?'تعديل بيانات التربص':'تربص جديد',html:`${fld('اسم التربص','cm_t','text',c.title,'placeholder="مثال: تربص الشتاء"')}<div class="grid2">${fld('يبدأ في','cm_s','date',c.start)}${fld('ينتهي في','cm_e','date',c.end||c.start)}${fld('المكان','cm_p','text',c.place||'')}<div class="field"><label for="cm_l">المشرف العام</label><select id="cm_l"><option value="">— غير محدد —</option>${mems.map(m=>`<option value="${m.id}" ${m.id===c.lead?'selected':''}>${esc(m.name)}</option>`).join('')}</select></div></div>${fld('ملاحظات عامة','cm_o','text',c.note||'','placeholder="ما يُحضره المشاركون، الكلفة، التنقل…"')}${id?'<p class="hint">تغيير التواريخ لا يحذف الفقرات: تبقى مرتبطة برقم اليوم داخل التربص.</p>':''}`,
  save:async()=>{const t=v('cm_t'),s=v('cm_s'),e=v('cm_e')||s;if(!t)return merr('اكتب اسم التربص.');if(!s)return merr('حدّد تاريخ البداية.');if(e<s)return merr('تاريخ النهاية قبل البداية.');if(Math.round((new Date(e+'T12:00:00Z')-new Date(s+'T12:00:00Z'))/864e5)>30)return merr('أقصى مدة 31 يومًا.');
    const base={title:t,start:s,end:e,place:v('cm_p'),lead:v('cm_l'),note:v('cm_o')};merr('جارٍ الحفظ…');
    if(id){if(await campUpd(id,base))closeModal();return}
    const nid=db.collection('camps').doc().id,ppl={};coreMembers().forEach(m=>ppl[m.id]=true);
    if(await wr(()=>db.doc('camps/'+nid).set({...base,items:[],songs:[],tasks:[],ppl,createdAt:Date.now()}))){campSel=nid;campV='prog';closeModal()}}})}
function campCloneModal(){
  const l=campsSorted().sort((a,b)=>String(b.start).localeCompare(String(a.start)));if(!l.length)return toast('لا تربصات سابقة للنسخ.');
  const cur=campCur(),td=today();
  openModal({title:'نسخ من تربص سابق',label:'إنشاء النسخة',html:`<div class="field"><label for="cl_s">التربص المنسوخ</label><select id="cl_s">${l.map(c=>`<option value="${c.id}" ${cur&&c.id===cur.id?'selected':''}>${esc(c.title)} — ${fdate(c.start)}</option>`).join('')}</select></div><div class="grid2">${fld('اسم التربص الجديد','cl_t','text','')}${fld('يبدأ في','cl_d','date',addDaysStr(td,14))}</div>
  <label style="display:flex;gap:8px;margin:6px 0"><input type="checkbox" id="cl_p" checked> نسخ البرنامج العام</label><label style="display:flex;gap:8px;margin:6px 0"><input type="checkbox" id="cl_g" checked> نسخ الأناشيد المقترحة</label><label style="display:flex;gap:8px;margin:6px 0"><input type="checkbox" id="cl_k" checked> نسخ المهام</label><label style="display:flex;gap:8px;margin:6px 0"><input type="checkbox" id="cl_m" checked> إبقاء المسؤولين نفسهم في المهام</label><label style="display:flex;gap:8px;margin:6px 0"><input type="checkbox" id="cl_q"> نسخ المشاركين (وإلا فالأساسيون والثانويون)</label><p class="hint">تُنسخ المدة نفسها، وتُعاد المهام والأناشيد غير منجزة.</p>`,
  save:async()=>{const src=campGet(v('cl_s')),s=v('cl_d'),t=v('cl_t');if(!src)return merr('اختر تربصًا.');if(!t)return merr('اكتب اسم التربص الجديد.');if(!s)return merr('حدّد تاريخ البداية.');
    const n=cDays(src),nid=db.collection('camps').doc().id,ppl={};if($('#cl_q').checked)Object.assign(ppl,src.ppl||{});else coreMembers().forEach(m=>ppl[m.id]=true);
    const doc={title:t,start:s,end:addDaysStr(s,n-1),place:src.place||'',lead:src.lead||'',note:src.note||'',ppl,createdAt:Date.now(),from:src.id,
      items:$('#cl_p').checked?(src.items||[]).map(x=>({...x,id:cUid()})):[],songs:$('#cl_g').checked?(src.songs||[]).map(x=>({...x,id:cUid(),done:false})):[],
      tasks:$('#cl_k').checked?(src.tasks||[]).map(x=>({...x,id:cUid(),done:false,mid:$('#cl_m').checked?(x.mid||''):''})):[]};
    merr('جارٍ الحفظ…');if(await wr(()=>db.doc('camps/'+nid).set(doc))){campSel=nid;campV='prog';closeModal();toast('أُنشئ التربص من النسخة')}}})}
function campText(c){
  const n=cDays(c),items=c.items||[],L=[];
  L.push('*'+c.title+'*','\u{1F4C5} من '+fdate(c.start)+' إلى '+fdate(c.end||c.start)+' ('+n+(n===1?' يوم':' أيام')+')');
  if(c.place)L.push('\u{1F4CD} المكان: '+c.place);if(c.lead&&cMem(c.lead))L.push('\u{1F464} المشرف العام: '+cMem(c.lead));if(c.note)L.push(c.note);
  if(items.length){L.push('','— البرنامج العام —');for(let i=0;i<n;i++){const d=items.filter(x=>+x.d===i).sort(cSort);if(!d.length)continue;L.push('','*اليوم '+(i+1)+' — '+cDayLbl(c,i)+'*');d.forEach(x=>L.push((CAMP_T[x.type]||CAMP_T.other)[1]+' '+(x.time||'')+(x.end?' ← '+x.end:'')+' — '+x.title+(x.note?' ('+x.note+')':'')))}}
  const sg=c.songs||[];if(sg.length){L.push('','— الأناشيد المقترحة —');sg.forEach((x,i)=>L.push((i+1)+'. '+x.title+(x.d===''||x.d==null?'':' (اليوم '+(+x.d+1)+')')+(x.note?' — '+x.note:'')))}
  const tk=c.tasks||[];if(tk.length){L.push('','— المهام والمسؤولون —');tk.forEach(k=>L.push('• '+k.title+': '+(cMem(k.mid)||'بلا مسؤول')+(k.d===''||k.d==null?'':' (اليوم '+(+k.d+1)+(k.time?' '+k.time:'')+')')))}
  return L.join('\n')}
function campDocHtml(c){
  const H2='style="font-size:17px;margin:18px 0 6px;color:#2A78D6;border-bottom:1px solid #C9D5EA;padding-bottom:4px"',M='style="margin:0 0 6px;color:#56637F"',th='style="background:#E9EFFA;border:1px solid #C9D5EA;padding:6px 8px;text-align:right;font-weight:600"',td='style="border:1px solid #D5DEF0;padding:5px 8px;text-align:right;vertical-align:top"',TB='style="width:100%;border-collapse:collapse;margin:0 0 6px"';
  const n=cDays(c),items=c.items||[],pp=Object.keys(c.ppl||{}).filter(k=>c.ppl[k]).map(cMem).filter(Boolean);
  const info=['من '+fdate(c.start)+' إلى '+fdate(c.end||c.start)+' ('+n+(n===1?' يوم':' أيام')+')',c.place&&'المكان: '+c.place,c.lead&&cMem(c.lead)&&'المشرف العام: '+cMem(c.lead)].filter(Boolean);
  let h=`<p ${M}>${esc(info.join(' · '))}</p>`+(c.note?`<p style="margin:0 0 6px">${esc(c.note)}</p>`:'');
  for(let i=0;i<n;i++){const d=items.filter(x=>+x.d===i).sort(cSort);if(!d.length)continue;
    h+=`<h2 ${H2}>اليوم ${i+1} — ${esc(cDayLbl(c,i))}</h2><table ${TB}><thead><tr><th style="width:22%;${th.slice(7,-1)}">الوقت</th><th ${th}>الفقرة</th><th ${th}>النوع</th></tr></thead><tbody>${d.map(x=>`<tr><td ${td}><b>${esc(x.time||'—')}</b>${x.end?' ← '+esc(x.end):''}</td><td ${td}><b>${esc(x.title)}</b>${x.note?'<br><span style="color:#56637F">'+esc(x.note)+'</span>':''}</td><td ${td}>${esc((CAMP_T[x.type]||CAMP_T.other)[0])}</td></tr>`).join('')}</tbody></table>`}
  const sg=c.songs||[];if(sg.length)h+=`<h2 ${H2}>الأناشيد المقترحة للتدريب</h2><table ${TB}><thead><tr><th ${th}>النشيد</th><th ${th}>اليوم</th><th ${th}>ملاحظة</th></tr></thead><tbody>${sg.map(x=>`<tr><td ${td}><b>${esc(x.title)}</b></td><td ${td}>${x.d===''||x.d==null?'عام':'اليوم '+(+x.d+1)}</td><td ${td}>${esc(x.note||'')}</td></tr>`).join('')}</tbody></table>`;
  const tk=c.tasks||[];if(tk.length)h+=`<h2 ${H2}>المهام والمسؤولون</h2><table ${TB}><thead><tr><th ${th}>المهمة</th><th ${th}>المسؤول</th><th ${th}>الموعد</th><th ${th}>ملاحظة</th></tr></thead><tbody>${[...tk].sort((a,b)=>(cMem(a.mid)||'~').localeCompare(cMem(b.mid)||'~','ar')).map(k=>`<tr><td ${td}><b>${esc(k.title)}</b></td><td ${td}>${esc(cMem(k.mid)||'بلا مسؤول')}</td><td ${td}>${k.d===''||k.d==null?'—':'اليوم '+(+k.d+1)}${k.time?' · '+esc(k.time):''}</td><td ${td}>${esc(k.note||'')}</td></tr>`).join('')}</tbody></table>`;
  if(pp.length)h+=`<h2 ${H2}>المشاركون (${pp.length})</h2>${ulHtml(pp,pp.length>=6?2:0)}`;
  return h}
async function campAct(a,id,b){
  const c=campGet(id),arm=()=>{if(b.dataset.arm!=='1'){b.dataset.arm='1';const o=b.textContent;b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent=o}},3000);return false}return true};
  if(a==='campsel'){campSel=id;return render()}
  if(a==='campv'){campV=campV===id?'':id;if(campV==='prog'){const c=campCur();if(c){const n=cDays(c);for(let i=0;i<n;i++)CO.add('d'+c.id+'_'+i)}}return render()}
  if(a==='campnew')return campModal(id||'');
  if(a==='campclone')return campCloneModal();
  if(!c)return;
  if(a==='campcopy'){openModal({title:'برنامج التربص كنص',label:'نسخ',html:`<textarea id="cp_t" readonly rows="14" style="width:100%;font-family:inherit">${esc(campText(c))}</textarea><p class="hint">يصلح للصق في مجموعة واتساب.</p>`,save:async()=>{const t=$('#cp_t');try{await navigator.clipboard.writeText(t.value)}catch(e){t.select();try{document.execCommand('copy')}catch(e2){}}toast('نُسخ البرنامج');closeModal()}});return}
  if(a==='campall'){const c=campCur();if(c){const n=cDays(c);for(let i=0;i<n;i++){const k='d'+c.id+'_'+i;if(id==='open')CO.add(k);else CO.delete(k)}}return render()}
  if(a==='campopen'){const k=b.dataset.k;if(CO.has(k))CO.delete(k);else CO.add(k);return render()}
  if(a==='camppdf'){toast('جارٍ تجهيز PDF…');try{await exportPdf((cfg().name||'الفرقة')+' — '+c.title,[],'برنامج '+c.title+'.pdf',campDocHtml(c))}catch(e){toast('تعذّر إنشاء PDF: '+(e.message||''))}return}
  if(a==='campwa'){waSec='general';waTpl='camp';waCamp=id;waText='';waSel=null;waGrp='camp';waSent={};tab='whatsapp';history.replaceState(null,'','#whatsapp');return render()}
  if(!perms.edit)return;
  if(a==='campsave')return campSave(id);
  if(a==='campdiscard'){if(!arm())return;delete CD[id];toast('أُلغيت التعديلات غير المحفوظة');return render()}
  const it=c.items||[],sg=c.songs||[],tk=c.tasks||[];
  if(a==='campitem')return campItemModal(id,b.dataset.i||'',+b.dataset.d||0);
  if(a==='campitemdel'){if(!arm())return;return void await campUpd(id,{items:it.filter(x=>x.id!==b.dataset.i)})}
  if(a==='campday'){const d=+b.dataset.d,add=CAMP_DAY.map(([time,end,type,title])=>({id:cUid(),d,type,title,time,end,note:''}));if(d===0)add.unshift({id:cUid(),d,type:'arrive',title:'الدخول وتوزيع الغرف',time:'',end:'',note:''});if(d===cDays(c)-1&&d>0)add.push({id:cUid(),d,type:'leave',title:'المغادرة',time:'',end:'',note:''});if(await campUpd(id,{items:[...it,...add]}))toast('أُضيف قالب اليوم — عدّل الأوقات حسب مدينتكم');return}
  if(a==='campdaycp'){const d=+b.dataset.d,add=it.filter(x=>+x.d===d-1).map(x=>({...x,id:cUid(),d}));if(!add.length)return toast('اليوم السابق بلا فقرات.');if(await campUpd(id,{items:[...it,...add]}))toast('نُسخت '+add.length+' فقرة');return}
  if(a==='campdayclr'){if(!arm())return;return void await campUpd(id,{items:it.filter(x=>+x.d!==+b.dataset.d)})}
  if(a==='campsongs')return campSongsModal(id);
  if(a==='campsong')return campSongModal(id,b.dataset.i||'');
  if(a==='campsongdel'){if(!arm())return;return void await campUpd(id,{songs:sg.filter(x=>x.id!==b.dataset.i)})}
  if(a==='campsongdone')return void await campUpd(id,{songs:sg.map(x=>x.id===b.dataset.i?{...x,done:b.checked}:x)});
  if(a==='camptask')return campTaskModal(id,b.dataset.i||'');
  if(a==='camptaskdel'){if(!arm())return;return void await campUpd(id,{tasks:tk.filter(x=>x.id!==b.dataset.i)})}
  if(a==='camptaskdone')return void await campUpd(id,{tasks:tk.map(x=>x.id===b.dataset.i?{...x,done:b.checked}:x)});
  if(a==='campppl'){const m=b.dataset.m,p={...(c.ppl||{})};if(m==='*none')return void await campUpd(id,{ppl:{}});if(m==='*core'){coreMembers().forEach(x=>p[x.id]=true);return void await campUpd(id,{ppl:p})}if(b.checked)p[m]=true;else delete p[m];return void await campUpd(id,{ppl:p})}
}
document.addEventListener('input',e=>{if(e.target.id==='cs_q'){const q=e.target.value.trim();document.querySelectorAll('#cs_l label').forEach(l=>{l.hidden=!!q&&!(l.dataset.t||'').includes(q)})}});
/* ---------- العتاد ---------- */
let gearF='all',gearT=false;
function vGear(){
  const srt=[...S.gear].sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar')),all=srt.filter(g=>!g.trash),tr=srt.filter(g=>g.trash),td=today();
  const l=gearT?tr:all.filter(g=>gearF==='all'||g.cat===gearF),bad=all.filter(g=>g.cond&&g.cond!=='good').length,late=all.filter(g=>g.cond==='repair'&&g.rdue&&g.rdue<td).length;
  const canC=perms.edit&&flag('gcat');
  const chip=g=>`<span class="chip ${g.cond==='broken'?'bad':g.cond==='repair'?(g.rdue&&g.rdue<td?'bad':'warn'):'good'}">${GCOND[g.cond]||'جيد'}</span>${g.cond==='repair'&&g.rdue?`<br><small>الأجل: ${fdate(g.rdue)}${g.rdue<td?' — فات الأجل':''}</small>`:''}`;
  return`${readOnly()}
  <div class="bar-row"><p>جرد عتاد الفرقة (الصوتيات والآلات واللباس) ومن بعهدته كل قطعة وحالتها. القطعة التي تحتاج إصلاحًا تُحدَّد لها مهلة، والفاسدة تنتقل إلى سلة المهملات.</p><div class="rowact">${addBtn('gear','إضافة قطعة')}${canC?'<button class="btn ghost" data-act="gearcats">تحرير الفئات وقطعها</button>':''}${archBtn()}</div></div>
  <div class="rowact" style="margin:0 0 10px">${gearT?`<button class="btn sm" data-act="geartr" data-id="0">← العودة إلى الجرد</button><span class="chip">سلة مهملات العتاد (${tr.length})</span>`:`<button class="btn ${gearF==='all'?'':'ghost'} sm" data-act="gearf" data-id="all">الكل (${all.length})</button>${Object.entries(GCAT).map(([k,lb])=>`<button class="btn ${gearF===k?'':'ghost'} sm" data-act="gearf" data-id="${k}">${esc(lb)} (${all.filter(g=>g.cat===k).length})</button>`).join('')}${bad?`<span class="chip warn">${bad} تحتاج متابعة</span>`:''}${late?`<span class="chip bad">${late} فات أجل إصلاحها</span>`:''}<button class="btn ghost sm" data-act="geartr" data-id="1">\u{1F5D1} سلة المهملات (${tr.length})</button>`}</div>
  <section class="panel"><header><h3>${gearT?'سلة المهملات':'الجرد'}</h3><small>${l.length}</small></header>
  ${l.length?`<div class="tablewrap"><table><thead><tr><th>القطعة</th><th>الفئة</th><th class="r">العدد</th><th>${gearT?'تاريخ الإلقاء':'الحالة'}</th><th>بعهدة</th><th></th></tr></thead><tbody>${l.map(g=>`<tr><td><b>${esc(g.name)}</b>${g.note?`<br><small>${esc(g.note)}</small>`:''}</td><td>${esc(GCAT[g.cat]||'')}</td><td class="r num">${esc(g.qty||'')}</td><td>${gearT?(g.trashAt?esc(fdate(isoOf(g.trashAt))):'—'):chip(g)}</td><td>${esc(g.holder||'—')}</td>
  <td>${perms.edit?`<div class="rowact">${gearT?`<button class="btn ghost sm" data-act="gearrest" data-id="${g.id}">استعادة</button>`:`<button class="btn ghost sm" data-act="gear" data-id="${g.id}">تعديل</button>`}${perms.del?`<button class="btn danger sm" data-act="del" data-c="gear" data-id="${g.id}">${gearT?'حذف نهائي':'حذف'}</button>`:''}</div>`:''}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty"><b>${gearT?'السلة فارغة':'لا عتاد مسجَّل'}</b>${gearT?'القطع الفاسدة تظهر هنا.':'أضف أول قطعة إلى الجرد.'}</div>`}</section>`}
function gearItemsOpts(cat){return (GITEMS[cat]||[]).map(i=>`<option value="${esc(i)}">`).join('')}
function gearModal(id){
  const g=S.gear.find(x=>x.id===id)||{name:'',cat:Object.keys(GCAT)[0]||'other',qty:1,cond:'good',holder:'',note:'',rdue:''};
  openModal({title:id?'تعديل قطعة':'إضافة قطعة',html:`<div class="grid2">${sel('الفئة','g_c',Object.entries(GCAT),g.cat)}${fld('القطعة (اختر من قطع الفئة أو اكتب)','g_n','text',g.name,'list="g_nl" placeholder="مثال: مكبّر صوت"')}<datalist id="g_nl">${gearItemsOpts(g.cat)}</datalist>${fld('العدد','g_q','number',g.qty||1,'min="0" step="1"')}${sel('الحالة','g_s',Object.entries(GCOND),g.cond||'good')}<div id="g_rdw" ${g.cond==='repair'?'':'hidden'}>${fld('أجل الإصلاح (آخر يوم)','g_rd','date',g.rdue||'')}</div>${fld('بعهدة (عضو أو مكان)','g_h','text',g.holder||'','list="g_dl"')}<datalist id="g_dl">${S.members.map(m=>`<option value="${esc(m.name)}">`).join('')}<option value="مقر الفرقة"></datalist></div><p class="hint" id="g_rh" ${g.cond==='ruined'?'':'hidden'}>القطعة الفاسدة تنتقل إلى «سلة مهملات العتاد» ويمكن استعادتها منها.</p>${fld('ملاحظات','g_o','text',g.note||'')}`,
  save:async()=>{if(!v('g_n'))return merr('اكتب اسم القطعة.');const cond=v('g_s');if(cond==='repair'&&!v('g_rd'))return merr('حدّد أجل الإصلاح.');
    const d={name:v('g_n'),cat:v('g_c'),qty:v('g_q'),cond,holder:v('g_h'),note:v('g_o'),rdue:cond==='repair'?v('g_rd'):'',trash:cond==='ruined'};
    if(d.trash)d.trashAt=g.trashAt||Date.now();
    if(await wr(()=>db.doc('gear/'+(id||db.collection('gear').doc().id)).set(d))){if(d.trash)toast('نُقلت القطعة إلى سلة المهملات');closeModal()}}})}
function gcSync(){document.querySelectorAll('[data-gcn]').forEach(i=>{const r=window.__gc[+i.dataset.gcn];if(r)r.n=i.value});document.querySelectorAll('[data-gci]').forEach(i=>{const r=window.__gc[+i.dataset.gci];if(r)r.i=i.value})}
const gcDraw=()=>window.__gc.map((r,i)=>`<div class="panel" style="padding:10px;margin-bottom:10px"><div style="display:flex;gap:8px;margin-bottom:6px"><input data-gcn="${i}" value="${esc(r.n)}" placeholder="اسم الفئة" style="flex:1;font-weight:700"><button class="btn danger sm" type="button" data-act="gcrm" data-id="${i}">حذف الفئة</button></div><label style="font-size:12px">القطع التي تحويها (قطعة في كل سطر)</label><textarea data-gci="${i}" rows="4" style="width:100%">${esc(r.i)}</textarea></div>`).join('');
function gearCatsModal(){
  window.__gc=Object.entries(GCAT).map(([k,n])=>({k,n,i:(GITEMS[k]||[]).join('\n')}));
  openModal({title:'تحرير فئات العتاد وقطعها',label:'حفظ',html:`<div id="gclist">${gcDraw()}</div><button class="btn ghost sm" type="button" data-act="gcadd">+ إضافة فئة</button><p class="hint">لا تُحذف فئة فيها قطع مسجَّلة في الجرد. تظهر قطع الفئة كاقتراحات عند إضافة قطعة جديدة.</p>`,
  save:async()=>{gcSync();const rs=window.__gc,names=rs.map(r=>r.n.trim());if(!rs.length)return merr('أبقِ فئة واحدة على الأقل.');if(names.some(n=>!n))return merr('اسم الفئة لا يكون فارغًا.');if(new Set(names).size!==names.length)return merr('أسماء الفئات يجب أن تكون مختلفة.');
    const out={};for(const r of rs)out[r.k]={n:r.n.trim(),i:[...new Set(r.i.split('\n').map(x=>x.trim()).filter(Boolean))]};
    for(const g of S.gear)if(g.cat&&!(g.cat in out))return merr('الفئة «'+(GCAT[g.cat]||g.cat)+'» فيها قطع في الجرد أو السلة؛ انقل القطع أولًا.');
    merr('جارٍ الحفظ…');if(await wr(()=>db.doc('settings/main').update({gearCats:out})))closeModal()}})}
/* ---------- مهام المتابعة ---------- */
function taskModal(id,pre){
  const k=S.tasks.find(x=>x.id===id)||{title:'',owner:'',due:'',done:false,mid:'',note:'',...(pre||{})};
  openModal({title:id?'تعديل مهمة':'إضافة مهمة متابعة',html:`${fld('المهمة (من القرارات)','k_t','text',k.title)}<div class="grid2">${sel('المسؤول','k_o',[['','— غير محدد —'],...activeMembers().map(m=>[m.id,m.name])],k.owner||'')}${fld('الموعد النهائي','k_d','date',k.due||'')}</div>${fld('ملاحظة','k_n','text',k.note||'')}`,
  save:async()=>{if(!v('k_t'))return merr('اكتب المهمة.');const d={title:v('k_t'),owner:v('k_o'),due:v('k_d'),done:!!k.done,mid:k.mid||'',note:v('k_n')};
    if(await wr(()=>db.doc('tasks/'+(id||db.collection('tasks').doc().id)).set(d)))closeModal()}})}
const taskPanel=(kind)=>{const td=today(),l=S.tasks.filter(k=>{const m=k.mid&&S.meetings.find(x=>x.id===k.mid);return(m?mkOf(m):'office')===(kind||'office')}).sort((a,b)=>(a.done-b.done)||String(a.due||'9').localeCompare(String(b.due||'9'))),open=l.filter(k=>!k.done).length;
  return`<section class="panel"><header><h3>متابعة القرارات والمهام — ${kind==='assoc'?'الجمعية':'المكتب'}</h3><small>${open} مفتوحة</small></header>
  ${l.length?`<div class="tablewrap"><table><thead><tr><th>المهمة</th><th>المسؤول</th><th>الموعد</th><th>الحالة</th><th></th></tr></thead><tbody>${l.map(k=>`<tr><td>${esc(k.title)}${k.note?`<br><small>${esc(k.note)}</small>`:''}</td><td>${k.owner?esc(memName(k.owner)):'—'}</td><td class="num">${k.due?fdate(k.due):'—'}${!k.done&&k.due&&k.due<td?' <span class="chip bad">متأخرة</span>':''}</td><td><span class="chip ${k.done?'good':'warn'}">${k.done?'منجزة':'مفتوحة'}</span></td>
  <td>${perms.edit?`<div class="rowact"><button class="btn ghost sm" data-act="tasktog" data-id="${k.id}">${k.done?'إعادة فتح':'تم الإنجاز'}</button><button class="btn ghost sm" data-act="task" data-id="${k.id}">تعديل</button>${perms.del?`<button class="btn danger sm" data-act="del" data-c="tasks" data-id="${k.id}">حذف</button>`:''}</div>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><b>لا مهام</b>تُضاف المهام من داخل نافذة «إضافة جلسة» أو «تعديل جلسة».</div>'}</section>`};
/* ---------- جلسات المكتب ---------- */
const mkOf=x=>x&&x.kind==='assoc'?'assoc':'office',MKT={office:'جلسة المكتب',assoc:'جلسة الجمعية'};
const RVS={done:'نُفِّذ',prog:'قيد التنفيذ',mod:'عُدِّل',drop:'أُلغي',defer:'أُجِّل'},RVC={done:'good',prog:'warn',mod:'local',drop:'bad',defer:''};
const revChips=(mid,i)=>S.meetings.flatMap(m=>(m.rev||[]).filter(r=>r.f===mid&&r.i===i&&(r.s||r.n)).map(r=>({m,r}))).sort((a,b)=>String(a.m.date).localeCompare(String(b.m.date))).map(({m,r})=>`<div><small class="chip ${RVC[r.s]||''}">${RVS[r.s]||'ملاحظة'} في جلسة ${fdate(m.date)}</small>${r.n?' '+esc(r.n):''}</div>`).join('');
const revCardHtml=x=>{const r=x.rev||[];if(!r.length)return'';const pm=S.meetings.find(e=>e.id===r[0].f);return`<div class="soi-meta" style="flex-direction:column;align-items:flex-start"><span class="k">مراجعة قرارات الجلسة السابقة${pm?' ('+esc(pm.title||MKT[mkOf(pm)])+' · '+fdate(pm.date)+')':''}:</span><ul style="margin:4px 0;padding-inline-start:20px;width:100%">${r.map(i=>`<li style="margin-bottom:6px"><b>${esc(i.t||'قرار')}</b> <span class="chip ${RVC[i.s]||''}">${RVS[i.s]||'ملاحظة'}</span><div><small class="k">القرار الأصلي:</small> ${esc(i.d)}</div>${i.n?`<div><small class="k">${i.s==='mod'?'القرار المعدَّل':'ملاحظة'}:</small> ${esc(i.n)}</div>`:''}</li>`).join('')}</ul></div>`};
function vMeetings(){
  if(!officeOK())mtSub='assoc';const list=S.meetings.filter(x=>yearOf(x.date)===year&&mkOf(x)===mtSub).sort(byDateDesc),ASC=mtSub==='assoc';
  return`${readOnly()}
  <div class="subtabs" role="tablist" style="margin-bottom:10px">${officeOK()?`<button class="btn ${ASC?'ghost':''}" role="tab" aria-selected="${!ASC}" data-act="mtsub" data-id="office">جلسات المكتب</button>`:''}<button class="btn ${ASC?'':'ghost'}" role="tab" aria-selected="${ASC}" data-act="mtsub" data-id="assoc">جلسات الجمعية</button></div>
  <div class="bar-row"><p>${ASC?'تقارير جلسات الجمعية (الجمعية العامة والجلسات الموسّعة): الحاضرون والمحاور والقرارات.':'تقارير جلسات المكتب: الحاضرون والتاريخ والمكان ومحاور اللقاء والقرارات، مع مراجعة قرارات الجلسة السابقة.'}</p><div class="rowact">${addBtn('meeting',ASC?'إضافة جلسة جمعية':'إضافة جلسة مكتب')}${archBtn()}</div></div>
  ${list.length?`<div class="cards">${list.map(x=>{const at=Object.keys(x.att||{}).filter(k=>x.att[k]);return`<article class="soiree"><div class="hd"><div class="tt"><b>${esc(x.title||MKT[mkOf(x)])}</b><span><small class="num">${fdate(x.date)}${x.time||x.tend?' · '+esc(rngT(x.time,x.tend)):''}</small>${x.place?` <small>· ${esc(x.place)}</small>`:''}</span></div>
   ${perms.edit?`<div class="rowact"><button class="btn ghost sm" data-act="meeting" data-id="${x.id}">تعديل</button>${perms.del?`<button class="btn danger sm" data-act="del" data-c="meetings" data-id="${x.id}">حذف</button>`:''}</div>`:''}</div>
   <div class="soi-meta"><span><span class="k">الحاضرون (${at.length}):</span> ${at.length?esc(at.map(memName).join('، ')):'—'}</span></div>
   ${(()=>{const it=x.items&&x.items.length?x.items:(x.topics?String(x.topics).split('\n').filter(t=>t.trim()).map(t=>({t,n:'',d:''})):[]),br=t=>esc(t).replace(/\n/g,'<br>');return it.length?`<div class="soi-meta" style="flex-direction:column;align-items:flex-start"><span class="k">محاور اللقاء:</span><ul style="margin:4px 0;padding-inline-start:20px;width:100%">${it.map((i,idx)=>`<li style="margin-bottom:6px"><b>${esc(i.t||'—')}</b>${i.n?`<div><small class="k">المجريات:</small> ${br(i.n)}</div>`:''}${i.d?`<div><small class="k">القرار:</small> ${br(i.d)}</div>${revChips(x.id,idx)}`:''}</li>`).join('')}</ul></div>`:''})()}
   ${revCardHtml(x)}
   ${x.proc?`<div class="soi-meta"><span><span class="k">مجريات الجلسة:</span><br>${esc(x.proc).replace(/\n/g,'<br>')}</span></div>`:''}
   ${x.decisions?`<div class="soi-meta"><span><span class="k">القرارات:</span><br>${esc(x.decisions).replace(/\n/g,'<br>')}</span></div>`:''}</article>`}).join('')}</div>`
  :`<div class="panel"><div class="empty"><b>لا ${ASC?'جلسات جمعية':'جلسات مكتب'} في ${year}</b>${perms.edit?'أضف تقرير أول جلسة.':'لم تُسجَّل جلسات لهذه السنة بعد.'}</div></div>`}
  ${taskPanel(mtSub)}`}
let MT=[],MK=[],RV=[];
const rvRow=(r,i)=>`<div style="border:1px solid var(--line);border-radius:8px;padding:8px;margin-bottom:8px;background:var(--surface)"><b>${esc(r.t||'قرار')}</b><div class="hint" style="margin:2px 0 6px;white-space:pre-wrap">${esc(r.d)}</div><div class="grid2"><select data-rvi="${i}" data-f="s" aria-label="مصير القرار"><option value="">— لم يُراجَع —</option>${Object.entries(RVS).map(([k,l])=>`<option value="${k}" ${r.s===k?'selected':''}>${l}</option>`).join('')}</select><input data-rvi="${i}" data-f="n" value="${esc(r.n||'')}" placeholder="القرار المعدَّل / ملاحظة"></div></div>`;
function rvSync(){document.querySelectorAll('[data-rvi]').forEach(e=>{const r=RV[+e.dataset.rvi];if(r)r[e.dataset.f]=e.value})}
const mkRow=(k,i)=>`<div style="border:1px solid var(--line);border-radius:8px;padding:8px;margin-bottom:8px"><div style="display:flex;gap:8px;margin-bottom:6px"><input data-mki="${i}" data-f="title" value="${esc(k.title||'')}" placeholder="المهمة ${i+1}" style="flex:1"><button class="btn danger sm" type="button" data-act="mkrm" data-id="${i}">حذف</button></div><div class="grid2"><select data-mki="${i}" data-f="owner" aria-label="المسؤول"><option value="">— المسؤول —</option>${activeMembers().map(m=>`<option value="${m.id}" ${k.owner===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select><input type="date" data-mki="${i}" data-f="due" value="${esc(k.due||'')}" aria-label="الموعد النهائي"></div></div>`;
function mkSync(){document.querySelectorAll('[data-mki]').forEach(e=>{const r=MK[+e.dataset.mki];if(r)r[e.dataset.f]=e.value})}
function mkDraw(){const c=$('#mk_list');if(c)c.innerHTML=MK.map(mkRow).join('')||'<small>لا مهام. أضف مهمة عند الحاجة (اختياري).</small>'}
const mtRow=(it,i)=>`<div class="mtrow" style="border:1px solid var(--line);border-radius:8px;padding:8px;margin-bottom:8px"><div style="display:flex;gap:8px;margin-bottom:6px"><input data-mti="${i}" data-f="t" value="${esc(it.t||'')}" placeholder="المحور ${i+1}" style="flex:1"><button class="btn danger sm" type="button" data-act="mtrm" data-id="${i}">حذف</button></div><textarea data-mti="${i}" data-f="n" rows="2" placeholder="مجريات النقاش حول هذا المحور" style="width:100%;margin-bottom:6px">${esc(it.n||'')}</textarea><textarea data-mti="${i}" data-f="d" rows="2" placeholder="القرار المتخذ بشأنه" style="width:100%">${esc(it.d||'')}</textarea><button class="btn ghost sm" type="button" data-act="mkfrom" data-id="${i}" style="margin-top:6px">+ مهمة من هذا القرار</button></div>`;
function mtSync(){document.querySelectorAll('[data-mti]').forEach(e=>{const r=MT[+e.dataset.mti];if(r)r[e.dataset.f]=e.value})}
function mtDraw(){const c=$('#mt_list');if(c)c.innerHTML=MT.map(mtRow).join('')||'<small>لا محاور. أضف محورًا عند الحاجة (اختياري).</small>'}
function meetingModal(id){
  const x=S.meetings.find(e=>e.id===id)||{title:'',date:today(),time:'',place:'',proc:'',decisions:'',att:{},kind:mtSub},kd=mkOf(x);
  const prev=S.meetings.filter(e=>mkOf(e)===kd&&e.id!==id&&e.date<=x.date).sort(byDateDesc)[0];
  RV=[];if(prev){const pi=(prev.items||[]);pi.forEach((it,i)=>{if((it.d||'').trim()){const o=(x.rev||[]).find(r=>r.f===prev.id&&r.i===i)||{};RV.push({f:prev.id,i,t:it.t||'',d:it.d,s:o.s||'',n:o.n||''})}});if((prev.decisions||'').trim()){const o=(x.rev||[]).find(r=>r.f===prev.id&&r.i===-1)||{};RV.push({f:prev.id,i:-1,t:'القرارات العامة',d:prev.decisions,s:o.s||'',n:o.n||''})}}
  const openT=S.tasks.filter(k=>!k.done&&k.mid!==id&&((k.mid&&S.meetings.find(e=>e.id===k.mid)?mkOf(S.meetings.find(e=>e.id===k.mid)):'office')===kd));
  const ms=S.members.filter(m=>m.active!==false||(x.att||{})[m.id]);
  MT=(x.items||[]).map(i=>({...i}));MK=id?S.tasks.filter(k=>k.mid===id).map(k=>({...k})):[];const mtid=id||db.collection('meetings').doc().id;if(!id&&!MT.length)MT=[];if(id&&x.topics&&!MT.length)MT=String(x.topics).split('\n').filter(t=>t.trim()).map(t=>({t:t.trim(),n:'',d:''}));
  openModal({title:id?'تعديل جلسة':(kd==='assoc'?'إضافة جلسة جمعية':'إضافة جلسة مكتب'),html:`<div class="grid2">${fld('عنوان الجلسة','m_t','text',x.title||'',kd==='assoc'?'placeholder="مثال: الجمعية العامة العادية"':'placeholder="مثال: اجتماع المكتب الشهري"')}${fld('التاريخ','m_d','date',x.date)}${fld('بداية الجلسة','m_tm','time',x.time||'')}${fld('نهاية الجلسة','m_te','time',x.tend||'')}${fld('المكان','m_pl','text',x.place||'')}</div>
   <div class="field"><label>الحاضرون</label><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px 14px">${ms.map(m=>`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-mt="${m.id}" ${(x.att||{})[m.id]?'checked':''}> ${esc(m.name)}</label>`).join('')||'<small>لا أعضاء.</small>'}</div></div>
   ${RV.length||openT.length?`<div class="field" style="background:var(--surface2);border-radius:12px;padding:10px"><label>مراجعة قرارات الجلسة السابقة${prev?' — '+esc(prev.title||MKT[kd])+' · '+fdate(prev.date):''}</label><p class="hint" style="margin:0 0 8px">حدّد مصير كل قرار، وعدّله إن لزم؛ يبقى القرار الأصلي محفوظًا ويظهر التعديل في الجلستين.</p><div id="rv_list">${RV.map(rvRow).join('')}</div>${openT.length?`<label style="margin-top:8px">مهام ما زالت مفتوحة (علّم ما أُنجز)</label>${openT.map(k=>`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-rtk="${k.id}"> ${esc(k.title)}${k.owner?' — '+esc(memName(k.owner)):''}${k.due?' · '+fdate(k.due):''}</label>`).join('')}`:''}</div>`:''}
   <div class="field"><label>محاور اللقاء (اختياري) — لكل محور مجرياته وقراره</label><div id="mt_list">${MT.map(mtRow).join('')||'<small>لا محاور. أضف محورًا عند الحاجة (اختياري).</small>'}</div><button class="btn ghost sm" type="button" data-act="mtadd">+ إضافة محور</button></div>
   <div class="field"><label>المهام والمتابعة (اختياري) — تُحفظ مع الجلسة</label><div id="mk_list">${MK.map(mkRow).join('')||'<small>لا مهام. أضف مهمة عند الحاجة (اختياري).</small>'}</div><button class="btn ghost sm" type="button" data-act="mkadd">+ إضافة مهمة</button></div>
   <div class="field"><label for="m_pr">مجريات الجلسة (عام)</label><textarea id="m_pr" rows="3" style="width:100%">${esc(x.proc||'')}</textarea></div>
   <div class="field"><label for="m_dc">القرارات (عام)</label><textarea id="m_dc" rows="3" style="width:100%">${esc(x.decisions||'')}</textarea></div>`,
  save:async()=>{if(!v('m_d'))return merr('التاريخ مطلوب.');mtSync();mkSync();rvSync();
    if(RV.some(r=>r.s==='mod'&&!(r.n||'').trim()))return merr('اكتب القرار المعدَّل للقرارات المعلَّمة «عُدِّل».');
    const att={};document.querySelectorAll('[data-mt]').forEach(c=>{if(c.checked)att[c.dataset.mt]=true});
    const items=MT.filter(i=>(i.t||'').trim()||(i.n||'').trim()||(i.d||'').trim()).map(i=>({t:(i.t||'').trim(),n:(i.n||'').trim(),d:(i.d||'').trim()}));
    if(v('m_tm')&&v('m_te')&&v('m_te')<=v('m_tm'))return merr('نهاية الجلسة تكون بعد بدايتها.');const d={title:v('m_t'),date:v('m_d'),time:v('m_tm'),tend:v('m_te'),place:v('m_pl'),items,proc:document.getElementById('m_pr').value.trim(),decisions:document.getElementById('m_dc').value.trim(),att,kind:kd,rev:RV.filter(r=>r.s||(r.n||'').trim()).map(r=>({f:r.f,i:r.i,t:r.t,d:r.d,s:r.s,n:(r.n||'').trim()}))};
    const ops=[['set','meetings/'+mtid,d]],keep=new Set();document.querySelectorAll('[data-rtk]').forEach(c=>{if(c.checked)ops.push(['update','tasks/'+c.dataset.rtk,{done:true}])});
    for(const k of MK){if(!(k.title||'').trim())continue;const kid=k.id||db.collection('tasks').doc().id;keep.add(kid);ops.push(['set','tasks/'+kid,{title:k.title.trim(),owner:k.owner||'',due:k.due||'',done:!!k.done,mid:mtid,note:k.note||''}])}
    if(id)for(const k of S.tasks.filter(t=>t.mid===id&&!keep.has(t.id)))ops.push(['delete','tasks/'+k.id]);
    if(await wr(()=>db.batch(ops)))closeModal()}})}
/* ---------- واتساب ---------- */
let waTrip='',waPrev='',waSaved='',waFmt='msg',waSel=null,waTpl='free',waSo='',waEv='',waCamp='',waText='',waGrp='all',waNmM='full',waSent={},waCC=null;
const waCode=()=>String(waCC||cfg().cc||'213').replace(/\D/g,'')||'213';
const waNum=p=>{let d=String(p||'').replace(/[^\d+]/g,'');if(!d)return '';const plus=d.startsWith('+');d=d.replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);else if(!plus){if(d.startsWith('0'))d=waCode()+d.slice(1);else if(d.length<=9)d=waCode()+d}return d.length>=9&&d.length<=15?d:''};
const waMode=()=>{try{return localStorage.getItem('troupe_wamode')==='web'?'web':'app'}catch(e){return'app'}};
const waWeb=(p,t)=>'https://wa.me/'+waNum(p)+(t?'?text='+encodeURIComponent(t):'');
/* تطبيق واتساب على الحاسوب/الهاتف مباشرة (بلا واتساب ويب) أو الرابط العام حسب اختيار المستخدم */
const waLink=(p,t)=>waMode()==='app'?'whatsapp://send?phone='+waNum(p)+(t?'&text='+encodeURIComponent(t):''):waWeb(p,t);
function waGo(u){if(/^whatsapp:/.test(u)){const a=document.createElement('a');a.href=u;a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();a.remove();return true}return window.open(u,'_blank','noopener')!==null}
function waRecips(){const out=[],seen=new Set();
  S.members.filter(m=>m.active!==false).forEach(m=>{const n=waNum(m.phone);out.push({k:'m:'+m.id,name:m.name,ln:m.ln||'',fn:m.fn||'',n,cat:m.cat||'primary',kind:'عضو',mid:m.id});if(n)seen.add(n)});
  (S.users||[]).filter(u=>u.active!==false).forEach(u=>{const n=waNum(u.phone);if(u.mid&&S.members.some(m=>m.id===u.mid))return;if(!n||seen.has(n))return;out.push({k:'u:'+u.id,name:u.name,n,cat:'user',kind:'مستخدم'})});
  return out}
function waTemplate(){const so=S.soirees.find(x=>x.id===waSo),ev=S.events.find(x=>x.id===waEv),org=cfg().name||'الفرقة';
  if(waTpl==='soiree'&&so)return `السلام عليكم ورحمة الله {الاسم} \u{1F319}\n\n\u{1F4E3} تذكير من ${org}\n\u{1F3A4} سهرة «${so.title||''}»\n\u{1F4C5} التاريخ: ${fdate(so.date)}${so.time?'\n\u{23F0} الساعة: '+so.time:''}${so.venue?'\n\u{1F4CD} المكان: '+so.venue:''}${so.hn?'\n\u{1F464} صاحب السهرة: '+so.hn:''}${so.ha?'\n\u{1F3E0} عنوانه: '+so.ha:''}\n\n\u{2705} نرجو التأكيد والحضور في الوقت.\nجزاكم الله خيرًا \u{1F932}`;
  if(waTpl==='event'&&ev)return `السلام عليكم ورحمة الله {الاسم} \u{1F319}\n\n\u{1F399}\u{FE0F} تذكير من ${org}\n\u{1F4CC} ${ev.title||'تدريب'}\n\u{1F4C5} التاريخ: ${fdate(ev.date)}${ev.time?'\n\u{23F0} الساعة: '+ev.time:''}${ev.place?'\n\u{1F4CD} المكان: '+ev.place:''}\n\n\u{2705} نرجو الحضور في الموعد.\nجزاكم الله خيرًا \u{1F932}`;
  if(waTpl==='mysoirees')return `السلام عليكم ورحمة الله {الاسم} \u{1F319}\n\n\u{1F3A4} برنامج سهراتك القادمة مع ${org}:\n\n{السهرات}\n\n\u{2705} نرجو التأكيد والحضور في الوقت.\n\u{1F517} فضاؤك الخاص (مهامك ومواعيدك ومراسلتنا): {الرابط}\nجزاكم الله خيرًا \u{1F932}`;
  if(waTpl==='mine')return `السلام عليكم ورحمة الله {الاسم} \u{1F319}\n\n\u{1F4CB} ملخصك من ${org}:\n\n\u{1F3A4} سهراتك القادمة:\n{السهرات}\n\n\u{1F399}\u{FE0F} الحصص القادمة:\n{الحصص}\n\n\u{2705} مهامك المفتوحة:\n{المهام}\n\n\u{1F517} فضاؤك الخاص: {الرابط}\nجزاكم الله خيرًا \u{1F932}`;
  if(waTpl==='mytasks')return `السلام عليكم ورحمة الله {الاسم} \u{1F319}\n\n\u{1F4CB} تذكير بمهامك المفتوحة من قرارات المكتب (${org}):\n\n{المهام}\n\n\u{1F517} فضاؤك الخاص: {الرابط}\nجزاكم الله خيرًا على المتابعة \u{1F932}`;
  if(waTpl==='camp'&&campGet(waCamp))return `السلام عليكم ورحمة الله {الاسم} \u{1F319}\n\n\u{26FA} من ${org}\n\n{البرنامج}\n\n{مهامي}\n\nنسأل الله لنا ولكم التوفيق.`;
  if(waTpl==='trip'){const t=S.trips.find(x=>x.id===waTrip);return t?tripInvite(t).replace(/^السلام عليكم ورحمة الله/,'السلام عليكم ورحمة الله {الاسم}'):''}
  if(waTpl==='space')return 'السلام عليكم ورحمة الله {الاسم} \u{1F319}\nهذا رابط فضاء الأعضاء: سجّل حسابك وتواصل معنا وتابع مهامك ومواعيدك:\n'+spaceLink();
  if(waTpl==='pubform')return '\u{1F3A4} '+org+'\nلطلب إحياء سهرة أو مناسبة، املأ الاستمارة عبر الرابط:\n'+hostLink({tok:'OpenRequestForm'});
  if(waTpl==='ann')return `السلام عليكم ورحمة الله {الاسم} \u{1F319}\n\n\u{1F4E2} إعلان من ${org}:\n\n`;
  return waTpl==='free'?waText:''}
function waRecipientsSel(){const R=waRecips();if(waSel===null)waSel=new Set(R.filter(r=>r.n).map(r=>r.k));
  const so=S.soirees.find(x=>x.id===waSo),cp=campGet(waCamp);return R.filter(r=>waGrp==='all'||(waGrp==='plan'&&so&&r.mid&&(so.plan||{})[r.mid])||(waGrp==='camp'&&cp&&r.mid&&(cp.ppl||{})[r.mid])||waGrp===r.cat)}
function vWhatsappAll(){
  const R=waRecipientsSel(),sos=[...S.soirees].filter(x=>['request','accepted','done'].includes(stOf(x))).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,40),evs=[...S.events].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,30);
  const msg=waTpl==='free'?waText:(waText||waTemplate());
  const pr=waRecips().find(x=>x.k===waPrev&&x.n)||(R.filter(r=>r.n&&waSel.has(r.k))[0])||R.find(r=>r.n),prTxt=pr?waBody(pr):'';
  const chosen=R.filter(r=>r.n&&waSel.has(r.k)),nophone=R.filter(r=>!r.n).length;
  const grp=[['all','الكل'],['primary','الأساسيون'],['secondary','الثانويون'],['external','الخارجيون'],['user','المستخدمون']].concat(waSo?[['plan','المشاركون في السهرة المختارة']]:[]).concat(waTpl==='camp'&&waCamp?[['camp','المشاركون في التربص المختار']]:[]);
  return`<div class="bar-row"><p>${S.settings.waDirect?'الإرسال المباشر مفعَّل عبر واجهة واتساب للأعمال. يبقى الإرسال اليدوي متاحًا.':'تُفتح محادثة واتساب خاصة لكل شخص والرسالة جاهزة، وتضغط «إرسال» في واتساب. الإرسال المباشر بلا تدخل يتطلب ربط حساب واتساب للأعمال (للمدير، أسفل الصفحة).'}</p></div>
  <!--H-->${vWaReply()}<!--/H--><section class="panel"><header><h3>الرسالة</h3></header><div class="body">
   <div class="grid2">${sel('نوع الرسالة','wa_tpl',[['free','رسالة حرة'],['mysoirees','برنامج سهرات كل عضو (تقرير شخصي)'],['mytasks','تذكير بمهام المتابعة لكل عضو'],['mine','مهامي ومواعيدي مع رابط فضائي الخاص'],['soiree','تذكير بسهرة'],['event','تذكير بتدريب'],['camp','برنامج تربص (مع مهام كل عضو)'],['trip','دعوة لخرجة أو سفرية'],['space','رابط فضاء الأعضاء'],['pubform','رابط استمارة طلب سهرة'],['ann','إعلان عام']],waTpl)}
   ${waTpl==='mysoirees'?sel('طريقة الإرسال','wa_fmt',[['msg','رسالة واتساب'],['pdf','ملف PDF (يُحفظ ثم تُرفقه في المحادثة)']],waFmt):''}${waTpl==='soiree'?sel('السهرة','wa_so',[['','اختر السهرة…'],...sos.map(x=>[x.id,(x.title||'سهرة')+' — '+fdate(x.date)])],waSo):waTpl==='event'?sel('الحصة','wa_ev',[['','اختر الحصة…'],...evs.map(x=>[x.id,(x.title||'حصة')+' — '+fdate(x.date)])],waEv):waTpl==='camp'?sel('التربص','wa_camp',[['','اختر التربص…'],...campsSorted().map(x=>[x.id,x.title+' — '+fdate(x.start)])],waCamp):waTpl==='trip'?sel('الخرجة','wa_trip',[['','اختر الخرجة…'],...tripSorted().map(x=>[x.id,(x.title||'خرجة')+' — '+fdate(x.start)])],waTrip):''}
   <div class="field"><label for="wa_mode">طريقة فتح المحادثة</label><select id="wa_mode"><option value="app" ${waMode()==='app'?'selected':''}>تطبيق واتساب مباشرة (حاسوب/هاتف)</option><option value="web" ${waMode()==='web'?'selected':''}>واتساب ويب</option></select></div>${perms.admin?fld('رمز الدولة للأرقام المحلية','wa_cc','tel',waCode(),'dir="ltr" style="max-width:110px"'):''}</div>
   <div class="field"><label for="wa_msg">${waTpl==='mysoirees'?'نص الرسالة — {الاسم} باسم العضو و{السهرات} بقائمة سهراته من «المواعيد»':waTpl==='mytasks'?'نص الرسالة — {الاسم} باسم العضو و{المهام} بقائمة مهامه المفتوحة':waTpl==='camp'?'نص الرسالة — {الاسم} باسم العضو و{البرنامج} ببرنامج التربص و{مهامي} بمهام العضو في التربص (تُحذف إن لم تكن له مهام)':'نص الرسالة (استعمل {الاسم} ليُستبدل باسم المستلم)'}</label><textarea id="wa_msg" rows="8" style="width:100%">${esc(msg)}</textarea><div class="chips"><small style="color:var(--muted)">أدرج متغيّرًا:</small>${({mysoirees:['{الاسم}','{السهرات}'],mytasks:['{الاسم}','{المهام}'],camp:['{الاسم}','{البرنامج}','{مهامي}']}[waTpl]||['{الاسم}']).map(x=>`<button type="button" data-wavar="${x}">${x}</button>`).join('')}</div></div>
   <div class="field"><label for="wa_prev">معاينة الرسالة كما ستصل إلى: ${pr?'':'(لا مستلم بعد)'}</label>${pr?`<select id="wa_prev">${R.filter(r=>r.n).map(r=>`<option value="${esc(r.k)}" ${r.k===pr.k?'selected':''}>${esc(r.name)}</option>`).join('')}</select>`:''}<div id="wa_prevtxt" style="white-space:pre-wrap;border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--bg2,rgba(127,127,127,.08));line-height:1.8;margin-top:6px">${esc(prTxt)||'<small>اختر مستلمًا لتظهر المعاينة.</small>'}</div></div></div></section>
  <section class="panel"><header><h3>الصيغ المحفوظة</h3></header><div class="body"><div class="rowact" style="align-items:flex-end">${sel('اختر صيغة','wa_saved',[['','— اختر صيغة محفوظة —'],...S.watpl.sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar')).map(t=>[t.id,t.name])],waSaved)}<button class="btn ghost sm" data-act="watplsave" ${msg.trim()?'':'disabled'}>حفظ النص الحالي كصيغة</button>${waSaved?'<button class="btn danger sm" data-act="watpldel">حذف الصيغة</button>':''}</div><p class="hint" style="margin:8px 0 0">تُحفظ الصيغ للجميع. اكتب {الاسم} لتُستبدل باسم كل مستلم.</p></div></section>
  <section class="panel"><header><h3>المستلمون</h3><small>${chosen.length} مختار${nophone?` · ${nophone} بلا رقم صالح`:''}</small></header><div class="body">
   <div class="rowact" style="margin-bottom:10px">${grp.map(([k,l])=>`<button class="btn ${waGrp===k?'':'ghost'} sm" data-act="wagrp" data-id="${k}">${l}</button>`).join('')}<button class="btn ghost sm" data-act="waall">تحديد الكل</button><button class="btn ghost sm" data-act="wanone">إلغاء الكل</button><label style="display:flex;gap:6px;align-items:center;margin-inline-start:auto">كيف يُذكر الاسم في الرسالة <select id="wa_nm"><option value="full"${waNmM==='full'?' selected':''}>الاسم الكامل</option><option value="ln"${waNmM==='ln'?' selected':''}>اللقب وحده</option><option value="fn"${waNmM==='fn'?' selected':''}>الاسم وحده</option></select></label></div>
   ${R.length?`<div class="tablewrap"><table><thead><tr><th></th><th>الاسم</th><th>النوع</th><th>الرقم</th><th></th></tr></thead><tbody>${R.map(r=>`<tr><td><input type="checkbox" data-wa="${esc(r.k)}" aria-label="${esc(r.name)}" ${r.n?'':'disabled'} ${r.n&&waSel.has(r.k)?'checked':''}></td><td>${esc(r.name)}</td><td><small>${r.kind}</small></td><td dir="ltr" style="text-align:right">${r.n?'+'+r.n:'<small style="color:var(--bad,#c33)">لا رقم</small>'}</td><td>${r.n?`<button class="btn ${waSent[r.k]?'ghost':''} sm" data-act="wasend" data-id="${esc(r.k)}">${waSent[r.k]?'\u{2713} تم — أعد':(waTpl==='mysoirees'&&waFmt==='pdf'?'PDF + محادثة':'إرسال')}</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><b>لا مستلمين</b>أضف أرقام الهواتف في بطاقات الأعضاء.</div>'}
    <div class="rowact" style="margin-top:12px">${waTpl==='mysoirees'&&waFmt==='pdf'?`<button class="btn" data-act="wapdfall" ${chosen.length?'':'disabled'}>PDF موحَّد لـ ${chosen.length} (صفحة لكل عضو)</button>`:`<button class="btn" data-act="waopenall" ${chosen.length?'':'disabled'}>${waMode()==='app'?'ابدأ الإرسال لـ '+chosen.length+' (محادثة تلو الأخرى)':'إرسال جماعي لـ '+chosen.length+' (فتح كل المحادثات)'}</button>`}<button class="btn ghost" data-act="wanext" ${chosen.length?'':'disabled'}>فتح التالي (${chosen.filter(r=>!waSent[r.k]).length} متبقٍ)</button>${S.settings.waDirect&&flag('wa')?`<button class="btn" data-act="wadirect" ${chosen.length?'':'disabled'}>\u{26A1} إرسال مباشر لـ ${chosen.length} بلا فتح واتساب</button>`:''}<button class="btn ghost" data-act="wacopy">نسخ الرسالة (لمجموعة)</button><button class="btn ghost" data-act="waclear">تصفير علامات الإرسال</button></div></div></section>
  ${perms.admin?`<section class="panel"><header><h3>الإرسال المباشر (واتساب للأعمال)</h3><small>${S.settings.waDirect?'مفعَّل':'غير مفعَّل'}</small></header><div class="body"><p class="hint">يرسل من رقم الفرقة التجاري مباشرة دون فتح واتساب. يلزم حساب Meta للأعمال ورقم مسجَّل في واجهة WhatsApp Cloud API. الرسالة النصية الحرة تصل فقط لمن راسل رقمكم خلال آخر 24 ساعة، وخارج ذلك تلزم قوالب معتمدة من Meta (غير مدعومة هنا). يُحفظ المفتاح في خادم Supabase ولا يُعرض بعد الحفظ.</p><div class="grid2">${fld('Phone Number ID','wa_pid','text','','dir="ltr" autocomplete="off"')}${fld('Access Token','wa_tok','password','','dir="ltr" autocomplete="off"')}</div><div class="rowact"><button class="btn sm" data-act="wacfg">حفظ وتفعيل</button>${S.settings.waDirect?'<button class="btn danger sm" data-act="wacfgoff">إيقاف الإرسال المباشر</button>':''}</div></div></section>`:''}`}
let waSec='';
function vWhatsapp(){
  const all=vWhatsappAll(),a=all.indexOf('<!--H-->'),b=all.indexOf('<!--/H-->'),hosts=all.slice(a+8,b),general=all.slice(0,a)+all.slice(b+9);
  const nNew=S.hreq.filter(r=>(r.st||'new')==='new').length;
  if(waSec==='hosts'&&lvl('forms')>=1)return waBack('الرد على أصحاب السهرات (من الاستمارات)')+hosts;
  if(waSec==='general')return waBack('المراسلات العامة')+general;
  const t=(k,tc,img,ttl,desc,n)=>`<button type="button" class="tile" style="--tc:${tc}" data-act="wasec" data-id="${k}"><span class="tic" aria-hidden="true"><i>${emoImg(img)}</i></span><b>${ttl}</b><small>${desc}</small>${n?`<span class="tn num">${n}</span>`:''}</button>`;
  return `<div class="tiles" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr));max-width:620px;margin:8px 0">${lvl('forms')>=1?t('hosts','#0e9f8e','waHosts','الرد على أصحاب السهرات','ردّ على طلبات الاستمارات وحدّد التوقيت',nNew):''}${t('general','#2a78d6','waGen','المراسلات العامة','تذكيرات الأعضاء، البرامج، الإعلانات والرسائل الحرة',0)}</div>`}
const waBack=t=>`<div class="rowact" style="margin:0 0 12px;align-items:center"><button class="btn ghost sm" data-act="wasec" data-id="">↩ الأقسام</button><b style="font-size:16px">${t}</b></div>`;
function waMine(mid){const td=today();return S.soirees.filter(x=>stOf(x)==='accepted'&&x.planned&&x.date>=td&&mid&&(x.plan||{})[mid]).sort((a,b)=>String(a.date).localeCompare(String(b.date)))}
const waTasks=mid=>S.tasks.filter(k=>!k.done&&mid&&k.owner===mid).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));
const waListS=mid=>waMine(mid).map((x,i)=>`${i+1}\u{FE0F}\u{20E3} ${x.title||'سهرة'}\n   \u{1F4C5} ${fdate(x.date)}${x.time?'\n   \u{23F0} '+x.time:''}${x.venue?'\n   \u{1F4CD} '+x.venue:''}${x.hn?'\n   \u{1F464} صاحب السهرة: '+x.hn:''}${x.ha?'\n   \u{1F3E0} عنوانه: '+x.ha:''}${x.style?'\n   \u{1F3B6} '+(STYLE[x.style]||''):''}`).join('\n\n');
const waListT=mid=>waTasks(mid).map((k,i)=>`${i+1}\u{FE0F}\u{20E3} ${k.title}${k.due?'\n   \u{23F0} الموعد النهائي: '+fdate(k.due):''}`).join('\n\n');
const waNm=r=>waNmM==='ln'?(r.ln||r.name):waNmM==='fn'?(r.fn||r.name):r.name;
const waListE=()=>S.events.filter(e=>e.date>=today()).sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.time||'').localeCompare(String(b.time||''))).slice(0,3).map(e=>'\u{2022} '+(e.title||'حصة')+' — '+fdate(e.date)+(e.time?' \u{23F0} '+e.time:'')).join('\n');
function waLinkTxt(t,r){const m=r.mid&&S.members.find(x=>x.id===r.mid),lk=m&&m.tok?memLink(m):'';return lk?String(t).replace(/\{الرابط\}/g,lk):String(t).replace(/\n*[^\n]*\{الرابط\}[^\n]*/g,'')}
const waBody=r=>waLinkTxt(waBody0(r),r);
function waBody0(r){const org=cfg().name||'الفرقة',t=(waTpl==='free'?waText:(waText||waTemplate()));
  if(waTpl==='mysoirees'){const L=waListS(r.mid);if(!L)return `السلام عليكم ورحمة الله ${waNm(r)} \u{1F319}\n\u{1F4ED} لا توجد سهرات مؤكدة في المواعيد مسندة إليك حاليًا. — ${org}`;return String(t).replace(/\{الاسم\}/g,waNm(r)).replace(/\{السهرات\}/g,L)}
  if(waTpl==='mytasks'){const L=waListT(r.mid);if(!L)return `السلام عليكم ورحمة الله ${waNm(r)} \u{1F319}\n\u{2705} لا مهام متابعة مفتوحة عليك حاليًا. — ${org}`;return String(t).replace(/\{الاسم\}/g,waNm(r)).replace(/\{المهام\}/g,L)}
  if(waTpl==='camp'){const cp=campGet(waCamp);if(!cp)return String(t).replace(/\{الاسم\}/g,waNm(r)).replace(/\{(البرنامج|مهامي)\}/g,'');const mine=(cp.tasks||[]).filter(k=>r.mid&&k.mid===r.mid&&!k.done).map((k,i)=>`${i+1}\u{FE0F}\u{20E3} ${k.title}${k.d===''||k.d==null?'':' — اليوم '+(+k.d+1)+(k.time?' '+k.time:'')}${k.note?'\n   '+k.note:''}`).join('\n');return String(t).replace(/\{الاسم\}/g,waNm(r)).replace(/\{البرنامج\}/g,()=>campText(cp)).replace(/\{مهامي\}/g,()=>mine?'\u{1F4CB} مهامك في التربص:\n'+mine:'').replace(/\n{3,}/g,'\n\n')}
  if(waTpl==='mine')return String(t).replace(/\{الاسم\}/g,waNm(r)).replace(/\{السهرات\}/g,waListS(r.mid)||'لا سهرات مسندة إليك').replace(/\{الحصص\}/g,waListE()||'لا حصص مجدولة').replace(/\{المهام\}/g,waListT(r.mid)||'لا مهام مفتوحة');
  return String(t).replace(/\{الاسم\}/g,waNm(r))}
function waSecs(rs){return rs.map(r=>{const L=waMine(r.mid);return{h:'برنامج '+r.name,cols:['السهرة','التاريخ','الساعة','المكان','النوع'],rows:L.map((x,i)=>[(i+1)+'. '+(x.title||'سهرة'),fdate(x.date),x.time||'—',x.venue||'—',STYLE[x.style]||'—'])}})}
async function waPdf(rs,fname){await exportPdf((cfg().name||'الفرقة')+' — برنامج السهرات القادمة',waSecs(rs),fname)}
async function waOpen(k){const r=waRecips().find(x=>x.k===k);if(!r||!r.n)return;
  if(waTpl==='mysoirees'&&waFmt==='pdf'){if(!waMine(r.mid).length)return toast('لا سهرات قادمة مسندة لهذا العضو.');const w=window.open('','_blank');try{await waPdf([r],'برنامج سهرات '+r.name+'.pdf')}catch(e){if(w)w.close();return toast('تعذّر إنشاء PDF: '+(e.message||''))}
    const note=`السلام عليكم ورحمة الله ${waNm(r)} \u{1F319}\n\u{1F4CE} أرفقت لك برنامج سهراتك القادمة في ملف PDF.`;if(w)w.location.href=waWeb(r.n,note);waSent[k]=1;render();return toast('حُفظ الملف. أرفقه في محادثة واتساب المفتوحة.')}
const t=waBody(r);if(!t.trim())return toast('اكتب نص الرسالة أولًا.');waGo(waLink(r.n,t));waSent[k]=1;render()}
/* ---------- الدخول والمستخدمون ---------- */
function vRoles(){const rs=roleList();
  return`<section class="panel"><header><h3>المناصب</h3><button class="btn" data-act="roleadd">إضافة منصب</button></header><div class="dlist">${rs.map(r=>{const n=S.users.filter(u=>u.role===r.id).length,sm=SECS.filter(k=>permLvl(r.perms,k)>=1).map(k=>secName(k)+(permLvl(r.perms,k)>=2?' \u{270E}':'')).join('، ');return`<details class="drow"><summary><b>${esc(r.name)}</b> <span class="chip">${n} مستخدم</span></summary><div class="dbody"><p><small>${r.fixed?'كل شيء':(esc(sm)||'—')}</small></p>${r.fixed?'':`<div class="rowact"><button class="btn ghost sm" data-act="roleedit" data-id="${r.id}">تعديل</button><button class="btn danger sm" data-act="rolerm" data-id="${r.id}">حذف</button></div>`}</div></details>`}).join('')}</div>
  <div class="body"><div class="hint">\u{270E} = عرض وتعديل. أنت من يسمّي المناصب ويحدّد صلاحياتها، ثم تختار المنصب عند إضافة المستخدم. تعديل منصب يحدّث صلاحيات مستخدميه.</div></div></section>`}
function roleModal(id){
  const rs=roleList().filter(r=>!r.fixed),r=rs.find(x=>x.id===id)||{name:'',perms:mkp({}),flags:{exp:1,imp:0,del:0,arc:1}};
  openModal({title:id?'تعديل منصب':'إضافة منصب',label:'حفظ المنصب',html:`${fld('اسم المنصب','r_name','text',r.name,'placeholder="مثال: أمين المال"')}${matrixHTML(r.perms,r.flags)}`,
  save:async()=>{const name=v('r_name');if(!name)return merr('اكتب اسم المنصب.');if(roleList().some(x=>x.name===name&&x.id!==id))return merr('هذا الاسم مستعمل من قبل.');
    const pp={};SECS.forEach(k=>pp[k]=num(v('pm_'+k)));const ff={};for(const k in FLAGS)ff[k]=document.getElementById('pf_'+k).checked?1:0;
    const item={id:id||('r'+Date.now().toString(36)),name,perms:pp,flags:ff},out=id?rs.map(x=>x.id===id?item:x):[...rs,item];
    merr('جارٍ الحفظ…');if(await wr(async()=>{await saveSettings({roles:out});if(id)await db.batch(S.users.filter(u=>u.role===id).map(u=>['update','users/'+u.id,{perms:pp,flags:ff}]))}))closeModal()}})}
const AUDA={create:'أضاف',update:'عدّل',delete:'حذف','create*':'أضاف (جماعي)','update*':'عدّل (جماعي)','delete*':'حذف (جماعي)',login:'دخل المنصة','code-new':'ولّد رمزًا جديدًا','code-set':'عيّن رمزًا','reject':'رفض طلب حساب',restore:'استعاد نسخة احتياطية','login-fail':'محاولة دخول فاشلة','sessions-kill':'أنهى كل الجلسات الأخرى'};
const AUDC={members:'الأعضاء',events:'الفعاليات',att:'الحضور',soirees:'السهرات',expenses:'المصاريف',bank:'البنك',grantpay:'المنحة',users:'المستخدمون',archive:'الأرشيف',pools:'الاستطلاعات',meetings:'الجلسات',repertoire:'المحفوظات',gear:'العتاد',tasks:'المهام',watpl:'قوالب واتساب',hosts:'أصحاب السهرات',hreq:'طلبات السهرات',camps:'التربصات',trips:'الخرجات',mctx:'المنشطون',ann:'الإعلانات',settings:'الإعدادات'};
let AUD={rows:[],who:[],uid:'',col:'',more:false,busy:false};
const audAct=(a)=>{const k=a.act;const L=AUDA[k]||k;return k==='delete'||k==='delete*'?`<span class="chip bad">${esc(L)}</span>`:k==='login'?`<span class="chip">${esc(L)}</span>`:`<span class="chip ok">${esc(L)}</span>`};
const audDt=t=>{try{const d=new Date(t);return d.toLocaleDateString('en-GB')+' '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}catch(e){return String(t||'')}};
function audDraw(){const B=document.getElementById('aud_body');if(!B)return;
  const uopt=`<option value="">كل المستخدمين</option>`+AUD.who.map(w=>`<option value="${esc(w.uid)}" ${AUD.uid===w.uid?'selected':''}>${esc(w.name||w.uid)} (${w.n})</option>`).join('');
  const copt=`<option value="">كل الأقسام</option>`+Object.entries(AUDC).map(([k,l])=>`<option value="${k}" ${AUD.col===k?'selected':''}>${l}</option>`).join('');
  B.innerHTML=`<div class="grid2"><div class="field"><label for="aud_u">المستخدم</label><select id="aud_u">${uopt}</select></div><div class="field"><label for="aud_c">القسم</label><select id="aud_c">${copt}</select></div></div>
  ${AUD.rows.length?`<div class="tablewrap"><table><thead><tr><th>التاريخ</th><th>المستخدم</th><th>العملية</th><th>القسم</th><th>العنصر</th></tr></thead><tbody>${AUD.rows.map(r=>`<tr><td class="num" dir="ltr">${esc(audDt(r.ts))}</td><td>${esc(r.name||r.uid)}</td><td>${audAct(r)}</td><td>${esc(AUDC[r.col]||r.col||'—')}</td><td>${esc(r.label||'—')}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty"><b>${AUD.busy?'جارٍ التحميل…':'لا توجد عمليات مسجّلة'}</b>تُسجَّل العمليات من الآن فصاعدًا.</div>`}
  ${AUD.more?'<button class="btn ghost" id="aud_more" type="button" style="margin-top:10px">عرض المزيد</button>':''}`;
  const f=()=>{AUD.uid=document.getElementById('aud_u').value;AUD.col=document.getElementById('aud_c').value;audLoad(true)};
  document.getElementById('aud_u').onchange=f;document.getElementById('aud_c').onchange=f;const m=document.getElementById('aud_more');if(m)m.onclick=()=>audLoad(false)}
async function audLoad(reset){if(reset){AUD.rows=[];}AUD.busy=true;audDraw();
  const before=AUD.rows.length?AUD.rows[AUD.rows.length-1].id:0;
  try{const r=await srv('auditList',auth.token,before,AUD.uid,AUD.col,60);if(r&&r.ok){AUD.rows=AUD.rows.concat(r.rows||[]);AUD.who=r.who||AUD.who;AUD.more=!!r.more}else toast((r&&r.msg)||'تعذّر تحميل السجل.')}catch(e){toast('تعذّر تحميل السجل.')}
  AUD.busy=false;audDraw()}
function audOpen(){AUD={rows:[],who:[],uid:'',col:'',more:false,busy:true};
  openModal({title:'سجل العمليات',label:'إغلاق',html:'<p class="hint">من قام بكل عملية وفي أي وقت: الإضافة والتعديل والحذف ودخول المنصة وتوليد الرموز. يُحفظ السجل سنة كاملة.</p><div id="aud_body"></div>',save:()=>closeModal(),onOpen:()=>audLoad(true)})}
function vUsers(){
  if(!perms.admin)return '';
  return`<section class="panel"><header><h3>المستخدمون والصلاحيات</h3><div class="rowact"><button class="btn ghost" data-act="sessall">\u{1F512} إنهاء كل الجلسات</button><button class="btn ghost" data-act="auditopen">\u{1F4DC} سجل العمليات</button><button class="btn" data-act="useradd">إضافة مستخدم</button></div></header>
  ${S.users.some(u=>!u.sp)?`<div class="tablewrap"><table><thead><tr><th>الاسم</th><th>اسم المستخدم</th><th>المنصب</th><th>الرمز السري</th><th>الحالة</th><th></th></tr></thead><tbody>
  ${[...S.users].filter(u=>!u.sp).sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar')).map(u=>`<tr><td>${esc(u.name)}</td><td dir="ltr" class="num">${esc(u.id)}</td><td>${esc(roleName(u.role))}</td><td dir="ltr" class="num">${u.code?esc(u.code):'<small class="hint">مشفّر — اضغط «رمز جديد»</small>'}</td><td>${u.pending?'<span class="chip warn">بانتظار الموافقة</span>':u.active===false?'<span class="chip bad">موقوف</span>':'<span class="chip good">نشط</span>'}${u.mid?` <small>← ${esc(memName(u.mid))}</small>`:''}</td>
  <td><div class="rowact">${u.pending?`<button class="btn sm" data-act="userok" data-id="${esc(u.id)}">موافقة</button>`:''}<button class="btn ghost sm" data-act="useredit" data-id="${esc(u.id)}">الصلاحيات</button><button class="btn ghost sm" data-act="codereset" data-id="${esc(u.id)}">رمز جديد</button><button class="btn danger sm" data-act="userrm" data-id="${esc(u.id)}">إزالة</button></div></td></tr>`).join('')}</tbody></table></div>`
  :'<div class="empty"><b>لا مستخدمين بعد</b>أضف مستخدمين، ولكل واحد اسم مستخدم ورمز ومنصب.</div>'}
  <div class="body" style="border-top:1px solid var(--line);display:flex;flex-direction:column;gap:6px">
   <div class="hint">يدخل كل مستخدم من واجهة الدخول باسم المستخدم والرمز اللذين يضعهما له المدير. تظهر الرموز لك أنت فقط. الرموز تُحفظ مشفّرة ولا يمكن عرضها بعد إنشائها (حماية لحسابات الجميع). للمستخدم الذي نسي رمزه اضغط «رمز جديد»، فيظهر لك الرمز الجديد مرة واحدة لتسلّمه. لربط حسابك كمدير بعضو: اضغط «الصلاحيات» واختر العضو في خانة «مرتبط بالعضو».</div></div></section>`}
const matrixHTML=(p,f)=>`<div class="rowact"><button class="btn sm" type="button" data-act="permall" data-id="2">تعديل كل شيء</button><button class="btn ghost sm" type="button" data-act="permall" data-id="1">اطّلاع فقط</button><button class="btn ghost sm" type="button" data-act="permall" data-id="0">إلغاء الكل</button></div><div class="tablewrap"><table class="matrix"><thead><tr><th>القسم</th><th>الصلاحية</th></tr></thead><tbody>${SECS.map(k=>`<tr><td>${esc(secName(k))}</td><td><select id="pm_${k}" aria-label="${esc(secName(k))}">${[0,1,2].map(n=>`<option value="${n}" ${permLvl(p,k)===n?'selected':''}>${LV[n]}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>
 <div class="rowact">${Object.entries(FLAGS).map(([k,l])=>`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="pf_${k}" ${f[k]?'checked':''}> ${l}</label>`).join('')}</div>`;
function applyPreset(r){const P=roleList().find(x=>x.id===r);if(!P)return;SECS.forEach(k=>{const e=document.getElementById('pm_'+k);if(e)e.value=permLvl(P.perms,k)});for(const k in FLAGS){const e=document.getElementById('pf_'+k);if(e)e.checked=!!P.flags[k]}}
function userModal(id){
  const u=S.users.find(x=>x.id===id),isNew=!u,rl=roleList(),r0=rl[1]||rl[0],r=u?u.role:r0.id,p=u?(u.perms||{}):r0.perms,f=u?(u.flags||{}):r0.flags;
  openModal({title:isNew?'إضافة مستخدم':'صلاحيات '+u.name,html:`<div class="grid2">${fld('الاسم الظاهر','u_name','text',u?u.name:'')}${fld('اسم المستخدم (إنجليزي)','u_user','text',u?u.id:'','dir="ltr" autocomplete="off" '+(isNew?'':'disabled'))}</div>
   <div class="grid2">${fld('واتساب المستخدم (اختياري)','u_phone','tel',u&&u.phone||'','dir="ltr" placeholder="0550123456"')}${sel('المنصب','u_role',[...rl.map(x=>[x.id,x.name]),...(u&&u.role==='custom'?[['custom','صلاحيات مخصّصة']]:[])],r)}${sel('الحالة','u_act',[['1','نشط'],['0','موقوف']],u&&u.active===false?'0':'1')}${sel('مرتبط بالعضو (لفضاء العضو وجلسات المكتب)','u_mid',[['','— غير مرتبط —'],...S.members.filter(m=>m.active!==false||(u&&u.mid===m.id)).map(m=>[m.id,m.name])],u&&u.mid||'')}</div>
   ${matrixHTML(p,f)}
   ${isNew?`<div class="field"><label for="f_pin">رمز الدخول (٦ إلى ١٢ خانة)</label><div style="display:flex;gap:8px"><input id="f_pin" dir="ltr" maxlength="12" value="${genPin()}" style="width:170px"><button class="btn ghost sm" type="button" data-act="genpin">توليد</button></div><span class="hint">سلّم الرمز للمستخدم الآن، فلا يمكن عرضه لاحقًا.</span></div>`:''}`,
  save:async()=>{const name=v('u_name'),un=v('u_user').toLowerCase();if(!name)return merr('اكتب الاسم الظاهر.');
    if(isNew){if(!/^[a-z0-9_.-]{3,30}$/.test(un))return merr('اسم المستخدم: من ٣ إلى ٣٠ حرفًا إنجليزيًا صغيرًا أو أرقامًا أو _ . -');if(S.users.some(x=>x.id===un))return merr('اسم المستخدم مستعمل من قبل.')}
    const pp={};SECS.forEach(k=>pp[k]=num(v('pm_'+k)));const ff={};for(const k in FLAGS)ff[k]=document.getElementById('pf_'+k).checked?1:0;
    let role=v('u_role');const RP=roleList().find(x=>x.id===role);if(RP&&(JSON.stringify(SECS.map(k=>permLvl(RP.perms,k)))!==JSON.stringify(SECS.map(k=>pp[k]))||JSON.stringify(Object.keys(FLAGS).map(k=>num(RP.flags[k])))!==JSON.stringify(Object.keys(FLAGS).map(k=>ff[k]))))role='custom';
    const d={name,role,perms:pp,flags:ff,active:v('u_act')==='1',phone:v('u_phone'),mid:v('u_mid'),pending:false};
    if(isNew){const code=v('f_pin');if(code.length<6||code.length>12)return merr('الرمز من ٦ إلى ١٢ خانة.');merr('جارٍ الحفظ…');if(await wr(()=>db.doc('users/'+un).set({...d,code,createdAt:Date.now()})))closeModal()}
    else{merr('جارٍ الحفظ…');if(await wr(()=>db.doc('users/'+id).update(d)))closeModal()}}})}
function codeModal(id){const u=S.users.find(x=>x.id===id);
  openModal({title:'رمز جديد — '+(u?u.name:id),label:'حفظ الرمز',html:`<div class="field"><label for="f_pin">رمز الدخول الجديد (٦ إلى ١٢ خانة)</label><div style="display:flex;gap:8px"><input id="f_pin" dir="ltr" maxlength="12" value="${genPin()}" style="width:170px"><button class="btn ghost sm" type="button" data-act="genpin">توليد</button></div><span class="hint">سلّم الرمز للمستخدم الآن. سيخرج من جلسته الحالية.</span></div>`,
  save:async()=>{const c=v('f_pin');if(c.length<6||c.length>12)return merr('الرمز من ٦ إلى ١٢ خانة.');
    merr('جارٍ الحفظ…');if(await wr(()=>db.doc('users/'+id).update({code:c}))){closeModal();toast('حُفظ الرمز الجديد')}}})}
function renderLanding(){
  const L=$('#landing'),cf=BOOT?{name:BOOT.name,logo:BOOT.logo,appTitle:BOOT.appTitle,appSub:BOOT.appSub}:cfg();
  const mode=!BOOT?'loading':BOOT.err?'err':BOOT.nogs?'nodb':BOOT.hasUsers?'login':'setup';
  const sig=[ANN.map(x=>x.id+x.at).join(),mode,SPACE,landReg,cf.logo||'',cf.name||'',cf.appTitle||'',cf.appSub||'',adminLvl,BOOT&&BOOT.err||'',((BOOT&&BOOT.users)||[]).map(u=>u.id+u.name).join(),((BOOT&&BOOT.spUsers)||[]).map(u=>u.id+u.name).join(),((BOOT&&BOOT.mlist)||[]).length].join('|');if(sig===landSig)return;landSig=sig;
  const mark=`<div class="markring"><div>${cf.logo?`<img src="${esc(cf.logo)}" alt="شعار الفرقة">`:`<span class="markph">${esc(String(cf.name||'دفتر').trim().charAt(0))}</span>`}</div></div>`;
  const ownerBtn=adminLvl&&(mode==='setup'||/[?&]owner=1/.test(location.search))?'<button class="btn ghost" data-act="ownerin">الدخول كمدير (حساب المالك)</button>':'';
  let card='';
  if(mode==='loading')card='<div class="note">جارٍ التحميل…</div>';
  else if(mode==='nodb')card='<div class="notice">التخزين غير متاح.</div>';
  else if(mode==='err')card='<div class="notice">تعذّر الاتصال بالخادم: '+esc(BOOT.err||'')+'</div>';
  else if(mode==='login'&&landReg)card=`<p class="hint" style="margin:0">اختر اسمك من قائمة أعضاء الفرقة وأرسل طلبك. بعد موافقة المدير يعطيك رمز الدخول الخاص بك.</p>${sel('اسمك','rg_m',[['','اختر اسمك…'],...(BOOT.mlist||[]).map(m=>[m.id,m.name])],'')}${(BOOT.mlist||[]).length?'':'<div class="hint">لا توجد أسماء متاحة. إما أن كل الأعضاء سجّلوا، أو لم تُضف الأسماء بعد. تواصل مع المدير.</div>'}<button class="btn" data-act="doreg">إرسال الطلب</button><div class="merr" id="rgmsg"></div><button class="btn ghost" data-act="regback">رجوع لتسجيل الدخول</button>`
  else if(mode==='login')card=`${SPACE?'<p class="hint" style="margin:0">فضاء الأعضاء: المحادثات ومواعيدي ومهامي. اختر اسمك وأدخل الرمز الذي أعطاك إياه المدير، أو سجّل طلبك إن كنت جديدًا.</p>'+sel('اسمك','lg_u',[['','اختر اسمك…'],...(BOOT.spUsers||[]).map(u=>[u.id,u.name])],'')+fld('أو اسم المستخدم (بالإنجليزية)','lg_un','text','','dir="ltr" autocomplete="username" autocapitalize="none"'):sel('المستخدم','lg_u',[['','اختر اسمك…'],...(BOOT.users||[]).map(u=>[u.id,u.name])],'')}${fld('الرمز','lg_c','password','','dir="ltr" autocomplete="current-password"')}<button class="btn" data-act="login">دخول</button><div class="merr" id="lgmsg"></div>${ownerBtn}${SPACE?'<button class="btn" data-act="regshow">إنشاء حساب عضو جديد</button>':''}${SPACE?'':'<p class="hint" style="margin:0">لا يظهر اسمك في القائمة؟ اطلب من المدير إضافتك وإعطاءك رمزك.</p>'}`;
  else card=`<p class="hint" style="margin:0">لا يوجد مستخدمون بعد. أنشئ حساب المدير ليدير الأعضاء والصلاحيات.</p>${fld('الاسم الظاهر','su_n','text','')}${fld('اسم المستخدم (إنجليزي)','su_u','text','','dir="ltr" autocomplete="off" autocapitalize="none"')}${fld('الرمز (٦ إلى ١٢ خانة)','su_c','password','','dir="ltr" maxlength="12" autocomplete="new-password"')}<button class="btn" data-act="setup">إنشاء حساب المدير</button><div class="merr" id="lgmsg"></div>${ownerBtn}`;
  L.innerHTML=`<div class="landing">${mark}<div><h1>${esc(cf.appTitle||cf.name||'دفتر الفرقة')}</h1><div class="eyebrow" style="margin:6px 0 0">${SPACE?'فضاء الأعضاء':esc(cf.appSub||'التسيير المالي للفرقة الإنشادية')}</div></div><div class="logincard">${card}</div></div>`}
async function doLogin(){
  const u=(($('#lg_un')&&$('#lg_un').value.trim())||$('#lg_u').value||'').trim().toLowerCase(),c=$('#lg_c').value,msg=$('#lgmsg');if(!msg)return;
  if(Date.now()<lockUntil){msg.textContent='محاولات كثيرة. انتظر دقيقة ثم أعد المحاولة.';return}
  if(!u||!c){msg.textContent='اختر اسمك واكتب رمزك.';return}
  msg.textContent='جارٍ التحقق…';
  try{const r=await srv('login',u,c);
    if(r.ok&&r.user&&r.user.sp&&!SPACE){try{srv('logout',r.token)}catch(e){}msg.textContent='حسابك خاص بفضاء الأعضاء. ادخل من رابط الفضاء الذي أرسله لك المدير.';return}
    if(r.ok){auth={kind:'user',token:r.token,user:r.user};saveAuth();fails=0;landSig='';toast('أهلًا '+r.user.name);await startSync();render()}
    else{fails++;if(fails>=5){lockUntil=Date.now()+60000;fails=0}msg.textContent=r.msg||'اسم المستخدم أو الرمز غير صحيح.';$('#lg_c').value=''}}
  catch(e){msg.textContent=e.message||'تعذّر الاتصال.'}}
async function doSetup(){
  const n=v('su_n'),u=v('su_u').toLowerCase(),c=v('su_c'),msg=$('#lgmsg');
  if(!n||!/^[a-z0-9_.-]{3,30}$/.test(u)){msg.textContent='اكتب الاسم، واسم المستخدم بحروف إنجليزية وأرقام (٣ خانات فأكثر).';return}
  if(c.length<6||c.length>12){msg.textContent='الرمز من ٦ إلى ١٢ خانة.';return}
  msg.textContent='جارٍ الإنشاء…';
  try{const r=await srv('setup',n,u,c);if(!r.ok){msg.textContent=r.msg||'تعذّر الإنشاء.';return}
    auth={kind:'user',token:r.token,user:r.user};saveAuth();BOOT.hasUsers=true;BOOT.users=[{id:u,name:n}];landSig='';toast('تم إنشاء حساب المدير');await startSync();render()}
  catch(e){msg.textContent=e.message||'تعذّر الإنشاء.'}}

/* ---------- التحليلات ---------- */
const MON=['جانفي','فيفري','مارس','أفريل','ماي','جوان','جويلية','أوت','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const MONS=['جان','فيف','مار','أفر','ماي','جوا','جوي','أوت','سبت','أكت','نوف','ديس'];
const CW=()=>Math.max(280,Math.min(680,document.documentElement.clientWidth-72));
const cmp=n=>{const a=Math.abs(n),t=a>=1e6?+(a/1e6).toFixed(1)+'M':a>=1e4?+(a/1e3).toFixed(a>=1e5?0:1)+'K':fmt(a);return (n<0?'−':'')+t};
const niceStep=raw=>{const p=Math.pow(10,Math.floor(Math.log10(raw||1))),f=raw/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p};
function niceRange(min,max){min=Math.min(0,min);max=Math.max(0,max);if(max===min)max=min+1;const st=niceStep((max-min)/4);return{lo:Math.floor(min/st)*st,hi:Math.ceil(max/st)*st,st}}
const tipA=t=>esc(t);
function analyticsData(Y){
  const rev=Array(12).fill(0),exp=Array(12).fill(0),fnd=Array(12).fill(0),mi=d=>(parseInt(String(d).slice(5,7),10)||1)-1;
  const L=DS().filter(s=>yearOf(s.date)===Y);
  L.forEach(s=>{const m=mi(s.date);rev[m]+=num(s.amount);fnd[m]+=soireeParts(s).fund});
  S.expenses.filter(x=>yearOf(x.date)===Y).forEach(x=>{exp[mi(x.date)]+=num(x.amount)});
  const paid=f=>S.grantpay.filter(p=>p.paid&&f(num(p.year))).reduce((a,p)=>a+num(p.amount),0);
  const carry=DS().filter(s=>yearOf(s.date)<Y).reduce((a,s)=>a+soireeParts(s).fund,0)-S.expenses.filter(x=>yearOf(x.date)<Y).reduce((a,x)=>a+num(x.amount),0)-paid(y=>y<Y);
  const now=new Date(),lastM=Y===now.getFullYear()?now.getMonth():Y>now.getFullYear()?-1:11;
  const cum=[];let c=carry;for(let m=0;m<12;m++){c+=fnd[m]-exp[m]-(m===11?paid(y=>y===Y):0);cum.push(r2(c))}
  return{L,rev,exp,fnd,cum,lastM,carry:r2(carry)}}
function colChart(labels,series,tipFn){
  const W=CW(),H=240,L=46,R=6,T=14,B=28,iw=W-L-R,ih=H-T-B,n=labels.length;
  const rg=niceRange(0,Math.max(1,...series.flatMap(s=>s.values))),y=v=>T+ih-(v-rg.lo)/(rg.hi-rg.lo)*ih;
  const gw=iw/n,k=series.length,bw=Math.max(3,Math.min(16,(gw-6)/k-2));let g='';
  for(let i=0;rg.lo+i*rg.st<=rg.hi+1e-9;i++){const t=rg.lo+i*rg.st;g+=`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${L-6}" y="${y(t)+3.5}" text-anchor="end" class="ax">${cmp(t)}</text>`}
  labels.forEach((lb,i)=>{const cx=L+gw*(i+.5);
    series.forEach((s,j)=>{const h=Math.max(0,y(0)-y(s.values[i])),x=cx+(j-(k-1)/2)*(bw+2)-bw/2,r=Math.min(4,bw/2,h);
      if(h>.5)g+=`<path d="M${x},${y(0)}V${y(0)-h+r}a${r},${r} 0 0 1 ${r},-${r}h${bw-2*r}a${r},${r} 0 0 1 ${r},${r}V${y(0)}Z" fill="${s.color}"/>`});
    g+=`<text x="${cx}" y="${H-9}" text-anchor="middle" class="ax">${gw<26?i+1:esc(lb)}</text>`;
    g+=`<rect x="${L+gw*i}" y="${T}" width="${gw}" height="${ih}" fill="transparent" data-tip="${tipA(tipFn(i))}"/>`});
  return`<svg class="svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="رسم بياني بالأعمدة">${g}</svg>`}
function lineChart(xs,ys,xl,color,tipFn){
  if(ys.length<2)return'<div class="note">لا بيانات كافية لرسم المنحنى بعد.</div>';
  const W=CW(),H=220,L=46,R=16,T=18,B=28,iw=W-L-R,ih=H-T-B;
  const rg=niceRange(Math.min(...ys),Math.max(...ys)),y=v=>T+ih-(v-rg.lo)/(rg.hi-rg.lo)*ih,x=p=>L+p*iw;let g='';
  for(let i=0;rg.lo+i*rg.st<=rg.hi+1e-9;i++){const t=rg.lo+i*rg.st;g+=`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" stroke="${Math.abs(t)<1e-9?'var(--muted)':'var(--line)'}"/><text x="${L-6}" y="${y(t)+3.5}" text-anchor="end" class="ax">${cmp(t)}</text>`}
  const pts=ys.map((v,i)=>`${i?'L':'M'}${x(xs[i]).toFixed(1)},${y(v).toFixed(1)}`).join('');
  g+=`<path d="${pts}L${x(xs[xs.length-1])},${y(0)}L${x(xs[0])},${y(0)}Z" fill="${color}" opacity=".1"/><path d="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ex=x(xs[xs.length-1]),ey=y(ys[ys.length-1]);
  g+=`<circle cx="${ex}" cy="${ey}" r="4.5" fill="${color}" stroke="var(--surface)" stroke-width="2"/><text x="${ex}" y="${ey-10}" text-anchor="end" class="ax" style="fill:var(--ink);font-weight:600">${cmp(ys[ys.length-1])}</text>`;
  xl.forEach(l=>{g+=`<text x="${x(l.p)}" y="${H-9}" text-anchor="${l.a||'middle'}" class="ax">${esc(l.t)}</text>`});
  ys.forEach((v,i)=>{const a=i?(x(xs[i-1])+x(xs[i]))/2:L,b=i<ys.length-1?(x(xs[i])+x(xs[i+1]))/2:W-R;g+=`<rect x="${a}" y="${T}" width="${Math.max(2,b-a)}" height="${ih}" fill="transparent" data-tip="${tipA(tipFn(i))}"/>`});
  return`<svg class="svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="رسم بياني خطي">${g}</svg>`}
const hBars=(rows,color,max)=>{if(!rows.length)return'<div class="note">لا بيانات لهذه السنة بعد.</div>';const m=max||Math.max(...rows.map(r=>r.v),1);
  return`<div class="hb">${rows.map(r=>`<div class="hbr" data-tip="${tipA(r.name+': '+r.tip)}"><span class="hbn">${esc(r.name)}</span><span class="hbt"><i style="width:${r.v>0?Math.max(1.5,r.v/m*74):0}%;background:${color}"></i><b class="num">${r.txt}</b></span></div>`).join('')}</div>`};
const segBar=(parts)=>{const tot=parts.reduce((a,p)=>a+p.v,0);if(!tot)return'<div class="note">لا بيانات لهذه السنة بعد.</div>';
  return`<div class="seg100" style="height:28px">${parts.filter(p=>p.v>0).map(p=>`<div style="flex:${p.v} 0 0;background:${p.c};color:${p.t||'#fff'}" data-tip="${tipA(p.n+': '+p.tip)}">${p.v/tot>=.13?`<b class="num">${p.lab}</b>`:''}</div>`).join('')}</div>`};
const legendH=l=>`<div class="legend">${l.map(x=>`<span><i style="background:${x.c}"></i>${esc(x.n)}</span>`).join('')}</div>`;
const tblH=(cols,rows)=>`<div class="tablewrap"><table><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${cols.length}">لا بيانات</td></tr>`}</tbody></table></div>`;
const chartCard=(title,sub,legend,body,cols,rows)=>`<section class="panel chart"><header><div><h3>${title}</h3>${sub?`<br><small>${sub}</small>`:''}</div>${legend?legendH(legend):''}</header><div class="body">${body}</div><details class="tbl"><summary>عرض كجدول</summary>${tblH(cols,rows)}</details></section>`;
function vAnalytics(){
  const Y=year,D=analyticsData(Y),st=attStats(Y),tot=memberSoireeTotals(Y),gross=D.rev.reduce((a,b)=>a+b,0),fundY=D.fnd.reduce((a,b)=>a+b,0),n=D.L.length;
  const best=D.rev.indexOf(Math.max(...D.rev)),loc=D.L.filter(s=>s.kind!=='travel').length,trv=n-loc;
  const rates=st.rows.filter(r=>r.rate!=null).map(r=>r.rate),avgRate=rates.length?rates.reduce((a,b)=>a+b,0)/rates.length:null;
  const lateMin=st.rows.reduce((a,r)=>a+r.mins,0),lateCnt=st.rows.reduce((a,r)=>a+r.late,0);
  const tiles=[['متوسط ثمن السهرة',n?money(gross/n):'—','var(--k1)',n+' سهرة'],['حصة الصندوق من الإيراد',gross?`<bdi class="num">${fmt(fundY/gross*100)}٪</bdi>`:'—','var(--k3)',gross?'يعادل '+fmt(fundY)+' د.ج':''],
    ['أفضل شهر',gross>0?MON[best]:'—','var(--k4)',gross>0?fmt(D.rev[best])+' د.ج':''],['معدل الالتزام',avgRate==null?'—':`<bdi class="num">${fmt(avgRate)}٪</bdi>`,'var(--k2)',st.evs.length+' حصة مسجَّلة'],
    ['مجموع دقائق التأخر',`<bdi class="num">${fmt(lateMin)}</bdi> <small>دقيقة</small>`,'var(--k5)',lateCnt+' حالة تأخر'],['متوسط التأخر',lateCnt?`<bdi class="num">${fmt(lateMin/lateCnt)}</bdi> <small>دقيقة</small>`:'—','var(--k6)','للحالة الواحدة']];
  const ms=MON.map((m,i)=>[m,fmt(D.rev[i]),fmt(D.exp[i]),fmt(D.cum[i])]);
  const c1=chartCard('الإيرادات والمصاريف شهريًا',String(Y),[{n:'الإيرادات',c:'var(--s1)'},{n:'المصاريف',c:'var(--s2)'}],
    colChart(MONS,[{color:'var(--s1)',values:D.rev},{color:'var(--s2)',values:D.exp}],i=>`${MON[i]}\nالإيرادات: ${fmt(D.rev[i])} د.ج\nالمصاريف: ${fmt(D.exp[i])} د.ج`),['الشهر','الإيرادات','المصاريف','رصيد الصندوق'],ms);
  const m1=D.lastM,cumY=D.cum.slice(0,m1+1);
  const c2=chartCard('تطور صندوق الجمعية','رصيد نهاية كل شهر، يبدأ مما رُحِّل من السنوات السابقة ('+fmt(D.carry)+' د.ج)',null,
    lineChart(cumY.map((_,i)=>i/11),cumY,MONS.map((t,i)=>({p:i/11,t:CW()<420&&i%2?'':t})).slice(0,12),'var(--s3)',i=>`${MON[i]}\nالصندوق: ${fmt(cumY[i])} د.ج`),['الشهر','رصيد الصندوق'],cumY.map((v,i)=>[MON[i],fmt(v)]));
  const net=gross-fundY,c3=chartCard('أين يذهب ثمن السهرات؟',String(Y),[{n:'حصص الأعضاء',c:'var(--s1)'},{n:'صندوق الجمعية',c:'var(--s3)'}],
    segBar([{n:'حصص الأعضاء',v:net,c:'var(--s1)',lab:fmt(gross?net/gross*100:0)+'٪',tip:fmt(net)+' د.ج'},{n:'صندوق الجمعية',v:fundY,c:'var(--s3)',t:'#0b0b0b',lab:fmt(gross?fundY/gross*100:0)+'٪',tip:fmt(fundY)+' د.ج'}])+`<p class="hint" style="margin:12px 0 0">إجمالي الثمن ${fmt(gross)} د.ج.</p>`,
    ['الجهة','المبلغ','النسبة ٪'],[['حصص الأعضاء',fmt(net),fmt(gross?net/gross*100:0)],['صندوق الجمعية',fmt(fundY),fmt(gross?fundY/gross*100:0)]]);
  const ex=Object.entries(CATS).map(([k,l])=>({name:l,v:S.expenses.filter(x=>yearOf(x.date)===Y&&x.cat===k).reduce((a,x)=>a+num(x.amount),0)})).sort((a,b)=>b.v-a.v).map(r=>({...r,txt:fmt(r.v),tip:fmt(r.v)+' د.ج'}));
  const c4=chartCard('المصاريف حسب الفئة',String(Y),null,hBars(ex.filter(r=>r.v>0),'var(--s2)'),['الفئة','المبلغ'],ex.map(r=>[r.name,r.txt]));
  const me=Object.entries(tot).map(([k,x])=>({name:memName(k),v:x.sum,txt:fmt(x.sum),tip:fmt(x.sum)+' د.ج في '+x.n+' سهرة'})).sort((a,b)=>b.v-a.v);
  const c5=chartCard('ما استحقه كل عضو من السهرات',String(Y),null,hBars(me,'var(--s7)'),['العضو','المجموع'],me.map(r=>[r.name,r.txt]));
  const ra=st.rows.filter(r=>r.rate!=null).map(r=>({name:r.m.name,v:r.rate,txt:fmt(r.rate)+'٪',tip:fmt(r.rate)+'٪ التزام'+(r.rate<thOf(year)?' (دون الحد الأدنى)':'')})).sort((a,b)=>b.v-a.v);
  const c6=chartCard('الالتزام بالحضور لكل عضو',`الحد الأدنى للمنحة ${fmt(thOf(year))}٪`,null,hBars(ra,'var(--s3)',100),['العضو','الالتزام ٪'],ra.map(r=>[r.name,fmt(r.v)]));
  const SC={present:['var(--s3)','#0b0b0b'],late:['var(--s4)','#0b0b0b'],excused:['var(--s1)','#fff'],absent:['var(--s8)','#fff']};
  const kr=Object.entries(KINDS).map(([k,l])=>{const c={present:0,late:0,excused:0,absent:0};st.rows.forEach(r=>{for(const q in c)c[q]+=r.by[k][q]});return{k,l,c,t:Object.values(c).reduce((a,b)=>a+b,0)}}).filter(r=>r.t>0);
  const c7=chartCard('حالات الحضور حسب نوع الحصة',String(Y),Object.entries(STAT).map(([k,l])=>({n:l,c:SC[k][0]})),
    kr.length?kr.map(r=>`<div class="kindrow"><div class="kn">${r.l} <small>${r.t} تسجيل</small></div>${segBar(Object.entries(STAT).map(([k,l])=>({n:l,v:r.c[k],c:SC[k][0],t:SC[k][1],lab:String(r.c[k]),tip:r.c[k]+' من '+r.t})))}</div>`).join(''):'<div class="note">لا حصص مسجَّلة لهذه السنة بعد.</div>',
    ['النوع',...Object.values(STAT)],kr.map(r=>[r.l,...Object.keys(STAT).map(k=>String(r.c[k]))]));
  const la=st.rows.filter(r=>r.mins>0).map(r=>({name:r.m.name,v:r.mins,txt:r.mins+' د',tip:r.mins+' دقيقة في '+r.late+' مرة'})).sort((a,b)=>b.v-a.v);
  const c8=chartCard('دقائق التأخر لكل عضو',String(Y),null,hBars(la,'var(--s2)'),['العضو','الدقائق'],la.map(r=>[r.name,String(r.v)]));
  const BL=bankLedger().list,t0=BL.length?new Date(BL[0].date).getTime():0,t1=BL.length?new Date(BL[BL.length-1].date).getTime():0;
  const bx=BL.map((t,i)=>t1>t0?(new Date(t.date).getTime()-t0)/(t1-t0):i/Math.max(1,BL.length-1));
  const c9=chartCard('الرصيد البنكي عبر الزمن','كل الحركات',null,lineChart(bx,BL.map(t=>t.bal),BL.length?[{p:0,t:fdate(BL[0].date),a:'start'},{p:1,t:fdate(BL[BL.length-1].date),a:'end'}]:[],'var(--s1)',i=>`${fdate(BL[i].date)}\n${BL[i].note||''}\nالرصيد: ${fmt(BL[i].bal)} د.ج`),['التاريخ','البيان','الرصيد'],BL.map(t=>[fdate(t.date),t.note||'',fmt(t.bal)]));
  return`<div class="bar-row"><p>قراءات السنة المختارة (${Y}) في أرقام ورسوم. مرّر المؤشر فوق أي عمود أو شريط لترى قيمته، وافتح «عرض كجدول» لأي رسم.</p><div class="rowact">${archBtn()}</div></div>
  <div class="kpis">${tiles.map(t=>`<div class="kpi" style="--k:${t[2]}"><div class="l">${t[0]}</div><div class="v" style="font-size:21px">${t[1]}</div><div class="s">${t[3]}</div></div>`).join('')}</div>
  <div class="charts">${c1}${c2}${c3}${c4}${c5}${c6}${c7}${c8}${c9}</div>`}

/* ---------- الأرشيف ---------- */
function isoOf(ms){const d=new Date(num(ms));d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
function monthKeys(a,b){const r=[];let y=+a.slice(0,4),m=+a.slice(5,7);const ey=+b.slice(0,4),em=+b.slice(5,7);while(y<ey||(y===ey&&m<=em)){r.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++}}return r}
function snapshot(t,R){
  const Y=year,inR=d=>R?(d>=R.from&&d<=R.to):yearOf(d)===Y,n=v=>fmt(v),sec=[],f0=R&&R.from,t0=R&&R.to;
  const yrs=R?monthKeys(R.from,R.to).map(k=>+k.slice(0,4)).filter((y,i,a)=>a.indexOf(y)===i):[Y];
  if(t==='soirees'){const l=DS().filter(s=>inR(s.date)).sort(byDateDesc);
    sec.push({h:'السهرات',cols:['التاريخ','العنوان','المكان','النوع','الثمن','الباقي لصندوق الجمعية','الموزَّع على الأعضاء','صاحب السهرة','هاتفه','دفع صاحب السهرة','المدفوع','المتبقي عليه'],rows:l.map(s=>{const p=soireeParts(s);return[fdate(s.date),s.title,s.venue||'',KINDS[s.kind]||'',n(s.amount),n(p.fund),n(p.net),s.hn||'',s.hp||'',hostSt(s)[1],s.hostPaid==null?'':n(num(s.hostPaid)),s.hostPaid==null?'':n(Math.max(0,num(s.amount)-num(s.hostPaid)))]})});
    sec.push({h:'تفصيل الحصص',cols:['السهرة','التاريخ','العضو','المبلغ','النسبة من الثمن ٪','استلم الأجر'],rows:l.flatMap(s=>Object.keys(s.dist||s.amts||{}).map(k=>[s.title,fdate(s.date),memName(k),n(memberAmt(s,k)),n(num(s.amount)?memberAmt(s,k)/num(s.amount)*100:0),(s.mpaid||{})[k]?'نعم':'لا']))});
    sec.push({h:'مجموع كل عضو',cols:['العضو','عدد السهرات','المجموع'],rows:Object.entries(memberSoireeTotals(Y,f0,t0)).map(([k,x])=>[memName(k),String(x.n),n(x.sum)])})}
  if(t==='soirees'){const o=S.soirees.filter(x=>stOf(x)!=='done'&&inR(x.date)).sort(byDateDesc);
    sec.push({h:'الطلبات والمواعيد',cols:['التاريخ','الساعة','العنوان','النوع','الإيقاع','المكان','صاحب السهرة','هاتفه','الحالة','الأعضاء المسنَدون'],rows:o.map(x=>[fdate(x.date),x.time||'',x.title,KINDS[x.kind]||'',STYLE[x.style]||'',x.venue||'',x.hn||'',x.hp||'',STSO[stOf(x)],planNames(x).map(memName).join('، ')])})}
  if(t==='expenses'){const l=S.expenses.filter(x=>inR(x.date)).sort(byDateDesc);
    sec.push({h:'المصاريف',cols:['التاريخ','البيان','الفئة','المستلم','المنفذ','المبلغ','ملاحظة'],rows:l.map(x=>[fdate(x.date),x.title,CATS[x.cat]||'',x.rcp||'',x.exe||'',n(x.amount),x.note||''])});
    sec.push({h:'المجاميع حسب الفئة',cols:['الفئة','المجموع'],rows:Object.entries(CATS).map(([k,lb])=>[lb,n(l.filter(x=>x.cat===k).reduce((a,x)=>a+num(x.amount),0))])})}
  if(t==='grant'){yrs.forEach(y=>{const g=grantRows(y),cf=cfg(),paid=id=>S.grantpay.some(p=>p.id===y+'_'+id&&p.paid);
    sec.push({h:'منحة '+y,cols:['المبلغ الإجمالي','الحصة الأساسية','الحد الأدنى للالتزام'],rows:[[n(g.pool),n(g.base),n(g.th)+'٪']]});
    sec.push({h:'حصص الأعضاء '+y,cols:['العضو','الالتزام ٪','النقاط','المنحة','الصرف'],rows:g.rows.map(r=>[r.m.name,r.rate==null?'—':n(r.rate),n(r.pts)+' / '+n(r.max),n(r.amount),r.amount?(paid(r.m.id)?'مصروفة':'لم تُصرف'):'—'])})})}
  if(t==='bank'){const L=bankLedger(),list=R?L.list.filter(x=>inR(x.date)):L.list,before=R?L.list.filter(x=>x.date<R.from):[];
    sec.push({h:R?'كشف الحساب':'كشف الحساب (كل السنوات)',cols:['التاريخ','البيان','دفعة','سحب','الرصيد'],rows:list.map(x=>[fdate(x.date),x.note||'',x.type==='deposit'?n(x.amount):'',x.type==='withdraw'?n(x.amount):'',n(x.bal)])});
    sec.push({h:'الأرصدة',cols:['البند','المبلغ'],rows:R?[['الرصيد في بداية المدى',n(before.length?before[before.length-1].bal:0)],['الرصيد في نهاية المدى',n(list.length?list[list.length-1].bal:(before.length?before[before.length-1].bal:0))]]:[['الرصيد الحالي',n(L.balance)]]})}
  if(t==='attendance'){const st=attStats(Y,f0,t0),k3=(r,k)=>{const b=r.by[k];return b.total?(b.present+b.late)+'/'+b.total:'—'};
    sec.push({h:'ملخص الالتزام',cols:['العضو','الصنف','تدريبات','تربصات','حفلات محلية','حفلات سفرية','مرات التأخر','دقائق التأخر','غياب','بعذر','الالتزام ٪'],rows:st.rows.map(r=>[r.m.name,CATM[r.m.cat||'primary'],k3(r,'rehearsal'),k3(r,'camp'),k3(r,'local'),k3(r,'travel'),String(r.late),String(r.mins),String(r.absent),String(r.excused),r.rate==null?'—':n(r.rate)])});
    const am={},mm={};for(const a of S.att){am[a.id]=a.status;mm[a.id]=num(a.mins)}
    const evs=[...st.evs].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    sec.push({h:'سجل الحصص',cols:['العضو',...evs.map(e=>e.title+' ('+fdate(e.date)+')')],rows:st.rows.map(r=>[r.m.name,...evs.map(e=>{const k=e.id+'_'+r.m.id,x=am[k]||(r.m.cat==='external'?'':'absent');return x?STAT[x]+(x==='late'&&mm[k]?' ('+mm[k]+' د)':''):'—'})])})}
  if(t==='analytics'){
    if(R){const ks=monthKeys(R.from,R.to);
      sec.push({h:'شهريًا',cols:['الشهر','الإيرادات','المصاريف','صافي الصندوق'],rows:ks.map(k=>{const L=DS().filter(s=>String(s.date).startsWith(k)&&inR(s.date)),rv=L.reduce((a,s)=>a+num(s.amount),0),fd=L.reduce((a,s)=>a+soireeParts(s).fund,0),ex=S.expenses.filter(x=>String(x.date).startsWith(k)&&inR(x.date)).reduce((a,x)=>a+num(x.amount),0);return[MON[+k.slice(5,7)-1]+' '+k.slice(0,4),n(rv),n(ex),n(fd-ex)]})})}
    else{const D=analyticsData(Y);sec.push({h:'شهريًا',cols:['الشهر','الإيرادات','المصاريف','رصيد الصندوق'],rows:MON.map((m,i)=>[m,n(D.rev[i]),n(D.exp[i]),n(D.cum[i])])})}
    const st=attStats(Y,f0,t0),tot=memberSoireeTotals(Y,f0,t0);
    sec.push({h:'الأعضاء',cols:['العضو','مستحقات السهرات','الالتزام ٪','دقائق التأخر'],rows:st.rows.map(r=>[r.m.name,n((tot[r.m.id]||{sum:0}).sum),r.rate==null?'—':n(r.rate),String(r.mins)])})}
  if(t==='camp'){const cl=[...S.camps].filter(c=>!R||(String(c.end||c.start)>=R.from&&String(c.start)<=R.to)).sort((a,b)=>String(a.start).localeCompare(String(b.start))),pc=c=>Object.keys(c.ppl||{}).filter(k=>c.ppl[k]).length,dn=(c,d)=>d===''||d==null?'عام':'اليوم '+(+d+1)+' — '+cDayLbl(c,+d);
    sec.push({h:'التربصات',cols:['التربص','من','إلى','عدد الأيام','المكان','المشرف العام','المشاركون','ملاحظات'],rows:cl.map(c=>[c.title,fdate(c.start),fdate(c.end||c.start),String(cDays(c)),c.place||'',cMem(c.lead),String(pc(c)),c.note||''])});
    sec.push({h:'البرنامج العام',cols:['التربص','اليوم','من','إلى','النوع','الفقرة','ملاحظة'],rows:cl.flatMap(c=>[...(c.items||[])].sort((a,b)=>(+a.d-+b.d)||cSort(a,b)).map(x=>[c.title,dn(c,x.d),x.time||'',x.end||'',(CAMP_T[x.type]||CAMP_T.other)[0],x.title,x.note||'']))});
    sec.push({h:'الأناشيد المقترحة',cols:['التربص','النشيد','اليوم','ملاحظة','مراجَع'],rows:cl.flatMap(c=>(c.songs||[]).map(x=>[c.title,x.title,dn(c,x.d),x.note||'',x.done?'نعم':'لا']))});
    sec.push({h:'المهام والمسؤولون',cols:['التربص','المهمة','المسؤول','الموعد','ملاحظة','أُنجزت'],rows:cl.flatMap(c=>(c.tasks||[]).map(k=>[c.title,k.title,cMem(k.mid)||'بلا مسؤول',dn(c,k.d)+(k.time?' '+k.time:''),k.note||'',k.done?'نعم':'لا']))})}
  if(t==='repertoire')sec.push({h:'المحفوظات',cols:['العنوان','الشاعر/المؤلف','المؤدّي','الملحّن','النوع','نوع الإيقاع','المقام','الريتم','المدة (د)','المستوى','رابط','ملاحظات','الكلمات'],rows:S.repertoire.map(r=>[r.title,r.poet||'',r.by||'',r.comp||'',STYLE[r.style]||'',r.rtype||'',r.maqam||'',r.tempo||'',r.dur||'',REPL[r.level]||'',r.link||'',r.note||'',r.lyrics||''])});
  if(t==='gear'){const act=S.gear.filter(g=>!g.trash),tr=S.gear.filter(g=>g.trash);sec.push({h:'العتاد والعُهَد',cols:['القطعة','الفئة','العدد','الحالة','أجل الإصلاح','بعهدة','ملاحظات'],rows:act.map(g=>[g.name,GCAT[g.cat]||'',g.qty||'',GCOND[g.cond]||'',g.cond==='repair'?fdate(g.rdue):'',g.holder||'',g.note||''])});if(tr.length)sec.push({h:'سلة مهملات العتاد',cols:['القطعة','الفئة','العدد','تاريخ الإلقاء','ملاحظات'],rows:tr.map(g=>[g.name,GCAT[g.cat]||'',g.qty||'',g.trashAt?fdate(isoOf(g.trashAt)):'',g.note||''])})}
  if(t==='meetings'){const l=S.meetings.filter(x=>inR(x.date)).sort(byDateDesc);
    sec.push({h:'جلسات المكتب',cols:['التاريخ','بداية الجلسة','نهاية الجلسة','المكان','العنوان','الحاضرون','المحاور والقرارات','مجريات عامة','قرارات عامة'],rows:l.map(x=>[fdate(x.date),x.time||'',x.tend||'',x.place||'',x.title||'',Object.keys(x.att||{}).filter(k=>x.att[k]).map(memName).join('، '),(x.items||[]).map(i=>(i.t||'')+(i.n?' | '+i.n:'')+(i.d?' ⇐ '+i.d:'')).join('\n'),x.proc||'',x.decisions||''])});
    sec.push({h:'المهام والمتابعة',cols:['المهمة','المسؤول','الموعد','الحالة'],rows:S.tasks.map(k=>[k.title,k.owner?memName(k.owner):'',fdate(k.due),k.done?'منجزة':'مفتوحة'])})}
  if(t==='forms'){const l=S.hreq.filter(r=>inR(isoOf(r.createdAt))).sort((a,b)=>num(b.createdAt)-num(a.createdAt));
    sec.push({h:'طلبات إحياء السهرات',cols:['المناسبة','المحتفى به','المنسق','الهاتف','علاقته بالمحتفى به','التاريخ','المكان','النوع','الحالة','عرف الجمعية عبر','ملاحظات','تاريخ الورود'],rows:l.map(r=>{const sv=r.sid?S.soirees.find(x=>x.id===r.sid):null;return[hreqTitle(r),r.hon||'',r.name||'',r.phone||'',r.rel||'',fdate(r.date),r.venue||'',STYLE[r.style]||'',(HREQ_ST[r.st||'new']||HREQ_ST.new)[0]+(sv?' — '+(STSO[stOf(sv)]||''):''),[...(r.how||[]).filter(x=>x!=='أخرى'),...(r.how||[]).includes('أخرى')?[r.howx||'أخرى']:[]].join('، '),r.msg||'',stamp(r.createdAt)]})});
    sec.push({h:'روابط أصحاب السهرات',cols:['الاسم','الهاتف','الحالة','عدد الطلبات'],rows:S.hosts.map(h=>[h.name,h.phone||'',h.active===false?'موقوف':'نشط',String(S.hreq.filter(r=>r.hostId===h.id).length)])})}
  if(t==='members'){sec.push({h:'أعضاء الفرقة',cols:['الاسم','الصفة','الصنف','الوزن','الحالة'],rows:S.members.map(m=>[m.name,m.role||'',CATM[m.cat||'primary'],n(num(m.weight,1)),m.active===false?'معطَّل':'نشط'])})}
  if(t==='archive'){const l=S.archive.filter(a=>!R||(isoOf(a.savedAt)>=R.from&&isoOf(a.savedAt)<=R.to)).sort((a,b)=>num(b.savedAt)-num(a.savedAt));
    sec.push({h:'النسخ المحفوظة',cols:['العنوان','القسم','السنة','تاريخ الحفظ','حُفظت بواسطة'],rows:l.map(a=>[a.title,TABFULL[a.tab]||a.tab,String(a.year),stamp(a.savedAt),a.by||''])})}
  return{sections:sec}}
const ARCN={soirees:'سهرات',expenses:'مصاريف',pools:'سنوات منحة',grantpay:'صرف منح',bank:'عمليات بنكية',events:'حصص',att:'سجلات حضور',meetings:'جلسات',tasks:'مهام',repertoire:'أناشيد',gear:'قطع عتاد',camps:'تربصات'};
const inYear=c=>c.filter(x=>yearOf(x.date)===year);
function archScope(t){const o={};
  if(t==='soirees')o.soirees=inYear(S.soirees);
  else if(t==='expenses')o.expenses=inYear(S.expenses);
  else if(t==='grant'){o.pools=S.pools.filter(p=>String(p.id)===String(year));o.grantpay=S.grantpay.filter(p=>String(p.id).startsWith(year+'_'))}
  else if(t==='bank')o.bank=inYear(S.bank);
  else if(t==='attendance'){const ev=inYear(S.events),ids=new Set(ev.map(e=>e.id));o.events=ev;o.att=S.att.filter(x=>ids.has(x.eventId))}
  else if(t==='meetings'){o.meetings=inYear(S.meetings);o.tasks=[...S.tasks]}
  else if(t==='repertoire')o.repertoire=[...S.repertoire];
  else if(t==='gear')o.gear=[...S.gear];
  else if(t==='camp')o.camps=[...S.camps];
  for(const c of Object.keys(o))if(!o[c].length)delete o[c];
  return o}
const archSum=sc=>Object.entries(sc).map(([c,l])=>l.length+' '+(ARCN[c]||c)).join('، ');
function archiveModal(){
  const t=tab,sc=archScope(t),has=Object.keys(sc).length>0,canClear=has&&perms.del&&lvl(t)>=2,wide=['repertoire','gear','camp'].includes(t);
  openModal({title:'حفظ في الأرشيف — '+TABFULL[t],html:`${fld('عنوان النسخة','f_t','text',TABFULL[t]+' '+year+' — '+fdate(today()))}${fld('ملاحظة (اختياري)','f_n','text','')}
   <p class="hint">تُحفظ نسخة ثابتة من بيانات هذا القسم كما هي الآن، ويمكن استعادتها لاحقًا من الأرشيف.</p>
   ${has?`<div class="notice info">يشمل ${wide?'':'سنة '+year+': '}${esc(archSum(sc))}.</div>`:'<p class="hint">لا بيانات في هذا القسم لتُفرَّغ.</p>'}
   ${canClear?`<label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px"><input type="checkbox" id="f_clear" checked> <span>تفريغ محتوى هذا القسم بعد الحفظ (يعود كاملًا عند الاستعادة).${t==='bank'?'<br><small>تنبيه: تفريغ البنك يغيّر الرصيد المعروض حتى تستعيده.</small>':''}${t==='grant'?'<br><small>يُفرَّغ مبلغ المنحة وسجلات صرفها لهذه السنة.</small>':''}</span></label>`:(has?`<p class="hint">${t==='members'||t==='analytics'?'هذا القسم لا يُفرَّغ لارتباطه ببقية البيانات.':'لا تملك صلاحية الحذف اللازمة للتفريغ، فستُحفظ نسخة فقط.'}</p>`:'')}`,
  save:async()=>{if(!v('f_t'))return merr('اكتب عنوانًا للنسخة.');
    const clear=!!(canClear&&document.getElementById('f_clear')&&document.getElementById('f_clear').checked);
    const doc={tab:t,year,title:v('f_t'),note:v('f_n'),savedAt:Date.now(),by:curName(),...snapshot(t),raw:sc,cleared:clear};
    if(JSON.stringify(doc).length>380000)return merr('النسخة كبيرة جدًا للحفظ. جرّب حفظ سنة أقل بيانات.');
    const id=db.collection('archive').doc().id,ops=[['set','archive/'+id,doc]];
    if(clear)for(const[c,l]of Object.entries(sc))for(const x of l)ops.push(['delete',c+'/'+x.id]);
    if(ops.length>1400)return merr('عدد السجلات كبير جدًا للتفريغ دفعة واحدة.');
    merr('جارٍ الحفظ…');
    if(await wr(()=>db.batch(ops))){closeModal();toast(clear?'حُفظت النسخة وفُرِّغ القسم':'حُفظت النسخة في الأرشيف')}}})}
async function archRestore(a){
  const ops=[];for(const[c,l]of Object.entries(a.raw||{}))for(const x of l){const{id,...rest}=x;ops.push(['set',c+'/'+id,rest])}
  try{for(let i=0;i<ops.length;i+=300)await db.batch(ops.slice(i,i+300));await db.doc('archive/'+a.id).update({restoredAt:Date.now(),restoredBy:curName()});toast('استُعيدت المعلومات: '+archSum(a.raw))}catch(e){toast((e&&e.message)||'تعذّرت الاستعادة')}}
const isNum=c=>/^[\d.,\-−+٪%/ —]+$/.test(c)&&/\d/.test(c);
function secTable(sc){return`<h3 style="padding:14px 16px 0">${esc(sc.h)}</h3><div class="tablewrap"><table><thead><tr>${sc.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${sc.rows.map(r=>`<tr>${r.map(c=>`<td class="${isNum(String(c))?'num':''}">${esc(c)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${sc.cols.length}">لا بيانات</td></tr>`}</tbody></table></div>`}
const IOEXP=['soirees','expenses','grant','bank','attendance','camp','analytics','members','repertoire','gear','meetings','forms'];
function vIO(){
  const ex=flag('exp'),im=flag('imp');
  const rows=IOEXP.filter(t=>lvl(t)>=1).map(t=>{
    const canImp=im&&lvl(t)>=2&&IMPS[t];
    return`<tr><td><b>${esc((TABFULL[t]||t).split(' — ')[0])}</b></td><td class="io-b">${ex?`<button class="btn ghost sm" data-act="export" data-id="${t}">تصدير</button>`:'<small>—</small>'}</td><td class="io-b">${canImp?`<button class="btn ghost sm" data-act="import" data-id="${t}">استيراد</button>`:'<small>—</small>'}</td></tr>`}).join('');
  return`<div class="bar-row"><p>مكان واحد لتصدير بيانات الدفتر إلى Excel أو PDF، واستيراد صفوف من ملف Excel أو CSV. اختر القسم ثم الزر. الاستيراد يضيف صفوفًا جديدة فقط ولا يحذف شيئًا، ويُظهر لك ما سيُقبل وما سيُرفض قبل الحفظ.</p></div>
  <section class="card" style="padding:0"><div class="tablewrap"><table><thead><tr><th>القسم</th><th>تصدير</th><th>استيراد</th></tr></thead><tbody>${rows}</tbody></table></div></section>
  ${perms.admin?`<section class="card"><h3 style="margin-top:0">استعادة نسخة احتياطية</h3><p class="hint">اختر ملف النسخة الذي نزّلته سابقًا (JSON). يعيد الأعضاء والسهرات والمصاريف وغيرها. الحسابات والمحادثات لا تدخل في النسخة وتُنشأ من جديد.</p><input type="file" id="rs_file" accept=".json,application/json" hidden><button class="btn" data-act="restorepick">استعادة من ملف</button></section>`:''}
  ${perms.admin?`<section class="card"><h3 style="margin-top:0">نسخة احتياطية كاملة</h3><p class="hint">تنزيل كل بيانات الدفتر (الأعضاء، السهرات، الحضور، المصاريف، التربصات، الخرجات…) في ملف واحد تحتفظ به، دون الرموز السرية والمحادثات. يأخذ الخادم أيضًا نسخة أسبوعية تلقائيًا. ${bakInfo()}</p><button class="btn" data-act="bakdl">تنزيل نسخة احتياطية</button></section>`:''}`}
function vArchive(){
  const list=S.archive.filter(a=>archFilter==='all'||a.tab===archFilter).sort((a,b)=>num(b.savedAt)-num(a.savedAt));
  const doms=TABS.map(t=>t[0]).filter(k=>list.some(a=>a.tab===k));
  const card=a=>`<article class="soiree"><details><summary style="padding:14px 16px;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center"><b>${esc(a.title)}</b><span class="chip num">${esc(a.year)}</span>${a.cleared?'<span class="chip warn">فُرِّغ القسم</span>':''}${a.restoredAt?'<span class="chip good">استُعيدت</span>':''}<small class="num">${stamp(a.savedAt)}</small><small>${a.by?esc(a.by):''}</small></summary>
   ${a.note?`<div class="body" style="padding-top:0"><small>${esc(a.note)}</small></div>`:''}${a.raw?`<div class="body" style="padding-top:0"><small>المحتوى: ${esc(archSum(a.raw)||'—')}</small></div>`:''}${(a.sections||[]).map(secTable).join('')}
   <div class="body"><div class="rowact">${lvl(a.tab)>=2&&a.raw&&Object.keys(a.raw).length?`<button class="btn" data-act="archrestore" data-id="${a.id}">استعادة هذه المعلومات</button>`:(a.raw?'':'<small>نسخة قديمة بلا إمكانية استعادة.</small>')}${perms.edit&&perms.del?`<button class="btn danger sm" data-act="del" data-c="archive" data-id="${a.id}">حذف النسخة</button>`:''}</div></div></details></article>`;
  return`<div class="bar-row"><p>نسخ محفوظة مصنَّفة حسب مجالات الدفتر. اضغط «حفظ في الأرشيف» داخل أي قسم لحفظ نسخة وتفريغه، وتعود المعلومات بزر «استعادة».</p>
  <div class="field" style="flex-direction:row;align-items:center"><label for="archf">المجال</label><select id="archf" data-act="archf"><option value="all">الكل</option>${TABS.filter(t=>!['archive','settings','whatsapp'].includes(t[0])).map(([k])=>`<option value="${k}" ${archFilter===k?'selected':''}>${TABFULL[k]}</option>`).join('')}</select></div></div>
  ${doms.length?doms.map(k=>`<section style="margin-bottom:18px"><h2 style="font-size:17px;margin:0 0 8px;display:flex;gap:8px;align-items:center">${esc(TABFULL[k]||k)} <span class="chip">${list.filter(a=>a.tab===k).length}</span></h2><div class="cards">${list.filter(a=>a.tab===k).map(card).join('')}</div></section>`).join(''):'<section class="panel"><div class="empty"><b>الأرشيف فارغ</b>لم تُحفظ نسخ بعد.</div></section>'}`}

/* ---------- نوافذ ---------- */
let cur=null;
const fld=(label,id,type,val,extra='')=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(val)}" ${extra}></div>`;
const sel=(label,id,opts,val,extra='')=>`<div class="field"><label for="${id}">${label}</label><select id="${id}" ${extra}>${opts.map(([k,l])=>`<option value="${k}" ${k===val?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;
let cont=false;
function openModal({title,html,save,label='حفظ',onOpen}){
  const again=/^(إضافة|تسجيل)/.test(title)&&!/^إضافة (أناشيد من|مستخدم|جلسة)/.test(title);
  cur={save,html,onOpen,title};$('#modal').hidden=false;
  $('#modal').innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button class="btn ghost sm" data-act="mclose" aria-label="إغلاق">إغلاق</button></header><div class="mb">${html}</div><footer><button class="btn" id="msave" data-act="msave">${label}</button>${/^تصدير/.test(title)?'<button class="btn ghost" data-fxopen title="الخطوط والألوان والتنسيق">🎨 خيارات الإصدار</button>':''}${again?'<button class="btn ghost" id="msave2" data-act="msave2" title="يحفظ هذه العملية ويُبقي النافذة مفتوحة وفارغة لإدخال عملية جديدة">حفظ ومتابعة +</button>':''}<button class="btn ghost" data-act="mclose">إلغاء</button><div class="merr" id="merr"></div></footer></div>`;
  if(onOpen)onOpen();const f=$('#modal input,#modal select');if(f)f.focus()}
const closeModal=()=>{if(cont&&cur&&$('#modal .mb')){photoDraft=undefined;$('#modal .mb').innerHTML=cur.html;try{if(cur.onOpen)cur.onOpen()}catch(e){}merr('');toast('تم الحفظ \u2713 — أدخل العملية التالية');const f=$('#modal input:not([type=hidden]),#modal select');if(f)f.focus();const m=$('#modal .mb');if(m)m.scrollTop=0;return}cur=null;$('#modal').hidden=true;$('#modal').innerHTML='';if(typeof WIN!=='undefined'&&WIN)repaintWin()};
const merr=t=>{const e=$('#merr');if(e)e.textContent=t};
const v=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
const wr=async(fn)=>{try{await fn();return true}catch(e){const m=e&&e.code==='invalid_argument'?'ليس لديك صلاحية الكتابة هنا.':(e&&e.message)||'تعذّر الحفظ، حاول مرة أخرى.';merr(m);toast(m);return false}};

let photoDraft;
function memberModal(id){
  const m=S.members.find(x=>x.id===id)||{name:'',role:'',weight:1,active:true};photoDraft=undefined;
  openModal({title:id?'تعديل عضو':'إضافة عضو',html:`<div class="grid2">${nameFlds('f_',m,'',m.name)}${fld('الصفة (مثال: منشد، ضابط إيقاع)','f_role','text',m.role||'','list="rolel"')+'<datalist id="rolel"><option value="إعلامي"><option value="منشط"><option value="منشد"><option value="ضابط إيقاع"><option value="مايسترو إيقاع"></datalist>'}${fld('الوزن في التوزيع','f_w','number',num(m.weight,1),'min="0" step="any"')}${sel('الصنف في الفرقة','f_cat',Object.entries(CATM),m.cat||'primary')}${sel('الحالة','f_act',[['1','نشط'],['0','معطَّل']],m.active===false?'0':'1')}${perms.admin?sel('عضو في المكتب؟','f_off',[['0','لا'],['1','نعم — يطّلع على جلسات المكتب ويجريها']],m.office?'1':'0'):''}${sel('مهندس صوت؟','f_snd',[['0','لا'],['1','نعم — يظهر في قائمة مهندسي الصوت']],m.sound?'1':'0')}</div><h3 style="margin:14px 0 8px">المعلومات الشخصية</h3><div class="grid2">${fld('الهاتف','f_phone','tel',m.phone||'','dir="ltr"')}${fld('تاريخ الميلاد','f_birth','date',m.birth||'')}${fld('تاريخ الانضمام للفرقة','f_join','date',m.joined||'')}${fld('العنوان','f_addr','text',m.addr||'')}</div>${fld('ملاحظات','f_mnote','text',m.mnote||'')}<div class="field"><label for="f_photo">صورة العضو (اختيارية)</label><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><img id="photoprev" class="logoprev" alt="الصورة" ${m.photo?`src="${esc(m.photo)}"`:'hidden'}><input id="f_photo" type="file" accept="image/*"></div></div><p class="hint">الوزن ١ للجميع يعني قسمة متساوية. ارفع وزن من تريد أن تكون حصته أكبر.</p>`,
  save:async()=>{if(!nameGet('f_'))return merr('اكتب اسم العضو (الاسم أو اللقب على الأقل).');
    const d={...(m.id||id?{}:{}),name:nameGet('f_'),...nameParts('f_',''),sound:v('f_snd')==='1',office:perms.admin?v('f_off')==='1':!!m.office,role:v('f_role'),weight:num(v('f_w'),1),cat:v('f_cat'),active:v('f_act')==='1',phone:v('f_phone'),birth:v('f_birth'),joined:v('f_join'),addr:v('f_addr'),mnote:v('f_mnote'),photo:photoDraft!==undefined?photoDraft:(m.photo||'')};if(m.demo)d.demo=true;
    if(await wr(()=>db.doc('members/'+(id||db.collection('members').doc().id)).set(d)))closeModal()}})}

function memberRecord(m){
  const ev=Object.fromEntries(S.events.map(e=>[e.id,e])),dd=(a,b)=>String(b).localeCompare(String(a));
  const att=S.att.filter(a=>a.memberId===m.id&&ev[a.eventId]).map(a=>({e:ev[a.eventId],st:a.status,mins:num(a.mins),reason:a.reason||''})).sort((a,b)=>dd(a.e.date,b.e.date));
  const soi=DS().filter(x=>x.amts?x.amts[m.id]!==undefined:(x.dist||{})[m.id]!==undefined).map(x=>({s:x,amt:memberAmt(x,m.id)})).sort((a,b)=>dd(a.s.date,b.s.date));
  const yrs=[...new Set([...att.map(x=>yearOf(x.e.date)),...soi.map(x=>yearOf(x.s.date))])].filter(Boolean).sort((a,b)=>b-a);
  const per=yrs.map(y=>{const A=att.filter(x=>yearOf(x.e.date)===y),B=soi.filter(x=>yearOf(x.s.date)===y),c=k=>A.filter(x=>x.st===k).length,r=attStats(y).rows.find(x=>x.m.id===m.id);
    return{y,n:A.length,present:c('present'),late:c('late'),mins:A.filter(x=>x.st==='late').reduce((a,x)=>a+x.mins,0),excused:c('excused'),absent:c('absent'),rate:r&&r.rate!=null?r.rate:null,soi:B.length,sum:B.reduce((a,x)=>a+x.amt,0)}});
  const tot=per.reduce((a,x)=>({n:a.n+x.n,present:a.present+x.present,late:a.late+x.late,mins:a.mins+x.mins,excused:a.excused+x.excused,absent:a.absent+x.absent,soi:a.soi+x.soi,sum:a.sum+x.sum}),{n:0,present:0,late:0,mins:0,excused:0,absent:0,soi:0,sum:0});
  return{att,soi,per,tot}}
function memberSections(m){const R=memberRecord(m),n=x=>fmt(x);
  return[{h:'المعلومات الشخصية',cols:['الاسم','الصفة','الصنف','الهاتف','تاريخ الميلاد','تاريخ الانضمام','العنوان','ملاحظات'],rows:[[m.name,m.role||'',CATM[m.cat||'primary'],m.phone||'',fdate(m.birth),fdate(m.joined),m.addr||'',m.mnote||'']]},
  {h:'الملخص السنوي',cols:['السنة','عدد الحصص','حضور','تأخر','دقائق التأخر','غياب بعذر','غياب','الالتزام ٪','عدد السهرات','مجموع السهرات'],rows:R.per.map(x=>[String(x.y),String(x.n),String(x.present),String(x.late),String(x.mins),String(x.excused),String(x.absent),x.rate==null?'—':n(x.rate),String(x.soi),n(x.sum)])},
  {h:'سجل الحصص والحفلات',cols:['التاريخ','الحصة','النوع','الحالة','دقائق التأخر','العذر'],rows:R.att.map(x=>[fdate(x.e.date),x.e.title,KINDS[x.e.kind]||'',STAT[x.st]||x.st,x.st==='late'&&x.mins?String(x.mins):'',x.reason||''])},
  {h:'المشاركة في السهرات',cols:['التاريخ','السهرة','النوع','المبلغ'],rows:R.soi.map(x=>[fdate(x.s.date),x.s.title,KINDS[x.s.kind]||'',n(x.amt)])}]}
function mcardModal(id){
  const m=S.members.find(x=>x.id===id);if(!m)return;const R=memberRecord(m),T=R.tot,info=(l,v)=>`<div class="field"><label>${l}</label><div style="font-weight:600">${v?esc(v):'—'}</div></div>`;
  const chip=(k,t,c)=>`<span class="chip ${c}">${t}: <b class="num">${k}</b></span>`;
  openModal({title:'بطاقة العضو: '+m.name,label:'تصدير السجل (Excel)',html:`
   <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:10px">${m.photo?`<img class="logoprev" style="width:84px;height:84px" src="${esc(m.photo)}" alt="">`:`<div class="logoprev" style="width:84px;height:84px;display:grid;place-items:center;font-size:34px;font-family:var(--f-display);color:var(--accent)">${esc(String(m.name).charAt(0))}</div>`}
    <div><h2 style="margin:0 0 4px">${esc(m.name)}</h2><span class="chip ${m.cat==='external'?'warn':m.cat==='secondary'?'':'local'}">${CATM[m.cat||'primary']}</span> ${m.active===false?'<span class="chip">معطَّل</span>':'<span class="chip good">نشط</span>'}</div></div>
   <div class="grid2">${info('الصفة',m.role)}${info('الهاتف',m.phone)}${info('تاريخ الميلاد',fdate(m.birth))}${info('تاريخ الانضمام',fdate(m.joined))}${info('العنوان',m.addr)}${info('ملاحظات',m.mnote)}</div>
   <h3 style="margin:14px 0 8px">خلاصة السجل (كل السنوات)</h3>
   <div class="rowact">${chip(T.n,'الحصص المسجّلة','')}${chip(T.present,'حضور','good')}${chip(T.late,'تأخر','warn')}${chip(T.mins,'دقائق التأخر','warn')}${chip(T.excused,'غياب بعذر','')}${chip(T.absent,'غياب','bad')}${chip(T.soi,'سهرات','local')}</div>
   <p style="margin:8px 0 0">مجموع ما نالَه من السهرات: ${money(T.sum)}</p>
   <h3 style="margin:14px 0 8px">الملخص السنوي</h3>
   ${R.per.length?`<div class="tablewrap"><table><thead><tr><th>السنة</th><th class="r">حصص</th><th class="r">حضور</th><th class="r">تأخر</th><th class="r">دقائق</th><th class="r">بعذر</th><th class="r">غياب</th><th class="r">الالتزام</th><th class="r">سهرات</th><th class="r">المجموع</th></tr></thead><tbody>${R.per.map(x=>`<tr><td class="num">${x.y}</td><td class="r num">${x.n}</td><td class="r num">${x.present}</td><td class="r num">${x.late}</td><td class="r num">${x.mins}</td><td class="r num">${x.excused}</td><td class="r num">${x.absent}</td><td class="r num">${x.rate==null?'—':fmt(x.rate)+'٪'}</td><td class="r num">${x.soi}</td><td class="r num">${fmt(x.sum)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="hint">لا سجل بعد.</p>'}
   <h3 style="margin:14px 0 8px">سجل الحصص والحفلات</h3>
   ${R.att.length?`<div class="tablewrap" style="max-height:240px;overflow:auto"><table><thead><tr><th>التاريخ</th><th>الحصة</th><th>النوع</th><th>الحالة</th></tr></thead><tbody>${R.att.map(x=>`<tr><td class="num">${fdate(x.e.date)}</td><td>${esc(x.e.title)}</td><td>${KINDS[x.e.kind]||''}</td><td>${STAT[x.st]||esc(x.st)}${x.st==='late'&&x.mins?` <small>(${x.mins} د)</small>`:''}${x.reason?` <small>— ${esc(x.reason)}</small>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="hint">لا حصص مسجّلة.</p>'}
   <h3 style="margin:14px 0 8px">المشاركة في السهرات</h3>
   ${R.soi.length?`<div class="tablewrap" style="max-height:200px;overflow:auto"><table><thead><tr><th>التاريخ</th><th>السهرة</th><th>النوع</th><th class="r">المبلغ</th></tr></thead><tbody>${R.soi.map(x=>`<tr><td class="num">${fdate(x.s.date)}</td><td>${esc(x.s.title)}</td><td>${KINDS[x.s.kind]||''}</td><td class="r num">${fmt(x.amt)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="hint">لم يشارك في سهرات بعد.</p>'}
   <div class="rowact" style="margin-top:12px"><button class="btn ghost sm" type="button" data-act="mcardpdf" data-id="${m.id}">تصدير السجل (PDF)</button></div>`,
  save:async()=>{try{merr('جارٍ التجهيز…');await exportXlsx('سجل '+m.name,memberSections(m),'سجل '+m.name+'.xlsx');merr('')}catch(e){merr(e.message||'تعذّر التصدير.')}}})}

function remModal(){const c=cfg();
  openModal({title:'التذكير والمواقيت',label:'حفظ',html:`<div class="grid2">${sel('ولاية الفرقة (الافتراضية لحساب الأذان)','r_wil',WILAYAS.map(w=>[String(w[0]),w[0]+' - '+w[1]]),String(c.wil||47))}${fld('التذكير قبل الحصة بـ (أيام)','r_d','number',remDays(),'min="0" max="14" step="1"')}${fld('ساعة الإرسال التلقائي (٠–٢٣، بتوقيت الجزائر)','r_h','number',c.remHour==null?17:c.remHour,'min="0" max="23" step="1"')}</div>
   <div class="field"><label for="r_t">نص التذكير (للإرسال التلقائي)</label><textarea id="r_t" rows="8" style="width:100%">${esc(c.remTpl||DEF_REM)}</textarea><small class="hint">المتغيّرات: {الاسم} {الفرقة} {العنوان} {التاريخ} {الساعة} {المكان}</small></div>
   <details><summary>قالب واتساب معتمد (اختياري)</summary><p class="hint">الرسالة النصية الحرة لا تصل خارج نافذة 24 ساعة. لإرسال تذكير حقيقي لمن لم يراسل رقمكم، أنشئ قالبًا معتمدًا من Meta بمتغيّرات مرتبة: الاسم، العنوان، التاريخ، الساعة، المكان، واكتب اسمه هنا.</p><div class="grid2">${fld('اسم القالب','r_tn','text',c.remTplName||'','dir="ltr"')}${fld('لغة القالب','r_tl','text',c.remLang||'ar','dir="ltr"')}${fld('عدد المتغيّرات في القالب','r_tp','number',c.remParams==null?5:c.remParams,'min="0" max="5" step="1"')}</div></details>
   <p class="hint">الإرسال التلقائي: ${c.remAuto?'<b>مفعَّل</b>':'غير مفعَّل'}. يتطلب ربط واتساب للأعمال (تبويب الواتساب) وتشغيل المؤقّت أدناه ‑ ويعمل على خادم Supabase.</p>
   <div class="rowact"><button class="btn sm" data-act="reminst" type="button">${c.remAuto?'تحديث المؤقّت اليومي':'تفعيل الإرسال التلقائي'}</button>${c.remAuto?'<button class="btn danger sm" data-act="remoff" type="button">إيقاف الإرسال التلقائي</button>':''}</div>`,
  save:async()=>{const p=remGather();if(await wr(()=>saveSettings(p)))closeModal()}})}
function remGather(){return{wil:+v('r_wil')||47,remDays:Math.max(0,Math.min(14,Math.round(num(v('r_d'))))),remHour:Math.max(0,Math.min(23,Math.round(num(v('r_h'))))),remTpl:v('r_t')===DEF_REM?'':v('r_t'),remTplName:v('r_tn'),remLang:v('r_tl')||'ar',remParams:Math.max(0,Math.min(5,Math.round(num(v('r_tp')))))}}
function remBanner(){const L=remDue();if(!L.length||!(perms.edit||flag('wa')))return'';
  return`<div class="remban" role="status"><div><b>تذكير بحصص قريبة (${L.length})</b><br><small>${S.settings.remAuto?'الإرسال التلقائي من الخادم مفعَّل؛ يمكنك أيضًا الإرسال الآن يدويًا.':'الإرسال التلقائي غير مفعَّل؛ أرسل التذكير من هنا.'}</small></div>${L.map(e=>`<div class="r1"><span><b>${esc(e.title)}</b> · <bdi class="num">${fdate(e.date)}${e.time?' · '+esc(e.time):''}</bdi></span><span class="rowact">${flag('wa')||perms.edit?``:''}${perms.edit?`<button class="btn ghost sm" data-act="remdone" data-id="${e.id}">تمّ التذكير</button>`:''}</span></div>`).join('')}</div>`}
function evTimeRefresh(){if(!$('#f_k'))return;const tr=isTrain(v('f_k')),auto=tr&&v('f_tmode')==='pr',sh=(id,on)=>{const el=$('#'+id);if(el)el.style.display=on?'':'none'};
  sh('evmode_w',tr);sh('evman_w',!auto);sh('evauto_w',auto);sh('evrem_w',tr);
  if(auto){const r=evTimeCalc(v('f_d'),v('f_wil'),v('f_pr'),v('f_pm')),pv=$('#evprev');if(pv)pv.innerHTML=r?`أذان ${PRAYERS[v('f_pr')]}: <b class="num">${r.adhan}</b> + <bdi class="num">${num(v('f_pm'))}</bdi> د ⇐ بداية الحصة <b class="num">${r.start}</b><br><small>مواقيت ${esc(wilOf(v('f_wil'))[1])} ليوم ${fdate(v('f_d'))}: ${Object.entries(PRAYERS).map(([k,l])=>`${l} <bdi class="num">${hmOf(r.all[k])}</bdi>`).join(' · ')}</small>`:'اختر تاريخًا صحيحًا.'}}
document.addEventListener('input',e=>{if(/^f_(k|d|tmode|wil|pr|pm)$/.test(e.target.id))evTimeRefresh()});
document.addEventListener('change',e=>{if(/^f_(k|d|tmode|wil|pr|pm)$/.test(e.target.id))evTimeRefresh();
  if(/^f_(k|style|free)$/.test(e.target.id)&&$('#f_snd')&&$('#f_a')){const a=$('#f_a'),fr=$('#f_free');if(fr&&fr.checked){a.value=0;a.disabled=true}else{a.disabled=false;if(e.target.id!=='f_free'||a.value==='0'||a.value===''){const p=priceFor(v('f_k'),v('f_style'));a.value=p===''?'':p}}}});
function eventModal(id){
  const e=S.events.find(x=>x.id===id)||{title:'',date:today(),kind:attSub==='show'?'local':'rehearsal',tmode:'man',pr:'maghrib',pm:30,wil:cfg().wil||47,remind:attSub!=='show'},kinds=Object.entries(KINDS).filter(([k])=>(isTrain(e.kind)?TRAIN_K:SHOW_K).includes(k));
  openModal({title:id?'تعديل حصة':'إضافة حصة',html:`<div class="grid2">${fld('العنوان','f_t','text',e.title,'placeholder="مثال: تدريب الخميس"')}${fld('التاريخ','f_d','date',e.date)}${sel('النوع','f_k',kinds,e.kind)}${fld('المكان','f_pl','text',e.place||'','placeholder="مثال: قاعة الجمعية"')}
   <div id="evmode_w">${sel('بداية الحصة','f_tmode',[['man','أحدّدها يدويًا'],['pr','تلقائيًا بعد الأذان']],e.tmode==='pr'?'pr':'man')}</div><div id="evman_w">${fld('التوقيت','f_tm','time',e.time||'')}</div></div>
   <div id="evauto_w" class="grid2">${sel('الولاية (مواقيت وزارة الشؤون الدينية)','f_wil',WILAYAS.map(w=>[String(w[0]),w[0]+' - '+w[1]]),String(e.wil||cfg().wil||47))}${sel('بعد أذان','f_pr',Object.entries(PRAYERS),e.pr||'maghrib')}${fld('بعد الأذان بـ (دقيقة)','f_pm','number',e.pm==null?30:e.pm,'min="0" max="600" step="1"')}<div class="field"><label>النتيجة</label><div class="pvbox" id="evprev" aria-live="polite"></div></div></div>
   <div id="evrem_w" style="margin-top:6px"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="f_rem" ${e.remind!==false&&e.remind!==undefined||(!id)?'checked':''}> تذكير الأعضاء تلقائيًا قبل ${remDays()} ${remDays()===2?'يومين':'أيام'} من الحصة</label><small class="hint">يُرسل عبر واتساب (الإرسال التلقائي من الخادم إن فُعِّل، وإلا يظهر تنبيه في تبويب الحضور).</small></div>
   ${id?'':`<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="f_pollp" checked> انشر استطلاع المشاركة في المحادثة العامة للأعضاء</label><div id="evrep_w" style="margin-top:10px">${fld('تكرار أسبوعيًا: عدد الأسابيع الإضافية (٠ = حصة واحدة)','f_rep','number',0,'min="0" max="26" step="1"')}<small class="hint">يُنشئ حصصًا بنفس اليوم من كل أسبوع، ويُعاد حساب الأذان لكل تاريخ إن اخترت الوضع التلقائي.</small></div>`}`,
  onOpen:evTimeRefresh,
  save:async()=>{if(!v('f_t')||!v('f_d'))return merr('العنوان والتاريخ مطلوبان.');
    const k=v('f_k'),tr=isTrain(k),auto=tr&&v('f_tmode')==='pr';let tm=v('f_tm');
    if(auto){const r=evTimeCalc(v('f_d'),v('f_wil'),v('f_pr'),v('f_pm'));if(!r)return merr('تعذّر حساب الأذان لهذا التاريخ.');tm=r.start}
    const nid=id||db.collection('events').doc().id,base={...e};delete base.id;
    const d={...base,title:v('f_t'),date:v('f_d'),kind:k,time:tm,place:v('f_pl'),tmode:auto?'pr':'man'};
    if(auto){d.pr=v('f_pr');d.pm=Math.max(0,num(v('f_pm')));d.wil=+v('f_wil')}else{delete d.pr;delete d.pm}
    if(tr){d.remind=!!($('#f_rem')&&$('#f_rem').checked);if(!id||e.date!==d.date||e.time!==d.time){d.remSent=false}}else{d.remind=false}
    if(e.demo)d.demo=true;
    const wantPoll=!id&&!!($('#f_pollp')&&$('#f_pollp').checked);
    const rp=id?0:Math.max(0,Math.min(26,Math.round(num(v('f_rep')))));
    if(rp){const ops=[['set','events/'+nid,d]];for(let i=1;i<=rp;i++){const dt=addDaysStr(d.date,7*i),x={...d,date:dt,remSent:false};if(auto){const r=evTimeCalc(dt,v('f_wil'),v('f_pr'),v('f_pm'));if(r)x.time=r.start}ops.push(['set','events/'+db.collection('events').doc().id,x])}
      if(await wr(()=>db.batch(ops))){const ids=ops.map(o=>o[1].slice(7));selEv=nid;attSub=isTrain(k)?'train':'show';year=yearOf(d.date)||year;closeModal();toast('أُنشئت '+(rp+1)+' حصة');if(wantPoll)setTimeout(async()=>{let n=0;for(const x of ids.slice(0,4)){if(await postPoll('event',x,true))n++}if(n)toast('نُشر '+n+' استطلاع'+(ids.length>4?' (أول ٤ حصص، والبقية يدويًا)':'')+' في المحادثة العامة')},1500)}return}
    if(await wr(()=>db.doc('events/'+nid).set(d))){selEv=nid;attSub=isTrain(k)?'train':'show';year=yearOf(d.date)||year;closeModal();if(wantPoll)setTimeout(()=>postPoll('event',nid),1200)}}})}

function expenseModal(id){
  const x=S.expenses.find(e=>e.id===id)||{title:'',date:today(),cat:'camp',amount:'',note:''};
  openModal({title:id?'تعديل مصروف':'إضافة مصروف',html:`<div class="grid2">${fld('البيان','f_t','text',x.title,'placeholder="مثال: كراء قاعة التربص"')}${fld('المبلغ (د.ج)','f_a','number',x.amount,'min="0" step="any"')}${fld('التاريخ','f_d','date',x.date)}${sel('الفئة','f_c',Object.entries(CATS),x.cat)}${fld('المستلم (من استلم المبلغ)','f_rcp','text',x.rcp||'')}${fld('المنفِّذ (من نفّذ الصرف)','f_exe','text',x.exe||'','list="exe_dl"')}<datalist id="exe_dl">${S.members.map(m=>`<option value="${esc(m.name)}">`).join('')}</datalist></div>${fld('ملاحظة','f_n','text',x.note||'')}`,
  save:async()=>{if(!v('f_t')||num(v('f_a'))<=0||!v('f_d'))return merr('البيان والمبلغ والتاريخ مطلوبة.');
    const d={title:v('f_t'),amount:num(v('f_a')),date:v('f_d'),cat:v('f_c'),note:v('f_n'),rcp:v('f_rcp'),exe:v('f_exe')};if(x.demo)d.demo=true;
    if(lvl('bank')>=1){const inc=d.amount-num(id?x.amount:0);if(inc>0&&cashAvail()-inc<0)return merr('المبلغ أكبر من الرصيد المسحوب المتاح ('+fmt(Math.max(0,cashAvail()))+' د.ج). سجّل سحبًا من البنك أولًا.')}
    if(await wr(()=>db.doc('expenses/'+(id||db.collection('expenses').doc().id)).set(d)))closeModal()}})}


function catsModal(){
  const rows=Object.entries(CATS);
  const draw=()=>rows.map(([k,l],i)=>`<div style="display:flex;gap:8px;margin-bottom:6px"><input data-cat="${i}" value="${esc(l)}" style="flex:1"><button class="btn danger sm" type="button" data-act="catrm" data-id="${i}">حذف</button></div>`).join('');
  window.__catRows=rows;
  openModal({title:'تحرير فئات المصاريف',html:`<div id="catlist">${draw()}</div><button class="btn ghost sm" type="button" data-act="catadd">+ إضافة فئة</button><p class="hint">لا يمكن حذف فئة مستعملة في مصروف مسجَّل.</p>`,
  save:async()=>{catSync();const out={},used=new Set(S.expenses.map(x=>x.cat));const rs=window.__catRows;
    const names=rs.map(r=>r[1].trim());if(names.some(n=>!n))return merr('اسم الفئة لا يكون فارغًا.');if(new Set(names).size!==names.length)return merr('اسماء الفئات يجب أن تكون مختلفة.');if(!rs.length)return merr('أبقِ فئة واحدة على الأقل.');
    for(const [k,l] of rs)out[k]=l.trim();
    for(const u of used)if(u&&!(u in out))return merr('الفئة «'+(CATS[u]||u)+'» مستعملة في مصاريف، أعد إضافتها أو غيّر المصاريف أولًا.');
    merr('جارٍ الحفظ…');if(await wr(()=>db.doc('settings/main').update({expCats:out})))closeModal()}})}
function catSync(){document.querySelectorAll('[data-cat]').forEach(i=>{const r=window.__catRows[+i.dataset.cat];if(r)r[1]=i.value})}
function catRedraw(){const rows=window.__catRows;$('#catlist').innerHTML=rows.map(([k,l],i)=>`<div style="display:flex;gap:8px;margin-bottom:6px"><input data-cat="${i}" value="${esc(l)}" style="flex:1"><button class="btn danger sm" type="button" data-act="catrm" data-id="${i}">حذف</button></div>`).join('')}
function bankModal(type,sid){
  const dep=type==='deposit',so=sid?S.soirees.find(x=>x.id===sid):null;
  openModal({title:so?'دفعة سهرة: '+so.title:dep?'تسجيل دفعة':'تسجيل سحب',html:`${so?`<p class="hint">المبلغ المقبوض ${fmt(num(so.amount))} د.ج · أُودع سابقًا ${fmt(soDep(so.id))} د.ج</p>`:''}<div class="grid2">${fld('المبلغ (د.ج)','f_a','number',so?Math.max(0,r2(num(so.amount)-soDep(so.id))):'','min="0" step="any"')}${fld('التاريخ','f_d','date',today())}</div>${fld('البيان','f_n','text',so?'دفعة سهرة '+so.title:'',`placeholder="${dep?'مثال: دفعة سهرة عرس':'مثال: سحب لتسديد مصاريف الرحلة'}"`)}`,
  save:async()=>{const a=num(v('f_a'));if(a<=0||!v('f_d'))return merr('المبلغ والتاريخ مطلوبان.');
    if(!dep&&a>bankLedger().balance)return merr('مبلغ السحب أكبر من الرصيد المتاح.');
    if(await wr(()=>db.collection('bank').add({type,amount:a,date:v('f_d'),note:v('f_n'),by:curName(),createdAt:Date.now(),...(so?{sid:so.id}:{})})))closeModal()}})}

let SF=null;
function soireeModal(id){
  const s=S.soirees.find(x=>x.id===id)||{title:'',date:today(),kind:'local',amount:'',eventId:'',dist:null,amts:null};
  const legacy=!!(s.dist&&!s.amts),t0=num(s.amount);
  const ms=S.members.filter(m=>m.active!==false||(s.amts&&s.amts[m.id]!=null)||(s.dist&&s.dist[m.id]!=null)||(s.plan&&s.plan[m.id]));
  SF={m:{}};
  for(const m of ms){let on=false,amt=0,pct=0;
    if(s.amts&&s.amts[m.id]!=null){on=true;amt=num(s.amts[m.id]);pct=num(s.dist&&s.dist[m.id])}
    else if(legacy&&s.dist[m.id]!=null){on=true;amt=r2(memberAmt(s,m.id));pct=t0?Math.round(amt/t0*1000000)/10000:0}
    else if(!s.dist&&!s.amts)on=s.plan&&Object.keys(s.plan).length?!!s.plan[m.id]:m.cat!=='external';
    SF.m[m.id]={on,amt,pct,src:'amt'}}
  {const at=s.planAt||{};ms.sort((a,b)=>(SF.m[b.id].on-SF.m[a.id].on)||(SF.m[a.id].on?((at[a.id]||1e15)-(at[b.id]||1e15)):0))}
  const concerts=S.events.filter(e=>SHOW_K.includes(e.kind)).sort(byDateDesc);
  openModal({title:id?'تعديل سهرة':'إضافة سهرة',label:'حفظ السهرة',html:`
   <div class="grid2">${fld('عنوان السهرة','f_t','text',s.title,'placeholder="مثال: عرس في وهران"')}${fld('التاريخ','f_d','date',s.date)}
   ${sel('ربطها بحفلة مسجَّلة','f_e',[['','دون ربط'],...concerts.map(e=>[e.id,`${e.title} — ${fdate(e.date)}`])],s.eventId||'')}${sel('النوع','f_k',[['local','محلية'],['travel','سفرية']],s.kind)}
   ${fld('ثمن السهرة (د.ج)','f_a','number',s.amount,'min="0" step="any"')}${fld('مكان السهرة','f_venue','text',s.venue||'')}${sel('نوع السهرة','f_style',[['rhythm','بالإيقاع'],['plain','بدون إيقاع']],s.style||'rhythm')}</div>
   <h3 style="margin:14px 0 8px">صاحب السهرة</h3><div class="grid2">${nameFlds('f_h',s,'h',s.hn)}${fld('الهاتف','f_hp','tel',s.hp||'','dir="ltr"')}${fld('العنوان','f_ha','text',s.ha||'')}${fld('المبلغ الذي دفعه (د.ج)','f_hpaid','number',s.hostPaid==null?'':s.hostPaid,'min="0" step="any" placeholder="اتركه فارغًا إن لم يُحدَّد"')}</div>
   <div><div class="sumline"><b>حصة كل مشارك</b><span><button class="btn ghost sm" data-act="soedit" type="button">تعديل المشاركين</button> <button class="btn ghost sm" data-act="autopct" type="button">اقتراح حسب الأوزان</button></span></div>
   <p class="hint" style="margin:0 0 6px">اكتب مبلغ كل عضو فتحسب المنصة نسبته من الثمن، أو اكتب النسبة فيُحسب المبلغ. ما يبقى من الثمن يدخل صندوق الجمعية.</p>
   <div class="tablewrap"><table><thead><tr><th>العضو</th><th class="r">المبلغ (د.ج)</th><th class="r">النسبة ٪</th><th>استلم الأجر</th></tr></thead><tbody>${ms.map(m=>`<tr data-extra ${(!SF.m[m.id].on&&(s.plan||s.amts||s.dist))?'hidden':''}><td><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="p_${m.id}" data-sj="on" data-m="${m.id}" ${SF.m[m.id].on?'checked':''}> ${esc(m.name)}</label></td>
   <td class="r"><input id="q_${m.id}" data-sj="amt" data-m="${m.id}" type="number" min="0" step="any" style="width:110px" aria-label="مبلغ ${esc(m.name)}"></td><td class="r"><input id="r_${m.id}" data-sj="pct" data-m="${m.id}" type="number" min="0" max="100" step="any" style="width:80px" aria-label="نسبة ${esc(m.name)}"></td><td><input type="checkbox" id="pd_${m.id}" aria-label="استلم ${esc(m.name)}" ${(s.mpaid||{})[m.id]?'checked':''}></td></tr>`).join('')||'<tr><td>أضف أعضاء أولًا من قسم «الأعضاء».</td></tr>'}</tbody></table></div>
   <div class="sumline"><span>الموزَّع على الأعضاء</span><b id="sumamt"></b></div>
   <div class="sumline"><span>الباقي لصندوق الجمعية <small id="fundpct"></small></span><b id="fundamt"></b></div></div>`,
  onOpen:()=>syncSF(),
  save:async()=>{const total=num(v('f_a'));recalcSF();const on=Object.keys(SF.m).filter(k=>SF.m[k].on&&num(SF.m[k].amt)>0);
    if(!v('f_t')||!v('f_d'))return merr('العنوان والتاريخ مطلوبان.');if(total<=0)return merr('اكتب ثمن السهرة.');
    if(!on.length)return merr('حدّد مبلغ عضو واحد على الأقل.');
    const sum=r2(on.reduce((a,k)=>a+SF.m[k].amt,0));if(sum>total+0.005)return merr('مجموع حصص الأعضاء ('+fmt(sum)+') أكبر من ثمن السهرة ('+fmt(total)+').');
    const amts={},dist={};on.forEach(k=>{amts[k]=r2(SF.m[k].amt);dist[k]=Math.round(SF.m[k].amt/total*1000000)/10000});
    const mpaid={};on.forEach(k=>{const e=document.getElementById('pd_'+k);if(e&&e.checked)mpaid[k]=true});const hpv=v('f_hpaid');
    const base={...s};delete base.id;const d={...base,plan:Object.fromEntries(on.map(k=>[k,true])),st:'done',style:v('f_style'),title:v('f_t'),date:v('f_d'),kind:v('f_k'),eventId:v('f_e'),amount:total,amts,dist,fund:r2(total-sum),venue:v('f_venue'),hn:nameGet('f_h'),...nameParts('f_h','h'),hp:v('f_hp'),ha:v('f_ha'),hostPaid:hpv===''?null:Math.max(0,num(hpv)),mpaid};if(s.demo)d.demo=true;
    if(await wr(()=>db.doc('soirees/'+(id||db.collection('soirees').doc().id)).set(d)))closeModal()}})}
function recalcSF(){const total=num(v('f_a'));for(const k in SF.m){const x=SF.m[k];if(!x.on)continue;
  if(x.src==='pct')x.amt=r2(total*x.pct/100);else x.pct=total?Math.round(x.amt/total*1000000)/10000:0}}
function suggestSF(){const total=num(v('f_a')),on=Object.keys(SF.m).filter(k=>SF.m[k].on);if(!on.length||!total)return;
  const cents=Math.round(total*(100-num(cfg().fundPct))); // مئويات الدينار
  const ws=on.map(k=>Math.max(0,num((S.members.find(m=>m.id===k)||{}).weight,1))),tw=ws.reduce((a,b)=>a+b,0);
  const al=ws.map(w=>tw?Math.floor(cents*w/tw):Math.floor(cents/on.length));al[al.indexOf(Math.max(...al))]+=cents-al.reduce((a,b)=>a+b,0);
  on.forEach((k,i)=>{SF.m[k].amt=al[i]/100;SF.m[k].src='amt'})}
function syncSF(){recalcSF();const total=num(v('f_a'));let sum=0;
  for(const k in SF.m){const x=SF.m[k],qa=document.getElementById('q_'+k),qp=document.getElementById('r_'+k),c=document.getElementById('p_'+k);if(!qa)continue;
    c.checked=x.on;qa.disabled=qp.disabled=!x.on;
    if(document.activeElement!==qa)qa.value=x.on&&x.amt?x.amt:'';if(document.activeElement!==qp)qp.value=x.on&&x.pct?x.pct:'';
    if(x.on)sum+=num(x.amt)}
  sum=r2(sum);const fund=r2(total-sum),se=$('#sumamt'),fe=$('#fundamt'),pe=$('#fundpct');
  if(se)se.innerHTML=money(sum);if(fe){fe.innerHTML=money(fund);fe.className=fund<0?'neg':'pos'}
  if(pe)pe.textContent=total?'('+fmt(fund/total*100)+'٪ من الثمن)':''}

function rulesModal(){
  const c=cfg();
  openModal({title:'قواعد احتساب المنحة',html:`<div><b>وزن كل نوع من الحصص</b><div class="grid2" style="margin-top:8px">${Object.entries(KINDS).map(([k,l])=>fld(l,'w_'+k,'number',c.weights[k],'min="0" step="any"')).join('')}</div></div>
   <div><b>معامل كل حالة (١ = كامل، ٠ = لا شيء)</b><div class="grid2" style="margin-top:8px">${Object.entries(STAT).map(([k,l])=>fld(l,'x_'+k,'number',c.factors[k],'min="0" max="1" step="any"')).join('')}</div></div>
   ${fld('الحد الأدنى للالتزام ٪ (تحته لا منحة)','f_th','number',c.threshold,'min="0" max="100" step="any"')}`,
  save:async()=>{const weights={},factors={};for(const k in KINDS)weights[k]=Math.max(0,num(v('w_'+k),1));for(const k in STAT)factors[k]=Math.min(1,Math.max(0,num(v('x_'+k))));
    if(await wr(()=>saveSettings({weights,factors,threshold:Math.min(100,Math.max(0,num(v('f_th'))))})))closeModal()}})}

function settingsModal(){
  const c=cfg();logoDraft=undefined;
  openModal({title:'الإعدادات والشعار',html:`${fld('اسم الفرقة','f_n','text',c.name)}${fld('نسبة الصندوق المقترحة عند التوزيع التلقائي ٪','f_f','number',c.fundPct,'min="0" max="100" step="any"')}
   <div class="field"><label for="f_logo">شعار الفرقة (يظهر أعلى الصفحة)</label><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><img id="logoprev" class="logoprev" alt="معاينة الشعار" ${c.logo?`src="${esc(c.logo)}"`:'hidden'}><input id="f_logo" type="file" accept="image/*"><button class="btn danger sm" type="button" data-act="logorm">إزالة الشعار</button></div>
   <span class="hint">تُصغَّر الصورة تلقائيًا. الأفضل صورة مربعة بخلفية شفافة.</span></div>`,
  save:async()=>{const patch={name:v('f_n'),fundPct:Math.min(100,Math.max(0,num(v('f_f'))))};if(logoDraft!==undefined)patch.logo=logoDraft;
    if(await wr(()=>saveSettings(patch)))closeModal()}})}
function readPhoto(file){return new Promise((res,rej)=>{if(!file)return res(undefined);const fr=new FileReader();fr.onerror=()=>rej();fr.onload=()=>{const im=new Image();im.onerror=()=>rej();im.onload=()=>{const k=Math.min(1,150/Math.max(im.width,im.height)||1),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.8))};im.src=fr.result};fr.readAsDataURL(file)})}
function readLogo(file){return new Promise((res,rej)=>{if(!file)return res(undefined);const fr=new FileReader();fr.onerror=()=>rej();
  fr.onload=()=>{const im=new Image();im.onerror=()=>rej();im.onload=()=>{let max=256;const go=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)||1),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    let u=c.toDataURL('image/png');if(u.length>150000)u=c.toDataURL('image/jpeg',.85);if(u.length>150000&&max>96){max=Math.round(max*.65);return go()}res(u)};go()};im.src=fr.result};fr.readAsDataURL(file)})}

async function saveSettings(patch){await db.doc('settings/main').set({...(S.settings||{}),...patch});if(BOOT){BOOT.name=S.settings.name||'';BOOT.logo=S.settings.logo||''}landSig=''}

/* ---------- بيانات تجريبية ---------- */
async function seed(){
  const OPS=[],set=(p,d)=>{OPS.push(['set',p,{...d,demo:true}])};
  const M=[['عبد الرحمن','رئيس الفرقة',2],['يوسف','منشد',1.5],['إلياس','منشد',1],['أنس','ضابط إيقاع',1],['حمزة','منشد',1],['بلال','مسؤول العتاد',1]];
  const y=new Date().getFullYear();
  for(let i=0;i<M.length;i++)await set('members/demo-m'+(i+1),{name:M[i][0],role:M[i][1],weight:M[i][2],active:true,cat:'primary'});
  await set('members/demo-m7',{name:'ضيف تجريبي',role:'منشد مدعو',weight:1,active:true,cat:'external'});
  const E=[['تدريب الخميس','rehearsal',`${y}-02-05`],['تدريب الخميس','rehearsal',`${y}-02-12`],['حفلة محلية: دار الثقافة','local',`${y}-03-14`],['حفلة سفرية: قسنطينة','travel',`${y}-04-18`]];
  const st=[['present','present','late','present','present','present'],['present','absent','present','late','excused','present'],['present','present','present','present','late','absent'],['present','present','present','present','present','present']];
  for(let i=0;i<E.length;i++){await set('events/demo-e'+(i+1),{title:E[i][0],kind:E[i][1],date:E[i][2]});
    for(let j=0;j<M.length;j++)await set(`att/demo-e${i+1}_demo-m${j+1}`,{eventId:'demo-e'+(i+1),memberId:'demo-m'+(j+1),status:st[i][j],...(st[i][j]==='late'?{mins:10+j*5}:{})})}
  const tw=M.reduce((a,m)=>a+m[2],0),al=M.map(m=>Math.floor(48000*m[2]/tw));al[0]+=48000-al.reduce((a,b)=>a+b,0);const amts={},dist={};al.forEach((a,i)=>{amts['demo-m'+(i+1)]=a;dist['demo-m'+(i+1)]=Math.round(a/60000*1000000)/10000});
  await set('soirees/demo-s1',{title:'سهرة عرس',kind:'local',date:`${y}-03-14`,eventId:'demo-e3',amount:60000,amts,dist,fund:12000});
  await set('expenses/demo-x1',{title:'كراء قاعة التربص',cat:'camp',date:`${y}-02-20`,amount:12000,note:'يومان'});
  await set('expenses/demo-x2',{title:'ميكروفونات',cat:'gear',date:`${y}-01-25`,amount:8500,note:''});
  await set('bank/demo-b1',{type:'deposit',amount:30000,date:`${y}-01-10`,note:'رصيد افتتاحي',createdAt:1});
  await set('bank/demo-b2',{type:'withdraw',amount:8500,date:`${y}-01-25`,note:'شراء ميكروفونات',createdAt:2});
  await set('pools/'+y,{year:y,amount:48000});
  await db.batch(OPS);toast('أُضيفت بيانات تجريبية يمكن حذفها من قسم الأعضاء')}
async function clearDemo(){const ops=[];for(const c of DATA_COLS)for(const x of S[c])if(x.demo)ops.push(['delete',c+'/'+x.id]);await db.batch(ops);toast('حُذفت البيانات التجريبية')}

/* ---------- أحداث ---------- */
document.addEventListener('click',async ev=>{
  if(ev.target.closest&&ev.target.closest('[data-lq]')){const q=$('#gq');if(q){q.focus();q.select()}return}
  const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
  if(['soview','monthsum','monthpdf','mcard','rsvp','soask','soneed','chkadd','chktog','chkdel','sopub','soquote'].includes(a))return creAct(a,id,b);
  if(a==='winmax'){WMAX=!WMAX;try{localStorage.setItem('wmax',WMAX?'1':'0')}catch(e){}return render()}
   if(a==='cstyle'){return campStyleOpen()}
   if(a==='sprices'){const p=cfg().prices||{};return openModal({title:'جدول أسعار السهرات',label:'حفظ الجدول',html:`<p class="hint">الثمن المعتمد لكل نوع. يُستعمل تلقائيًا عند إضافة سهرة، وحدّثه كلما تغيّرت الأسعار. اترك الخانة فارغة إن لم يُحدَّد.</p><div class="grid2">${PRK.map(([k,l])=>fld(l+' (د.ج)','pr_'+k,'number',p[k]===undefined||p[k]===''?'':p[k],'min="0" step="any"')).join('')}</div>${p.upd?`<small>آخر تحديث: ${fdate(p.upd)}</small>`:''}`,save:async()=>{const o={};for(const [k] of PRK){const x=v('pr_'+k);o[k]=x===''?'':num(x)}o.upd=today();if(await wr(()=>db.doc('settings/main').update({prices:o}))){closeModal();toast('حُفظ جدول الأسعار')}}})}
   if(a==='lmode'){LMODE=id==='all'?'all':'smart';try{localStorage.setItem('lmode',LMODE)}catch(e){}return render()}
   if(a==='tab'){if(id==='whatsapp')waSec='';TUSE[id]=(TUSE[id]||0)+1;try{localStorage.setItem('tuse',JSON.stringify(TUSE))}catch(e){}tab=id;WIN=true;history.replaceState(null,'','#'+id);return render()}
   if(a==='winclose')return winClose();
  if(a==='mclose')return closeModal();
  if(a==='archive')return archiveModal();
  if(a==='archrestore'){const ar=S.archive.find(x=>x.id===id);if(!ar)return;if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='اضغط للتأكيد (تُكتب فوق الموجود)';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='استعادة هذه المعلومات'}},4000);return}b.disabled=true;b.textContent='جارٍ الاستعادة…';return archRestore(ar)}
  if(a==='regshow'){landReg=true;landSig='';return renderLanding()}
  if(a==='regback'){landReg=false;landSig='';return renderLanding()}
  if(a==='doreg'){const m=$('#rgmsg');m.textContent='جارٍ الإرسال…';try{const mv=$('#rg_m').value;if(!mv){m.textContent='اختر اسمك من القائمة.';return}const r=await srv('register',mv);if(r.ok){landReg=false;landSig='';renderLanding();toast(r.msg)}else m.textContent=r.msg||'تعذّر الإرسال.'}catch(e){m.textContent=e.message||'تعذّر الاتصال.'}return}
  if(a==='login')return doLogin();
  if(a==='setup')return doSetup();
  if(a==='ownerin'){try{const ok_=prompt('مفتاح المالك:');if(!ok_)return;const r=await srv('ownerLogin',ok_.trim());if(!r.ok)return toast(r.msg||'هذا الحساب ليس مالك المنصة.');auth={kind:'owner',token:r.token,user:null};saveAuth();landSig='';await startSync();render()}catch(e){toast(e.message||'تعذّر الدخول')}return}
  if(a==='sessall'){if(!confirm('سيُخرَج كل المستخدمين من كل الأجهزة (عدا جلستك الحالية) ويحتاجون لإعادة الدخول. متابعة؟'))return;try{const r=await srv('killSessions',auth.token,'all');toast(r&&r.ok?'أُنهيت '+r.n+' جلسة':((r&&r.msg)||'تعذّر التنفيذ'))}catch(e){toast('تعذّر التنفيذ')}return}
  if(a==='logout'){CM={ch:'g',users:[],msgs:[],groups:[],can:false,ver:0,me:'',admin:false,view:'chat',conv:false,draft:'',mine:null,unread:0,err:''};AV={};GAV={};AVSIG='';IMGC={};PR=null;try{pushSubCur().then(sb=>{if(sb)srv('pushUnsub',auth.token,sb.endpoint)}).catch(()=>{})}catch(e){}try{srv('logout',auth.token)}catch(e){}stopSync();auth=null;clearAuth();wipe();resetUI();landSig='';render();srv('boot').then(x=>{BOOT=x;adminLvl=!!x.owner;landSig='';render()}).catch(()=>{});return}
  if(a==='wagrp'){waGrp=id;const R=waRecipientsSel();waSel=new Set(R.filter(r=>r.n).map(r=>r.k));return render()}
  if(a==='waall'){waRecipientsSel().forEach(r=>r.n&&waSel.add(r.k));return render()}
  if(a==='wanone'){waSel=new Set();return render()}
  if(a==='wasend')return waOpen(id);
  if(a==='watplsave'){const txt=(waTpl==='free'?waText:(waText||waTemplate()));if(!txt.trim())return toast('اكتب نص الرسالة أولًا.');
    return openModal({title:'حفظ صيغة الرسالة',html:`${fld('اسم الصيغة','wt_n','text','','placeholder="مثال: تذكير بتدريب الخميس"')}<div class="field"><label>النص</label><div style="white-space:pre-wrap;padding:8px;border:1px solid var(--line);border-radius:8px;max-height:200px;overflow:auto">${esc(txt)}</div></div>`,save:async()=>{if(!v('wt_n'))return merr('اكتب اسمًا للصيغة.');const id0=db.collection('watpl').doc().id;if(await wr(()=>db.doc('watpl/'+id0).set({name:v('wt_n'),text:txt,by:curName()}))){waSaved=id0;closeModal();toast('حُفظت الصيغة')}}})}
  if(a==='watpldel'){const t0=S.watpl.find(x=>x.id===waSaved);if(!t0)return;if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='حذف الصيغة'}},3000);return}try{await db.doc('watpl/'+waSaved).delete();waSaved='';toast('حُذفت الصيغة')}catch(e){toast('تعذّر الحذف')}return}
  if(a==='wacfg'){const pid=v('wa_pid'),tok=v('wa_tok');if(!pid||!tok)return toast('اكتب Phone Number ID و Access Token.');try{const r=await srv('waCfg',auth.token,{pid,tok});if(!r.ok)return toast(r.msg||'تعذّر الحفظ');await db.doc('settings/main').update({waDirect:true});toast('فُعِّل الإرسال المباشر')}catch(e){toast(e.message||'تعذّر الحفظ')}return}
  if(a==='wacfgoff'){try{await srv('waCfg',auth.token,{off:true});await db.doc('settings/main').update({waDirect:false});toast('أُوقف الإرسال المباشر')}catch(e){toast(e.message||'تعذّر الإيقاف')}return}
  if(a==='wadirect'){const t0=waRecipientsSel().filter(x=>x.n&&waSel.has(x.k)),items=t0.map(r=>({k:r.k,to:r.n,text:waBody(r)})).filter(i=>i.text.trim());if(!items.length)return toast('اكتب نص الرسالة أولًا.');
    if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='اضغط للتأكيد: إرسال '+items.length+' رسالة الآن';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';render()}},4000);return}
    b.disabled=true;b.textContent='جارٍ الإرسال…';let ok=0,fail=[];
    try{for(let i=0;i<items.length;i+=30){const part=items.slice(i,i+30),r=await srv('waSend',auth.token,part.map(x=>({to:x.to,text:x.text})));if(!r.ok){fail.push(r.msg||'خطأ');break}r.results.forEach((x,j)=>{if(x.ok){ok++;waSent[part[j].k]=1}else fail.push(x.err||'فشل')})}}catch(e){fail.push(e.message||'خطأ')}
    render();return toast(`أُرسلت ${ok} من ${items.length}${fail.length?'. أول خطأ: '+fail[0]:''}`)}
  if(a==='wapdfall'){const t0=waRecipientsSel().filter(x=>x.n&&waSel.has(x.k)&&waMine(x.mid).length);if(!t0.length)return toast('لا سهرات قادمة للمحددين.');try{await waPdf(t0,'برنامج السهرات القادمة.pdf');t0.forEach(r=>waSent[r.k]=1);render()}catch(e){toast('تعذّر إنشاء PDF: '+(e.message||''))}return}
  if(a==='waopenall'){const t0=waRecipientsSel().filter(x=>x.n&&waSel.has(x.k));if(!t0.length)return;if(waTpl!=='mysoirees'&&waTpl!=='mytasks'&&!(waTpl==='free'?waText:(waText||waTemplate())).trim())return toast('اكتب نص الرسالة أولًا.');
    if(waMode()==='app'){const r=t0.find(x=>!waSent[x.k])||t0[0];waGo(waLink(r.n,waBody(r)));waSent[r.k]=1;render();return toast('فُتحت محادثة '+r.name+' في تطبيق واتساب. اضغط إرسال ثم «فتح التالي».')}
    let ok=0;for(const r of t0){if(waGo(waLink(r.n,waBody(r)))){waSent[r.k]=1;ok++}}
    render();return toast(ok===t0.length?'فُتحت '+ok+' محادثة. اضغط إرسال في كل تبويب.':'فُتح '+ok+' من '+t0.length+'. اسمح للنوافذ المنبثقة لهذا الموقع ثم أعد المحاولة.')}
  if(a==='wanext'){const r=waRecipientsSel().find(x=>x.n&&waSel.has(x.k)&&!waSent[x.k]);return r?waOpen(r.k):toast('تمت مراسلة كل المختارين.')}
  if(a==='waclear'){waSent={};return render()}
  if(a==='wacopy'){const t=(waTpl==='camp'?waBody0({name:'',mid:''}).replace(/^السلام عليكم ورحمة الله[^\n]*\n+/,''):(waTpl==='free'?waText:(waText||waTemplate())).replace(/\{الاسم\}/g,'').replace(/،\s*\n/,'\n'));try{await navigator.clipboard.writeText(t);toast('نُسخت الرسالة')}catch(e){const e2=$('#wa_msg');if(e2){e2.select();toast('حدّد النص وانسخه')}}return}
  if(a==='meeting')return meetingModal(id);
  if(a==='rep')return repModal(id);
  if(a==='lyview')return lyViewModal(id);
  if(a==='lyins'){const ta=$('#r_ly');if(!ta)return;const val=b.dataset.v,end=b.dataset.end==='1';let st=ta.selectionStart,en=ta.selectionEnd,t=ta.value;
    if(end){ta.value=t.slice(0,st)+val+t.slice(en);ta.selectionStart=ta.selectionEnd=st+val.length}
    else{const ls=t.lastIndexOf('\n',st-1)+1;let ln=t.slice(ls),le=ln.indexOf('\n');ln=le<0?ln:ln.slice(0,le);const nl=ln.replace(/^\s*(ف|فنان|منشد|ج|م|مجموعة|كورال|ك|الكل)\s*[:：]\s*/,'').replace(/^#\s*/,'');const rep=val+nl;ta.value=t.slice(0,ls)+rep+t.slice(ls+ln.length);ta.selectionStart=ta.selectionEnd=ls+rep.length}
    ta.focus();ta.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(a==='repf'){repF=id;return render()}
  if(a.startsWith('camp'))return campAct(a,id,b);
  if(a.startsWith('trip'))return tripAct(a,id,b);
  if(a==='annview'||a==='annnew'||a==='annedit'||a==='annpin'||a==='anndraft'||a==='anndel')return annAct(a,id,b);
  if(a.startsWith('mn'))return mcAct(a,id,b);
  if(a==='gear')return gearModal(id);
  if(a==='gearf'){gearF=id;return render()}
  if(a==='hpdf'){const r=S.hreq.find(x=>x.id===id);if(r){toast('جارٍ تجهيز PDF…');try{await formsPdf([r],'طلب '+hreqTitle(r)+(r.hon?' - '+r.hon:''))}catch(e){toast(e.message||'تعذّر التصدير')}}return}
  if(a==='wasec'){waSec=id||'';return render()}
  if(a==='hwr'){waSec='hosts';waRq=id;tab='whatsapp';history.replaceState(null,'','#whatsapp');return render()}
  if(a==='lyword'){const r=S.repertoire.find(x=>x.id===id);if(r){try{await repExport([r],'docx')}catch(e){toast(e.message||'تعذّر التصدير')}}return}
  if(a==='wrcopy'||a==='wrsave'||a==='wrsend'||a==='wrdirect'){const c=wrCur();if(!c)return;
    if(a==='wrcopy')return copyTxt(c.msg);
    if(a==='wrsave'){if(await wrSave(c,false))toast('حُفظ الرد والتوقيت');return}
    if(a==='wrsend'){await wrSave(c,true);waGo(waLink(c.r.phone,c.msg));return}
    try{const rs=await srv('waSend',auth.token,[{to:waNum(c.r.phone),text:c.msg}]);if(rs.ok&&rs.results&&rs.results[0].ok){await wrSave(c,true);toast('أُرسل الرد')}else toast('تعذّر الإرسال: '+((rs&&rs.msg)||(rs.results&&rs.results[0]&&rs.results[0].err)||''))}catch(e){toast('تعذّر الإرسال')}return}
  if(a==='hostadd')return hostModal(id);
  if(a==='hosttog'){const h=S.hosts.find(x=>x.id===id);if(h)await wr(()=>db.doc('hosts/'+id).update({active:h.active===false}));return}
  if(a==='pubcopy'){copyTxt(hostLink({tok:'OpenRequestForm'}));return}
  if(a==='pubwa'){const org=cfg().name||'الفرقة';waGo('https://wa.me/?text='+encodeURIComponent('\u{1F3A4} '+org+'\nلطلب إحياء سهرة أو مناسبة، املأ الاستمارة عبر الرابط:\n'+hostLink({tok:'OpenRequestForm'})));return}
  if(a==='pubtog'){const on=S.settings.hostPublic!==true;if(await wr(()=>db.doc('settings/main').update({hostPublic:on})))toast(on?'فُعّل الرابط العام':'أُوقف الرابط العام');return}
  if(a==='hcopy'){const h=S.hosts.find(x=>x.id===id);if(h)copyTxt(hostLink(h));return}
  if(a==='hwa'){const h=S.hosts.find(x=>x.id===id);if(!h)return;waGo(waLink(h.phone,'السلام عليكم ورحمة الله '+h.name+' \u{1F319}\nهذا رابطك الخاص لطلب إحياء سهرة مع '+(cfg().name||'الفرقة')+' \u{1F3B6}\nمنه تطّلع على التعريف بالفرقة وشروطها ثم تملأ الاستمارة وتتابع حالة طلبك:\n'+hostLink(h)));return}
  if(a==='hprev'){hostPreview(S.hosts.find(x=>x.id===id)||null);return}
  if(a==='hportal')return portalModal();
  if(a==='chinfo')return chInfoModal();
  if(a==='chvadd')return chVidModal(-1);
  if(a==='chvedit')return chVidModal(+id);
  if(a==='chvup'||a==='chvdel')return chVidAct(a,+id,b);
  if(a==='phreset'){if(await wr(()=>db.doc('settings/main').update({hostPortal:{}}))){closeModal();toast('استُعيدت النصوص الافتراضية')}return}
  if(a==='formf'){formF=id;return render()}
  if(a==='hconv')return hreqConvert(id);
  if(a==='hgo'){if(lvl('soirees')>=1){tab='soirees';soTab='requests';history.replaceState(null,'','#soirees');render()}return}
  if(a==='hreview'){await wr(()=>db.doc('hreq/'+id).update({st:'review'}));return}
  if(a==='hrej')return hreplyModal(id,'rej');
  if(a==='hreply')return hreplyModal(id,'reply');
  if(a==='geartr'){gearT=id==='1';return render()}
  if(a==='gearcats')return gearCatsModal();
  if(a==='gcadd'){gcSync();window.__gc.push({k:'g'+Date.now().toString(36),n:'',i:''});$('#gclist').innerHTML=gcDraw();return}
  if(a==='gcrm'){gcSync();window.__gc.splice(+id,1);$('#gclist').innerHTML=gcDraw();return}
  if(a==='gearrest'){try{await db.doc('gear/'+id).update({trash:false,cond:'good',trashAt:0,rdue:''});toast('استُعيدت القطعة إلى الجرد')}catch(e){toast('تعذّرت الاستعادة')}return}
  if(a==='task')return taskModal(id);
  if(a==='task2'){const m=S.meetings.find(x=>x.id===id),it=m&&(m.items||[])[+b.dataset.i];if(!it)return;return taskModal(null,{title:it.d||it.t,mid:id,note:'من محور: '+(it.t||'')})}
  if(a==='tasktog'){const k=S.tasks.find(x=>x.id===id);if(!k)return;try{await db.doc('tasks/'+id).update({done:!k.done,doneAt:k.done?null:Date.now()})}catch(e){toast('تعذّر الحفظ')}return}
  if(a==='mtadd'){mtSync();MT.push({t:'',n:'',d:''});mtDraw();return}
  if(a==='mtrm'){mtSync();MT.splice(+id,1);mtDraw();return}
  if(a==='mkadd'){mkSync();MK.push({title:'',owner:'',due:''});mkDraw();return}
  if(a==='mkrm'){mkSync();MK.splice(+id,1);mkDraw();return}
  if(a==='mkfrom'){mtSync();mkSync();const it=MT[+id];if(!it||!(it.d||'').trim())return toast('اكتب القرار في هذا المحور أولًا.');MK.push({title:it.d.trim(),owner:'',due:'',note:'من محور: '+(it.t||'')});mkDraw();return}
  if(a==='repsave'){const ta=$('#ev_report');if(!ta||!selEv)return;try{await db.doc('events/'+selEv).update({report:ta.value.trim()});toast('حُفظ تقرير الحصة')}catch(e){toast('تعذّر الحفظ')}return}
  if(a==='expcats')return catsModal();
  if(a==='catadd'){catSync();window.__catRows.push(['c'+Date.now().toString(36),'']);catRedraw();return}
  if(a==='catrm'){catSync();window.__catRows.splice(+id,1);catRedraw();return}
  if(a==='auditopen')return audOpen();
  if(a==='useradd')return userModal(null);
  if(a==='useredit')return userModal(id);
  if(a==='restorepick'){const i=$('#rs_file');if(i)i.click();return}
  if(a==='bakgo'){await backupDownload();const o=document.getElementById('bakbar');if(o)o.remove();return}
  if(a==='bakz'){try{localStorage.setItem('troupe_bakz',String(Date.now()+864e5))}catch(e){}const o=document.getElementById('bakbar');if(o)o.remove();return}
  if(a==='permall'){const n=num(id);SECS.forEach(k=>{const e=document.getElementById('pm_'+k);if(e)e.value=n});for(const k in FLAGS){const e=document.getElementById('pf_'+k);if(e)e.checked=n===2}return}
  if(a==='codereset')return codeModal(id);
  if(a==='genpin2'){const f=$('#sp_pin');if(f)f.value=genPin();return}
  if(a==='genpin'){const f=$('#f_pin');if(f)f.value=genPin();return}
  if(a==='userrm'){if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent=b.dataset.lbl||'إزالة'}},3000);return}
    try{await db.doc('users/'+id).delete();toast('حُذف الحساب')}catch(e){toast('تعذّرت الإزالة')}return}
  if(a==='export')return exportModal(id);
  if(a==='help')return helpModal();
  if(a==='bell')return pushModal();
  if(a==='pushon')return pushOn();
  if(a==='pushoff')return pushOff();
  if(a==='pushtest'){const r=await srv('pushTest',auth.token);return toast(r&&r.ok?'أُرسل إشعار تجريبي — ينبغي أن يصلك خلال ثوانٍ.':((r&&r.msg)||'تعذّر الإرسال'))}
  if(a==='pushpref'){const pr=pushPrefsL();pr[id]=b.checked;try{localStorage.setItem('troupe_pp',JSON.stringify(pr))}catch(e){}const sub=await pushSubCur();if(sub)try{await srv('pushPrefs',auth.token,sub.endpoint,pr)}catch(e){}return}
  if(a==='bakdl')return backupDownload();
  if(a==='import')return importModal(id);
  if(a==='tmpl'){try{await exportTemplate(IMPT||tab)}catch(e){merr(e.message||'تعذّر إنشاء القالب.')}return}
  if(a==='callext'){const mid=($('#extsel')||{}).value,d=attDrafts[selEv];if(!mid||!d)return;d.map[mid]={s:'present',mins:0};if(d.rm)delete d.rm[mid];(d.inv=d.inv||{})[mid]=true;return render()}
  if(a==='attrm'){const d=attDrafts[selEv],mid=b.dataset.m;if(!d||!mid)return;(d.rm=d.rm||{})[mid]=true;delete d.map[mid];if(d.inv)delete d.inv[mid];return render()}
  if(a==='logorm'){logoDraft='';const p=$('#logoprev');if(p){p.hidden=true;p.removeAttribute('src')}return}
  if(a==='msave'||a==='msave2'){if(!cur)return;b.disabled=true;merr('');cont=a==='msave2';try{await cur.save()}finally{cont=false;b.disabled=false}return}
  if(a==='selev'){selEv=id;attFloat=innerWidth<=700;return render()}
  if(a==='attclose'){attFloat=false;return render()}
  if(a==='mysoinfo'){return mySoInfo(id)}
  if(a==='fs'){let z=1;try{z=parseFloat(localStorage.getItem(FS_KEY))||1}catch(e){}z=Math.min(1.3,Math.max(.85,Math.round((z+(id==='+'?.05:-.05))*100)/100));try{localStorage.setItem(FS_KEY,String(z))}catch(e){}applyFs();const L=$('#launch');if(L)delete L.dataset.h;return render()}
  if(a==='attscan')return attScan();
  if(a==='ics')return icsExport();
  if(a==='socontract')return soContract(id);
  if(a==='gosel'){const ev=S.events.find(x=>x.id===id);if(ev){selEv=id;attFloat=innerWidth<=700;attSub=isTrain(ev.kind)?'train':'show';year=yearOf(ev.date)||year;tab='attendance';history.replaceState(null,'','#attendance');return render()}tab='soirees';return render()}
  if(a==='qa'){const m={event:'attendance',expense:'expenses',member:'members',request:'soirees',meeting:'meetings',rep:'repertoire'}[id];if(!m)return;tab=m;if(id==='request')soTab='requests';if(id==='event')attSub='train';history.replaceState(null,'','#'+m);render();const bt=document.querySelector('[data-act="'+id+'"][data-id=""]');if(bt)bt.click();return}
  if(a==='userok'){if(await wr(()=>db.doc('users/'+id).update({active:true,pending:false})))toast('فُعّل الحساب — يمكن لصاحبه الدخول الآن. اربطه بعضوه من «الصلاحيات»');return}
  if(a==='cmf'){cmF=id;return cmDraw()}
  if(a==='cmsel'){CM.ch=id;CM.conv=true;const M=$('#cm_msgs');if(M)M.dataset.sig='';cmMark(id);return render()}
  if(a==='cmback'){CM.conv=false;return render()}
  if(a==='splcopy')return copyTxt(spaceLink());
  if(a==='splwa')return waGo(waLink('','السلام عليكم ورحمة الله \u{1F44B}\nهذا رابط فضاء الأعضاء: سجّل حسابك وتواصل معنا وتابع مهامك ومواعيدك:\n'+spaceLink()));
  if(a==='spgen')return spEditModal(id);
  if(a==='sprej'){if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='رفض'}},3000);return}
    try{const r=await srv('spReject',auth.token,id);if(!r||!r.ok)return toast((r&&r.msg)||'تعذّر');toast('رُفض الطلب');pull(true)}catch(e){toast(e.message||'تعذّر')}return}
  if(a==='spcopymsg'){copyTxt(decodeURIComponent(escape(atob(id))));return}
  if(a==='spwamsg'){waGo(waLink(b.dataset.ph,decodeURIComponent(escape(atob(id)))));return}
  if(a==='myprof'){srv('myProfile',auth.token).then(r=>{if(!r||!r.ok||!r.linked)return toast('حسابك غير مرتبط بعضو.');MS.prof=r.p;MS.pph=undefined;openModal({title:'ملفي الشخصي',label:'حفظ ملفي',html:msProfHtml(),save:async()=>{await msProfSave()}})}).catch(()=>toast('تعذّر التحميل'));return}
  if(a==='cmview'){CM.view=id==='mine'?'mine':id==='link'?'link':'chat';if(CM.view==='mine')CM.mine=null;return render()}
  if(a==='cmsend')return cmSend();
  if(a==='plpost')return postPoll(b.dataset.k,id);
  if(a==='cmimg'){const f=$('#cm_file');if(f)f.click();return}
  if(a==='cmedit'){ev.preventDefault();return msgEditModal(id)}
  if(a==='cmdel'){ev.preventDefault();if(await wrSrv('chatDel',id))await cmPoll(true);return}
  if(a==='mtsub'){mtSub=id==='assoc'||!officeOK()?'assoc':'office';return render()}
  if(a==='tabord')return tabOrderModal();
  if(a==='brand')return brandModal();
  if(a==='tomv'){const i=+id,d=+b.dataset.d,j=i+d;if(j<0||j>=TO.length)return;[TO[i],TO[j]]=[TO[j],TO[i]];return toDraw()}
  if(a==='toreset'){TO=TABS.map(t=>t[0]).filter(x=>TO0.has(x));return toDraw()}
  if(a==='mlnew'){const m=S.members.find(x=>x.id===id);if(m&&await wr(()=>db.doc('members/'+id).update({tok:newTok()})))toast('أُنشئ رابط الفضاء — انسخه أو أرسله');return}
  if(a==='mlcopy'){const m=S.members.find(x=>x.id===id);if(m&&m.tok)copyTxt(memLink(m));return}
  if(a==='mlwa'){const m=S.members.find(x=>x.id===id);if(!m||!m.tok)return;if(!waNum(m.phone))return toast('لا رقم هاتف صالحًا لهذا العضو');waGo(waLink(m.phone,'السلام عليكم ورحمة الله '+m.name+' \u{1F319}\nهذا فضاؤك الخاص مع '+(cfg().name||'الفرقة')+' \u{1F3B6}\nتجد فيه مهامك ومواعيدك، ويمكنك مراسلة الإدارة منه مباشرة:\n\u{1F517} '+memLink(m)+'\n\nجزاكم الله خيرًا \u{1F932}'));return}
  if(a==='mlall'){const L=S.members.filter(m=>m.active!==false&&!m.tok);if(!L.length)return toast('لكل الأعضاء النشطين روابط بالفعل');if(await wr(()=>db.batch(L.map(m=>['update','members/'+m.id,{tok:newTok()}]))))toast('أُنشئت '+L.length+' روابط');return}
  if(a==='mlview'){const m=S.members.find(x=>x.id===id);if(m)memPreview(m);return}
  if(a==='mmread'){await wr(()=>db.doc('mmsg/'+id).update({st:'read'}));return}
  if(a==='mmreply'){const r=S.mmsg.find(x=>x.id===id);if(!r)return;openModal({title:'الرد على '+r.name,label:'حفظ الرد',html:`<div class="notice info" style="white-space:pre-wrap">${esc(r.text)}</div><div class="field"><label for="mm_r">ردّك (يظهر للعضو في فضائه)</label><textarea id="mm_r" rows="4" style="width:100%">${esc(r.reply||'')}</textarea></div>`,save:async()=>{if(!v('mm_r'))return merr('اكتب الرد.');if(await wr(()=>db.doc('mmsg/'+id).update({reply:v('mm_r'),repAt:Date.now(),st:'done'})))closeModal()}});return}
  if(a==='mmping'){const r=S.mmsg.find(x=>x.id===id),m=r&&S.members.find(x=>x.id===r.mid);if(!m||!waNum(m.phone))return toast('لا رقم هاتف صالحًا');waGo(waLink(m.phone,'السلام عليكم ورحمة الله '+m.name+' \u{1F319}\nرددنا على رسالتك، تجد الرد في فضائك الخاص:\n\u{1F517} '+(m.tok?memLink(m):'')));return}
  if(a==='attsub'){attSub=id==='show'?'show':'train';selEv=null;attFloat=false;return render()}
  if(a==='remcfg')return remModal();
  if(a==='reminst'||a==='remoff'){const off=a==='remoff',p=remGather();try{await saveSettings(p);const r=await srv('remInstall',auth.token,{off,hour:p.remHour});if(!r.ok)return merr(r.msg||'تعذّر');await db.doc('settings/main').update({remAuto:!off});toast(off?'أُوقف الإرسال التلقائي':'فُعِّل الإرسال التلقائي يوميًا');closeModal();render()}catch(err){merr(err.message||'تعذّر الاتصال بالخادم')}return}
  if(a==='remgo'){waSec='general';const ev=S.events.find(x=>x.id===id);if(!ev)return;waTpl='event';waEv=id;waText='';waSel=null;waGrp='all';waSent={};tab='whatsapp';history.replaceState(null,'','#whatsapp');return render()}
  if(a==='remdone'){if(await wr(()=>db.doc('events/'+id).update({remSent:true})))toast('سُجّل التذكير');return}
  if(a==='autopct'){suggestSF();return syncSF()}
  if(a==='soiree')return soireeModal(id||null);
  if(a==='expense')return expenseModal(id||null);
  if(a==='member')return memberModal(id||null);
  if(a==='mcard')return mcardModal(id);
  if(a==='soedit'){const rows=[...document.querySelectorAll('#modal tr[data-extra]')],show=rows.some(r=>r.hidden);rows.forEach(r=>{r.hidden=!show&&!r.querySelector('input[data-sj=on]').checked});b.textContent=show?'إخفاء غير المشاركين':'تعديل المشاركين';return}
  if(a==='roleadd')return roleModal(null);
  if(a==='roleedit')return roleModal(id);
  if(a==='rolerm'){const used=S.users.filter(u=>u.role===id).length;if(used)return toast('لا يمكن حذف منصب يحمله '+used+' مستخدم. غيّر مناصبهم أولًا.');
    if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='حذف'}},3000);return}
    try{await saveSettings({roles:roleList().filter(r=>!r.fixed&&r.id!==id)});toast('حُذف المنصب')}catch(e){toast('تعذّر الحذف')}return}
  if(a==='sotab'){soTab=id;return render()}
  if(a==='request')return requestModal(id||null);
  const upd=async(patch,msg)=>{try{await db.doc('soirees/'+id).update(patch);if(msg)toast(msg)}catch(e){toast('تعذّر الحفظ')}};
  if(a==='soaccept'){const sx=S.soirees.find(x=>x.id===id);if(sx&&sndBlock(sx))return toast('لا تُقبل السهرة: ينقص جهاز الصوت أو مهندس الصوت.');return upd({st:'accepted',planned:false},'قُبلت السهرة. وزّع الأعضاء ثم اضغط «تم التخطيط»')}
  if(a==='soplanned'){const sx=S.soirees.find(x=>x.id===id);if(!sx)return;if(sndBlock(sx))return toast('ينقص جهاز الصوت أو مهندس الصوت: لا يمكن اعتمادها كموعد.');if(!planNames(sx).length)return toast('أسنِد عضوًا واحدًا على الأقل قبل «تم التخطيط».');return upd({st:'accepted',planned:true},'قُبلت السهرة وانتقلت إلى المواعيد')}
  if(a==='soreplan')return upd({planned:false},'أُرجعت إلى التخطيط');
  if(a==='soreject')return upd({st:'rejected'},'رُفض الطلب');
  if(a==='soreopen'||a==='soreopen2')return upd(a==='soreopen2'?{st:'accepted',planned:true}:{st:'request',planned:false},'تمت الإعادة');
  if(a==='plantog'){const sx=S.soirees.find(x=>x.id===id);if(!sx)return;const pl={...(sx.plan||{})},at={...(sx.planAt||{})};pl[b.dataset.m]=b.checked;if(b.checked)at[b.dataset.m]=Date.now();else delete at[b.dataset.m];return upd({plan:pl,planAt:at})}
  if(a==='planall'){const pl={},at={},t0=Date.now();coreMembers().forEach((m,i)=>{pl[m.id]=true;at[m.id]=t0+i});return upd({plan:pl,planAt:at})}
  if(a==='plannone')return upd({plan:{},planAt:{}});
  if(a==='socancel'){if(b.dataset.arm!=='1'){b.dataset.arm='1';const t0=b.textContent;b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent=t0}},3000);return}return upd({st:'cancelled',cancelledAt:Date.now()},'أُلغيت السهرة')}
  if(a==='sodo'){const sx=S.soirees.find(x=>x.id===id);if(!sx)return;try{await db.doc('soirees/'+id).update({st:'done',doneAt:Date.now()})}catch(e){return toast('تعذّر الحفظ')}
    render();toast('نُفّذت السهرة ✅ وهي الآن في «التنفيذ»');return}
  if(a==='mpay'){const sx=S.soirees.find(x=>x.id===id);if(!sx)return;const mp={...(sx.mpaid||{})};mp[b.dataset.m]=!mp[b.dataset.m];try{await db.doc('soirees/'+id).update({mpaid:mp})}catch(e){toast('تعذّر الحفظ')}return}
  if(a==='hostpay'){const sx=S.soirees.find(x=>x.id===id);if(!sx)return;try{await db.doc('soirees/'+id).update({hostPaid:num(sx.hostPaid)>=num(sx.amount)?0:num(sx.amount)})}catch(e){toast('تعذّر الحفظ')}return}
  if(a==='mcardpdf'){const m=S.members.find(x=>x.id===id);if(!m)return;try{merr('جارٍ التجهيز…');await exportPdf('سجل العضو: '+m.name,memberSections(m),'سجل '+m.name+'.pdf');merr('')}catch(e){merr(e.message||'تعذّر التصدير.')}return}
  if(a==='event')return eventModal(id||null);
  if(a==='bank')return bankModal(b.dataset.t);
  if(a==='sobank')return bankModal('deposit',id);
  if(a==='rules')return rulesModal();
  if(a==='settings')return settingsModal();
  if(a==='seed'){b.disabled=true;try{await seed()}catch(e){toast('تعذّر تحميل البيانات التجريبية')}return}
  if(a==='cleardemo'){b.disabled=true;try{await clearDemo()}catch(e){toast('تعذّر الحذف')}return}
  if(a==='del'){ // تأكيد داخل الصفحة بدل confirm
    if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='حذف'}},3000);return}
    const col=b.dataset.c,snap=(S[col]||[]).find(x=>x.id===id),ref=snap?JSON.parse(JSON.stringify(snap)):null;if(ref)delete ref.id;
    try{await db.doc(col+'/'+id).delete();toast('تم الحذف',ref?{label:'↩️ تراجع',fn:async()=>{try{await db.doc(col+'/'+id).set(ref);toast('تمت الاستعادة')}catch(e){toast('تعذّرت الاستعادة')}}}:null)}catch(e){toast('تعذّر الحذف')}return}
  if(a==='delevent'){if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='حذف'}},3000);return}
    try{await db.batch([...S.att.filter(x=>x.eventId===id).map(x=>['delete','att/'+x.id]),['delete','events/'+id]]);toast('حُذفت الحصة')}catch(e){toast('تعذّر الحذف')}return}
  if(a==='att'){const d=attDrafts[selEv];if(!d)return;const mid=b.dataset.m,cur=d.map[mid]||{};d.map[mid]=cur.s===b.dataset.s?{}:{s:b.dataset.s,mins:cur.mins||0,reason:cur.reason||''};if(!d.map[mid].s)delete d.map[mid];return render()}
  if(a==='attedit'){const d={map:{},fromSaved:false};for(const x of S.att.filter(x=>x.eventId===selEv))d.map[x.memberId]={s:x.status,mins:num(x.mins),reason:x.reason||''};attDrafts[selEv]=d;return render()}
  if(a==='attcancel'){delete attDrafts[selEv];return render()}
  if(a==='attsave'){const d=attDrafts[selEv];if(!d)return;let ev0=selEv;const so0=attSo(selEv),plan0=attPlan(selEv),evKey=selEv;
    try{
      const ops=[];
      if(String(ev0).startsWith('s:')){const sid=ev0.slice(2),so=S.soirees.find(x=>x.id===sid);if(!so)return toast('السهرة غير موجودة.');
        const nid=db.collection('events').doc().id;ops.push(['set','events/'+nid,{title:so.title||'سهرة',date:so.date,time:so.time||'',place:so.venue||'',kind:KINDS[so.kind]?so.kind:'local',remind:false,soireeId:sid}]);{const sx={...so,eventId:nid};delete sx.id;ops.push(['set','soirees/'+sid,sx])}
        delete attDrafts[ev0];attDrafts[nid]=d;ev0=nid;selEv=nid}
      const ids=attIds(evKey,d.map).filter(mid=>!(d.rm&&d.rm[mid]));
      for(const mid in (d.rm||{}))if(S.att.some(x=>x.id===ev0+'_'+mid))ops.push(['delete','att/'+ev0+'_'+mid]);
      if(so0){
        const mat=ops.find(o=>o[0]==='set'&&o[1]==='soirees/'+so0.id);
        const sx2=mat?mat[2]:(()=>{const c={...so0};delete c.id;return c})();let chg=!!mat;
        if(stOf(so0)==='accepted'&&ids.length){sx2.st='done';sx2.doneAt=Date.now();chg=true}
        if(plan0){const np={...plan0},pa={...(so0.planAt||{})};Object.keys(d.inv||{}).forEach(k=>{if(!np[k]){np[k]=true;pa[k]=Date.now()}});Object.keys(d.rm||{}).forEach(k=>{delete np[k];delete pa[k]});
          if(JSON.stringify(np)!==JSON.stringify(plan0)){sx2.plan=np;sx2.planAt=pa;chg=true}}
        if(chg&&!mat)ops.push(['set','soirees/'+so0.id,sx2])}
      ids.forEach(mid=>{const c=d.map[mid]||{},st=c.s||'absent';ops.push(['set','att/'+ev0+'_'+mid,{eventId:ev0,memberId:mid,status:st,...(st==='late'?{mins:Math.max(0,Math.round(num(c.mins)))}:{}),...((st==='absent'||st==='excused')&&c.reason?{reason:c.reason}:{})}])});
      await db.batch(ops);delete attDrafts[ev0];toast('تم حفظ الحضور');render()}catch(er){toast('تعذّر الحفظ: '+(er.message||''))}return}
  if(a==='allpresent'){const d=attDrafts[selEv];if(!d)return;const pl=attPlan(selEv);(pl?S.members.filter(m=>pl[m.id]):coreMembers()).filter(m=>!(d.rm&&d.rm[m.id])).forEach(m=>{d.map[m.id]={s:'present',mins:0}});return render()}
  if(a==='savepool'){try{await db.doc('pools/'+year).set({year,amount:Math.max(0,num(v('pool'))),...(num(v('gbase'))>0?{base:num(v('gbase'))}:{}),...(v('gth')!==''?{threshold:Math.min(100,Math.max(0,num(v('gth'))))}:{})});toast('حُفظت إعدادات المنحة')}catch(e){toast('تعذّر الحفظ')}return}
  if(a==='paid'){const key=year+'_'+id,p=S.grantpay.find(x=>x.id===key);
    try{await db.doc('grantpay/'+key).set({year,memberId:id,amount:num(b.dataset.amt),paid:!(p&&p.paid)})}catch(e){toast('تعذّر الحفظ')}return}
  const m=ev.target.closest('[data-pick]');
});
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.id==='year'){year=+t.value;return render()}
  if(t.dataset.act==='expf'){expFilter=t.value;return render()}
  if(t.dataset.act==='archf'){archFilter=t.value;return render()}
  if(t.id==='imp_file'){readImport(t.files[0]);return}
  if(t.id==='u_role'){applyPreset(t.value);return}
  if(t.dataset.mins){const d=attDrafts[selEv];if(d&&d.map[t.dataset.mins])d.map[t.dataset.mins].mins=Math.max(0,Math.round(num(t.value)));return}
  if(t.dataset.reason){const d=attDrafts[selEv];if(d&&d.map[t.dataset.reason])d.map[t.dataset.reason].reason=t.value;return}
  if(t.id==='g_photo'){readPhoto(t.files[0]).then(u=>{if(u){gpDraft=u;const pv=$('#g_pv');if(pv)pv.innerHTML=`<img src="${u}" alt="">`}}).catch(()=>merr('تعذّرت قراءة الصورة.'));return}
  if(t.id==='p_photo'){readPhoto(t.files[0]).then(u=>{if(u){MS.pph=u;const pv=$('#p_pv');if(pv)pv.innerHTML=`<img src="${u}" alt="">`}}).catch(()=>toast('تعذّرت قراءة الصورة.'));return}
  if(t.id==='f_photo'){readPhoto(t.files[0]).then(u=>{if(u){photoDraft=u;const p=$('#photoprev');if(p){p.src=u;p.hidden=false}}}).catch(()=>merr('تعذّرت قراءة الصورة.'));return}
  if(t.id==='f_logo'){readLogo(t.files[0]).then(u=>{if(u){logoDraft=u;const p=$('#logoprev');if(p){p.src=u;p.hidden=false}}}).catch(()=>merr('تعذّرت قراءة الصورة.'));return}
  if(!SF)return;
  if(t.dataset.sj==='on'){const x=SF.m[t.dataset.m];x.on=t.checked;if(!x.on){x.amt=0;x.pct=0}syncSF()}
  if(t.id==='f_e'){const e2=S.events.find(x=>x.id===t.value);if(e2){$('#f_k').value=e2.kind==='travel'?'travel':'local';if(!v('f_t'))$('#f_t').value=e2.title;$('#f_d').value=e2.date;
    if(S.att.some(a=>a.eventId===e2.id))for(const k in SF.m){const st=(S.att.find(a=>a.id===e2.id+'_'+k)||{}).status;SF.m[k].on=st==='present'||st==='late';if(!SF.m[k].on){SF.m[k].amt=0;SF.m[k].pct=0}}
    syncSF()}}});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.mins){const d=attDrafts[selEv];if(d&&d.map[t.dataset.mins])d.map[t.dataset.mins].mins=Math.max(0,Math.round(num(t.value)));return}
  if(t.dataset.reason){const d=attDrafts[selEv];if(d&&d.map[t.dataset.reason])d.map[t.dataset.reason].reason=t.value;return}
  if(SF&&t.dataset.sj==='amt'){const x=SF.m[t.dataset.m];x.amt=num(t.value);x.src='amt';syncSF()}
  if(SF&&t.dataset.sj==='pct'){const x=SF.m[t.dataset.m];x.pct=num(t.value);x.src='pct';syncSF()}
  if(SF&&t.id==='f_a')syncSF();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(cur)closeModal();else if(WIN&&e.target.id!=='gq'&&!document.querySelector('#fxm:not([hidden])'))winClose()}if(e.key==='Enter'&&(e.target.id==='lg_u'||e.target.id==='lg_c'))doLogin()});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS.some(t=>t[0]===h)&&(h!==tab||!WIN)){tab=h;WIN=true;render()}});

/* ---------- الاستيراد والتصدير ---------- */
const LIBS={xlsx:['vendor/xlsx.full.min.js','XLSX'],h2c:['vendor/html2canvas.min.js','html2canvas'],pdf:['vendor/jspdf.umd.min.js','jspdf'],qr:['vendor/qrcode.min.js','qrcode']};
const libP={};
function loadLib(k){const[u,g]=LIBS[k];if(window[g])return Promise.resolve();return libP[k]||(libP[k]=new Promise((res,rej)=>{const e=document.createElement('script');e.src=u;e.onload=res;e.onerror=()=>{delete libP[k];rej(new Error('تعذّر تحميل أداة '+(k==='xlsx'?'Excel':'PDF')+'. تحقق من الاتصال.'))};document.head.appendChild(e)}))}
async function saveFile(name,data){if(!dls)throw new Error('حفظ الملفات غير متاح في هذا العرض.');
  try{await dls.save({filename:name,data});toast('تم حفظ الملف')}catch(e){if(e&&e.code==='declined')return;throw new Error((e&&e.message)||'تعذّر حفظ الملف.')}}
/* ---------- كاتب xlsx منسّق (بلا مكتبات: ملف ZIP بسيط + ورقة بأنماط) ---------- */
const XW=(()=>{
 const enc=new TextEncoder(),X=s=>String(s==null?'':s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
 const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
 function zip(files){const parts=[],cen=[];let off=0;
  files.forEach(([n,s])=>{const nb=enc.encode(n),db=typeof s==='string'?enc.encode(s):s,cr=crc(db),h=new DataView(new ArrayBuffer(30));
   h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,cr,true);h.setUint32(18,db.length,true);h.setUint32(22,db.length,true);h.setUint16(26,nb.length,true);
   parts.push(new Uint8Array(h.buffer),nb,db);
   const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x21,true);c.setUint32(16,cr,true);c.setUint32(20,db.length,true);c.setUint32(24,db.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
   cen.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+db.length});
  const cs=cen.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  const out=new Uint8Array(off+cs+22);let p=0;[...parts,...cen,new Uint8Array(e.buffer)].forEach(a=>{out.set(a,p);p+=a.length});return out}
 function Styles(){const fonts=[],fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'],borders=['<border><left/><right/><top/><bottom/><diagonal/></border>'],nfs=[],xfs=[],map={};
  const pick=(arr,x)=>{let i=arr.indexOf(x);if(i<0){arr.push(x);i=arr.length-1}return i};
  function get(o){o=o||{};const k=JSON.stringify(o);if(map[k]!=null)return map[k];
   const fo=pick(fonts,`<font>${o.b?'<b/>':''}${o.i?'<i/>':''}<sz val="${(o.sz||11)+SZB}"/><color rgb="FF${o.c||'13203F'}"/><name val="${FONT}"/><family val="2"/></font>`),
    fi=o.bg?pick(fills,`<fill><patternFill patternType="solid"><fgColor rgb="FF${o.bg}"/><bgColor indexed="64"/></patternFill></fill>`):0,
    bo=o.bd?pick(borders,`<border>${['left','right','top','bottom'].map(s=>`<${s} style="thin"><color rgb="FF${o.bd}"/></${s}>`).join('')}<diagonal/></border>`):0;
   let nf=0;if(o.nf){const j=pick(nfs,o.nf);nf=164+j}
   xfs.push(`<xf numFmtId="${nf}" fontId="${fo}" fillId="${fi}" borderId="${bo}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${o.h||'right'}" vertical="${o.v||'center'}"${o.wrap?' wrapText="1"':''} readingOrder="2"/></xf>`);
   return map[k]=xfs.length-1}
  get({});
  return{get,xml:()=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${nfs.length?`<numFmts count="${nfs.length}">${nfs.map((f,i)=>`<numFmt numFmtId="${164+i}" formatCode="${X(f)}"/>`).join('')}</numFmts>`:''}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="${borders.length}">${borders.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`}}
 const colL=n=>{let s='';n++;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
 const numOf=c=>{if(typeof c==='number')return isFinite(c)?c:null;if(typeof c!=='string')return null;const t=c.replace(/[,\s]/g,'').replace('\u2212','-');if(t===''||!/^-?\d+(\.\d+)?$/.test(t))return null;if(/^-?0\d/.test(t))return null;return parseFloat(t)};
 const dateOf=c=>{let m=typeof c==='string'&&c.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m){const q=typeof c==='string'&&c.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!q)return null;m=[0,q[3],q[2],q[1]]}const t=Date.UTC(+m[1],+m[2]-1,+m[3]);return isNaN(t)?null:Math.round(t/864e5+25569)};
 const C0={ink:'13203F',line:'C9D5EA',head:'2A78D6',req:'C2410C',band:'1B4F9C',sub:'EAF1FB',zebra:'F4F8FD',note:'FFF8E1',noteC:'7A5B00'};let C=C0,FONT='Tahoma',SZB=0,ZEB=1,FRZ=1,FLT=1,ORI='a',PAP=9,FNOTE='';
 const TABC=['2A78D6','0E9F6E','C2410C','6D28D9','0E7490','B45309','BE185D','4D7C0F'];
 function build(sheets,meta){
  {const f=meta.fx||{},k=f.xc;C=k?{...C0,band:k.c1,head:k.c2,sub:k.tint,zebra:k.tint}:C0;FONT=f.xfont||'Tahoma';SZB=f.size==='s'?-1:f.size==='l'?1.5:0;ZEB=f.zebra===0?0:1;FRZ=f.xfreeze===0?0:1;FLT=f.xfilter===0?0:1;ORI=f.xorient||'a';PAP={a4:9,a3:8,letter:1}[f.paper]||9;FNOTE=String(f.note||'').trim()}
  const st=Styles(),files=[],names=[],dn=[],LG=meta.logo||null,LGX=[];
  sheets.forEach((sh,si)=>{
   const cols=sh.cols.map(c=>typeof c==='string'?{h:c}:c),nc=Math.max(1,cols.length),last=colL(nc-1),rows=sh.rows||[],pad=sh.pad||0,total=rows.length+pad;
   // نوع كل عمود: رقم/تاريخ/نص
   cols.forEach((c,j)=>{if(c.t)return;const vs=rows.map(r=>r[j]).filter(v=>v!==''&&v!=null);
    const ph=v=>/^[—–-]$/.test(String(v).trim()),nv=vs.filter(v=>!ph(v));if(nv.length&&nv.every(v=>numOf(v)!==null))c.t='num';else if(vs.length&&vs.every(v=>dateOf(v)!==null))c.t='date';else c.t='text'});
   cols.forEach((c,j)=>{if(c.t==='num'){const vs=rows.map(r=>numOf(r[j])).filter(v=>v!==null);c.dec=vs.some(v=>Math.abs(v-Math.round(v))>1e-9)}});
   const R=[],merges=[],rh={};let r=1;
   const band=(txt,o,h)=>{const s=st.get(o);R.push(`<row r="${r}" ht="${h}" customHeight="1">${cols.map((_,j)=>`<c r="${colL(j)}${r}" s="${s}"${j===0?` t="inlineStr"><is><t xml:space="preserve">${X(txt)}</t></is></c>`:'/>'}`).join('')}</row>`);if(nc>1)merges.push(`${colL(0)}${r}:${last}${r}`);r++};
   if(sh.title){band(sh.title,{b:1,sz:15,c:'FFFFFF',bg:C.band,h:'right',wrap:1},LG?46:32);if(sh.sub)band(sh.sub,{sz:10,c:'3B4A6B',bg:C.sub,h:'right',wrap:1},LG?24:21);R.push(`<row r="${r}" ht="6" customHeight="1"/>`);r++}
   (sh.notes||[]).forEach(n=>{const lines=String(n).split('\n').reduce((a,l)=>a+Math.max(1,Math.ceil(l.length/Math.max(30,nc*14))),0);band(n,{sz:10.5,c:C.noteC,bg:C.note,h:'right',v:'top',wrap:1},Math.max(20,lines*16+4))});
   if((sh.notes||[]).length){R.push(`<row r="${r}" ht="6" customHeight="1"/>`);r++}
   const hr=r;
   R.push(`<row r="${r}" ht="${sh.hh||26}" customHeight="1">${cols.map((c,j)=>`<c r="${colL(j)}${r}" s="${st.get({b:1,c:'FFFFFF',bg:c.req?C.req:C.head,h:'center',wrap:1,bd:'FFFFFF'})}" t="inlineStr"><is><t xml:space="preserve">${X(c.h)}</t></is></c>`).join('')}</row>`);r++;
   const first=r,tpl=!!sh.tpl;
   for(let i=0;i<total;i++){const row=rows[i]||[],z=!tpl&&ZEB&&i%2===1,bg=z?C.zebra:undefined;let ml=1;
    const cells=cols.map((c,j)=>{const v=row[j],ref=colL(j)+r;
     const base={bd:C.line,bg,wrap:1,v:'center'};
     if(c.t==='num'){const n=numOf(v);const s=st.get({...base,h:'center',nf:c.dec?'#,##0.00':'#,##0'});return n===null?(v===''||v==null?`<c r="${ref}" s="${s}"/>`:`<c r="${ref}" s="${st.get({...base,h:'right'})}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`):`<c r="${ref}" s="${s}"><v>${n}</v></c>`}
     if(c.t==='date'){const d=dateOf(v),s=st.get({...base,h:'center',nf:'yyyy-mm-dd'});return d!==null?`<c r="${ref}" s="${s}"><v>${d}</v></c>`:(v===''||v==null?`<c r="${ref}" s="${s}"/>`:`<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`)}
     const s=st.get({...base,h:c.center?'center':'right',v:/\n/.test(String(v==null?'':v))?'top':'center'});
     if(v===''||v==null)return `<c r="${ref}" s="${s}"/>`;const t=String(v);ml=Math.max(ml,t.split('\n').reduce((a,l)=>a+Math.max(1,Math.ceil(l.length/Math.max(12,(c.w||20)*1.1))),0));
     return `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(t)}</t></is></c>`}).join('');
    R.push(`<row r="${r}"${ml>1?` ht="${Math.min(300,ml*16+6)}" customHeight="1"`:(sh.rowH?` ht="${sh.rowH}" customHeight="1"`:'')}>${cells}</row>`);r++}
   const lastRow=r-1;
   if(FNOTE){R.push(`<row r="${r}" ht="6" customHeight="1"/>`);r++;band(FNOTE,{sz:10.5,c:C.noteC,bg:C.note,h:'right',v:'top',wrap:1},Math.max(22,String(FNOTE).split('\n').length*17+6))}
   const wid=cols.map((c,j)=>c.w||Math.min(46,Math.max(11,String(c.h).length*1.5+4,...rows.slice(0,80).map(x=>{const t=String(x[j]==null?'':x[j]);return Math.max(...t.split('\n').map(l=>l.length))*1.15+3}))));
   const cw=wid.map((w,j)=>`<col min="${j+1}" max="${j+1}" width="${w.toFixed(1)}" customWidth="1"/>`).join('');
   let dv='';const dvs=[];cols.forEach((c,j)=>{if(c.list&&total)dvs.push(`<dataValidation type="list" errorStyle="warning" allowBlank="1" showInputMessage="1" showErrorMessage="1" errorTitle="قيمة غير معتادة" error="القيم المعتادة: ${X(c.list.join('، '))}" promptTitle="${X(c.h)}" prompt="${X(c.list.join(' / '))}" sqref="${colL(j)}${first}:${colL(j)}${lastRow}"><formula1>"${X(c.list.join(','))}"</formula1></dataValidation>`)});
   if(dvs.length)dv=`<dataValidations count="${dvs.length}">${dvs.join('')}</dataValidations>`;
   const freeze=sh.freeze!==false&&FRZ,fc=sh.freezeCol&&nc>5;
   const pane=freeze?(fc?`<pane xSplit="1" ySplit="${hr}" topLeftCell="B${hr+1}" activePane="bottomRight" state="frozen"/><selection pane="topRight"/><selection pane="bottomLeft"/><selection pane="bottomRight" activeCell="B${hr+1}" sqref="B${hr+1}"/>`:`<pane ySplit="${hr}" topLeftCell="A${hr+1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${hr+1}" sqref="A${hr+1}"/>`):'';
   const nm=String(sh.name||'ورقة '+(si+1)).replace(/[\[\]:*?\/\\']/g,' ').trim().slice(0,28)||('ورقة '+(si+1));let u=nm,k=2;while(names.includes(u))u=nm.slice(0,26)+' '+(k++);names.push(u);
   if(sh.print!==false&&total)dn.push(`<definedName name="_xlnm.Print_Titles" localSheetId="${si}">'${X(u)}'!$${hr}:$${hr}</definedName>`);
   const xml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><tabColor rgb="FF${sh.tab||TABC[si%TABC.length]}"/><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${last}${Math.max(lastRow,1)}"/><sheetViews><sheetView rightToLeft="1" showGridLines="0"${si===0?' tabSelected="1"':''} workbookViewId="0" zoomScale="${sh.zoom||100}">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="20" customHeight="1"/><cols>${cw}</cols><sheetData>${R.join('')}</sheetData>${sh.filter!==false&&FLT&&rows.length?`<autoFilter ref="A${hr}:${last}${hr+rows.length}"/>`:''}${merges.length?`<mergeCells count="${merges.length}">${merges.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}${dv}<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="${PAP}" orientation="${ORI==='p'?'portrait':ORI==='l'?'landscape':(nc>6?'landscape':'portrait')}" fitToWidth="1" fitToHeight="0"/><headerFooter><oddHeader>&amp;R&amp;"Tahoma,Bold"&amp;10${X(meta.org||"")}&amp;L&amp;9${X(sh.title||meta.title||"")}</oddHeader><oddFooter>&amp;R&amp;9${X(meta.org||"")}&amp;C&amp;P / &amp;N&amp;L&amp;9&amp;D</oddFooter></headerFooter>${LG&&sh.title?'<drawing r:id="rId1"/>':''}</worksheet>`;
   files.push([`xl/worksheets/sheet${si+1}.xml`,xml]);
   if(LG&&sh.title){const lw=Math.round((wid[nc-1]||12)*7+5),off=Math.max(0,lw-62)*9525;
    files.push([`xl/worksheets/_rels/sheet${si+1}.xml.rels`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${si+1}.xml"/></Relationships>`],
     [`xl/drawings/drawing${si+1}.xml`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><xdr:oneCellAnchor><xdr:from><xdr:col>${nc-1}</xdr:col><xdr:colOff>${off}</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>38100</xdr:rowOff></xdr:from><xdr:ext cx="${56*9525}" cy="${56*9525}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${56*9525}" cy="${56*9525}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>`],
     [`xl/drawings/_rels/drawing${si+1}.xml.rels`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/logo.${LG.ext}"/></Relationships>`]);LGX.push(si+1)}});
  if(LG)files.push(['xl/media/logo.'+LG.ext,LG.bytes]);
  const ct=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${LG?`<Default Extension="${LG.ext}" ContentType="image/${LG.ext}"/>`:""}${LGX.map(i=>`<Override PartName="/xl/drawings/drawing${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`).join("")}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
  const iso=new Date().toISOString().replace(/\.\d+Z$/,'Z');
  const out=[['[Content_Types].xml',ct],
   ['_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
   ['docProps/core.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(meta.title||'')}</dc:title><dc:creator>${X(meta.org||'')}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${iso}</dcterms:created></cp:coreProperties>`],
   ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/></bookViews><sheets>${names.map((n,i)=>`<sheet name="${X(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${dn.length?`<definedNames>${dn.join('')}</definedNames>`:''}</workbook>`],
   ['xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
   ['xl/styles.xml',st.xml()],...files];
  return zip(out)}
 return{build}})();
async function xlLogo(fx){if(fx&&fx.logo===0)return null;try{const u=cfg().logo;if(!u)return null;const r=await fetch(u,{cache:'force-cache'}),u8=new Uint8Array(await r.arrayBuffer());const ext=(u8[0]===0x89&&u8[1]===0x50)?'png':(u8[0]===0xFF&&u8[1]===0xD8)?'jpeg':null;return ext?{bytes:u8,ext}:null}catch(e){return null}}
const emoH=h=>{const m=emoOf(h);return m?m+' '+h:h};
async function exportXlsx(title,sections,fname,fx0){
  const fx=fx0||await fxAsk('xlsx',title);if(!fx)return;
  const org=cfg().name||'الفرقة',stp=stamp(Date.now());
  const sheets=sections.map(sc=>({name:emoH(sc.h),title:'📊 '+title,sub:sc.h+' · '+sc.rows.length+' سجل · أُصدر في '+stp,cols:sc.cols.map(h=>({h:emoH(String(h)),center:/^(الحالة|النوع|الفئة|الصنف|الصفة)/.test(String(h))})),rows:sc.rows.map(r=>r.map((v,j)=>{const x=listify(v,String(sc.cols[j]||''));return typeof x==='string'&&x.includes('\n')?bulletsOf(x).map(y=>'• '+y).join('\n'):x})),freezeCol:true}));
  const u8=XW.build(sheets,{org,title,logo:await xlLogo(fx),fx:{...fx,xc:fxHex(fxCols(fx))}});await saveFile(fname,u8.buffer)}
const IMPHELP={
 repertoire:{'العنوان':{req:1,fmt:'اسم النشيد (لا يتكرر)'},'الريتم':{t:'num',fmt:'رقم: عدد النبضات في الدقيقة، مثل 90'},'المدة (دقائق)':{t:'num',fmt:'رقم بالدقائق، مثل 4'},'المستوى':{list:['جديد','تدريب','جاهز للأداء'],fmt:'جديد / تدريب / جاهز للأداء'},'النوع':{list:['بالإيقاع','بدون إيقاع'],fmt:'بالإيقاع / بدون إيقاع'},'الرابط':{fmt:'رابط كامل يبدأ بـ https://'},'الكلمات':{fmt:'اختياري. # عنوان مقطع · «ف:» للفرد · «ج:» للجماعة · * بين الشطرين'}},
 members:{'الاسم':{req:1,fmt:'اسم العضو (لا يتكرر)'},'الوزن':{t:'num',fmt:'رقم، والافتراضي 1'},'الصنف':{req:1,list:['أساسي','ثانوي','خارجي'],fmt:'أساسي / ثانوي / خارجي'},'الحالة':{list:['نشط','معطل'],fmt:'نشط / معطل (الافتراضي نشط)'}},
 expenses:{'التاريخ':{req:1,t:'date',fmt:'تاريخ بصيغة 2026-03-14'},'البيان':{req:1,fmt:'وصف المصروف'},'الفئة':{req:1,list:['تربص','رحلة','عتاد','أخرى'],fmt:'تربص / رحلة / عتاد / أخرى'},'المبلغ':{req:1,t:'num',fmt:'رقم أكبر من صفر'}},
 bank:{'التاريخ':{req:1,t:'date',fmt:'تاريخ بصيغة 2026-03-14'},'النوع':{req:1,list:['دفعة','سحب'],fmt:'دفعة / سحب'},'المبلغ':{req:1,t:'num',fmt:'رقم أكبر من صفر'}},
 grant:{'السنة':{req:1,t:'num',fmt:'سنة من 4 أرقام، مثل 2026'},'المبلغ':{req:1,t:'num',fmt:'رقم (يمكن أن يكون صفرًا)'}},
 soirees:{'العنوان':{req:1,fmt:'عنوان السهرة'},'التاريخ':{req:1,t:'date',fmt:'تاريخ بصيغة 2026-03-14'},'النوع':{req:1,list:['محلية','سفرية'],fmt:'محلية / سفرية'},'الثمن':{req:1,t:'num',fmt:'ثمن السهرة، رقم أكبر من صفر'},'المدفوع من الصاحب':{t:'num',fmt:'رقم؛ والفارغ = لم يدفع'},__m:{t:'num',fmt:'مبلغ هذا العضو؛ والفارغ = لم يشارك'}},
 attendance:{'الحصة':{req:1,fmt:'اسم الحصة، مثل «تدريب الخميس»'},'التاريخ':{req:1,t:'date',fmt:'تاريخ بصيغة 2026-03-14'},'النوع':{req:1,list:['تدريب','حفلة محلية','حفلة سفرية'],fmt:'تدريب / حفلة محلية / حفلة سفرية'},__m:{list:['حاضر','غائب','متأخر','عذر'],fmt:'حاضر / غائب / متأخر 10 (بالدقائق) / عذر'}}};
const IMPNOTE={soirees:'أسماء الأعضاء أعمدة إضافية: اكتب مبلغ كل عضو تحت اسمه (الفارغ = لم يشارك)، ومجموع المبالغ لا يتجاوز ثمن السهرة.',attendance:'تحت اسم كل عضو اكتب: حاضر، أو غائب، أو متأخر 10 (عدد الدقائق)، أو عذر. والخانة الفارغة تُترك دون تسجيل.'};
async function exportTemplate(t){
  const cols=schemaCols(t),H=IMPHELP[t]||{},sample=IMPS[t].sample(cols),org=cfg().name||'الفرقة',base=IMPS[t].cols.length,nm=TABFULL[t];
  const meta=cols.map((c,j)=>{const h=H[c]||(j>=base?H.__m:null)||{};return{c,j,req:!!h.req,fmt:h.fmt||'نص حر',list:h.list,t:h.t,ex:sample[j]}});
  const info=meta.filter(m=>m.j<base).map(m=>[m.c,m.req?'مطلوب':'اختياري',m.fmt,m.ex===''||m.ex==null?'—':String(m.ex)]);
  if(cols.length>base)info.push(['أسماء الأعضاء ('+(cols.length-base)+' عمودًا)','اختياري',(H.__m||{}).fmt||'',String(sample[base]==null||sample[base]===''?'—':sample[base])]);
  const steps='طريقة الاستعمال:\n١) انتقل إلى ورقة «البيانات».\n٢) اكتب صفًّا واحدًا لكل سجل ابتداءً من أول سطر تحت العناوين.\n٣) الأعمدة البرتقالية مطلوبة والزرقاء اختيارية، ولا تغيّر أسماء الأعمدة.\n٤) احفظ الملف ثم ارفعه من زر «استيراد» (حتى 500 صف في المرة الواحدة).'+(IMPNOTE[t]?'\n'+IMPNOTE[t]:'');
  const sheets=[
   {name:'البيانات',title:'📥 '+org+' — قالب استيراد: '+nm,sub:'الأعمدة البرتقالية مطلوبة · الزرقاء اختيارية · التفاصيل والأمثلة في ورقة «تعليمات»',tpl:1,pad:60,filter:false,freezeCol:true,tab:'C2410C',
    cols:meta.map(m=>({h:m.c,req:m.req,list:m.list,t:m.t||(m.list?'text':'text'),center:!!(m.list||m.t),w:m.j>=base?13:Math.min(34,Math.max(14,String(m.c).length*1.6+4))})),rows:[]},
   {name:'تعليمات',title:'📖 كيف تملأ القالب؟ — '+nm,sub:'اقرأ الخطوات ثم راجع جدول الأعمدة',notes:[steps],cols:[{h:'العمود',w:26},{h:'مطلوب؟',w:12,center:1},{h:'الصيغة المقبولة',w:54},{h:'مثال',w:34}],rows:info,filter:false,freeze:false,tab:'2A78D6'}];
  const u8=XW.build(sheets,{org,title:'قالب '+nm,logo:await xlLogo(FX),fx:{...FX,xc:fxHex(fxCols(FX)),note:'',xorient:'a'}});await saveFile('قالب '+nm+'.xlsx',u8.buffer)}
const LISTCOL=/(الحاضرون|المشاركون|الأعضاء|المهام|المسؤولون|المحاور|الأدوات|الفريق|العتاد|المنشدون|الأناشيد|المدعوون|طريقة|المخطَّط|المخطط)/;
function listify(v,col){if(typeof v!=='string'||v.includes('\n'))return v;const p=v.split('، ').map(x=>x.trim()).filter(Boolean);
  if((p.length>=3||(p.length>=2&&LISTCOL.test(col||'')))&&p.every(x=>x.length<=48&&!/[.:؟!]$/.test(x)))return p.join('\n');return v}
const ulHtml=(a,cols)=>`<div style="margin:3px 0 8px;padding-right:10px;${cols?'columns:'+cols+';column-gap:28px;':''}line-height:1.9">${a.map(x=>`<div style="break-inside:avoid"><span style="color:#2A78D6;font-weight:800">●</span>&nbsp;${esc(x)}</div>`).join('')}</div>`;
const bulletsOf=v=>String(v).split('\n').map(x=>x.replace(/^\s*(?:[•\-–]|\d+[.)])\s*/,'').trim()).filter(Boolean);
function recSections(secs){
  const lab='style="color:#6B7893;font-size:11.5px"',val='style="font-weight:600"',TG={'الفنان':'#c2410c','المجموعة':'#0e7490','الكل':'#6d28d9'};
  return secs.map(sc=>{
    const head=`<h2 style="font-size:17px;margin:24px 0 8px;color:#2A78D6;border-right:4px solid #2A78D6;padding:2px 10px 2px 0">${esc(sc.h)}</h2>`;
    if(sc.poem)return head+sc.rows.map(r=>{
      if(!r[0]&&r[1]&&!r[2]&&/^— /.test(r[1]))return `<h3 style="text-align:center;color:#2A78D6;margin:16px 0 4px;font-size:14px">${esc(r[1].replace(/^— | —$/g,''))}</h3>`;
      return `<div class="rec" style="display:flex;justify-content:center;align-items:baseline;gap:30px;margin:4px 0;font-size:17px;font-family:Amiri,'IBM Plex Sans Arabic',serif">${r[0]?`<small style="font-size:10px;font-weight:700;color:${TG[r[0]]||'#56637F'};min-width:48px;text-align:center">${esc(r[0])}</small>`:'<small style="min-width:48px"></small>'}<span style="flex:1;text-align:center">${esc(r[1])}</span><span style="flex:1;text-align:center">${esc(r[2])}</span></div>`}).join('');
    if(!sc.rows.length)return head+`<p style="color:#6B7893">لا بيانات.</p>`;
    const isShort=v=>v.length<=34&&!v.includes('\n');
    return head+`<p style="margin:0 0 6px;color:#6B7893;font-size:11.5px">${sc.rows.length} سجل</p>`+sc.rows.map(r=>{
      const pairs=sc.cols.map((c,j)=>[c,listify(String(r[j]==null?'':r[j]),c)]).slice(1).filter(([,v])=>v.trim()&&v!=='—');
      const sh=pairs.filter(([,v])=>isShort(v)),lg=pairs.filter(([,v])=>!isShort(v));
      return `<div class="rec" style="padding:9px 14px;margin:0 0 7px;border:1px solid #DCE4F2;border-right:3px solid #2A78D6;border-radius:6px;background:#FAFCFF"><h3 style="margin:0 0 4px;font-size:14px">${esc(r[0]||'—')}</h3>`
        +(sh.length?`<div>${sh.map(([c,v])=>`<span style="display:inline-block;width:32%;vertical-align:top;margin:0 0 4px"><span ${lab}>${esc(emoOf(c)?emoOf(c)+' '+c:c)}</span><br><span ${val}>${esc(v)}</span></span>`).join('')}</div>`:'')
        +lg.map(([c,v])=>v.includes('\n')?`<div style="margin:4px 0"><span ${lab}>${esc(emoOf(c)?emoOf(c)+' '+c:c)}:</span>${ulHtml(bulletsOf(v),bulletsOf(v).length>=6?2:0)}</div>`:`<p style="margin:2px 0 4px"><span ${lab}>${esc(emoOf(c)?emoOf(c)+' '+c:c)}:</span> ${esc(v)}</p>`).join('')+`</div>`}).join('')}).join('')}
/* ---------- خيارات الإصدار: الخطوط والألوان والتنسيق قبل التصدير ---------- */
const FXT={blue:['أزرق مؤسسي','1B4F9C','2A78D6','EEF4FC'],green:['أخضر زمردي','0F6B4A','16A06E','E8F6EF'],purple:['بنفسجي','4B2E9E','6D4CD6','F0ECFB'],orange:['برتقالي دافئ','A8470F','E0661F','FDEEE3'],teal:['فيروزي','0B6477','0E9AB5','E6F5F8'],mono:['رمادي (مناسب للطباعة بالأبيض والأسود)','2B2B2B','5A5A5A','F0F0F0'],custom:['لون مخصّص…']};
const FXF=[['Tajawal','Tajawal — عصري واضح'],['IBM Plex Sans Arabic','IBM Plex Sans Arabic — رسمي'],['Cairo','Cairo — عريض'],['Amiri','Amiri — نسخ تقليدي']];
const FXX=[['Tahoma','Tahoma'],['Arial','Arial'],['Calibri','Calibri'],['Segoe UI','Segoe UI'],['Times New Roman','Times New Roman']];
const FXD={theme:'blue',c1:'#1B4F9C',c2:'#2A78D6',font:'Tajawal',xfont:'Tahoma',size:'m',logo:1,head:'full',date:1,pn:1,zebra:1,sign:0,paper:'a4',orient:'p',note:'',ask:1,xorient:'a',xfreeze:1,xfilter:1};
let FX={...FXD};try{Object.assign(FX,JSON.parse(localStorage.getItem('fx')||'{}'))}catch(e){}
const fxSave=()=>{try{localStorage.setItem('fx',JSON.stringify(FX))}catch(e){}};
const fxMix=(h,k)=>{h=String(h).replace('#','');if(h.length!==6)return'#EEF4FC';const m=i=>Math.round(parseInt(h.substr(i,2),16)*(1-k)+255*k).toString(16).padStart(2,'0');return'#'+m(0)+m(2)+m(4)};
const fxCols=o=>{const t=FXT[o.theme];return(!t||o.theme==='custom'||!t[1])?{c1:o.c1,c2:o.c2,tint:fxMix(o.c2,.9)}:{c1:'#'+t[1],c2:'#'+t[2],tint:'#'+t[3]}};
const fxHex=c=>({c1:c.c1.replace('#','').toUpperCase(),c2:c.c2.replace('#','').toUpperCase(),tint:c.tint.replace('#','').toUpperCase()});
function fxAsk(kind,title){
  if(kind!=='edit'&&!FX.ask)return Promise.resolve({...FX});
  return new Promise(res=>{
    const box=$('#fxm'),pdf=kind!=='xlsx',xl=kind!=='pdf',o={...FX};
    const S_=(l,id,pairs,val)=>`<div class="field"><label for="${id}">${l}</label><select id="${id}">${pairs.map(([v,t])=>`<option value="${v}"${String(v)===String(val)?' selected':''}>${t}</option>`).join('')}</select></div>`;
    const YN=(l,id,val,a='نعم',b='لا')=>S_(l,id,[['1',a],['0',b]],val?'1':'0');
    box.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="خيارات الإصدار"><header><h2>\u{1F3A8} ${kind==='edit'?'خيارات الإصدار الافتراضية':'خيارات الإصدار — '+esc(title)}</h2><button class="btn ghost sm" data-fx="no">إغلاق</button></header>
    <div class="mb"><div id="fx_pv"></div>
    <div class="grid2">${S_('القالب اللوني','fx_theme',Object.entries(FXT).map(([k,v])=>[k,v[0]]),o.theme)}
    <div class="field" id="fx_cust"><label>الألوان المخصّصة</label><div style="display:flex;gap:8px;align-items:center"><input type="color" id="fx_c1" value="${esc(o.c1)}" aria-label="اللون الرئيسي"><input type="color" id="fx_c2" value="${esc(o.c2)}" aria-label="لون التمييز"><small>رئيسي · تمييز</small></div></div>
    ${pdf?S_('خط الوثيقة (PDF)','fx_font',FXF,o.font):''}${xl?S_('خط ورقة Excel','fx_xfont',FXX,o.xfont):''}
    ${S_('حجم الخط','fx_size',[['s','صغير'],['m','متوسط'],['l','كبير']],o.size)}${YN('تظليل الصفوف بالتناوب','fx_zebra',o.zebra,'نعم','لا')}
    ${pdf?S_('الشعار','fx_logo',[['1','مع الشعار'],['0','بدون شعار']],o.logo?'1':'0')+S_('الترويسة','fx_head',[['full','كاملة: المؤسسة + العنوان + التاريخ'],['title','العنوان فقط'],['none','بدون ترويسة']],o.head)+S_('اتجاه الورقة','fx_orient',[['p','عمودي'],['l','أفقي']],o.orient)+YN('تاريخ الإصدار','fx_date',o.date,'يظهر','يُخفى')+YN('ترقيم الصفحات','fx_pn',o.pn,'يظهر','يُخفى')+YN('خانة الإمضاء والختم','fx_sign',o.sign,'تظهر','تُخفى'):''}
    ${S_('حجم الورقة','fx_paper',[['a4','A4'],['a3','A3 (للجداول العريضة)'],['letter','Letter']],o.paper)}
    ${xl&&!pdf?S_('اتجاه الورقة (طباعة)','fx_xorient',[['a','تلقائي'],['p','عمودي'],['l','أفقي']],o.xorient)+YN('تثبيت صف العناوين','fx_xfreeze',o.xfreeze)+YN('أزرار التصفية','fx_xfilter',o.xfilter):''}</div>
    <div class="field"><label for="fx_note">ملاحظات تُدرج أسفل الوثيقة (اختياري)</label><textarea id="fx_note" rows="3" placeholder="مثال: وثيقة داخلية خاصة بأعضاء الفرقة">${esc(o.note)}</textarea></div>
    <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fx_ask"${o.ask?' checked':''}> اسألني عن هذه الخيارات في كل إصدار (يمكنك تعديلها لاحقًا من زر \u{1F3A8} في الشريط العلوي)</label></div>
    <footer><button class="btn" data-fx="ok">${kind==='edit'?'حفظ الخيارات':'إصدار'}</button><button class="btn ghost" data-fx="no">إلغاء</button><button class="btn ghost" data-fx="reset" title="العودة للقيم الأصلية">استرجاع الافتراضي</button></footer></div>`;
    box.hidden=false;
    const g=id=>document.getElementById(id),read=()=>{const t={...o};t.theme=g('fx_theme').value;t.c1=g('fx_c1').value;t.c2=g('fx_c2').value;t.size=g('fx_size').value;t.zebra=+g('fx_zebra').value;t.paper=g('fx_paper').value;t.note=g('fx_note').value;t.ask=g('fx_ask').checked?1:0;
      if(g('fx_font'))t.font=g('fx_font').value;if(g('fx_xfont'))t.xfont=g('fx_xfont').value;
      if(g('fx_logo')){t.logo=+g('fx_logo').value;t.head=g('fx_head').value;t.orient=g('fx_orient').value;t.date=+g('fx_date').value;t.pn=+g('fx_pn').value;t.sign=+g('fx_sign').value}
      if(g('fx_xorient')){t.xorient=g('fx_xorient').value;t.xfreeze=+g('fx_xfreeze').value;t.xfilter=+g('fx_xfilter').value}return t};
    const pv=()=>{const t=read(),c=fxCols(t),fam=pdf?`'${t.font}'`:`'${t.xfont}'`,fs=t.size==='s'?12:t.size==='l'?15:13.5;g('fx_cust').style.display=t.theme==='custom'?'':'none';
      g('fx_pv').innerHTML=`<div style="border:1px solid var(--line);border-radius:10px;overflow:hidden;font-family:${fam},sans-serif;font-size:${fs}px;background:#fff;color:#13203F"><div style="background:linear-gradient(135deg,${c.c1},${c.c2});color:#fff;padding:10px 14px;font-weight:700">${esc(cfg().name||'اسم الفرقة')} — معاينة الترويسة</div><table style="width:100%;border-collapse:collapse"><thead><tr><th style="background:${c.c1};color:#fff;padding:5px 10px;text-align:right">العمود</th><th style="background:${c.c1};color:#fff;padding:5px 10px;text-align:right">القيمة</th></tr></thead><tbody><tr><td style="padding:5px 10px;border:1px solid #DCE4F2">سطر أول</td><td style="padding:5px 10px;border:1px solid #DCE4F2">1,200</td></tr><tr><td style="padding:5px 10px;border:1px solid #DCE4F2;${t.zebra?'background:'+c.tint:''}">سطر ثانٍ</td><td style="padding:5px 10px;border:1px solid #DCE4F2;${t.zebra?'background:'+c.tint:''}">3,400</td></tr></tbody></table></div>`};
    pv();box.oninput=pv;box.onchange=pv;
    const done=v=>{box.hidden=true;box.innerHTML='';box.onclick=null;document.removeEventListener('keydown',esc_,true);res(v)},
      esc_=e=>{if(e.key==='Escape'){e.stopPropagation();done(null)}};document.addEventListener('keydown',esc_,true);
    box.onclick=e=>{const b=e.target.closest('[data-fx]');if(!b)return;const a=b.dataset.fx;
      if(a==='ok'){const t=read();Object.assign(FX,t);fxSave();done({...FX})}else if(a==='no')done(null);
      else if(a==='reset'){Object.assign(o,FXD);for(const k in FXD){const e2=g('fx_'+k);if(e2){if(e2.type==='checkbox')e2.checked=!!FXD[k];else e2.value=String(typeof FXD[k]==='number'&&k!=='size'?FXD[k]:FXD[k])}}g('fx_logo')&&(g('fx_logo').value='1');pv()}};
    const f=g('fx_theme');if(f)f.focus()})}
const FXP={a4:[794,1123],a3:[1123,1587],letter:[816,1056]};
async function exportPdf(title,sections,fname,raw,opts){
  const o=opts||await fxAsk('pdf',title);if(!o)return false;
  await loadLib('h2c');await loadLib('pdf');
  const FF=`"${o.font}","IBM Plex Sans Arabic",Tahoma,sans-serif`,cl=fxCols(o);
  try{const ar='حفل بعد العرس 0123 ABC ';await Promise.all([...[400,500,600,700,800].map(w=>document.fonts.load(`${w} 16px "${o.font}"`,ar)),document.fonts.load('700 24px Amiri',ar),document.fonts.load('400 20px Amiri',ar)]);await document.fonts.ready}catch(e){}
  let [PW,PH]=FXP[o.paper]||FXP.a4;if(o.orient==='l')[PW,PH]=[PH,PW];
  const MX=44,TOP1=o.head==='none'?30:34,TOPN=o.head==='none'?40:72,BOT=o.pn||o.date?56:34,BW=PW-2*MX,fs=o.size==='s'?11.5:o.size==='l'?14:12.5;
  const org=cfg().name||'';let lg=cfg().logo||'';if(o.logo&&lg&&!/^data:/.test(lg)){try{const rr=await fetch(lg,{cache:'force-cache'}),bb=await rr.blob();lg=await new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(bb)})}catch(e){lg=''}}const lgOk=!!o.logo&&/^data:image\//.test(lg||''),issued=stamp(Date.now());
  const ttl=org&&String(title).startsWith(org+' — ')?String(title).slice(org.length+3):String(title);
  const host=document.createElement('div');host.className='pdfx';
  host.style.cssText='position:fixed;left:-10000px;top:0;width:'+BW+'px;background:#fff;color:#13203F;box-sizing:border-box;direction:rtl;font-family:'+FF+';font-size:'+fs+'px;line-height:1.65';
  const css=`.pdfx h2{font-size:${fs+3.5}px!important;margin:20px 0 8px!important;color:${cl.c1}!important;background:${cl.tint};border:0!important;border-right:4px solid ${cl.c2}!important;padding:6px 12px 6px 8px!important;border-radius:0 6px 6px 0}
.pdfx h3{color:#13203F!important}.pdfx table{border-collapse:collapse!important;width:100%}
.pdfx th{background:${cl.c1}!important;color:#fff!important;border:1px solid ${cl.c1}!important;padding:7px 9px!important;font-weight:600!important;font-size:${fs-.5}px}
.pdfx td{border:1px solid #DCE4F2!important;padding:6px 9px!important}${o.zebra?`.pdfx tbody tr:nth-child(even) td{background:${cl.tint}}`:''}`;
  const head=o.head==='none'?'':`<div class="pbk" style="background:${o.theme==='mono'?cl.c1:`linear-gradient(135deg,${cl.c1},${cl.c2})`};color:#fff;border-radius:12px;padding:20px 22px;display:flex;align-items:center;gap:16px;margin:0 0 16px">${lgOk?`<img id="pdflogo" src="${esc(lg)}" alt="" style="width:62px;height:62px;object-fit:contain;border-radius:10px;background:#fff;padding:5px;box-sizing:border-box">`:''}<div style="flex:1;min-width:0">${org&&o.head==='full'?`<div style="font-size:${fs}px;opacity:.9;margin:0 0 4px">${esc(org)}</div>`:''}<h1 style="font-size:${fs+10.5}px;margin:0;line-height:1.4;color:#fff;font-weight:700">${esc(o.head==='full'?ttl:title)}</h1>${o.date&&o.head==='full'?`<div style="font-size:${fs-1}px;opacity:.88;margin-top:7px">أُصدر في ${esc(issued)}</div>`:''}</div></div>`;
  const note=String(o.note||'').trim()?`<div class="rec" style="margin-top:16px;border:1px solid #DCE4F2;border-right:3px solid ${cl.c2};border-radius:6px;padding:9px 14px;background:${cl.tint};white-space:pre-wrap">${esc(o.note)}</div>`:'';
  const sign=o.sign?`<div class="rec" style="display:flex;gap:30px;margin-top:34px"><div style="flex:1;text-align:center"><b>الإمضاء</b><div style="height:64px;border-bottom:1px dotted #777;margin-top:6px"></div></div><div style="flex:1;text-align:center"><b>الختم</b><div style="height:64px;border-bottom:1px dotted #777;margin-top:6px"></div></div></div>`:'';
  host.innerHTML=`<style>${css}

</style>`+head+(raw!=null?raw:recSections(sections))+note+sign;
  host.querySelectorAll('h2,h3,th').forEach(e=>{const n=[...e.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(!n)return;const m=emoOf(n.textContent);if(m)n.textContent=m+' '+n.textContent.trimStart()});
  document.body.appendChild(host);
  try{const im=host.querySelector('#pdflogo');if(im&&im.decode)await im.decode()}catch(e){}
  let canvas,cuts=[],forced=[],H=0,SC=2;
  try{const hb=host.getBoundingClientRect().top;
    cuts=[...host.querySelectorAll('tbody tr,p,li,img,.rec,.pbk,table')].map(e=>e.getBoundingClientRect().bottom-hb);forced=[...host.querySelectorAll('.pb')].map(e=>e.getBoundingClientRect().top-hb);
    H=host.offsetHeight;SC=Math.max(1.5,Math.min(2.5,28000/Math.max(H,1)));
    canvas=await html2canvas(host,{scale:SC,backgroundColor:'#ffffff'})}finally{document.body.removeChild(host)}
  const{jsPDF}=window.jspdf,pdf=new jsPDF({unit:'pt',format:o.paper||'a4',orientation:o.orient==='l'?'landscape':'portrait'}),pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight();
  const S=canvas.width/BW,pages=[];let y=0;
  while(y<H-1){const top=pages.length?TOPN:TOP1,avail=PH-top-BOT;let lim=y+avail;
    if(lim<H){const ok=cuts.filter(c=>c<=lim&&c>y+avail*.35);if(ok.length)lim=Math.max(...ok)}else lim=H;
    const fc=forced.filter(c=>c>y+4&&c<lim);if(fc.length)lim=Math.min(...fc);
    pages.push([y,lim,top]);y=lim}
  const fit=(ctx,t,w)=>{t=String(t);while(t.length>4&&ctx.measureText(t).width>w)t=t.slice(0,-2);return t};
  pages.forEach(([y0,y1,top],i)=>{
    const cv=document.createElement('canvas');cv.width=Math.round(PW*S);cv.height=Math.round(PH*S);const c=cv.getContext('2d');
    c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
    c.drawImage(canvas,0,Math.round(y0*S),canvas.width,Math.max(1,Math.round((y1-y0)*S)),Math.round(MX*S),Math.round(top*S),canvas.width,Math.max(1,Math.round((y1-y0)*S)));
    c.save();c.scale(S,S);c.direction='rtl';c.textBaseline='middle';
    if(i&&o.head!=='none'){c.textAlign='right';c.fillStyle=cl.c1;c.font='700 12px '+FF;c.fillText(org||ttl,PW-MX,34);
      c.textAlign='left';c.fillStyle='#56637F';c.font='400 11px '+FF;c.fillText(fit(c,ttl,BW*.6),MX,34);
      c.fillStyle='#D5DEF0';c.fillRect(MX,50,BW,1);c.fillStyle=cl.c2;c.fillRect(PW-MX-70,49,70,3)}
    if(o.pn||o.date){const fy=PH-BOT+16;c.fillStyle='#D5DEF0';c.fillRect(MX,fy-12,BW,1);c.fillStyle='#56637F';c.font='400 10.5px '+FF;
      if(o.date){c.textAlign='right';c.fillText((org?org+' · ':'')+issued,PW-MX,fy+6)}
      if(o.pn){c.textAlign='left';c.fillText('صفحة '+(i+1)+' من '+pages.length,MX,fy+6)}}
    c.restore();
    if(i)pdf.addPage();pdf.addImage(cv.toDataURL('image/jpeg',.94),'JPEG',0,0,pw,ph)});
  await saveFile(fname,pdf.output('arraybuffer'));return true}
const rngT=(a,b)=>a&&b?'من '+a+' إلى '+b:(a?'من '+a:(b?'حتى '+b:''));
const durTxt=(a,b)=>{if(!a||!b)return '';const m=(+b.slice(0,2)*60+ +b.slice(3,5))-(+a.slice(0,2)*60+ +a.slice(3,5));if(!(m>0))return '';const h=Math.floor(m/60),n=m%60;return 'المدة: '+(h?h+' س':'')+(h&&n?' و ':'')+(n?n+' د':'')};
function meetingsDocHtml(from,to){
  const l=S.meetings.filter(x=>x.date>=from&&x.date<=to).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  const H2='style="font-size:17px;margin:22px 0 4px;color:#2A78D6;border-bottom:1px solid #C9D5EA;padding-bottom:4px"',H3='style="font-size:14px;margin:12px 0 2px;color:#13203F"',P='style="margin:2px 0 6px;white-space:pre-wrap"',M='style="margin:0 0 6px;color:#56637F"',LI='style="margin:2px 0"';
  const nl=x=>esc(x).replace(/\n/g,'<br>');
  const body=l.map(m=>{
    const at=Object.keys(m.att||{}).filter(k=>m.att[k]).map(memName),items=(m.items||[]).filter(i=>i.t||i.n||i.d),tk=S.tasks.filter(k=>k.mid===m.id);
    const meta=[fdate(m.date),rngT(m.time,m.tend),durTxt(m.time,m.tend),m.place].filter(Boolean).join(' · ');
    return `<h2 ${H2}>${esc(m.title||MKT[mkOf(m)])}${mkOf(m)==='assoc'?' <small>(جلسة جمعية)</small>':''}</h2><p ${M}>${esc(meta)}</p>`
     +(at.length?`<h3 ${H3}>الحاضرون (${at.length})</h3>${ulHtml(at,at.length>=6?2:0)}`:'')
     +(items.length?`<h3 ${H3}>محاور الجلسة</h3>`+items.map((i,x)=>`<h3 ${H3}>${x+1}. ${esc(i.t||'محور')}</h3>`+(i.n?`<p ${P}><b>المجريات:</b> ${nl(i.n)}</p>`:'')+(i.d?`<p ${P}><b>القرار:</b> ${nl(i.d)}</p>`:'')).join(''):'')
     +((m.rev||[]).length?`<h3 ${H3}>مراجعة قرارات الجلسة السابقة</h3>`+m.rev.map(i=>`<p ${P}><b>${esc(i.t||'قرار')}</b> — ${RVS[i.s]||'ملاحظة'}<br>القرار الأصلي: ${nl(i.d)}${i.n?`<br>${i.s==='mod'?'القرار المعدَّل':'ملاحظة'}: ${nl(i.n)}`:''}</p>`).join(''):'')
     +(m.proc?`<h3 ${H3}>مجريات الجلسة</h3><p ${P}>${nl(m.proc)}</p>`:'')
     +(m.decisions?`<h3 ${H3}>القرارات</h3><p ${P}>${nl(m.decisions)}</p>`:'')
     +(tk.length?`<h3 ${H3}>المهام والمتابعة</h3><ul style="margin:2px 0 6px;padding-right:20px">`+tk.map(k=>`<li ${LI}><b>${esc(k.title)}</b> — المسؤول: ${esc(k.owner?memName(k.owner):'غير محدد')}${k.due?' — الموعد: '+esc(fdate(k.due)):''} — ${k.done?'منجزة':'مفتوحة'}${k.note?'<br><span style="color:#56637F">'+esc(k.note)+'</span>':''}</li>`).join('')+'</ul>':'')}).join('');
  return{body,count:l.length}}
function exportModal(t0){
  const t=t0||tab;if(t==='repertoire')return repExportModal();
  const to=year<new Date().getFullYear()?year+'-12-31':today();
  openModal({title:'تصدير — '+TABFULL[t],label:'تصدير',html:`${t==='meetings'?'<p class="hint" style="margin:0">يُصدَّر تقرير الجلسات كمستند PDF: عنوان ونص لكل جلسة ومحور ومهمة.</p>':t==='forms'?'<p class="hint" style="margin:0">يُصدَّر كمستند PDF. اختر طلبًا واحدًا أو كل الطلبات ضمن المدى.</p>'+sel('الطلبات','x_rq',[['all','كل الطلبات ضمن المدى'],...[...S.hreq].sort((a,b)=>num(b.createdAt)-num(a.createdAt)).map(r=>[r.id,hreqTitle(r)+(r.hon?' — '+r.hon:'')+' · '+r.name])],'all'):sel('الصيغة','x_fmt',[['xlsx','Excel (.xlsx)'],['pdf','PDF']],'xlsx')}<div class="grid2">${fld('من يوم','x_from','date',year+'-01-01')}${fld('إلى يوم','x_to','date',to)}</div><p class="hint" style="margin:0">${t==='members'?'قائمة الأعضاء لا ترتبط بتاريخ، فتُصدَّر كاملة.':t==='grant'?'تُحسب المنحة لكل سنة تقع ضمن المدى.':'يشمل التصدير ما وقع بين اليومين، ويدخل اليومان نفسهما.'}</p>`,
  save:async()=>{const from=v('x_from'),to=v('x_to');if(!from||!to||from>to)return merr('حدّد مدى صحيحًا: «من يوم» يسبق «إلى يوم».');
    if(t==='meetings'){const d=meetingsDocHtml(from,to);if(!d.count)return merr('لا توجد جلسات ضمن هذا المدى.');merr('جارٍ التجهيز…');try{await exportPdf((cfg().name||'الفرقة')+' — تقرير الجلسات من '+fdate(from)+' إلى '+fdate(to),[],'جلسات المكتب '+from+' إلى '+to+'.pdf',d.body);closeModal()}catch(e){merr(e.message||'تعذّر التصدير.')}return}
    if(t==='forms'){const rq=v('x_rq'),l=S.hreq.filter(r=>rq==='all'?(isoOf(r.createdAt)>=from&&isoOf(r.createdAt)<=to):r.id===rq).sort((a,b)=>num(a.createdAt)-num(b.createdAt));if(!l.length)return merr('لا توجد طلبات ضمن هذا المدى.');merr('جارٍ التجهيز…');try{await formsPdf(l,l.length===1?'طلب '+hreqTitle(l[0]):'طلبات إحياء السهرات من '+fdate(from)+' إلى '+fdate(to));closeModal()}catch(e){merr(e.message||'تعذّر التصدير.')}return}
    const secs=snapshot(t,{from,to}).sections;if(!secs.some(x=>x.rows.length))return merr('لا توجد بيانات ضمن هذا المدى.');
    const fm=v('x_fmt'),title=(cfg().name||'الفرقة')+' — '+TABFULL[t]+' من '+fdate(from)+' إلى '+fdate(to),fname=TABFULL[t]+' '+from+' إلى '+to+'.'+fm;
    merr('جارٍ التجهيز…');try{fm==='pdf'?await exportPdf(title,secs,fname):await exportXlsx(title,secs,fname);closeModal()}catch(e){merr(e.message||'تعذّر التصدير.')}}})}
const norm=x=>String(x==null?'':x).trim();
const pNum=x=>{if(typeof x==='number')return x;const t=norm(x).replace(/[,\s]/g,'').replace('−','-');return /^-?\d+(\.\d+)?$/.test(t)?parseFloat(t):NaN};
function pDate(x){let m;if(x instanceof Date&&!isNaN(x))return new Date(x.getTime()+12*36e5).toISOString().slice(0,10);
  if(typeof x==='number'&&x>20000&&x<80000)return new Date(Math.round((x-25569)*864e5)).toISOString().slice(0,10);
  const t=norm(x);m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
  m=t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');return ''}
const okDate=d=>!!d&&!isNaN(Date.parse(d));
const eKind=x=>{x=norm(x);return /سفر|travel/i.test(x)?'travel':/محل|local/i.test(x)?'local':/تربص|camp/i.test(x)?'camp':/تدريب|rehears/i.test(x)?'rehearsal':''};
const eCat=x=>{x=norm(x);return /تربص/.test(x)?'camp':/رحل/.test(x)?'trip':/عتاد/.test(x)?'gear':(/أخر|اخر/.test(x)||!x)?'other':''};
const eMem=x=>{x=norm(x);return /خارج/.test(x)?'external':/ثانو/.test(x)?'secondary':(/أساس|اساس/.test(x)||!x)?'primary':''};
function eSt(x){x=norm(x);if(!x)return null;if(/عذر/.test(x))return{status:'excused'};if(/متأخر|تأخر|late/i.test(x)){const m=x.match(/\d+/);return{status:'late',mins:m?+m[0]:0}}if(/غائب|غياب|absent/i.test(x))return{status:'absent'};if(/حاضر|present/i.test(x))return{status:'present'};return undefined}
const newId=c=>db.collection(c).doc().id;
const memCols=()=>S.members.filter(m=>m.active!==false).map(m=>m.name);
const IMPS={
 repertoire:{cols:['العنوان','الشاعر','المؤدّي','الملحّن','المقام','الريتم','نوع الإيقاع','المدة (دقائق)','المستوى','النوع','الرابط','ملاحظات','الكلمات'],sample:()=>['يا نور الهدى','','','','الراست','متوسط','ملوي','4','جاهز للأداء','بالإيقاع','','','# المطلع\nف: يا نور الهدى * يا خير الورى\nج: صلّوا عليه * صلّوا عليه'],
  parse(rows){const items=[],errors=[],have=new Set(S.repertoire.map(r=>norm(r.title)));rows.forEach((r,i)=>{const L='الصف '+(i+2)+': ',title=norm(r['العنوان']);
    if(!title)return errors.push(L+'العنوان فارغ');if(have.has(title))return errors.push(L+'«'+title+'» موجود مسبقًا');
    const lk=norm(r['الرابط']);if(lk&&!/^https?:\/\//i.test(lk))return errors.push(L+'الرابط يبدأ بـ https://');
    const ly=String(r['الكلمات']==null?'':r['الكلمات']).replace(/\r/g,'').replace(/\s+$/,'');if(ly.length>30000)return errors.push(L+'الكلمات طويلة جدًا');
    const lv=norm(r['المستوى']),level=/جاهز/.test(lv)?'ready':/تدريب/.test(lv)?'training':'new',st=/بدون|plain/i.test(norm(r['النوع']))?'plain':'rhythm';
    have.add(title);items.push({title,poet:norm(r['الشاعر']),by:norm(r['المؤدّي']),comp:norm(r['الملحّن']),maqam:norm(r['المقام']),tempo:(t=>{const n=parseInt(String(t).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)),10);return /^\s*[\d٠-٩]+\s*$/.test(String(t))&&n>=20&&n<=300?String(n):t})(norm(r['الريتم'])),rtype:norm(r['نوع الإيقاع']),dur:norm(r['المدة (دقائق)']),level,style:st,link:lk,note:norm(r['ملاحظات']),lyrics:ly})});return{items,errors}},
  async commit(items){await db.batch(items.map(d=>['set','repertoire/'+newId('repertoire'),d]))}},
 members:{cols:['الاسم','الصفة','الوزن','الصنف','الحالة'],sample:()=>['أحمد','منشد',1,'أساسي','نشط'],
  parse(rows){const items=[],errors=[],have=new Set(S.members.map(m=>norm(m.name)));rows.forEach((r,i)=>{const L='الصف '+(i+2)+': ',name=norm(r['الاسم']);
    if(!name)return errors.push(L+'الاسم فارغ');if(have.has(name))return errors.push(L+'«'+name+'» موجود مسبقًا');const cat=eMem(r['الصنف']);if(!cat)return errors.push(L+'الصنف: أساسي أو ثانوي أو خارجي');
    const w=norm(r['الوزن'])===''?1:pNum(r['الوزن']);if(isNaN(w)||w<0)return errors.push(L+'وزن غير صالح');have.add(name);items.push({name,role:norm(r['الصفة']),weight:w,cat,active:!/معطل|معطَّل/.test(norm(r['الحالة']))})});return{items,errors}},
  async commit(items){await db.batch(items.map(d=>['set','members/'+newId('members'),d]))}},
 expenses:{cols:['التاريخ','البيان','الفئة','المبلغ','ملاحظة'],sample:()=>[today(),'كراء قاعة','تربص',12000,''],
  parse(rows){const items=[],errors=[];rows.forEach((r,i)=>{const L='الصف '+(i+2)+': ',date=pDate(r['التاريخ']),title=norm(r['البيان']),cat=eCat(r['الفئة']),amount=pNum(r['المبلغ']);
    if(!okDate(date))return errors.push(L+'تاريخ غير صالح');if(!title)return errors.push(L+'البيان فارغ');if(!cat)return errors.push(L+'الفئة: تربص أو رحلة أو عتاد أو أخرى');if(!(amount>0))return errors.push(L+'مبلغ غير صالح');
    items.push({date,title,cat,amount,note:norm(r['ملاحظة'])})});return{items,errors}},
  async commit(items){await db.batch(items.map(d=>['set','expenses/'+newId('expenses'),d]))}},
 bank:{cols:['التاريخ','النوع','المبلغ','البيان'],sample:()=>[today(),'دفعة',30000,'رصيد افتتاحي'],
  parse(rows){const items=[],errors=[];rows.forEach((r,i)=>{const L='الصف '+(i+2)+': ',date=pDate(r['التاريخ']),tx=norm(r['النوع']),type=/سحب|withdraw/i.test(tx)?'withdraw':/دفع|إيداع|ايداع|deposit/i.test(tx)?'deposit':'',amount=pNum(r['المبلغ']);
    if(!okDate(date))return errors.push(L+'تاريخ غير صالح');if(!type)return errors.push(L+'النوع: دفعة أو سحب');if(!(amount>0))return errors.push(L+'مبلغ غير صالح');
    items.push({date,type,amount,note:norm(r['البيان']),createdAt:Date.now()+i})});return{items,errors}},
  async commit(items){await db.batch(items.map(d=>['set','bank/'+newId('bank'),d]))}},
 grant:{cols:['السنة','المبلغ'],sample:()=>[new Date().getFullYear(),48000],
  parse(rows){const items=[],errors=[];rows.forEach((r,i)=>{const L='الصف '+(i+2)+': ',y=pNum(r['السنة']),a=pNum(r['المبلغ']);
    if(!(y>=2000&&y<=2100))return errors.push(L+'سنة غير صالحة');if(isNaN(a)||a<0)return errors.push(L+'مبلغ غير صالح');items.push({year:Math.round(y),amount:a})});return{items,errors}},
  async commit(items){await db.batch(items.map(d=>['set','pools/'+d.year,d]))}},
 soirees:{cols:['العنوان','التاريخ','النوع','الثمن','المكان','صاحب السهرة','هاتف صاحب السهرة','المدفوع من الصاحب'],withMembers:true,sample:cols=>['عرس','2026-03-14','محلية',60000,'قاعة الأفراح','فلان','0555000000',60000,...cols.slice(8).map((_,i)=>i<2?20000:'')],
  parse(rows){const items=[],errors=[],byName=Object.fromEntries(S.members.map(m=>[norm(m.name),m.id])),seen=new Set(S.soirees.map(s=>s.title+'|'+s.date));
    rows.forEach((r,i)=>{const L='الصف '+(i+2)+': ',title=norm(r['العنوان']),date=pDate(r['التاريخ']),kind=eKind(r['النوع']),amount=pNum(r['الثمن']);
      if(!title)return errors.push(L+'العنوان فارغ');if(!okDate(date))return errors.push(L+'تاريخ غير صالح');if(kind!=='local'&&kind!=='travel')return errors.push(L+'النوع: محلية أو سفرية');if(!(amount>0))return errors.push(L+'ثمن غير صالح');
      if(seen.has(title+'|'+date))return errors.push(L+'سهرة بالعنوان والتاريخ نفسيهما موجودة');
      const amts={};let bad='';for(const[k,val]of Object.entries(r)){if(['العنوان','التاريخ','النوع','الثمن','المكان','صاحب السهرة','هاتف صاحب السهرة','المدفوع من الصاحب'].includes(k)||norm(val)==='')continue;const id=byName[k];if(!id)continue;const a=pNum(val);if(isNaN(a)||a<0){bad=k;break}if(a>0)amts[id]=r2(a)}
      if(bad)return errors.push(L+'مبلغ غير صالح عند «'+bad+'»');const ids=Object.keys(amts);if(!ids.length)return errors.push(L+'لا مبلغ لأي عضو');
      const sum=r2(ids.reduce((a,k)=>a+amts[k],0));if(sum>amount+0.005)return errors.push(L+'مجموع الأعضاء ('+fmt(sum)+') أكبر من الثمن');
      const dist={};ids.forEach(k=>dist[k]=Math.round(amts[k]/amount*1e6)/1e4);seen.add(title+'|'+date);const hpv=norm(r['المدفوع من الصاحب']);items.push({title,date,kind,eventId:'',amount,amts,dist,fund:r2(amount-sum),venue:norm(r['المكان']),hn:norm(r['صاحب السهرة']),hp:norm(r['هاتف صاحب السهرة']),ha:'',st:'done',hostPaid:hpv===''||isNaN(pNum(hpv))?null:Math.max(0,pNum(hpv)),mpaid:{}})});return{items,errors}},
  async commit(items){await db.batch(items.map(d=>['set','soirees/'+newId('soirees'),d]))}},
 attendance:{cols:['الحصة','التاريخ','النوع'],withMembers:true,sample:cols=>['تدريب الخميس','2026-02-05','تدريب',...cols.slice(3).map((_,i)=>i===0?'حاضر':i===1?'متأخر 10':'')],
  parse(rows){const items=[],errors=[],byName=Object.fromEntries(S.members.map(m=>[norm(m.name),m.id]));
    rows.forEach((r,i)=>{const L='الصف '+(i+2)+': ',title=norm(r['الحصة']),date=pDate(r['التاريخ']),kind=eKind(r['النوع']);
      if(!title)return errors.push(L+'اسم الحصة فارغ');if(!okDate(date))return errors.push(L+'تاريخ غير صالح');if(!kind)return errors.push(L+'النوع: تدريب أو حفلة محلية أو حفلة سفرية');
      const recs={};let bad='';for(const[k,val]of Object.entries(r)){if(['الحصة','التاريخ','النوع'].includes(k))continue;const id=byName[k];if(!id)continue;const st=eSt(val);if(st===undefined){bad=k;break}if(st)recs[id]=st}
      if(bad)return errors.push(L+'حالة غير مفهومة عند «'+bad+'»');if(!Object.keys(recs).length)return errors.push(L+'لا حالة لأي عضو');items.push({title,date,kind,recs})});return{items,errors}},
  async commit(items){const ops=[];for(const d of items){const ex=S.events.find(e=>e.title===d.title&&e.date===d.date),eid=ex?ex.id:newId('events');
    if(!ex)ops.push(['set','events/'+eid,{title:d.title,date:d.date,kind:d.kind}]);
    for(const[mid,st]of Object.entries(d.recs))ops.push(['set','att/'+eid+'_'+mid,{eventId:eid,memberId:mid,status:st.status,...(st.status==='late'?{mins:st.mins||0}:{})}])}
    await db.batch(ops)}}
};
const schemaCols=t=>IMPS[t].withMembers?[...IMPS[t].cols,...memCols()]:IMPS[t].cols;
let IMPT='';
function importModal(t0){
  const t=t0||tab,sc=IMPS[t];IMP=null;IMPT=t;
  openModal({title:'استيراد — '+TABFULL[t],label:'استيراد',html:`<p class="hint" style="margin:0">ارفع ملف Excel (.xlsx) أو CSV. الأعمدة بالترتيب: <b>${schemaCols(t).map(esc).join('، ')}</b>.${sc.withMembers?' أسماء الأعضاء أعمدة إضافية في الصف الأول.':''}</p>
   <div class="rowact"><button class="btn ghost sm" type="button" data-act="tmpl">تنزيل قالب Excel منسّق</button></div>
   <div class="field"><label for="imp_file">الملف</label><input id="imp_file" type="file" accept=".xlsx,.xls,.csv"></div><div id="imp_info" class="io-info hint"></div>`,
  save:async()=>{if(!IMP||!IMP.items.length)return merr('اختر ملفًا يحوي صفوفًا صالحة أولًا.');const n=IMP.items.length;
    try{merr('جارٍ الاستيراد…');await sc.commit(IMP.items);closeModal();toast('تم استيراد '+n+' صفًا')}catch(e){merr(e.code==='invalid_argument'?'ليس لديك صلاحية الكتابة هنا.':(e.message||'تعذّر الاستيراد.'))}}})}
async function readImport(file){
  const info=$('#imp_info');IMP=null;if(!info||!file)return;info.textContent='جارٍ قراءة الملف…';
  try{await loadLib('xlsx');const wb=/\.csv$/i.test(file.name)?XLSX.read(await file.text(),{type:'string',cellDates:true}):XLSX.read(await file.arrayBuffer(),{type:'array',cellDates:true});
    const wsn=wb.SheetNames.find(n=>/^(البيانات|data)$/i.test(n.trim()))||wb.SheetNames.find(n=>n.trim()!=='تعليمات')||wb.SheetNames[0];
    const aoa=XLSX.utils.sheet_to_json(wb.Sheets[wsn],{header:1,defval:'',raw:true}),want=new Set(schemaCols(IMPT).map(norm));
    let hi=aoa.findIndex(r=>r.filter(c=>want.has(norm(c))).length>=Math.min(2,want.size));if(hi<0)hi=0;
    const hdr=(aoa[hi]||[]).map(norm),idxMap=[];let rows=[];
    aoa.slice(hi+1).forEach((r,k)=>{const o={};hdr.forEach((h,j)=>{if(h&&!(h in o))o[h]=r[j]===undefined?'':r[j]});if(Object.values(o).some(x=>norm(x)!=='')){rows.push(o);idxMap.push(hi+k+2)}});
    if(!rows.length){info.textContent='الملف فارغ.';return}if(rows.length>500){info.textContent='الملف أكثر من ٥٠٠ صف. قسّمه إلى ملفات أصغر.';return}
    const res=IMPS[IMPT].parse(rows);res.errors=res.errors.map(e=>e.replace(/^الصف (\d+)/,(m,n)=>'الصف '+(idxMap[+n-2]||n)));IMP=res;
    info.innerHTML=`<b class="pos">${res.items.length}</b> صف صالح، <b class="neg">${res.errors.length}</b> مرفوض.`+(res.errors.length?'<ul>'+res.errors.slice(0,8).map(e=>`<li>${esc(e)}</li>`).join('')+(res.errors.length>8?'<li>…</li>':'')+'</ul>':'')}
  catch(e){info.textContent='تعذّرت قراءة الملف: '+(e.message||'')}}

/* ---------- التاريخ والوقت والتلميحات ---------- */
function tick(){const d=new Date();let day;try{day=d.toLocaleDateString('ar-DZ-u-nu-latn',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}catch(e){day=d.toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
  const dd=$('#dday'),dt=$('#dtime');if(dd.textContent!==day)dd.textContent=day;dt.textContent=d.toLocaleTimeString('en-GB')}
tick();setInterval(tick,1000);setTimeout(()=>{try{if(innerWidth<700&&innerHeight>innerWidth&&!localStorage.getItem('rotTip')&&[...document.querySelectorAll('#view table')].some(t=>t.scrollWidth>t.parentElement.clientWidth+8)){localStorage.setItem('rotTip','1');toast('\u{1F4F1} للجداول العريضة أدِر الجوال أفقيًا ليظهر كل شيء.')}}catch(e){}},4000);document.addEventListener('click',e=>{const wv=e.target.closest('[data-wavar]');if(wv){const ta=$('#wa_msg');if(ta){const a=ta.selectionStart==null?ta.value.length:ta.selectionStart,b=ta.selectionEnd==null?a:ta.selectionEnd;ta.setRangeText(wv.dataset.wavar,a,b,'end');ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus()}return}
 const gh=e.target.closest('.tgh');if(gh){const g=gh.dataset.grp;TGC[g]=!TGC[g];try{localStorage.setItem('tgc',JSON.stringify(TGC))}catch(x){}render();return}if(e.target.closest('#fxbtn,[data-fxopen]')){e.preventDefault();if(!$('#fxm').hidden)return;fxAsk('edit','').then(o=>{if(o)toast('حُفظت خيارات الإصدار')})}});
/* ---------- البحث الشامل (Ctrl+K) ---------- */
const NZ=t=>String(t==null?'':t).toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const gsHay=(x,skip)=>Object.keys(x).filter(k=>!skip.includes(k)&&typeof x[k]==='string'&&x[k].length<160).map(k=>x[k]).join(' ');
function gsFind(q){const n=NZ(q).trim();if(!n)return[];const out=[],add=(g,tb,id,t,sub,hay)=>{if(out.length<60&&lvl(tb)>=1&&NZ(hay).includes(n))out.push({g,tb,id,t:t||'—',sub:sub||''})};
  TABS.forEach(([id,l])=>add('الأقسام',id,'',l,TABFULL[id]&&TABFULL[id].split(' — ')[1]||'فتح القسم',l+' '+(TABFULL[id]||'')));
  S.members.forEach(m=>add('الأعضاء','members',m.id,m.name,m.phone,[m.name,m.phone,m.nick].join(' ')));
  S.soirees.forEach(x=>add('السهرات','soirees',x.id,x.title||'سهرة',[x.place,x.date&&fdate(x.date)].filter(Boolean).join(' · '),gsHay(x,['id'])));
  S.camps.forEach(x=>add('التربصات','camp',x.id,x.title,x.start&&fdate(x.start),gsHay(x,['id','lead'])));
  S.trips.forEach(x=>add('الخرجات والسفريات','trips',x.id,x.title,x.start&&fdate(x.start),gsHay(x,['id','lead'])));
  S.repertoire.forEach(x=>add('المحفوظات','repertoire',x.id,x.title||x.name,x.poet||x.author||'',gsHay(x,['id'])));
  S.meetings.forEach(x=>add('الجلسات','meetings',x.id,x.title||'جلسة',x.date&&fdate(x.date),gsHay(x,['id'])));
  S.gear.forEach(x=>add('العتاد','gear',x.id,x.name||x.title,x.place||'',gsHay(x,['id'])));
  S.expenses.forEach(x=>add('المصاريف','expenses',x.id,x.title||x.note||x.desc,x.date&&fdate(x.date),gsHay(x,['id'])));
  return out}
const GSI={members:'\u{1F465}',soirees:'\u{1F3A4}',camp:'⛺',repertoire:'\u{1F3B5}',meetings:'\u{1F4CB}',gear:'\u{1F392}',expenses:'\u{1F9FE}'};
let gsSel=0,gsList=[];
function gsRender(){const q=$('#gq').value,box=$('#gres');if(!q.trim()){box.classList.remove('open');box.innerHTML='';return}
  gsList=gsFind(q);gsSel=0;let h='',last='';
  if(!gsList.length)h='<div class="none">لا نتائج لـ «'+esc(q)+'»</div>';
  else gsList.forEach((r,i)=>{if(r.g!==last){last=r.g;h+=`<div class="grp">${r.g}</div>`}h+=`<div class="it${i===0?' sel':''}" role="option" data-i="${i}"><span>${GSI[r.tb]||'➜'}</span><b>${esc(r.t)}</b><small>${esc(r.sub)}</small></div>`});
  box.innerHTML=h;box.classList.add('open')}
function gsGo(i){const r=gsList[i];if(!r)return;if(r.tb==='camp'&&r.id)campSel=r.id;if(r.tb==='trips'&&r.id)tripSel=r.id;tab=r.tb;history.replaceState(null,'','#'+tab);$('#gq').value='';$('#gres').classList.remove('open');$('#gq').blur();render();scrollTo(0,0)}
{const gq=$('#gq'),gr=$('#gres');
 gq.addEventListener('input',gsRender);gq.addEventListener('focus',()=>{if(gq.value.trim())gsRender()});
 gq.addEventListener('keydown',e=>{const its=[...gr.querySelectorAll('.it')];
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!its.length)return;e.preventDefault();gsSel=(gsSel+(e.key==='ArrowDown'?1:-1)+its.length)%its.length;its.forEach((x,i)=>x.classList.toggle('sel',i===gsSel));its[gsSel].scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){if(its.length){e.preventDefault();gsGo(gsSel)}}else if(e.key==='Escape'){gq.value='';gr.classList.remove('open');gq.blur()}});
 gr.addEventListener('mousedown',e=>{const it=e.target.closest('.it');if(it){e.preventDefault();gsGo(+it.dataset.i)}});
 document.addEventListener('mousedown',e=>{if(!e.target.closest('.gsearch'))gr.classList.remove('open')});
 addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='k'&&!$('#app').hidden){e.preventDefault();gq.focus();gq.select()}});
 const sh=()=>{const a=$('#app');{const off=!!(a&&a.hidden);gq.closest('.gsearch').hidden=off;const fb=$('#fxbtn'),sy=document.querySelector('.clockbar .sync');if(fb)fb.hidden=off;if(sy)sy.hidden=off}};new MutationObserver(sh).observe($('#app'),{attributes:true,attributeFilter:['hidden']});sh()}
/* ---------- شريط التنقل السفلي (الجوال) ---------- */
function mbarBuild(){if(!$('#mbar')||getComputedStyle($('#mbar')).display==='none')return;const bs=[...document.querySelectorAll('#tabs button[data-act=tab]')];const mb=$('#mbar'),ms=$('#msheet');if(!mb)return;
  const info=b=>({g:b.dataset.g,id:b.dataset.id,svg:b.querySelector('svg')?b.querySelector('svg').outerHTML:'',l:(b.querySelector('span:not(.ic):not(.n)')||b).textContent.trim(),n:(b.querySelector('.n')||{}).textContent||'',tc:b.style.getPropertyValue('--tc')});
  const all=bs.map(info),pref=['home','soirees','community','members','expenses','attendance'],pr=pref.map(id=>all.find(x=>x.id===id)).filter(Boolean).slice(0,4);
  const sig=JSON.stringify([all.map(x=>[x.id,x.n]),tab]);if(mb.dataset.sig===sig)return;mb.dataset.sig=sig;
  const inMore=!pr.some(x=>x.id===tab);
  mb.innerHTML=pr.map(x=>`<button data-act="tab" data-id="${x.id}" aria-current="${x.id===tab}">${x.svg}<small>${esc(x.l)}</small>${x.n?`<span class="n">${esc(x.n)}</span>`:''}</button>`).join('')+`<button data-mm="more" aria-current="${inMore}"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><small>المزيد</small></button>`;
  ms.innerHTML=`<div class="mhd"><span>كل الأقسام</span><button class="btn sm" data-mm="close">✕ إغلاق</button></div><div class="mgrid">${all.map((x,i)=>(i===0||all[i-1].g!==x.g?`<div class="mgh">${TGN[x.g]||''}</div>`:'')+`<button data-act="tab" data-id="${x.id}" style="--tc:${x.tc}" aria-current="${x.id===tab}"><span class="ic">${x.svg}</span>${esc(x.l)}${x.n?`<span class="n">${esc(x.n)}</span>`:''}</button>`).join('')}</div><div style="margin-top:14px"><button class="btn" data-fxopen type="button">🎨 خيارات الإصدار (خطوط وألوان وتنسيق)</button></div>`}
{const tb=$('#tabs');new MutationObserver(mbarBuild).observe(tb,{childList:true,subtree:false});
 const sheet=(o)=>{const ms=$('#msheet');ms.classList.toggle('open',o);ms.setAttribute('aria-hidden',o?'false':'true');document.body.style.overflow=o?'hidden':''};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(b){sheet(b.dataset.mm==='more');return}if(e.target.closest('#msheet button[data-act=tab]'))sheet(false)},true);
 addEventListener('hashchange',()=>sheet(false));mbarBuild()}

const tipEl=$('#tip');
function showTip(e){const t=e.target.closest&&e.target.closest('[data-tip]');if(!t){tipEl.hidden=true;return}tipEl.textContent=t.dataset.tip;tipEl.hidden=false;
  const r=tipEl.getBoundingClientRect();let x=e.clientX+12,y=e.clientY-r.height-10;if(x+r.width>innerWidth-8)x=Math.max(8,e.clientX-r.width-12);if(y<8)y=e.clientY+16;tipEl.style.left=x+'px';tipEl.style.top=y+'px'}
document.addEventListener('pointermove',showTip);document.addEventListener('pointerdown',showTip);
document.addEventListener('pointerleave',()=>{tipEl.hidden=true});
let rsz=0;addEventListener('resize',()=>{clearTimeout(rsz);rsz=setTimeout(()=>{if(tab==='analytics'&&auth)render()},200)});

/* ---------- الوضع الليلي ---------- */
const ICO_MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',ICO_SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const getTheme=()=>document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';
function paintTheme(){const b=$('#themebtn'),d=getTheme()==='dark';b.innerHTML=d?ICO_SUN:ICO_MOON;b.title=d?'الوضع العادي':'الوضع الليلي';b.setAttribute('aria-label',b.title)}

document.addEventListener('input',e=>{if(e.target.id==='r_ly'){const pv=$('#r_lyprev');if(pv)pv.innerHTML=lyHtml(e.target.value)}});
document.addEventListener('change',e=>{if(e.target.id==='g_c'){const d=$('#g_nl');if(d)d.innerHTML=gearItemsOpts(e.target.value)}if(e.target.id==='g_s'){const w=$('#g_rdw'),h=$('#g_rh');if(w)w.hidden=e.target.value!=='repair';if(h)h.hidden=e.target.value!=='ruined'}if(e.target.id==='f_engm'){const b=$('#eng_ext');if(b)b.hidden=e.target.value!=='ext'}});
$('#view').addEventListener('change',async e=>{const t=e.target;
  if(t.dataset&&t.dataset.wa){if(t.checked)waSel.add(t.dataset.wa);else waSel.delete(t.dataset.wa);return render()}
  if(t.id==='wa_tpl'){waTpl=t.value;waText=waTpl==='free'?waText:'';if(waTpl==='mysoirees')waSel=new Set(waRecips().filter(r=>r.n&&waMine(r.mid).length).map(r=>r.k));if(waTpl==='mytasks')waSel=new Set(waRecips().filter(r=>r.n&&waTasks(r.mid).length).map(r=>r.k));if(waTpl==='camp'){if(!waCamp){const cc=campCur();waCamp=cc?cc.id:''}waGrp=waCamp?'camp':'all'}return render()}
  if(t.id==='wa_camp'){waCamp=t.value;waText='';waGrp=waCamp?'camp':'all';return render()}
  if(t.id==='wa_nm'){waNmM=t.value;return render()}
  if(t.id==='wa_prev'){waPrev=t.value;return render()}
  if(t.id==='wa_fmt'){waFmt=t.value;return render()}
  if(t.id==='wa_saved'){waSaved=t.value;const sv=S.watpl.find(x=>x.id===t.value);if(sv){waTpl=/\{السهرات\}/.test(sv.text)?'mysoirees':/\{المهام\}/.test(sv.text)?'mytasks':'free';waText=sv.text}return render()}
  if(t.id==='wr_req'){waRq=t.value;return render()}
  if(t.id==='wa_trip'){waTrip=t.value;waText='';return render()}
  if(t.id==='wa_so'){waSo=t.value;waText='';return render()}
  if(t.id==='wa_ev'){waEv=t.value;waText='';return render()}
  if(t.id==='wa_mode'){try{localStorage.setItem('troupe_wamode',t.value)}catch(e){}toast(t.value==='app'?'ستُفتح المحادثات في تطبيق واتساب':'ستُفتح في واتساب ويب');return render()}
  if(t.id==='mem_sort'){wr(()=>db.doc('settings/main').update({memSort:t.value}));return}
  if(t.id==='wa_cc'){const c=t.value.replace(/\D/g,'');if(!c)return;waCC=c;try{await db.doc('settings/main').update({cc:c});toast('حُفظ رمز الدولة')}catch(err){toast('تعذّر الحفظ')}render()}});
$('#view').addEventListener('input',e=>{if(e.target.id==='wr_text'||e.target.id==='wr_time'){const c=wrCur(),pv=$('#wr_prev');if(c&&pv)pv.textContent=c.msg}if(e.target.id==='wa_msg'){waText=e.target.value;const pv=$('#wa_prevtxt'),r=waRecips().find(x=>x.k===(($('#wa_prev')||{}).value||waPrev));if(pv&&r)pv.textContent=waBody(r)}});
$('#themebtn').addEventListener('click',()=>{const t=getTheme()==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem('troupe_theme',t)}catch(e){}paintTheme();if(auth&&tab==='analytics')render()});
paintTheme();
/* ---------- بوابة صاحب السهرة (استمارة طلب إحياء سهرة) ---------- */
const DEF_PORTAL={
 title:'استمارة تسجيل وطلب إحياء الحفلات',
 about:`هي فرقة فنية ثرية بأعضائها، فتية بتأسيسها، ظهرت في الساحة الفنية الانشادية بتسمية مميزة نبيلة باسم "تالا أرت (TALA ART) في فحواها لغة مزايبة محلية وعربية وطنية وراقية لتنفتح على إنجليزية عالمية، تعني "منبع "الفن" لتكون بمثابة لبنة فنية قيمة في صرح الفن الملتزم راسمة في جمهورها أغلى ابتسامة وباعثة أبلغ رسالة بشتى اللغات ليصل صداها العالم الفسيح من تسامح وحب ونشر الأمل والهمة. تحمل في أداءاتها جمال الطبوع الجزائرية والمقامات الشرقية والغربية وكما تضم ألمع النجوم ذات صوت شجي وأنامل موسيقية إيقاعية بأداء استثنائي يحفز المواهب الفنية الصاعدة لتنشئة بلابل الغد والحفاظ على العهد التليد، كله تعزيزا للساحة الفنية وتقوية للرصيد الإبداعي.`,
 goal:'رضا الله سبحانه و تعالى',
 mission:'من أجل فنان واع بالمسؤولية محترف في رسالته الفنية',
 contacts:['البريد الإلكتروني: talaart47@gmail.com','صفحة فايسبوك الجمعية: جمعية تالا أرت الفنية','قناة يوتوب الجمعية: جمعية تالا أرت الفنية','رقم الهاتف النقال (الواتساب، تلغرام): 0550818336 | 0660431045'],
 occasions:['مناسبة دينية','مناسبة حفل زواج (المحتفى به : عريس)','مناسبة حفل زواج (المحتفى بها : عروسة)','مناسبة ختان','مناسبة نجاح في الشهادة','مناسبة ملتقى علمي','مناسبة حفل جوائز'],
 how:['حساب الجمعية على الفايسبوك','حساب الجمعية على الإنستغرام','صديق','حضور حفل مسبق للجمعية','من خلال الأعمال الفنية لفناني الجمعية'],
 terms:[
  {h:'شروط ونقاط تنظيمية للحفل - 1',t:`1. تأكيد الحفل يكون 15 يوما مسبقا مع مسؤول تنسيق برامج الجمعية.\n2. يكون التنسيق بخصوص الحفل مع شخص واحد فقط من أصحاب البرامج، وبالتنسيق المباشر مع منسق الفرقة فقط، ولا يسمح التنسيق أو التحدث مع باقي أعضاء الفرقة بشكل مباشر قبل أو أثناء الحفل.\n3. توفير 12 كرسي للفرقة + طاولة خشبية لوضع جهاز الصوت + طاولة توضع أمام الفرقة لسينية الشاي.\n4. لا يسمح بالبث المباشر للحفل ونشر الصور ومقاطع الفيديو والتسجيلات الصوتية في مواقع التواصل الاجتماعي.`},
  {h:'شروط ونقاط تنظيمية للحفل - 2',t:`1. نقل الجهاز الصوتي ذهابا وإيابا يكون على عاتق صاحب الحفل و يحدد التوقيت بالتنسيق مع المهندس الصوتي للفرقة قبل يوم واحد من موعد الحفل.\n\u{1F4CC} يشترط أن تكون وسيلة النقل سيارة ذات مقاعد، ولا تُقبل مركبات الـFourgon أو DFM.\n2. بالنسبة للأماكن البعيدة، نقل أعضاء الفرقة ذهابا و إيابا يكون على عاتق صاحب الحفل و يحدد الوقت في حينه.`},
  {h:'شروط ونقاط تنظيمية للحفل - 3',t:`1. توقيت نهاية الحفل في الفترة الصيفية على 00:00 وفي الفترة الشتوية على 23.30 كأقصى تقدير مهما كانت مدة الحفل.\n2. يرجى الحرص قدر الإمكان لبداية الحفل في الوقت المحدد له وأي تأخر يتحمل صاحب الحفل مسؤوليته.\n3. مأدبة العشاء للضيوف وللفرقة تكون:\n\u{1F530} في فترة الصيفية (ماي، جوان، جويلية، أوت): بعد المغرب مباشرة.\n\u{1F530} في الفترات الأخرى: ساعة بعد أذان العشاء و يبدأ الحفل بعدها مباشرة.\n\nملاحظة مهمة:\nلا يتم تأخير وقت وجبة العشاء من أجل انتظار حضور كامل أعضاء الفرقة، فالأولوية هي الالتزام بالوقت المحدد، فتوضع وجبة العشاء للضيوف ولأعضاء الفرقة الحاضرين في الوقت، وهذا قصد بداية الحفل في الوقت المحدد له.`},
  {h:'شروط ونقاط تنظيمية للحفل - 4',t:`نؤكد على ضرورة الالتزام بالقواعد العامة للحفل، مما يتوافق مع الشرع والعرف، ومن ذلك على سبيل المثال لا الحصر:\n\u{2705} احترام الجيران.\n\u{2705} تجنب الزغاريد والصراخ\n\u{2705} عدم استعمال الألعاب النارية كالمفرقعات أو البالونات أو الفيميجان (Fumigène)\n\nويؤدي عدم التقيد بأحد هذه الشروط إلى توقيف الحفل في حينه وانصراف أعضاء الفرقة ويتحمل صاحبه كامل مسؤوليته.`},
  {h:'شروط ونقاط تنظيمية للحفل - 5',t:`مكان إقامة الحفل:\nيُشترط خلال الفترتين الشتوية والربيعية (من أكتوبر إلى أفريل) أن يُقام الحفل في قاعة مغلقة، ولا تُقبل إقامة الحفل في الأحواش أو الأماكن المغطاة.\nويؤدي عدم التقيد بهذا الشرط إلى رجوع الفرقة وإلغاء الحفل حينها.\nكما يُستحسن اعتماد القاعات المغلقة كذلك خلال الفترة الصيفية أيضًا.`},
  {h:'شروط ونقاط تنظيمية للحفل - 6',t:`1. تتم دعوة فرقة تالا أرت الفنية كفرقة متكاملة، وليس مع أفراد أو أعضاء محددين بأسمائهم من الفرقة. وتلتزم الفرقة من جهتها بتقديم حفل في المستوى المطلوب من حيث جودة الأداء، الاحترافية، والتنظيم، وفق ما هي معروفة عليه مسبقًا.\n2. مستحقات الحفل هو مبلغ رمزي جدًا يُقدَّم كمساهمة لدعم الجمعية ونشاطاتها، ولا يُعتبر بأي شكل من الأشكال أجرًا مقابل أداء الفرقة أو مدة الحفل أو عدد الفقرات المقدمة.`},
  {h:'توضيح هام',t:`هذه الشروط وُضعت حرصًا على إنجاح الحفل، وضمان سيره في أفضل الظروف، وتحقيق مصلحة صاحب الحفل بالدرجة الأولى، و لم توضع للتضييق عليه أو تقييد فرحته، وهي نابعة من الواقع وتجربة الفرقة.\n\nفنحن نحرص على أن يكون الحفل منظمًا، محترمًا وناجحًا، وأن تكون تجربة صاحب الحفل والضيوف والفرقة في أحسن صورة ممكنة.\n\nويؤدي عدم التقيد بأحد هذه الشروط المذكورة أعلاه إلى إلغاء أو توقيف الحفل في حينه وانصراف أعضاء الفرقة ويتحمل صاحبه كامل مسؤوليته.`}],
 thanks:`نشكركم على جميل ثقتكم بنا.\nنسعد بكم ونفرح بفرحكم، ونتمنى أن تكون مناسبتكم ذكرى جميلة وناجحة تبقى في الذاكرة بإذن الله \u{1F337}\nأدام الله مسراتكم و أفراحكم.`,
 appUrl:''};
const mergePortal=p=>{p=p||{};const o={...DEF_PORTAL};for(const k in p)if(p[k]!==undefined&&p[k]!==''&&!(Array.isArray(p[k])&&!p[k].length))o[k]=p[k];return o};
const portalCfg=()=>mergePortal(cfg().hostPortal);
function hostStatusOf(r,so){const s=r.sid?so.find(x=>x.id===r.sid):null;if(s){const st=s.st||'done';return st==='request'?'قيد الدراسة':st==='accepted'?(s.planned?'مقبولة ومؤكدة':'مقبولة'):st==='rejected'?'مرفوضة':st==='cancelled'?'ملغاة':'أُقيمت'}return r.st==='rejected'?'مرفوضة':(r.st==='review'||r.st==='converted')?'قيد الدراسة':'تم استلام الطلب'}
const hostTokSync=()=>{const m=(location.hash||'').match(/^#host-([A-Za-z0-9]{12,64})$/)||(location.search||'').match(/[?&]h=([A-Za-z0-9]{12,64})/);return m?m[1]:''};
async function hostTok(){let t=hostTokSync();if(t)return t;
  if(GS&&window.google&&google.script&&google.script.url&&google.script.url.getLocation){t=await new Promise(res=>{let d=0;const f=x=>{if(!d){d=1;res(x)}};setTimeout(()=>f(''),1500);try{google.script.url.getLocation(l=>{const p=l&&l.parameter&&l.parameter.h,h=(l&&l.hash||'').match(/^host-([A-Za-z0-9]{12,64})$/);f(Array.isArray(p)?p[0]:(p||(h?h[1]:'')))})}catch(e){f('')}})}
  return /^[A-Za-z0-9]{12,64}$/.test(t||'')?t:''}
/* ---- واجهة صاحب السهرة ---- */
let HP=null;
const hpEmpty=()=>({name:(HP&&HP.host&&HP.host.name)||'',occ:'',occx:'',phone:'',hon:'',rel:'',date:'',time:'',venue:'',style:'',how:[],howx:'',msg:'',ack:[]});
const hpStCls=t=>/مقبول|أُقيمت/.test(t)?'good':/مرفوض|ملغ/.test(t)?'bad':'warn';
const hpTxt=t=>esc(t).replace(/\n/g,'<br>');
function hpContacts(P){return P.contacts.map(l=>{const i=String(l).indexOf(':'),k=i>0?l.slice(0,i).trim():'',val=i>0?l.slice(i+1).trim():String(l);const lk=/^https?:\/\//.test(val)?val:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)?'mailto:'+val:'';return `<div class="hp-ct">${k?`<span class="k">${esc(k)}:</span> `:''}${lk?`<a href="${esc(lk)}" target="_blank" rel="noopener">${esc(val)}</a>`:`<bdi>${esc(val)}</bdi>`}</div>`}).join('')}
function hpSteps(){const n=['التعريف','بيانات الحفل','الشروط','إتمام الطلب'],s=HP.step;return `<ol class="hp-steps">${n.map((l,i)=>`<li class="${i===s?'on':i<s?'ok':''}"><b>${i+1}</b><span>${l}</span></li>`).join('')}</ol>`}
const CHK={song:'نشيد',album:'ألبوم',video:'كليب',show:'حفل',clip:'مقطع',behind:'كواليس',other:'أخرى'};
const ytId=u=>{const x=String(u||'').trim(),m=x.match(/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);return m?m[1]:(/^[\w-]{11}$/.test(x)?x:'')};
const chanNorm=ch=>{if(!ch||typeof ch!=='object')return null;const vids=(ch.videos||[]).map(v=>({id:ytId(v.v),t:v.t||'',d:v.d||'',k:v.k||'',dt:v.dt||'',a:v.a||'',o:v.o||'',p:v.p||'',w:v.w===true,pl:+v.pl||0,lk:+v.lk||0})).filter(v=>v.id).sort((a,b)=>(b.w?1:0)-(a.w?1:0));
  const links=(ch.links||[]).map(l=>{const x=String(l),i=x.indexOf(':'),lab=i>0&&!/^https?$/i.test(x.slice(0,i).trim())?x.slice(0,i).trim():'',u=(i>0&&lab?x.slice(i+1):x).trim();return /^https?:\/\//i.test(u)?{k:lab,u}:null}).filter(Boolean);
  const o={name:ch.name||'',bio:ch.bio||'',url:/^https?:\/\//i.test(ch.url||'')?ch.url:'',links,videos:vids};return(o.name||o.bio||o.url||links.length||vids.length)?o:null};
const chanTh=(id,q)=>`https://i.ytimg.com/vi/${esc(id)}/${q||'hqdefault'}.jpg`;
const chanSub=v=>esc([CHK[v.k]||'',v.dt?fdate(v.dt):''].filter(Boolean).join(' · '));
const chanSec=(t,s)=>`<div class="cx-h"><h3>${t}</h3>${s?`<p>${s}</p>`:''}</div>`;
const chLiked=id=>{try{return(JSON.parse(localStorage.getItem('troupe_liked')||'[]')).includes(id)}catch(e){return false}};
const chanStat=v=>`<div class="cs-st" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0"><span>\u25B6 <b id="pl_${esc(v.id)}">${v.pl||0}</b></span><span>\u{1F44D} <b id="lk_${esc(v.id)}">${v.lk||0}</b></span><button type="button" class="cs-bt" data-hp="like" data-v="${esc(v.id)}">${chLiked(v.id)?'\u2764\uFE0F أعجبك':'\u{1F44D} أعجبني'}</button><button type="button" class="cs-bt" data-hp="share" data-v="${esc(v.id)}">\u{1F517} مشاركة</button></div>`;
function chanHero(C,v,playing){const org=HP.org||{};return `<div class="cx-hero"><div class="cx-info"><span class="cx-badge">${playing?'\u{25B6} يُشغَّل الآن':'\u{2B50} آخر إصدار'}</span><h2>${esc(v.t||C.name||org.name||'إصدار للفرقة')}</h2><p class="cx-sub">${chanSub(v)}</p>${v.d?`<p class="cx-d">${hpTxt(v.d)}</p>`:''}
  <div class="cx-btns">${playing?`<a class="cx-b" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">مشاهدة على يوتيوب</a>`:`<button type="button" class="cx-b" data-hp="play" data-v="${esc(v.id)}">\u{25B6} شغّل الآن</button>`}${C.url?`<a class="cx-b ghost" href="${esc(C.url)}" target="_blank" rel="noopener">قناة الفرقة</a>`:''}</div></div>
  ${playing?`<div class="cx-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.id)}?autoplay=1&rel=0" title="${esc(v.t||'')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`:`<button type="button" class="cx-cover" data-hp="play" data-v="${esc(v.id)}" aria-label="تشغيل"><img src="${chanTh(v.id)}" alt=""><i>\u{25B6}</i></button>`}</div>`}
function chanHome(C){if(!C)return '';const v=C.videos[0];return `<div class="cx cx-mini">${chanSec('\u{1F4FA} '+esc(C.name||'إصدارات الفرقة'),C.videos.length?C.videos.length+' إصدار':'')}${v?chanHero(C,v,false):(C.bio?`<p class="cx-bio">${hpTxt(C.bio.slice(0,220))}</p>`:'')}<button class="cx-b ghost cx-all" data-hp="chan" type="button">عرض كل الإصدارات وتعريف الفرقة</button></div>`}
const CHPIL={song:'#e0766a',show:'#e0a23a',clip:'#3fbf8a',behind:'#D8A830',other:'#7aa7e8'};
function chanSlides(C){const org=HP.org||{};return C.videos.slice(0,5).map((v,i)=>`<div class="cs-slide ${i===0?'on':''}" data-i="${i}"><div class="cs-info"><span class="cx-badge">${i===0?'إصدار جديد':'إصدار مميّز'} \u{2605}</span><h2>${esc(v.t||C.name||org.name||'إصدار للفرقة')}</h2>${chanId(v,C.name||org.name)}${v.d?`<p class="cs-l2">${hpTxt(v.d)}</p>`:''}<div class="cx-btns"><button type="button" class="cx-b" data-hp="play" data-v="${esc(v.id)}">تشغيل الإصدار الآن \u{25C0}</button><button type="button" class="cx-b ghost" data-hp="cv" data-v="latest">استعراض الإصدارات والمقاطع</button></div></div><div class="cs-art"><span class="cs-disc"></span><button type="button" class="cx-cover" data-hp="play" data-v="${esc(v.id)}" aria-label="تشغيل"><img src="${chanTh(v.id)}" alt=""><i>\u{25B6}</i></button></div></div>`).join('')}
function chanNews(){const A=(window.CHANN||[]).slice(0,3);if(!A.length)return '';return `<div id="cs-news">${chanSh('أخبار وإعلانات الفرقة','آخر مستجدات الفرقة ومواعيدها')}<div class="cs-news">${A.map(a=>`<article class="cs-n"><span class="cx-badge">${esc(({urgent:'عاجل',thanks:'شكر',event:'حدث'})[a.kind]||'إعلان')}</span><h4>${esc(a.title||'')}</h4><p>${esc(String(a.text||'').slice(0,160))}</p><small>${esc(a.date?fdate(a.date):'')}</small></article>`).join('')}</div></div>`}
const chanAv=v=>v.p&&/^(data:image\/|https?:\/\/)/.test(v.p)?`<img class="cs-aph" src="${esc(v.p)}" alt="${esc(v.a||'')}">`:`<span class="cs-aph cs-aph0">${esc((v.a||'\u{1F3A4}').trim().charAt(0)||'\u{1F3A4}')}</span>`;
const chanId=(v,nm)=>`<div class="cs-idc">${chanAv(v)}<dl><div><dt>عنوان الإصدار</dt><dd>${esc(v.t||'—')}</dd></div><div><dt>الفنان المؤدي</dt><dd>${esc(v.a||nm||'—')}</dd></div><div><dt>المناسبة</dt><dd>${esc(v.o||'—')}</dd></div><div><dt>النوع</dt><dd>${esc(CHK[v.k]||'—')}</dd></div><div><dt>تاريخ الإصدار</dt><dd>${esc(v.dt?fdate(v.dt):'—')}</dd></div></dl></div>`;
const chanSh=(t,sub,btn)=>`<div class="cs-h"><div><h3>${t}</h3>${sub?`<p>${sub}</p>`:''}</div>${btn||''}</div>`;
function chanPage(C,st){C=C||{name:'',bio:'',url:'',links:[],videos:[]};const P=HP.portal||{};if(!C.bio&&P.about)C=Object.assign({},C,{bio:P.about});
  const cv=st.cv||'',V=C.videos,org=HP.org||{},nm=C.name||org.name||'قناة الفرقة',kinds=[...new Set(V.map(v=>v.k).filter(Boolean))],f=cv.startsWith('k:')?cv.slice(2):'',af=cv.startsWith('a:')?cv.slice(2):'';
  const av=org.logo?`<img src="${esc(org.logo)}" alt="" class="cx-av">`:'<span class="cx-av cx-av0">\u{1F3A4}</span>';
  const kc={};V.forEach(v=>{if(v.k)kc[v.k]=(kc[v.k]||0)+1});const topK=Object.keys(kc).sort((x,y)=>kc[y]-kc[x])[0]||'',tv=topK?V.filter(v=>v.k===topK):[];
  const rc=v=>`<button type="button" class="cs-rc" data-hp="rel" data-v="${esc(v.id)}" aria-label="${esc(v.t||'إصدار')}"><span class="cs-rimg"><img loading="lazy" src="${chanTh(v.id,'mqdefault')}" alt=""><i>\u{25B6}</i>${CHK[v.k]?`<u>${esc(CHK[v.k])}</u>`:''}</span><b>${esc(v.t||'إصدار للفرقة')}</b><small>${esc(v.a||nm)}</small></button>`;
  const grid=(L,id)=>`<div class="cs-rgrid"${id?` id="${id}"`:''}>${L.map(rc).join('')}</div>`;
  const nav=`<div class="cs-nav"><div class="cs-in"><button type="button" class="cs-brand" data-hp="home" title="رجوع للرئيسية">${av}<b>${esc(nm)}</b></button><nav class="cs-links"><button type="button" data-hp="cv" data-v="">\u{1F3B5} الإصدارات</button><button type="button" data-hp="cv" data-v="about">\u{2139}\u{FE0F} عن الفرقة</button><button type="button" data-hp="home">\u{1F3E0} الصفحة الرئيسية</button></nav>${V.length?'<input class="cs-q" type="search" data-hpq placeholder="ابحث عن إصدار أو فنان…" aria-label="بحث">':''}<button type="button" class="cs-req" data-hp="start" title="طلب إحياء سهرة">\u{1F3A4} طلب سهرة</button></div></div>`;
  const rel=cv.startsWith('r:')?V.find(v=>v.id===cv.slice(2)):null,pl=st.play&&rel&&rel.id===st.play?rel:null;
  const back=`<div class="cs-back"><button type="button" class="cs-bt" data-hp="cv" data-v="">\u{2192} الإصدارات</button></div>`;
  const detail=rel?(()=>{const same=V.filter(v=>v.id!==rel.id&&rel.a&&v.a===rel.a),sim=V.filter(v=>v.id!==rel.id&&v.k===rel.k&&!(rel.a&&v.a===rel.a));
    return `${back}<div class="cs-det"><div class="cs-dcov">${pl?`<div class="cx-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(pl.id)}?autoplay=1&rel=0" title="${esc(pl.t||'')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`:`<button type="button" class="cs-dplay" data-hp="play" data-v="${esc(rel.id)}" aria-label="تشغيل"><img src="${chanTh(rel.id)}" alt=""><i>\u{25B6}</i></button>`}</div><div class="cs-dinfo"><span class="cx-badge">${esc(CHK[rel.k]||'إصدار')}</span><h1>${esc(rel.t||'إصدار للفرقة')}</h1>${chanId(rel,nm)}${chanStat(rel)}${rel.a?`<button type="button" class="cs-bt" data-hp="cv" data-v="a:${esc(rel.a)}" style="margin-top:8px">\u{1F464} كل إصدارات ${esc(rel.a)}</button>`:''}${rel.d?`<p class="cs-l2" style="margin-top:12px">${hpTxt(rel.d)}</p>`:''}<div class="cx-btns">${pl?'':`<button type="button" class="cx-b" data-hp="play" data-v="${esc(rel.id)}">تشغيل الإصدار \u{25C0}</button>`}<a class="cx-b ghost" href="https://www.youtube.com/watch?v=${esc(rel.id)}" target="_blank" rel="noopener">مشاهدة على يوتيوب</a></div></div></div>${same.length?chanSh('المزيد من '+esc(rel.a),'إصدارات أخرى لنفس الفنان')+grid(same.slice(0,8)):''}${sim.length?chanSh('إصدارات مشابهة','من نفس النوع')+grid(sim.slice(0,8)):''}`})():'';
  const artists=[...new Map(V.filter(v=>v.a).map(v=>[v.a,v])).values()];
  const arow=artists.length?`<div class="cs-arow">${artists.map(v=>`<button type="button" class="cs-art1" data-hp="cv" data-v="a:${esc(v.a)}">${chanAv(v)}<b>${esc(v.a)}</b></button>`).join('')}</div>`:'';
  const landing=V.length?`${V[0]&&V[0].w?chanSh('\u2B50 إصدار هذا الأسبوع','')+grid([V[0]]):''}${chanSh('المضاف مؤخرًا','آخر إصدارات الفرقة',V.length>8?'<button type="button" class="cs-bt" data-hp="cv" data-v="latest">المزيد ←</button>':'')}${grid(V.slice(0,8))}${artists.length?chanSh('المؤدّون','اضغط على فنان لرؤية إصداراته')+arow:''}${kinds.slice(0,4).map(k=>{const L=V.filter(v=>v.k===k);return chanSh('أحدث '+esc(CHK[k]||k),'',L.length>4?`<button type="button" class="cs-bt" data-hp="cv" data-v="k:${esc(k)}">المزيد ←</button>`:'')+grid(L.slice(0,4))}).join('')}`:`<div class="cs-hero cs-empty"><div class="cs-info"><span class="cx-badge">قريبًا</span><h2>${esc(nm)}</h2><p class="cs-l2">ستُنشر إصدارات الفرقة هنا قريبًا.</p></div></div>`;
  const listV=af?V.filter(v=>v.a===af):f?V.filter(v=>v.k===f):V,listT=af?'إصدارات '+esc(af):f?esc(CHK[f]||f):'كل الإصدارات';
  const SC={feat:tv.length?`<div id="cs-feat">${chanSh('الإصدارات المختارة','مجموعة '+esc(CHK[topK]||topK)+' — الأكثر إصدارًا','<button type="button" class="cs-bt" data-hp="cv" data-v="k:'+esc(topK)+'">جميع الإصدارات ←</button>')}<div class="cs-feat"><div class="cs-fi"><span class="cx-badge">${esc(CHK[topK]||topK)} مميّز</span><h2>${esc(tv[0].t||'')}</h2>${chanId(tv[0],nm)}${tv[0].d?`<p class="cs-l2">${hpTxt(tv[0].d)}</p>`:''}<div class="cx-btns"><button type="button" class="cx-b" data-hp="play" data-v="${esc(tv[0].id)}">تشغيل المجموعة كاملة \u{25C0}</button><button type="button" class="cx-b ghost" data-hp="cv" data-v="k:${esc(topK)}">صفحة المجموعة المفصّلة</button></div><div class="cs-tracks">${tv.slice(0,6).map(v=>`<button type="button" data-hp="play" data-v="${esc(v.id)}"><i></i><b>${esc(v.t||'إصدار')}</b><em>${v.dt?fdate(v.dt):''}</em></button>`).join('')}</div></div><div class="cs-art"><span class="cs-disc"></span><button type="button" class="cx-cover" data-hp="play" data-v="${esc(tv[0].id)}" aria-label="تشغيل"><img loading="lazy" src="${chanTh(tv[0].id)}" alt=""><i>\u{25B6}</i></button></div></div></div>`:'',news:chanNews(),about:`<div id="cs-about">${chanSh('عن الفرقة','تعرّفوا علينا وتواصلوا معنا')}<div class="cs-about">${C.bio?`<p class="cx-bio">${hpTxt(C.bio)}</p>`:''}<div class="cs-contacts">${hpContacts(P)}</div>${C.url||C.links.length?`<div class="cx-links" style="margin-top:12px">${C.url?`<a class="cx-chip" href="${esc(C.url)}" target="_blank" rel="noopener">\u{25B6} يوتيوب</a>`:''}${C.links.map(l=>`<a class="cx-chip" href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.k||l.u.replace(/^https?:\/\/(www\.)?/,'').slice(0,30))}</a>`).join('')}</div>`:''}</div></div>`};
  const nn=(window.CHANN||[]).length;
  const ICO=[['latest','\u{1F3B5}','كل الإصدارات',V.length],...kinds.map(k=>['k:'+k,{song:'\u{1F3B6}',album:'\u{1F4BF}',video:'\u{1F3AC}',show:'\u{1F3A4}',clip:'\u{1F4F9}',behind:'\u{1F3AD}'}[k]||'\u{1F4C0}',CHK[k]||k,kc[k]]),...(tv.length?[['feat','\u{2B50}','المختارة','']]:[]),...(nn?[['news','\u{1F4E2}','الأخبار',nn]]:[]),['about','\u{2139}\u{FE0F}','عن الفرقة','']];
  const bub=(attrs,ic,lb,n,i)=>`<${attrs.startsWith('href')?'a':'button type="button"'} class="cs-bub" ${attrs} style="--d:${(4.2+(i*0.55)%2.4).toFixed(2)}s;--w:${(i*0.37).toFixed(2)}s"><span class="cs-bi">${ic}${n?`<em>${n}</em>`:''}</span><b>${esc(lb)}</b></${attrs.startsWith('href')?'a':'button'}>`;
  const tiles=`<div class="cs-float" role="navigation" aria-label="أقسام القناة">${ICO.map(([id,ic,lb,n],i)=>bub(`data-hp="cv" data-v="${esc(id)}"`,ic,lb,n,i)).join('')}${C.url?bub(`href="${esc(C.url)}" target="_blank" rel="noopener"`,'\u{25B6}\u{FE0F}','يوتيوب','',ICO.length):''}</div>`;
  let body;
  if(rel)body=detail;
  else if(!cv)body=landing+tiles;
  else if(cv==='latest'||f||af)body=back+chanSh(listT,listV.length+' إصدار')+grid(listV,'cs-list')+tiles;
  else if(SC[cv]!==undefined)body=back+(SC[cv]||'<p class="cx-d" style="text-align:center">لا يوجد محتوى هنا بعد.</p>');
  else body=landing;
  return `<div class="cs">${nav}<div class="cs-wrap">${body}</div></div>`}
let CSTM=0;
function csStart(){clearInterval(CSTM);const h=document.querySelector('.cs-hero');if(!h||document.querySelectorAll('.cs-slide').length<2)return;CSTM=setInterval(()=>{if(!document.contains(h)||!HP||HP.step!=='chan'){clearInterval(CSTM);return}csGo((+((h.querySelector('.cs-slide.on')||{}).dataset||{}).i+1)%h.querySelectorAll('.cs-slide').length)},6000)}
function csGo(i){document.querySelectorAll('.cs-slide').forEach(x=>x.classList.toggle('on',+x.dataset.i===i));document.querySelectorAll('.cs-dots button').forEach((x,k)=>x.classList.toggle('on',k===i))}
function hpRender(){
  const el=$('#hostp'),P=HP.portal,org=HP.org.name||'',f=HP.f;el.hidden=false;
  document.title=(P.title||'')+(org?' — '+org:'');
  const head=`<header class="hp-hero">${HP.org.logo?`<img src="${esc(HP.org.logo)}" alt="" class="hp-logo">`:''}<div><h1>${esc(P.title)}</h1>${org?`<p>${esc(org)}</p>`:''}</div></header>${HP.preview?'<div class="notice info" style="margin-bottom:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">وضع المعاينة: هكذا يرى صاحب السهرة البوابة، ولا يُحفظ أي طلب. <button class="btn ghost sm" data-hp="close" type="button">إغلاق المعاينة</button></div>':''}`;
  let b='';
  if(HP.err)b=`<div class="hp-card"><div class="notice">${esc(HP.err)}</div></div>`;
  else if(HP.step==='home'){
    b=`<div class="hp-card"><h2>${HP.host.name?`مرحبًا ${esc(HP.host.name)} \u{1F44B}`:'مرحبًا بكم \u{1F44B}'}</h2><p class="hp-lead">يسعدنا اهتمامكم بدعوتنا لإحياء مناسبتكم. اختاروا القسم الذي يهمّكم:</p><div class="hp-two"><button type="button" class="hp-sec" data-hp="start"><span>\u{1F3A4}</span><b>طلب إحياء سهرة</b><small>التعريف بالشروط ثم ملء الاستمارة</small></button><button type="button" class="hp-sec alt" data-hp="chan"><span>\u{1F4FA}</span><b>تعريف وإصدارات الفرقة</b><small>من نحن، وأحدث أعمالنا</small></button></div></div>`
     +((HP.upcoming||[]).length?`<div class="hp-card"><h3>\u{1F4C5} سهراتنا القادمة</h3>${HP.upcoming.map(x=>`<div class="hp-req"><div><b>${esc(x.title)}</b><div class="hp-sm">${esc(fdate(x.date))}${x.time?' · '+esc(x.time):''}${x.venue?' · '+esc(x.venue):''}</div></div><span class="chip">${esc(KINDS[x.kind]||'سهرة')}</span></div>`).join('')}<div style="margin-top:10px"><button type="button" class="btn" data-hp="start">\u{1F3A4} اطلب إحياء سهرتك</button></div></div>`:'')
     +(HP.reqs.length?`<div class="hp-card"><h3>طلباتكم السابقة</h3>${HP.reqs.map(r=>`<div class="hp-req"><div><b>${esc(r.occ||'سهرة')}${r.hon?' — '+esc(r.hon):''}</b><div class="hp-sm">${r.date?fdate(r.date):''}</div>${r.reply?`<div class="hp-reply">رد الفرقة: ${hpTxt(r.reply)}</div>`:''}</div><span class="chip ${hpStCls(r.status)}">${esc(r.status)}</span></div>`).join('')}</div>`:'')
     +`<div class="hp-card"><h3>\u{1F4DE} تواصلوا معنا</h3>${hpContacts(P)}</div>`}
  else if(HP.step==='chan'){b=chanPage(HP.channel,HP)}
  else if(HP.step===0){
    b=hpSteps()+`<div class="hp-card"><h3>\u{1F3B6} تعريف الجمعية</h3><p>${hpTxt(P.about)}</p></div><div class="hp-card"><h3>\u{1F3B6} غايتنا</h3><p>${hpTxt(P.goal)}</p></div><div class="hp-card"><h3>\u{1F3B6} رسالتنا</h3><p>${hpTxt(P.mission)}</p></div><div class="hp-card"><h3>\u{1F4DE} تواصلوا معنا</h3>${hpContacts(P)}</div>
     <div class="hp-nav"><button class="btn ghost" data-hp="home" type="button">رجوع</button><button class="btn" data-hp="next" type="button">متابعة إلى بيانات الحفل</button></div>`}
  else if(HP.step===1){
    const occs=[...P.occasions,'أخرى'];
    b=hpSteps()+`<div class="hp-card"><div class="field"><label for="hp_name">الاسم الكامل (مرسل الطلب / منسق الحفل) <i class="req">*</i></label><input id="hp_name" data-hf="name" value="${esc(f.name)}" autocomplete="name"></div>
     <div class="field"><label>مناسبة الحفل <i class="req">*</i></label><div class="hp-opts">${occs.map(o=>`<label class="hp-opt"><input type="radio" name="hp_occ" data-hf="occ" value="${esc(o)}" ${f.occ===o?'checked':''}> <span>${esc(o)}</span></label>`).join('')}</div><input id="hp_occx" data-hf="occx" value="${esc(f.occx)}" placeholder="اكتب المناسبة" ${f.occ==='أخرى'?'':'hidden'}></div>
     <div class="field"><label for="hp_phone">رقم الهاتف المتصل بالواتساب (لا تترك فراغًا بين الأرقام مثل: 0657494221) <i class="req">*</i></label><input id="hp_phone" data-hf="phone" type="tel" dir="ltr" inputmode="tel" value="${esc(f.phone)}" placeholder="0657494221"></div>
     <div class="field"><label for="hp_hon">الاسم الكامل للمحتفى به <i class="req">*</i></label><input id="hp_hon" data-hf="hon" value="${esc(f.hon)}"></div>
     <div class="field"><label for="hp_rel">ما هي علاقة المنسق مع المحتفى به؟ <i class="req">*</i></label><input id="hp_rel" data-hf="rel" value="${esc(f.rel)}" placeholder="مثال: أخوه، والده، صديقه"></div>
     <div class="field"><label for="hp_date">تاريخ الحفل <i class="req">*</i></label><input id="hp_date" data-hf="date" type="date" value="${esc(f.date)}"><span class="hp-sm">يحدّد مسؤول التنسيق في الفرقة توقيت الحفل ويبلّغكم به في رسالة.</span></div><div class="hp-warn" id="hp_dw" hidden>تنبيه: يُشترط تأكيد الحفل قبل 15 يومًا على الأقل مع مسؤول التنسيق.</div>
     <div class="field"><label for="hp_venue">مكان الحفل (القاعة / العنوان / البلدية) <i class="req">*</i></label><input id="hp_venue" data-hf="venue" value="${esc(f.venue)}"></div>
     <div class="field"><label>الحفل يكون: <i class="req">*</i></label><div class="hp-opts">${[['plain','بدون إيقاع'],['rhythm','بالإيقاع']].map(([k,l])=>`<label class="hp-opt"><input type="radio" name="hp_style" data-hf="style" value="${k}" ${f.style===k?'checked':''}> <span>${l}</span></label>`).join('')}</div></div></div>
     ${HP.msg?`<div class="notice" role="alert">${esc(HP.msg)}</div>`:''}<div class="hp-nav"><button class="btn ghost" data-hp="prev" type="button">رجوع</button><button class="btn" data-hp="next" type="button">متابعة إلى الشروط</button></div>`}
  else if(HP.step===2){
    b=hpSteps()+`<div class="hp-card"><p class="hp-lead" style="margin:0">اقرأ كل شرط ثم أشِّر على الموافقة. لا يُرسَل الطلب إلا بالموافقة على جميع الشروط.</p></div>`+P.terms.map((t,i)=>`<div class="hp-card hp-term"><h3>${esc(t.h)} <i class="req">*</i></h3><div class="hp-tt">${hpTxt(t.t)}</div><label class="hp-opt hp-ack"><input type="checkbox" data-hk="${i}" ${f.ack[i]?'checked':''}> <span>${i===P.terms.length-1?'قرأت جميع الشروط ووافقت عليها':'قرأت الشروط ووافقت عليها'}</span></label></div>`).join('')
     +(HP.msg?`<div class="notice" role="alert">${esc(HP.msg)}</div>`:'')+`<div class="hp-nav"><button class="btn ghost" data-hp="prev" type="button">رجوع</button><button class="btn" data-hp="next" type="button">متابعة</button></div>`}
  else if(HP.step===3){
    b=hpSteps()+`<div class="hp-card"><div class="field"><label>كيف تعرفت على الجمعية؟ <i class="req">*</i></label><div class="hp-opts">${[...P.how,'أخرى'].map(o=>`<label class="hp-opt"><input type="checkbox" data-hw value="${esc(o)}" ${f.how.includes(o)?'checked':''}> <span>${esc(o)}</span></label>`).join('')}</div><input id="hp_howx" data-hf="howx" value="${esc(f.howx)}" placeholder="اذكر الطريقة" ${f.how.includes('أخرى')?'':'hidden'}></div>
     <div class="field"><label for="hp_msg">تفضلوا باستفساراتكم وملاحظاتكم</label><textarea id="hp_msg" data-hf="msg" rows="4">${esc(f.msg)}</textarea></div></div>
     <div class="hp-card"><p>${hpTxt(P.thanks)}</p></div>${HP.msg?`<div class="notice" role="alert">${esc(HP.msg)}</div>`:''}
     <div class="hp-nav"><button class="btn ghost" data-hp="prev" type="button">رجوع</button><button class="btn" data-hp="send" type="button" ${HP.busy?'disabled':''}>${HP.busy?'جارٍ الإرسال…':'إرسال الطلب'}</button></div>`}
  else if(HP.step==='done'){
    b=`<div class="hp-card hp-done"><div class="hp-ok">\u{2714}</div><h2>تم استلام طلبكم</h2><p>${hpTxt(P.thanks)}</p><p class="hp-sm">سنتواصل معكم على رقم الواتساب الذي أدخلتموه. يمكنكم متابعة حالة الطلب من هذا الرابط نفسه.</p><button class="btn" data-hp="home" type="button">العودة إلى الصفحة الرئيسية</button></div>`}
  el.classList.toggle('hp-dk',HP.step==='chan');document.body.classList.toggle('hp-dkb',HP.step==='chan');el.innerHTML=`<div class="hp${HP.step==='chan'?' hp-wide':''}">${head}${b}</div>`;if(HP.step==='chan')csStart();else clearInterval(CSTM);
  if(HP.step===1)hpDateWarn()}
function hpDateWarn(){const w=$('#hp_dw'),d=HP.f.date;if(!w)return;const min=new Date(Date.now()+15*864e5);const iso=min.getFullYear()+'-'+String(min.getMonth()+1).padStart(2,'0')+'-'+String(min.getDate()).padStart(2,'0');w.hidden=!(d&&d<iso&&d>=today())}
function hpValid(s){const f=HP.f,P=HP.portal;
  if(s===1){if(!f.name.trim())return 'اكتب الاسم الكامل لمرسل الطلب.';if(!f.occ)return 'اختر مناسبة الحفل.';if(f.occ==='أخرى'&&!f.occx.trim())return 'اكتب المناسبة.';
    const ph=f.phone.replace(/[\s\-+]/g,'');if(!/^\d{8,15}$/.test(ph))return 'رقم الهاتف غير صحيح (أرقام فقط بلا فراغات، مثل 0657494221).';
    if(!f.hon.trim())return 'اكتب الاسم الكامل للمحتفى به.';if(!f.rel.trim())return 'اكتب علاقة المنسق بالمحتفى به.';
    if(!f.date||isNaN(Date.parse(f.date)))return 'حدّد تاريخ الحفل.';if(f.date<today())return 'تاريخ الحفل لا يكون في الماضي.';
    if(!f.venue.trim())return 'اكتب مكان الحفل.';if(!f.style)return 'اختر: بدون إيقاع أو بالإيقاع.'}
  if(s===2){for(let i=0;i<P.terms.length;i++)if(!f.ack[i])return 'يلزم الإشارة إلى الموافقة على: '+P.terms[i].h}
  if(s===3){if(!f.how.length)return 'اختر كيف تعرفت على الجمعية.';if(f.how.includes('أخرى')&&!f.howx.trim())return 'اذكر الطريقة الأخرى.'}
  return ''}
async function hostRun(tk){
  document.body.classList.add('hostmode');
  HP={tok:tk,step:'home',org:{},portal:mergePortal(null),channel:null,cf:'',play:'',host:{name:''},reqs:[],f:hpEmpty(),msg:'',err:''};
  try{const r=await srv('hostBoot',tk);if(!r||!r.ok){HP.err=(r&&r.msg)||'الرابط غير صالح.'}else{HP.org=r.org||{};HP.portal=mergePortal(r.portal);HP.channel=chanNorm(r.channel?{name:r.channel.name,bio:r.channel.bio,url:r.channel.url,links:(r.channel.links||[]).map(l=>(l.k?l.k+': ':'')+l.u),videos:(r.channel.videos||[]).map(v=>({v:v.id,t:v.t,d:v.d,k:v.k,dt:v.dt,a:v.a,o:v.o,p:v.p,w:v.w,pl:v.pl,lk:v.lk}))}:null);HP.upcoming=r.upcoming||[];HP.host=r.host||{name:''};try{const vq=new URLSearchParams(location.search).get('v');if(vq&&HP.channel&&HP.channel.videos.some(x=>x.id===vq)){HP.step='chan';HP.cv='r:'+vq}}catch(e){}HP.reqs=r.reqs||[];HP.f=hpEmpty()}}
  catch(e){HP.err=e.message||'تعذّر الاتصال بالخادم.'}
  hpRender()}

/* ---- فضاء العضو (رابط خاص بلا دخول للمنصة) ---- */
const memTokSync=()=>{const m=(location.hash||'').match(/^#member-([A-Za-z0-9]{12,64})$/)||(location.search||'').match(/[?&]m=([A-Za-z0-9]{12,64})/);return m?m[1]:''};
async function memTok(){let t=memTokSync();if(t)return t;
  if(GS&&window.google&&google.script&&google.script.url&&google.script.url.getLocation){t=await new Promise(res=>{let d=0;const f=x=>{if(!d){d=1;res(x)}};setTimeout(()=>f(''),1500);try{google.script.url.getLocation(l=>{const p=l&&l.parameter&&l.parameter.m,h=(l&&l.hash||'').match(/^member-([A-Za-z0-9]{12,64})$/);f(Array.isArray(p)?p[0]:(p||(h?h[1]:'')))})}catch(e){f('')}})}
  return /^[A-Za-z0-9]{12,64}$/.test(t||'')?t:''}
let MP=null;
let SPACE=false;
const spaceSync=()=>/^#space$/.test(location.hash||'')||/[?&]space=1/.test(location.search||'');
async function spaceMode(){if(spaceSync())return true;
  if(GS&&window.google&&google.script&&google.script.url&&google.script.url.getLocation){return await new Promise(res=>{let d=0;const f=x=>{if(!d){d=1;res(x)}};setTimeout(()=>f(false),1500);try{google.script.url.getLocation(l=>{const p=l&&l.parameter&&l.parameter.space;f(Array.isArray(p)?p[0]==='1':p==='1'||(l&&l.hash)==='space')})}catch(e){f(false)}})}
  return false}
const spaceLink=()=>{const b=(portalCfg().appUrl||'').trim()||location.href.split('#')[0].split('?')[0];return /claude\.ai/.test(b)?b+'#space':b+(b.includes('?')?'&':'?')+'space=1'};
const mpDays=(d,td)=>{const n=Math.round((new Date(d+'T12:00:00Z')-new Date(td+'T12:00:00Z'))/864e5);return n===0?'اليوم':n===1?'غدًا':n===2?'بعد غد':n<0?'فات موعده':'بعد '+n+' يومًا'};
function mpRender(){
  const el=$('#hostp'),o=MP.org||{};el.hidden=false;document.title='فضائي — '+(o.name||'الفرقة');
  const head=`<header class="hp-hero">${o.logo?`<img src="${esc(o.logo)}" alt="" class="hp-logo">`:''}<div><h1>فضائي الخاص</h1>${o.name?`<p>${esc(o.name)}</p>`:''}</div></header>${MP.preview?'<div class="notice info" style="margin:12px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap">وضع المعاينة: هكذا يرى العضو فضاءه، ولا تُرسل أي رسالة. <button class="btn sm" data-mp="close" type="button">إغلاق المعاينة</button></div>':''}`;
  let b='';const td=MP.today||today(),empty=t=>`<div class="hp-sm" style="padding:6px 0">${t}</div>`;
  if(MP.err)b=`<div class="hp-card"><div class="notice">${esc(MP.err)}</div></div>`;
  else b=`<div class="hp-card"><h2>مرحبًا ${esc(MP.me.name)} \u{1F44B}</h2><p class="hp-lead">هذا فضاؤك الخاص: تجد فيه مهامك ومواعيدك، ويمكنك مراسلة الإدارة مباشرة دون الدخول إلى المنصة.</p></div>
   <div class="hp-card"><h3>\u{2705} مهامي المفتوحة</h3>${MP.tasks.length?MP.tasks.map(k=>`<div class="hp-req"><div><b>${esc(k.title)}</b>${k.note?`<div class="hp-sm">${esc(k.note)}</div>`:''}${k.due?`<div class="hp-sm">الموعد النهائي: ${fdate(k.due)}</div>`:''}</div>${k.due?`<span class="chip ${k.due<td?'bad':'warn'}">${k.due<td?'متأخرة':mpDays(k.due,td)}</span>`:''}</div>`).join(''):empty('لا مهام مفتوحة عليك. جزاك الله خيرًا.')}</div>
   <div class="hp-card"><h3>\u{1F3A4} سهراتي القادمة</h3>${MP.soirees.length?MP.soirees.map(x=>`<div class="hp-req"><div><b>${esc(x.title)}</b><div class="hp-sm">${fdate(x.date)}${x.time?' · '+esc(x.time):''}${x.venue?' · '+esc(x.venue):''}</div></div><span class="chip warn">${mpDays(x.date,td)}</span></div>`).join(''):empty('لا سهرات مؤكدة مسندة إليك حاليًا.')}</div>
   <div class="hp-card"><h3>\u{1F399}\u{FE0F} الحصص القادمة</h3>${MP.events.length?MP.events.map(x=>`<div class="hp-req"><div><b>${esc(x.title)}</b><div class="hp-sm">${fdate(x.date)}${x.time?' · '+esc(x.time):''}${x.place?' · '+esc(x.place):''}</div></div><span class="chip">${mpDays(x.date,td)}</span></div>`).join(''):empty('لا حصص مجدولة بعد.')}</div>
   <div class="hp-card"><h3>\u{1F4AC} راسل الإدارة</h3><div class="field"><textarea id="mp_t" rows="4" maxlength="1200" style="width:100%" placeholder="اكتب رسالتك للإدارة: استفسار، اعتذار عن حصة، اقتراح…"></textarea></div><div class="notice" id="mp_e" hidden></div><button class="btn" data-mp="send" type="button">إرسال الرسالة</button>
   ${MP.msgs.length?`<h3 style="margin-top:16px">رسائلي</h3>${MP.msgs.map(m=>`<div class="hp-req" style="display:block"><div style="white-space:pre-wrap">${esc(m.text)}</div><div class="hp-sm">${new Date(m.at).toLocaleString('ar-DZ-u-nu-latn',{dateStyle:'medium',timeStyle:'short'})}</div>${m.reply?`<div class="hp-reply">رد الإدارة: ${esc(m.reply).replace(/\n/g,'<br>')}</div>`:'<div class="hp-sm">بانتظار الرد</div>'}</div>`).join('')}`:''}</div>`;
  el.innerHTML=`<div class="hp">${head}${b}</div>`}
async function memRun(tk){
  document.body.classList.add('hostmode');
  MP={tok:tk,org:{},me:{name:''},tasks:[],soirees:[],events:[],msgs:[],err:''};
  try{const r=await srv('memBoot',tk);if(!r||!r.ok)MP.err=(r&&r.msg)||'الرابط غير صالح.';else Object.assign(MP,r)}catch(e){MP.err=e.message||'تعذّر الاتصال بالخادم.'}
  mpRender()}
function memPreview(m){const td=today();MP={preview:true,tok:m.tok,org:{name:cfg().name||'',logo:cfg().logo||''},me:{name:m.name},today:td,
  tasks:S.tasks.filter(k=>k.owner===m.id&&!k.done).map(k=>({title:k.title,due:k.due||'',note:k.note||''})),
  soirees:waMine(m.id).map(x=>({title:x.title||'سهرة',date:x.date,time:x.time||'',venue:x.venue||''})),
  events:S.events.filter(e=>e.date>=td).sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,10).map(e=>({title:e.title,date:e.date,time:e.time||'',place:e.place||''})),
  msgs:S.mmsg.filter(x=>x.mid===m.id).sort((a,b)=>num(b.createdAt)-num(a.createdAt)).map(x=>({text:x.text,at:x.createdAt,reply:x.reply||''})),err:''};
  $('#app').hidden=true;document.body.classList.add('hostmode');mpRender();window.scrollTo(0,0)}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-mp]');if(!b||!MP)return;
  if(b.dataset.mp==='close'){MP=null;document.body.classList.remove('hostmode');$('#hostp').hidden=true;$('#app').hidden=false;document.title=document.title.split(' — ')[0];render();return}
  if(b.dataset.mp==='send'){const t=($('#mp_t').value||'').trim(),er=$('#mp_e');er.hidden=true;if(MP.preview){er.textContent='هذه معاينة فقط.';er.hidden=false;return}
    if(!t){er.textContent='اكتب رسالتك أولًا.';er.hidden=false;return}b.disabled=true;
    try{const r=await srv('memSend',MP.tok,t);if(!r||!r.ok){er.textContent=(r&&r.msg)||'تعذّر الإرسال.';er.hidden=false;b.disabled=false;return}
      const r2=await srv('memBoot',MP.tok);if(r2&&r2.ok)Object.assign(MP,r2);mpRender();toast('وصلت رسالتك إلى الإدارة')}catch(x){er.textContent=x.message||'تعذّر الاتصال.';er.hidden=false;b.disabled=false}}});

/* ---------- فضاء الأعضاء ---------- */
const cmSeenKey=()=>'troupe_cmseen_'+(auth&&auth.user?auth.user.id:'o');
const cmSeen=()=>{try{return JSON.parse(localStorage.getItem(cmSeenKey())||'{}')}catch(e){return{}}};
function cmMark(ch){const m=cmSeen(),L=CM.msgs.filter(x=>x.ch===ch);m[ch]=L.length?L[L.length-1].at:Date.now();try{localStorage.setItem(cmSeenKey(),JSON.stringify(m))}catch(e){}cmCount()}
function cmCount(){const sn=cmSeen();CM.unread=CM.msgs.filter(x=>x.from!==CM.me&&x.at>(sn[x.ch]||0)&&!(CM.admin&&x.ch.startsWith('d:'))).length}
const cmUName=id=>{const u=CM.users.find(x=>x.id===id);return u?u.name:id};
const cmDM=(a,b)=>'d:'+[a,b].sort().join('|');
let AV={},GAV={},AVSIG='',IMGC={},IMGQ={},PR=null;const avPic=id=>{const s=String(id);if(s.startsWith('c:'))return GAV[s]||'';let u='';if(s.startsWith('d:'))u=s.slice(2).split('|').find(x=>x!==CM.me)||'';else if(s.startsWith('a:'))u=s.slice(2);return u&&u!==CM.me&&AV[u]||''};
const cmRedraw=()=>msgrOn()?msgrDraw():cmDraw();
const uAv=(uid,name,sz)=>AV[uid]?`<img class="av-xs" src="${AV[uid]}" alt=""${sz?` style="width:${sz}px;height:${sz}px"`:''}>`:`<span class="av-xs" style="background:${msCol(uid)}${sz?`;width:${sz}px;height:${sz}px`:''}">${esc(String(name||'؟').trim().charAt(0))}</span>`;
const plSig=ms=>ms.filter(x=>x.ed).map(x=>x.id+x.text.length).join(',')+ms.filter(m=>m.poll).map(m=>m.id+':'+JSON.stringify(m.votes||{}).length).join(',')+(PR?PR.id+PR.text.length:'')+'|'+Object.keys(AV).length;
const plMid=()=>(auth&&auth.user&&auth.user.mid)||'';
function pollCard(m){const p=m.poll,v=m.votes||{},mine=v[CM.me],ent=Object.entries(v),yes=ent.filter(([,x])=>x.v==='yes'),no=ent.filter(([,x])=>x.v==='no'),closed=p.date&&p.date<today(),can=!!plMid()&&!closed,tr=!!p.tr;
  const ic=p.kind==='soiree'?'\u{1F3A4}':tr?'\u{1F399}\u{FE0F}':'\u{1F3B6}';
  if(closed){const g=(a,l)=>`<span class="pl-r">${a} ${l.length}${l.length?': '+l.join('، '):''}</span>`;return `<span class="pl"><span class="pl-h">\u{1F4CC} ${p.kind==='soiree'?'سهرة':'حصة'}: ${esc(p.title)}</span><span class="pl-w">${esc([fdate(p.date),p.time,p.place].filter(Boolean).join(' · '))} — انتهى الاستطلاع</span>${g('\u{2705}',yes.map(([u])=>esc(cmUName(u))))}${g('\u{274C}',no.map(([u])=>esc(cmUName(u))))}</span>`}
  const pend=CM.users.filter(u=>u.lk&&!v[u.id]).map(u=>esc(u.name));
  return `<span class="pl"><span class="pl-h">${ic} ${p.kind==='soiree'?'سهرة':tr?'حصة تدريبية':'حصة'}: ${esc(p.title)}</span><span class="pl-w">${esc([fdate(p.date),p.time,p.place].filter(Boolean).join(' · '))}</span><span class="pl-q">${p.kind==='soiree'?'هل ستشارك في هذه السهرة؟':'هل ستحضر هذه الحصة؟'}</span>
  ${can?`<span class="pl-bs"><button class="pl-b ${mine&&mine.v==='yes'?'on':''}" data-pl="yes" data-id="${m.id}">\u{2705} سأشارك</button><button class="pl-b ${mine&&mine.v==='no'?'on':''}" data-pl="no" data-id="${m.id}">\u{274C} لن أشارك</button></span>`:closed?'<span class="pl-w">انتهى موعد الاستطلاع.</span>':(auth&&auth.user?'<span class="pl-w">حسابك غير مرتبط بعضو، فلا يمكنك التصويت.</span>':'')}
  ${PR&&PR.id===m.id?`<span class="pl-why"><textarea id="pl_why" rows="2" maxlength="200" placeholder="اكتب سبب الغياب (مطلوب)">${esc(PR.text)}</textarea><span class="pl-bs"><button class="pl-b on" data-pl="sendno" data-id="${m.id}">تأكيد الغياب</button><button class="pl-b" data-pl="cancel" data-id="${m.id}">إلغاء</button></span></span>`:''}
  ${mine&&mine.v==='no'&&tr?`<span class="pl-w">سُجّل غيابك${mine.why?': '+esc(mine.why):''}</span>`:mine&&mine.v==='yes'?`<span class="pl-w">${p.kind==='soiree'?'أُدرجتَ ضمن المشاركين في السهرة.':'سُجّل أنك ستحضر.'}</span>`:''}
  <span class="pl-r">\u{2705} ${yes.length}${yes.length?': '+yes.map(([u])=>esc(cmUName(u))).join('، '):''}</span><span class="pl-r">\u{274C} ${no.length}${no.length?': '+no.map(([u,x])=>esc(cmUName(u))+(x.why?' ('+esc(x.why)+')':'')).join('، '):''}</span><span class="pl-r">\u{23F3} ${pend.length?'لم يصوّتوا ('+pend.length+'): '+pend.join('، '):'صوّت الجميع'}</span></span>`}
function msgBody(m){if(m.poll)return pollCard(m);let h='';if(m.img)h+=`<img class="cm-img" data-cimg="${esc(m.img)}"${IMGC[m.img]?` src="${IMGC[m.img]}"`:''} alt="صورة">`;if(m.text)h+=esc(m.text);return h}
function hydrateImgs(root){(root||document).querySelectorAll('img[data-cimg]:not([src])').forEach(im=>{const id=im.dataset.cimg;if(IMGC[id]){im.src=IMGC[id];return}if(IMGQ[id])return;IMGQ[id]=1;srv('chatImg',auth.token,id).then(r=>{if(r&&r.ok){IMGC[id]=r.data;document.querySelectorAll('img[data-cimg="'+id+'"]').forEach(x=>x.src=r.data)}else{document.querySelectorAll('img[data-cimg="'+id+'"]').forEach(x=>{x.alt='الصورة غير متاحة'})}}).catch(()=>{IMGQ[id]=0})})}
function readChatImg(file){return new Promise((res,rej)=>{if(!file)return res('');const fr=new FileReader();fr.onerror=()=>rej();fr.onload=()=>{const im=new Image();im.onerror=()=>rej();im.onload=()=>{let max=960,q=.74;const go=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)||1),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',q);if(u.length>150000&&(max>240||q>.4)){if(q>.5)q-=.12;else max=Math.round(max*.78);return go()}res(u.length>150000?'':u)};go()};im.src=fr.result};fr.readAsDataURL(file)})}
async function sendChatImg(file,caption){if(!auth||!file)return;try{const u=await readChatImg(file);if(!u)return toast('تعذّر تجهيز الصورة أو هي كبيرة جدًا.');const r=await srv('chatSend',auth.token,CM.ch,caption||'',u);if(!r||!r.ok)return toast((r&&r.msg)||'تعذّر إرسال الصورة');await cmPoll(true)}catch(e){toast('تعذّرت قراءة الصورة.')}}
async function plVote(id,v,why){try{const r=await srv('pollVote',auth.token,id,v,why||'');if(!r||!r.ok)return toast((r&&r.msg)||'تعذّر');PR=null;await cmPoll(true);try{pull(true)}catch(e){}toast(v==='yes'?'سُجّلت مشاركتك':'سُجّل اعتذارك')}catch(e){toast(e.message||'تعذّر')}}
async function postPoll(kind,ref,quiet){try{const r=await srv('pollPost',auth.token,kind,ref);if(!r||!r.ok){if(!quiet)toast((r&&r.msg)||'تعذّر النشر');return false}if(!quiet)toast(r.dup?'سبق نشره في المحادثة العامة':'نُشر استطلاع المشاركة في المحادثة العامة');return true}catch(e){if(!quiet)toast(e.message||'تعذّر النشر');return false}}
function msgEditModal(id){const m=CM.msgs.find(x=>x.id===id);if(!m||m.poll)return;
  openModal({title:'تعديل الرسالة',label:'حفظ',html:`<div class="field"><label for="me_t">النص</label><textarea id="me_t" rows="4" maxlength="1500" style="width:100%">${esc(m.text||'')}</textarea></div>`,
  save:async()=>{const t=v('me_t');if(!t&&!m.img)return merr('اكتب نصًا.');try{const r=await srv('chatEdit',auth.token,id,t);if(!r||!r.ok)return merr((r&&r.msg)||'تعذّر الحفظ.');closeModal();await cmPoll(true);cmRedraw()}catch(e){merr(e.message||'تعذّر')}}})}
let gpDraft;
function grpModal(id){gpDraft=undefined;const g=id?CM.groups.find(x=>x.id===id):null,cand=CM.users.filter(u=>u.id!==CM.me),sl=new Set(g?g.members:[]);
  openModal({title:g?'تعديل المجموعة':'مجموعة محادثة جديدة',label:'حفظ',html:`<div class="gpick"><span id="g_pv">${g&&GAV['c:'+g.id]?`<img src="${GAV['c:'+g.id]}" alt="">`:'<i>\u{1F465}</i>'}</span><div><label class="btn ghost sm" for="g_photo">\u{1F4F7} صورة المجموعة</label><input type="file" id="g_photo" accept="image/*" hidden>${g?' <button class="btn ghost sm" type="button" data-gr="rmph">إزالة</button>':''}<div class="hint">تظهر لكل أعضاء المجموعة.</div></div></div>${fld('عنوان المجموعة','g_n','text',g?g.name:'','maxlength="60" placeholder="مثال: فريق الإيقاع"')}<div class="rowact" style="margin:8px 0"><button class="btn ghost sm" type="button" data-gr="all">تحديد الكل</button><button class="btn ghost sm" type="button" data-gr="none">إلغاء التحديد</button></div><div style="max-height:44vh;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px 12px">${cand.map(u=>`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" class="g_m" value="${esc(u.id)}"${sl.has(u.id)?' checked':''}>${esc(u.name)}${u.admin?' (إدارة)':''}</label>`).join('')||'<span class="hint">لا حسابات أخرى بعد.</span>'}</div>${g?`<div class="rowact" style="margin-top:12px"><button class="btn danger sm" type="button" data-gr="del" data-id="${esc(g.id)}">حذف المجموعة</button></div>`:''}`,
  save:async()=>{const name=v('g_n');if(!name)return merr('اكتب عنوان المجموعة.');const mem=[...document.querySelectorAll('.g_m:checked')].map(x=>x.value);merr('جارٍ الحفظ…');
    try{const r=await srv('grpSave',auth.token,{id:g?g.id:'',name,members:mem,...(gpDraft!==undefined?{photo:gpDraft}:{})});if(!r||!r.ok)return merr((r&&r.msg)||'تعذّر الحفظ.');closeModal();if(!g){CM.ch='c:'+r.id;CM.conv=true}await cmPoll(true);cmRedraw();toast('حُفظت المجموعة')}catch(e){merr(e.message||'تعذّر الحفظ.')}}})}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-gr],[data-pl],.cm-img');if(!b)return;
  if(b.classList.contains('cm-img')){if(!b.src)return;const lb=document.createElement('div');lb.id='lightbox';lb.innerHTML=`<img src="${b.src}" alt="">`;lb.onclick=()=>lb.remove();document.body.appendChild(lb);return}
  if(b.dataset.gr){const a=b.dataset.gr;if(a==='new')return grpModal('');if(a==='edit')return grpModal(CM.ch.slice(2));if(a==='rmph'){gpDraft='';const pv=$('#g_pv');if(pv)pv.innerHTML='<i>\u{1F465}</i>';return}if(a==='all'||a==='none'){document.querySelectorAll('.g_m').forEach(x=>x.checked=a==='all');return}
    if(a==='del'){if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='حذف المجموعة'}},3000);return}
      try{const r=await srv('grpDel',auth.token,b.dataset.id);if(!r||!r.ok)return toast((r&&r.msg)||'تعذّر');closeModal();CM.ch='g';CM.conv=false;await cmPoll(true);cmRedraw();toast('حُذفت المجموعة')}catch(er){toast(er.message||'تعذّر')}}return}
  const a=b.dataset.pl,id=b.dataset.id,m=CM.msgs.find(x=>x.id===id);if(!m||!m.poll)return;
  if(a==='yes'){PR=null;return plVote(id,'yes','')}
  if(a==='no'){if(m.poll.tr){const mine=(m.votes||{})[CM.me];PR={id,text:mine&&mine.v==='no'?mine.why||'':''};const M=$('#cm_msgs,#ms_msgs');return cmRedraw()}return plVote(id,'no','')}
  if(a==='sendno'){const t=(($('#pl_why')||{}).value||'').trim();if(t.length<2)return toast('اكتب سبب الغياب.');return plVote(id,'no',t)}
  if(a==='cancel'){PR=null;return cmRedraw()}});
document.addEventListener('input',e=>{if(e.target.id==='pl_why'&&PR)PR.text=e.target.value});
document.addEventListener('change',e=>{if(e.target.id==='cm_file'||e.target.id==='ms_file'){const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const ta=$('#cm_in')||$('#ms_in'),cap=(ta&&ta.value||'').trim();if(ta){ta.value='';CM.draft=''}sendChatImg(f,cap)}});
function cmChName(ch){if(ch==='g')return'المجموعة العامة';if(ch.startsWith('c:')){const g=CM.groups.find(x=>x.id===ch.slice(2));return g?g.name:'مجموعة'}if(ch.startsWith('a:')){const u=ch.slice(2);return CM.admin?'الإدارة ← '+cmUName(u):'الإدارة'}
  const p=ch.slice(2).split('|');return CM.admin&&!p.includes(CM.me)?cmUName(p[0])+' ↔ '+cmUName(p[1]):cmUName(p.find(x=>x!==CM.me)||p[0])}
function cmChannels(){const sn=cmSeen(),last={},un={};CM.msgs.forEach(m=>{last[m.ch]=Math.max(last[m.ch]||0,m.at);if(m.from!==CM.me&&m.at>(sn[m.ch]||0))un[m.ch]=(un[m.ch]||0)+1});
  const it=ch=>({ch,name:cmChName(ch),last:last[ch]||0,un:un[ch]||0}),others=CM.users.filter(u=>u.id!==CM.me);
  const top=[it('g')],grp=CM.groups.map(g=>it('c:'+g.id)),adm=[],dm=[],watch=[];
  if(CM.admin){others.filter(u=>!u.admin).forEach(u=>adm.push(it('a:'+u.id)));const seen=new Set();CM.msgs.forEach(m=>{if(m.ch.startsWith('d:')&&!seen.has(m.ch)){seen.add(m.ch);const p=m.ch.slice(2).split('|');if(p.includes(CM.me))dm.push(it(m.ch));else watch.push(it(m.ch))}});others.filter(u=>u.admin).forEach(u=>{if(!dm.some(x=>x.ch===cmDM(CM.me,u.id)))dm.push(it(cmDM(CM.me,u.id)))})}
  else{adm.push(it('a:'+CM.me));others.filter(u=>!u.admin).forEach(u=>dm.push(it(cmDM(CM.me,u.id))))}
  const srt=a=>a.sort((x,y)=>(y.last-x.last)||x.name.localeCompare(y.name,'ar'));return{top,grp:srt(grp),adm:srt(adm),dm:srt(dm),watch:srt(watch)}}
function vCommunity(){
  setTimeout(()=>{cmDraw();cmPoll(true)},0);
  const bar=`<div class="cm-bar"><button class="btn ${CM.view==='chat'?'':'ghost'}" data-act="cmview" data-id="chat">المحادثات${CM.unread?` (${CM.unread})`:''}</button><button class="btn ${CM.view==='mine'?'':'ghost'}" data-act="cmview" data-id="mine">مهامي ومواعيدي</button>${auth&&auth.user&&auth.user.mid?'<button class="btn ghost" data-act="myprof">\u{1F464} ملفي</button>':''}${spMgr()?`<button class="btn ${CM.view==='link'?'':'ghost'}" data-act="cmview" data-id="link">الرابط والحسابات${S.users.some(u=>u.pending)?` (${S.users.filter(u=>u.pending).length})`:''}</button>`:''}</div>`;
  if(CM.view==='link'&&spMgr())return bar+spacePanel();
  if(CM.view==='mine')return bar+'<div id="cm_mine"></div>';
  return bar+`<div class="cm ${CM.conv?'conv':''}" id="cm"><div class="cm-side"><div class="cm-sh"><b>المحادثات</b></div><div class="cm-sq"><input id="cm_q" type="search" placeholder="\u{1F50E} ابحث أو ابدأ محادثة" autocomplete="off" value="${esc(cmQ)}"></div><div class="cm-chips" id="cm_chips"></div><div class="cm-list" id="cm_list"></div></div><div class="cm-conv"><div class="cm-head" id="cm_head"></div><div class="cm-msgs" id="cm_msgs" aria-live="polite"></div><div class="cm-comp" id="cm_comp"><textarea id="cm_in" rows="1" placeholder="اكتب رسالة… (Enter للإرسال، Shift+Enter لسطر جديد)" maxlength="1500">${esc(CM.draft)}</textarea><input type="file" id="cm_file" accept="image/*" hidden><button class="cm-ib" data-act="cmimg" aria-label="إرفاق صورة" title="صورة">\u{1F4CE}</button><button class="cm-send" data-act="cmsend" aria-label="إرسال" title="إرسال"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21 23 12 2 3v7l15 2-15 2z"/></svg></button></div></div></div>`}
let cmQ='',cmF='all';
const cmAvi=(name,ch,sz)=>{const pic=avPic(ch);if(pic)return `<img class="cm-av" src="${pic}" alt=""${sz?` style="width:${sz}px;height:${sz}px"`:''}>`;const g=ch==='g'||String(ch).startsWith('c:');return `<span class="cm-av" style="background:${msCol(ch)}${sz?`;width:${sz}px;height:${sz}px`:''}">${g?'\u{1F465}':esc(String(name||'؟').replace(/^الإدارة ← /,'').trim().charAt(0))}</span>`};
const cmPrev=ch=>{const L=CM.msgs.filter(x=>x.ch===ch);const m=L[L.length-1];if(!m)return{t:'',tm:''};const d=new Date(m.at),td=new Date(),same=d.toDateString()===td.toDateString();
  const tx=m.poll?'\u{1F4CA} استطلاع':m.img&&!m.text?'\u{1F4F7} صورة':String(m.text||'').replace(/\s+/g,' ').slice(0,60),pre=(m.from===CM.me?'أنت: ':(ch==='g'||ch.startsWith('c:'))?(m.fn||'')+': ':'');
  return{t:pre+tx,tm:same?d.toLocaleTimeString('ar-DZ-u-nu-latn',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('ar-DZ-u-nu-latn',{day:'numeric',month:'numeric'})}};
document.addEventListener('input',e=>{if(e.target.id==='cm_q'){cmQ=e.target.value.trim();cmDraw()}});
function cmDraw(){
  if(msgrOn())return msgrDraw();
  if(tab!=='community')return;
  if(CM.view==='mine')return cmMine();
  if(CM.view==='link')return;
  const L=$('#cm_list'),H=$('#cm_head'),M=$('#cm_msgs');if(!L||!H||!M)return;
  const C0=cmChannels(),q=cmQ.toLowerCase(),isG=c=>c.ch==='g'||c.ch.startsWith('c:'),keep=c=>(!q||c.name.toLowerCase().includes(q))&&(cmF!=='unread'||c.un)&&(cmF!=='groups'||isG(c));
  const C={};for(const k of Object.keys(C0))C[k]=C0[k].filter(keep);
  const ch=$('#cm_chips');if(ch){const tot=C0.top.concat(C0.grp,C0.adm,C0.dm,C0.watch).filter(c=>c.un).length;ch.innerHTML=[['all','الكل'],['unread','غير المقروءة'+(tot?' '+tot:'')],['groups','المجموعات']].map(([k,l])=>`<button type="button" class="${cmF===k?'on':''}" data-act="cmf" data-id="${k}">${l}</button>`).join('')}
  const btn=c=>{const p=cmPrev(c.ch);return `<button class="cm-ch" data-act="cmsel" data-id="${esc(c.ch)}" aria-current="${c.ch===CM.ch}">${cmAvi(c.name,c.ch)}<span class="cm-mid"><b>${esc(c.name)}</b><small>${esc(p.t)||'&nbsp;'}</small></span><span class="cm-meta"><small class="${c.un?'g':''}">${p.tm}</small>${c.un?`<span class="un">${c.un}</span>`:''}</span></button>`};
  L.innerHTML=C.top.map(btn).join('')+`<div class="cm-sec" style="display:flex;justify-content:space-between;align-items:center"><span>المجموعات</span>${CM.can?'<button class="btn ghost sm" data-gr="new">+ مجموعة</button>':''}</div>`+C.grp.map(btn).join('')+(C.adm.length?`<div class="cm-sec">${CM.admin?'أعضاء مع الإدارة':'الإدارة'}</div>${C.adm.map(btn).join('')}`:'')+(C.dm.length?`<div class="cm-sec">${CM.admin?'محادثاتي':'محادثات خاصة'}</div>${C.dm.map(btn).join('')}`:'')+(C.watch.length?`<div class="cm-sec">محادثات الأعضاء الخاصة (اطلاع)</div>${C.watch.map(btn).join('')}`:'');
  const ro=CM.ch.startsWith('d:')&&CM.admin&&!CM.ch.slice(2).split('|').includes(CM.me);
  H.innerHTML=`<span style="display:flex;gap:10px;align-items:center"><button class="btn ghost sm cm-back" data-act="cmback" aria-label="رجوع" style="display:none">→</button>${cmAvi(cmChName(CM.ch),CM.ch,40)}<b>${esc(cmChName(CM.ch))}</b></span>${CM.ch.startsWith('c:')&&(CM.admin||(CM.groups.find(x=>'c:'+x.id===CM.ch)||{}).by===CM.me)?'<button class="btn ghost sm" data-gr="edit">\u{270F}\u{FE0F} تعديل</button>':''}<small class="hint" style="margin:0">${CM.ch==='g'?'يراها كل الأعضاء والمدير':CM.ch.startsWith('c:')?'مجموعة · '+((CM.groups.find(x=>'c:'+x.id===CM.ch)||{members:[]}).members.length)+' عضو':CM.ch.startsWith('a:')?'بين العضو والإدارة':ro?'للاطلاع فقط':'خاصة بين عضوين، يطّلع عليها المدير'}</small>`;
  const wasEnd=M.scrollHeight-M.scrollTop-M.clientHeight<60,msgs=CM.msgs.filter(x=>x.ch===CM.ch);let day='',h='';
  for(const m of msgs){const d=new Date(m.at),dk=d.toDateString();if(dk!==day){day=dk;h+=`<div class="cm-day">${d.toLocaleDateString('ar-DZ-u-nu-latn',{weekday:'long',day:'numeric',month:'long'})}</div>`}
    const me=m.from===CM.me;h+=`<div class="msg ${me?'me':''}${m.poll?' pl-m':''}">${!me||CM.ch==='g'||CM.ch.startsWith('a:')&&!me?`<span class="who">${me?'':uAv(m.from,m.fn)}${esc(m.adm&&m.from!==CM.me?'الإدارة — '+m.fn:m.fn)}</span>`:''}${msgBody(m)}<span class="tm">${d.toLocaleTimeString('ar-DZ-u-nu-latn',{hour:'2-digit',minute:'2-digit'})}${m.ed?' · معدّلة':''}${me&&!m.poll?` · <a href="#" data-act="cmedit" data-id="${m.id}" style="color:inherit">تعديل</a>`:''}${CM.admin||me?` · <a href="#" data-act="cmdel" data-id="${m.id}" style="color:inherit" title="حذف الرسالة">حذف</a>`:''}</span></div>`}
  const sig=msgs.length+'|'+(msgs.length?msgs[msgs.length-1].id:'')+'|'+CM.ch+'|'+plSig(msgs);if(M.dataset.sig!==sig){M.innerHTML=h||'<div class="cm-day">لا رسائل بعد. ابدأ المحادثة.</div>';hydrateImgs(M);if(M.dataset.sig===undefined||wasEnd||M.dataset.ch!==CM.ch)M.scrollTop=M.scrollHeight;M.dataset.sig=sig;M.dataset.ch=CM.ch}
  const comp=$('#cm_comp');if(comp)comp.style.display=ro?'none':'';
  const bk=document.querySelector('.cm-back');if(bk)bk.style.display=matchMedia('(max-width:700px)').matches?'':'none';
  if(CM.conv||!matchMedia('(max-width:700px)').matches)cmMark(CM.ch);
  const tb=document.querySelector('[data-act=tab][data-id=community]');if(tb){let bd=tb.querySelector('.badge,.cnt,.n');if(bd)bd.textContent=CM.unread||''}}
const spMgr=()=>isAdminU()||flag('codes');
const nrm=t=>String(t||'').replace(/\s+/g,' ').trim().toLowerCase();
function spacePanel(){
  const adm=isAdminU(),lk=spaceLink(),us=[...S.users].filter(u=>u.sp),pend=us.filter(u=>u.pending),act=us.filter(u=>!u.pending);
  const link=adm?`<section class="panel"><header><h3>رابط فضاء الأعضاء الموحّد</h3></header><div style="padding:14px"><p class="hint" style="margin-top:0">أرسل هذا الرابط الواحد لكل الأعضاء. يختار العضو اسمه من القائمة ويرسل طلبه، فتوافق عليه وتولّد له رمز الدخول. يرى بعدها المحادثات ومواعيده ومهامه فقط.</p>
  <div class="field"><input readonly dir="ltr" value="${esc(lk)}" onclick="this.select()" style="width:100%"></div>
  <div class="rowact"><button class="btn" data-act="splcopy">نسخ الرابط</button></div>
  ${/claude\.ai/.test(lk)?'<p class="hint">هذا رابط المعاينة. بعد نشر المنصة ضع رابطها النهائي في إعدادات بوابة أصحاب السهرات (رابط التطبيق) ليظهر هنا الرابط الحقيقي.</p>':''}</div></section>`:'';
  const mname=u=>{const m=S.members.find(x=>x.id===u.mid);return m?m.name:''};
  return link+`<section class="panel"><header><h3>طلبات التسجيل (${pend.length})</h3></header>${pend.length?pend.map(u=>`<div class="todo"><div class="tx"><b>${esc(u.name)}</b><small>طلب انضمام إلى فضاء الأعضاء</small></div><button class="btn sm" data-act="spgen" data-id="${esc(u.id)}">قبول وتحديد الرمز</button><button class="btn danger sm" data-act="sprej" data-id="${esc(u.id)}">رفض</button></div>`).join(''):'<div class="empty" style="padding:18px"><b>لا طلبات</b>ستظهر هنا طلبات الأعضاء الجدد.</div>'}</section>
  <section class="panel"><header><h3>المستخدمون والصلاحيات — حسابات الأعضاء (${act.length})</h3></header>${act.length?`<div class="tablewrap"><table><thead><tr><th>الاسم</th><th>اسم المستخدم</th><th>الرمز السري</th><th>الحالة</th><th></th></tr></thead><tbody>${act.sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar')).map(u=>`<tr><td>${esc(u.name)}</td><td dir="ltr" class="num">${esc(u.un||u.id)}</td><td dir="ltr" class="num">${adm?esc(u.code||'—'):'••••'}</td><td>${u.active===false?'<span class="chip bad">موقوف</span>':'<span class="chip good">نشط</span>'}${u.mid&&mname(u)?` <small>← ${esc(mname(u))}</small>`:' <small>غير مرتبط</small>'}</td><td><div class="rowact">${adm?`<button class="btn ghost sm" data-act="useredit" data-id="${esc(u.id)}">الصلاحيات</button>`:''}<button class="btn ghost sm" data-act="spgen" data-id="${esc(u.id)}">الاسم والرمز</button>${adm?`<button class="btn danger sm" data-act="userrm" data-lbl="إزالة" data-id="${esc(u.id)}">إزالة</button>`:''}</div></td></tr>`).join('')}</tbody></table></div><div class="body" style="border-top:1px solid var(--line)"><div class="hint">يدخل العضو من رابط الفضاء باسمه أو باسم المستخدم مع الرمز. «الصلاحيات» لمنح العضو صلاحيات خاصة، مثل إنشاء مجموعات المحادثة أو توليد رموز الأعضاء. يبقى فضاؤه محصورًا في المحادثات ومواعيده ومهامه.</div></div>`:'<div class="empty" style="padding:18px"><b>لا حسابات بعد</b>لم يُفعَّل أي حساب حتى الآن.</div>'}</section>`+(adm?mmsgPanel():'')}
function spEditModal(id){const u=S.users.find(x=>x.id===id);if(!u)return;
  openModal({title:(u.pending?'قبول طلب — ':'الاسم والرمز — ')+u.name,label:u.pending?'قبول وحفظ':'حفظ',html:`<div class="grid2">${fld('اسم المستخدم (بالإنجليزية)','sp_un','text',u.un||u.id,'dir="ltr" autocomplete="off" autocapitalize="none"')}<div class="field"><label for="sp_pin">الرمز (٦ إلى ١٢ خانة)</label><div style="display:flex;gap:8px"><input id="sp_pin" dir="ltr" maxlength="12" value="${esc(u.code||genPin())}" style="width:150px"><button class="btn ghost sm" type="button" data-act="genpin2">توليد</button></div></div></div><span class="hint">يدخل العضو باختيار اسمه أو بكتابة اسم المستخدم، مع هذا الرمز. اكتب ما تريد أو ولّد رمزًا عشوائيًا.</span>`,
  save:async()=>{const un=v('sp_un').toLowerCase(),c=v('sp_pin');if(!/^[a-z0-9_.-]{3,30}$/.test(un))return merr('اسم المستخدم من ٣ إلى ٣٠ حرفًا إنجليزيًا صغيرًا أو أرقامًا.');if(c.length<6||c.length>12)return merr('الرمز من ٦ إلى ١٢ خانة.');
    merr('جارٍ الحفظ…');try{const r=await srv('spEdit',auth.token,id,un,c);if(!r||!r.ok)return merr((r&&r.msg)||'تعذّر الحفظ.');closeModal();toast('حُفظ');await pull(true);spCodeModal(r.name,r.code,u.mid,r.un)}catch(e){merr(e.message||'تعذّر الحفظ.')}}})}
function spCodeModal(name,code,mid,un){const m=S.members.find(x=>x.id===mid),msg='السلام عليكم ورحمة الله \u{1F44B}\nتم تفعيل حسابك في فضاء الأعضاء.\nافتح الرابط:\n'+spaceLink()+'\nاختر اسمك: '+name+(un?'\nأو اسم المستخدم: '+un:'')+'\nالرمز: '+code;
  openModal({title:'رمز الدخول — '+name,label:'تم',html:`<div style="text-align:center;padding:8px 0"><div style="font-size:34px;letter-spacing:6px;font-weight:700" dir="ltr" class="num">${esc(code)}</div><p class="hint">سلّم هذا الرمز للعضو. لن يظهر لغير المدير بعد إغلاق هذه النافذة.</p><div class="rowact" style="justify-content:center"><button class="btn ghost" type="button" data-act="spcopymsg" data-id="${esc(btoa(unescape(encodeURIComponent(msg))))}">نسخ الرسالة</button>${m&&waNum(m.phone)?`<button class="btn" type="button" data-act="spwamsg" data-id="${esc(btoa(unescape(encodeURIComponent(msg))))}" data-ph="${esc(m.phone)}">إرسال بواتساب</button>`:''}</div></div>`,save:async()=>{closeModal()}})}
/* ---- تفاصيل سهرتي: المكان وصاحب الحفل والفريق ---- */
const mySoSub=x=>['📅 '+fdate(x.date),x.time?'🕒 '+x.time:'',x.venue?'📍 '+x.venue:'',x.host?'👤 '+x.host:''].filter(Boolean).join(' · ');
const mySoBtn=x=>x.id?`<div class="ms-note" style="display:flex;justify-content:center"><button class="btn ghost sm" data-act="mysoinfo" data-id="${esc(x.id)}" type="button">\u{1F465} التفاصيل ومن معي في السهرة</button></div>`:'';
function mySoInfo(id){const x=((CM.mine||{}).soirees||[]).find(y=>y.id===id);if(!x)return;
  const isM=t=>/منشط/.test(String(t.role||'').replace(/[ً-ٰٟـ]/g,'')),mcs=x.team.filter(isM),SNDL={none:'لا يوجد',host:'يوفّره صاحب الحفل',own:'جهاز الفرقة',rent:'جهاز مكترى'},
  row=(k,v)=>v?`<div class="dgrid" style="margin:0 0 8px"><span>${emo(k)}</span><b>${esc(v)}</b></div>`:'';
  openModal({title:x.title||'سهرة',label:'إغلاق',html:`${row('التاريخ',fdate(x.date)+(x.time?' · '+x.time:''))}${row('المكان',x.venue)}${row('صاحب الحفل',x.host)}${row('المنشّط',mcs.map(m=>m.name).join('، ')||'لم يُحدَّد بعد')}${row('جهاز الصوت',SNDL[x.snd]||'')}${row('مهندس الصوت',x.eng)}
  <h4 style="margin:14px 0 6px">👥 الأعضاء المشاركون (${x.team.length})</h4><div class="dlist">${x.team.map(m=>`<div class="drow" style="padding:10px 4px;display:flex;justify-content:space-between;gap:8px"><b>${esc(m.name)}${m.me?' (أنت)':''}</b><span class="chip ${isM(m)?'warn':''}">${esc(m.role||'عضو')}</span></div>`).join('')||'<small>لا قائمة بعد.</small>'}</div>`,save:()=>closeModal()})}
/* ---- تقويم الهاتف (.ics) ---- */
function icsExport(){
  const td=today(),mine=CM&&CM.mine&&CM.mine.linked&&!(typeof lvl==='function'&&lvl('soirees')>=1);
  let items=[];
  if(mine){items=[...(CM.mine.soirees||[]).map(x=>({id:'s'+x.id,t:x.title,d:x.date,tm:x.time,pl:x.venue,ds:x.host?'صاحب الحفل: '+x.host:''})),...(CM.mine.events||[]).map(x=>({id:'e'+(x.id||x.date+x.title),t:x.title,d:x.date,tm:x.time,pl:x.place,ds:''}))]}
  else{items=[...S.soirees.filter(x=>x.date&&!x.trash&&!/reject|cancel|declin/.test(String(x.st||x.status||''))).map(x=>({id:'s'+x.id,t:x.title,d:x.date,tm:x.time,pl:[x.venue,x.ha].filter(Boolean).join(' — '),ds:x.hn?'صاحب الحفل: '+x.hn:''})),...S.events.filter(x=>x.date).map(x=>({id:'e'+x.id,t:x.title,d:x.date,tm:x.time,pl:x.place,ds:''}))]}
  items=items.filter(x=>x.d&&x.d>=td);if(!items.length)return toast('لا مواعيد قادمة لإضافتها.');
  const e=t=>String(t||'').replace(/\\/g,'\\\\').replace(/[,;]/g,'\\$&').replace(/\r?\n/g,'\\n'),dd=x=>x.replace(/-/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Troupe//AR','CALSCALE:GREGORIAN','X-WR-CALNAME:'+e(cfg().name||'الفرقة')];
  for(const x of items){const tm=/^\d{1,2}:\d{2}/.test(x.tm||'')?x.tm.match(/(\d{1,2}):(\d{2})/):null;L.push('BEGIN:VEVENT','UID:'+x.id+'@troupe','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z');
    if(tm){const h=+tm[1],m=tm[2],H=String(h).padStart(2,'0'),H2=String((h+2)%24).padStart(2,'0');L.push('DTSTART:'+dd(x.d)+'T'+H+m+'00',(h+2<24?'DTEND:'+dd(x.d)+'T'+H2+m+'00':'DTEND:'+dd(addDaysStr(x.d,1))+'T'+H2+m+'00'))}
    else L.push('DTSTART;VALUE=DATE:'+dd(x.d),'DTEND;VALUE=DATE:'+dd(addDaysStr(x.d,1)));
    L.push('SUMMARY:'+e(x.t||'موعد'),x.pl?'LOCATION:'+e(x.pl):'',x.ds?'DESCRIPTION:'+e(x.ds):'','END:VEVENT')}
  L.push('END:VCALENDAR');const blob=new Blob([L.filter(Boolean).join('\r\n')],{type:'text/calendar'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='مواعيد-الفرقة.ics';a.click();toast('تم تنزيل '+items.length+' موعدًا. افتح الملف ليُضاف إلى التقويم.')}

/* ---- مسح بطاقة العضو لتسجيل الحضور ---- */
async function attScan(){
  if(!selEv)return;if(!('BarcodeDetector' in window)||!navigator.mediaDevices)return toast('المتصفح لا يدعم مسح الرموز. استخدم Chrome على الأندرويد.');
  let det,stream;try{det=new BarcodeDetector({formats:['qr_code']});stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){return toast('تعذّر فتح الكاميرا. اسمح بالوصول إليها.')}
  const wrap=document.createElement('div');wrap.style.cssText='position:fixed;inset:0;z-index:200;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px';
  wrap.innerHTML='<video playsinline muted style="width:100%;max-height:70vh;object-fit:cover"></video><div id="scmsg" style="color:#fff;font-weight:700;padding:0 14px;text-align:center">وجّه الكاميرا إلى رمز بطاقة العضو</div><button class="btn" type="button" id="scdone">\u2714\uFE0F تم</button>';
  document.body.appendChild(wrap);const v=wrap.querySelector('video');v.srcObject=stream;await v.play().catch(()=>{});
  const seen=new Set();let run=true;const stop=()=>{run=false;stream.getTracks().forEach(t=>t.stop());wrap.remove();render()};wrap.querySelector('#scdone').onclick=stop;
  if(!attDrafts[selEv]){const d={map:{},fromSaved:false};for(const x of S.att.filter(x=>x.eventId===selEv))d.map[x.memberId]={s:x.status,mins:num(x.mins),reason:x.reason||''};attDrafts[selEv]=d}
  const tick=async()=>{if(!run)return;try{const r=await det.detect(v);for(const c of r){const m=/^TL:(.+)$/.exec(c.rawValue||'');if(!m||seen.has(m[1]))continue;seen.add(m[1]);const mem=S.members.find(z=>z.id===m[1]),d=attDrafts[selEv];const msg=wrap.querySelector('#scmsg');
      if(!mem){msg.textContent='رمز غير معروف';continue}
      d.map[mem.id]={s:'present',mins:0,reason:''};if(d.rm)delete d.rm[mem.id];msg.textContent='\u2705 '+mem.name+' — حاضر ('+seen.size+')';navigator.vibrate&&navigator.vibrate(80)}}catch(e){}
    setTimeout(tick,350)};tick()}

/* ---- عقد سهرة بتوقيع على الشاشة ---- */
function soContract(id){const so=S.soirees.find(x=>x.id===id);if(!so)return;const tot=num(so.amount),dep=S.bank.filter(t=>t.type==='deposit'&&t.sid===id).reduce((a,t)=>a+num(t.amount),0);
  openModal({title:'\u{1F4DD} عقد سهرة',label:'إنشاء PDF',html:`<p><small>اطلب من صاحب الحفل التوقيع بإصبعه في المربع، ثم اضغط «إنشاء PDF».</small></p><div class="field"><label>اسم الموقّع (صاحب الحفل)</label><input id="ct_n" value="${esc(so.hn||'')}"></div><div class="field"><label>شروط إضافية</label><textarea id="ct_x" rows="3" placeholder="مثال: الصوت والإضاءة على نفقة صاحب الحفل"></textarea></div><canvas id="ct_c" width="560" height="200" style="width:100%;height:160px;background:#fff;border:2px dashed #999;border-radius:12px;touch-action:none"></canvas><button type="button" class="btn ghost sm" id="ct_clr">\u{1F9F9} مسح التوقيع</button>`,
  save:async()=>{const c=$('#ct_c');if(!c._ink)return toast('الرجاء التوقيع أولًا.');const n=$('#ct_n').value.trim(),x=$('#ct_x').value.trim(),sig=c.toDataURL('image/png'),
    h=`<h3>عقد اتفاق على إحياء سهرة</h3><p>رقم: ${esc(String(id).slice(-6))} · بتاريخ ${fdate(today())}</p><p>اتفق الطرفان: <b>${esc(cfg().name||'الفرقة')}</b> (الطرف الأول) و<b>${esc(n||'—')}</b> (الطرف الثاني) على إحياء السهرة التالية:</p><table><tbody><tr><td style="width:30%"><b>السهرة</b></td><td>${esc(so.title||'')}</td></tr><tr><td><b>التاريخ والوقت</b></td><td>${esc(fdate(so.date))}${so.time?' · '+esc(so.time):''}</td></tr><tr><td><b>المكان</b></td><td>${esc([so.venue,so.ha].filter(Boolean).join(' — '))}</td></tr>${tot?`<tr><td><b>المبلغ الإجمالي</b></td><td>${fmt(tot)} د.ج</td></tr><tr><td><b>العربون المدفوع</b></td><td>${fmt(dep)} د.ج</td></tr><tr><td><b>المتبقي</b></td><td>${fmt(Math.max(0,tot-dep))} د.ج</td></tr>`:''}</tbody></table><ol style="margin-top:12px;line-height:1.9"><li>يلتزم الطرف الأول بالحضور في الموعد المحدد وبالمستوى الفني المتفق عليه.</li><li>يلتزم الطرف الثاني بتوفير المكان المناسب وتسديد المبلغ المتفق عليه.</li><li>العربون غير قابل للاسترداد عند إلغاء الطرف الثاني للسهرة.</li>${x?`<li>${esc(x)}</li>`:''}</ol><div style="display:flex;justify-content:space-between;margin-top:26px"><div><b>الطرف الأول</b><br>${esc(cfg().name||'الفرقة')}</div><div><b>الطرف الثاني</b><br>${esc(n)}<br><img src="${sig}" style="height:80px"></div></div>`;
    closeModal();await exportPdf((cfg().name||'الفرقة')+' — عقد',[],'عقد-'+(so.title||id).replace(/[^\p{L}\p{N} ._-]/gu,'')+'.pdf',h)}});
  setTimeout(()=>{const c=$('#ct_c');if(!c)return;const g=c.getContext('2d');g.lineWidth=3;g.lineCap='round';g.strokeStyle='#111';let dn=false;const P=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
    c.onpointerdown=e=>{dn=true;c._ink=true;const[x,y]=P(e);g.beginPath();g.moveTo(x,y);c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!dn)return;const[x,y]=P(e);g.lineTo(x,y);g.stroke()};c.onpointerup=()=>{dn=false};$('#ct_clr').onclick=()=>{g.clearRect(0,0,c.width,c.height);c._ink=false}},60)}

window.__tst={get CM(){return CM},mySoInfo,icsExport,soContract,loadLib,get recSections(){return recSections},get listify(){return listify},get exportPdf(){return exportPdf},get exportXlsx(){return exportXlsx}};
/* ---- تحية وإجراءات سريعة حسب الدور + حجم الخط ---- */
function roleStrip(){const u=curUser(),hr=new Date().getHours(),g=hr<12?'صباح الخير':hr<18?'مساء الخير':'مساء النور',q=[];
  if(lvl('attendance')>=2)q.push(['attendance','✅ سجّل الحضور']);
  if(lvl('soirees')>=2)q.push(['soirees','🎤 سهرة جديدة']);
  if(lvl('expenses')>=2)q.push(['expenses','🧾 مصروف جديد']);
  q.push(['community','📅 موعدي القادم'],['community','📌 مهامي']);
  return `<div class="rolestrip"><div class="greet">👋 ${g}${u&&(u.name||u.username)?'، <b>'+esc(u.name||u.username)+'</b>':''}<small>${esc(roleLabel())}</small></div><div class="rq">${q.map(([id,l])=>`<button type="button" class="btn ghost sm" data-act="tab" data-id="${id}">${l}</button>`).join('')}</div></div>`}
const FS_KEY='troupe_fs';
function applyFs(){let z=1;try{z=parseFloat(localStorage.getItem(FS_KEY))||1}catch(e){}document.body.style.zoom=z===1?'':String(z)}
function fontCtl(){let z=1;try{z=parseFloat(localStorage.getItem(FS_KEY))||1}catch(e){}return `<p class="fsctl"><span>🔠 حجم الخط</span><button type="button" class="btn ghost sm" data-act="fs" data-id="-">أ−</button><b>${Math.round(z*100)}٪</b><button type="button" class="btn ghost sm" data-act="fs" data-id="+">أ+</button></p>`}
applyFs();
function cmMine(){const el=$('#cm_mine');if(!el)return;
  if(!CM.mine){el.innerHTML='<div class="skel"></div><div class="skel"></div><div class="skel s2"></div>';return}
  const r=CM.mine;if(!r.linked){el.innerHTML='<div class="panel"><div class="empty"><b>حسابك غير مرتبط بعضو</b>اطلب من المدير ربط حسابك بعضويتك في الفرقة لتظهر هنا مهامك ومواعيدك.</div></div>';return}
  const td=r.today||today(),row=(t,sub,chip)=>`<div class="todo"><div class="tx"><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div>${chip||''}</div>`;
  el.innerHTML=`<div class="hm-grid"><section class="panel"><header><h3>مهامي المفتوحة</h3></header>${r.tasks.length?r.tasks.map(k=>row(k.title,[k.due?'الموعد النهائي: '+fdate(k.due):'',k.note].filter(Boolean).join(' · '),k.due?`<span class="chip ${k.due<td?'bad':'warn'}">${k.due<td?'متأخرة':mpDays(k.due,td)}</span>`:'')).join(''):'<div class="empty" style="padding:18px"><b>لا مهام</b>لا مهام مفتوحة عليك.</div>'}</section>
  <section class="panel"><header><h3>سهراتي القادمة</h3><button type="button" class="btn ghost sm" data-act="ics">\u{1F4C6} إلى تقويمي</button></header>${r.soirees.length?r.soirees.map(x=>row(x.title,mySoSub(x),`<span class="chip warn">${mpDays(x.date,td)}</span>`)+mySoBtn(x)).join(''):'<div class="empty" style="padding:18px"><b>لا سهرات</b>لا سهرات مؤكدة مسندة إليك.</div>'}</section></div>
  <section class="panel"><header><h3>الحصص القادمة</h3></header>${r.events.length?r.events.map(x=>row(x.title,[fdate(x.date),x.time,x.place].filter(Boolean).join(' · '),`<span class="chip">${mpDays(x.date,td)}</span>`)).join(''):'<div class="empty" style="padding:18px"><b>لا حصص</b>لا حصص مجدولة بعد.</div>'}</section>`}
/* ---------- فضاء الأعضاء بنمط المسنجر ---------- */
let MS={view:'chats',q:'',up:'',prof:null,pr:0,pph:undefined};
function msLoadProf(){srv('myProfile',auth.token).then(r=>{if(r&&r.ok&&r.linked){MS.prof=r.p;MS.pph=undefined;MS.pr++;let sk=false;try{sk=!!sessionStorage.getItem('ms_skip')}catch(e){}if(!r.p.done&&!sk){MS.view='me';CM.conv=false}msgrDraw()}}).catch(()=>{})}
function msProfHtml(){const p=MS.prof;if(!p)return '<div class="ms-note">جارٍ التحميل…</div>';const f=(l,id,t,v,x='')=>`<label class="pf-f"><span>${l}</span><input id="${id}" type="${t}" value="${esc(v||'')}" ${x}></label>`,pic=MS.pph!==undefined?MS.pph:p.photo;
  return `<div class="pf">${!p.done?'<div class="pf-hi"><b>أهلًا بك \u{1F44B}</b><span>أكمل ملفك الشخصي ليعرفك زملاؤك في الفرقة.</span></div>':''}<div class="pf-ph"><span id="p_pv" class="pf-av">${pic?`<img src="${pic}" alt="">`:esc(String(p.name||'؟').trim().charAt(0))}</span><div><label class="btn sm" for="p_photo">\u{1F4F7} ${pic?'تغيير الصورة':'إضافة صورة'}</label><input type="file" id="p_photo" accept="image/*" hidden>${pic?' <button class="btn ghost sm" type="button" data-ms="prm">إزالة</button>':''}<div class="hint">${esc(p.role||'عضو في الفرقة')}</div></div></div>
  <div class="pf-g">${f('اللقب','p_ln','text',p.ln)}${f('الاسم','p_fn','text',p.fn)}${f('اسم الأب','p_fa','text',p.fa)}${f('اسم الجد','p_gf','text',p.gf)}<label class="pf-f"><span>الجنس</span><select id="p_sx"><option value="m"${p.sx!=='f'?' selected':''}>ذكر (بن)</option><option value="f"${p.sx==='f'?' selected':''}>أنثى (بنت)</option></select></label>${f('رقم الهاتف','p_phone','tel',p.phone,'dir="ltr" inputmode="tel"')}${f('تاريخ الميلاد','p_birth','date',p.birth)}${f('العنوان','p_addr','text',p.addr)}</div>
  <label class="pf-f"><span>نبذة أو ملاحظة</span><textarea id="p_note" rows="3" maxlength="300">${esc(p.mnote||'')}</textarea></label><div class="pf-b"><button class="btn" data-ms="psave">حفظ ملفي</button>${!p.done?'<button class="btn ghost" data-ms="pskip">لاحقًا</button>':''}</div></div>`}
async function msProfSave(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():''},p=MS.prof;if(!g('p_fn')&&!g('p_ln'))return toast('اكتب اسمك أو لقبك.');const o={ln:g('p_ln'),fn:g('p_fn'),fa:g('p_fa'),gf:g('p_gf'),sx:g('p_sx'),phone:g('p_phone'),birth:g('p_birth'),addr:g('p_addr'),mnote:g('p_note')};if(MS.pph!==undefined)o.photo=MS.pph;
  try{const r=await srv('mySave',auth.token,o);if(!r||!r.ok)return toast((r&&r.msg)||'تعذّر الحفظ');toast('تم حفظ ملفك \u2713');if(cur&&$('#modal .pf')){cur=null;$('#modal').hidden=true;$('#modal').innerHTML=''}MS.view='chats';MS.pph=undefined;try{sessionStorage.removeItem('ms_skip')}catch(e){}await cmPoll(true);const q=await srv('myProfile',auth.token);if(q&&q.ok&&q.linked)MS.prof=q.p;MS.pr++;msgrDraw()}catch(e){toast(e.message||'تعذّر الحفظ')}}
const msgrOn=()=>!!auth&&SPACE&&!isAdminU();
const msCol=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return 'var(--s'+(h%8+1)+')'};
const msAv=(name,id,sz)=>{const sid=String(id),st=sz?`width:${sz}px;height:${sz}px`:'',pic=avPic(sid);if(pic)return `<img class="ms-av" src="${pic}" alt="" style="${st}">`;return `<span class="ms-av" style="background:${msCol(id)};${st}">${sid==='g'||sid.startsWith('c:')?'\u{1F465}':sid.startsWith('a:')?'\u{1F6E1}\u{FE0F}':esc(String(name||'؟').trim().charAt(0))}</span>`};
const msTime=t=>{if(!t)return'';const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString('ar-DZ-u-nu-latn',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('ar-DZ-u-nu-latn',{day:'numeric',month:'short'})};
function msMine(kind){const el=$('#cm_mine');if(!el)return;
  if(!CM.mine){el.innerHTML='<div class="ms-note">جارٍ التحميل…</div>';return}
  const r=CM.mine;if(!r.linked){el.innerHTML='<div class="ms-note"><b>حسابك غير مرتبط بعضو</b><br>تواصل مع الإدارة.</div>';return}
  const td=r.today||today(),card=(t,sub,chip)=>`<div class="ms-card"><div style="min-width:0"><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div>${chip||''}</div>`,sec=(h,a,e)=>`<div class="ms-sec">${h}</div>${a.length?a.join(''):`<div class="ms-note">${e}</div>`}`;
  el.innerHTML=kind==='tasks'?sec('مهامي المفتوحة',r.tasks.map(k=>card(k.title,[k.due?'الموعد النهائي: '+fdate(k.due):'',k.note].filter(Boolean).join(' · '),k.due?`<span class="chip ${k.due<td?'bad':'warn'}">${k.due<td?'متأخرة':mpDays(k.due,td)}</span>`:'')),'لا مهام مفتوحة عليك. جزاك الله خيرًا.')
   :sec('سهراتي القادمة',r.soirees.map(x=>card(x.title,mySoSub(x),`<span class="chip warn">${mpDays(x.date,td)}</span>`)+mySoBtn(x)+(x.id?`<div class="ms-note" style="display:flex;gap:8px;justify-content:center"><button class="btn sm" data-act="rsvp" data-id="${esc(x.id)}" data-a="y" type="button">${x.rsvp==='y'?'✅ ':''}سأحضر</button><button class="btn ghost sm" data-act="rsvp" data-id="${esc(x.id)}" data-a="n" type="button">${x.rsvp==='n'?'❌ ':''}أعتذر</button></div>`:'')),'لا سهرات مؤكدة مسندة إليك.')+sec('الحصص القادمة',r.events.map(x=>card(x.title,[fdate(x.date),x.time,x.place].filter(Boolean).join(' · '),`<span class="chip">${mpDays(x.date,td)}</span>`)),'لا حصص مجدولة بعد.')}
function msgrRender(){let el=$('#msgr');if(!el){el=document.createElement('div');el.id='msgr';document.body.appendChild(el)}
  if(!el.dataset.init){el.dataset.init='1';const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    el.innerHTML=`<aside class="ms-side"><header class="ms-top"><div style="flex:1"><b id="ms_t"></b><small id="ms_s"></small></div><button class="btn sm" id="ms_newg" data-gr="new" hidden>+ مجموعة</button><button class="btn ghost sm" data-act="bell" aria-label="الإشعارات">🔕</button><button class="btn ghost sm" data-act="logout" aria-label="تسجيل الخروج">خروج</button></header><div class="ms-search" id="ms_sr"><input id="ms_q" type="search" placeholder="بحث في المحادثات…" aria-label="بحث"></div><div class="ms-body" id="ms_body"></div>
    <nav class="ms-nav"><button data-ms="v" data-id="chats">${ic('<path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>')}<span>الدردشات</span><span class="ms-un" id="ms_nb" hidden></span></button><button data-ms="v" data-id="appts">${ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>')}<span>مواعيدي</span></button><button data-ms="v" data-id="tasks">${ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>')}<span>مهامي</span></button><button data-ms="v" data-id="me">${ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')}<span>ملفي</span></button><button data-ms="v" data-id="ann">${ic('<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a4 4 0 0 1 0 6"/>')}<span>الإعلانات</span><span class="ms-un" id="ms_ab" hidden></span></button></nav></aside>
    <section class="ms-conv"><header class="ms-chead" id="ms_head"></header><div class="ms-msgs" id="ms_msgs" aria-live="polite"></div><div class="ms-comp"><input type="file" id="ms_file" accept="image/*" hidden><button class="ms-send" style="background:var(--surface2);color:var(--ink)" data-ms="img" aria-label="إرفاق صورة">\u{1F4F7}</button><textarea id="ms_in" rows="1" maxlength="1500" placeholder="اكتب رسالة…" aria-label="رسالة"></textarea><button class="ms-send" data-ms="send" aria-label="إرسال"><svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg></button></div></section>`}
  if(MS.up!==auth.token){MS.up=auth.token;MS.view='chats';cmPoll(true);msLoadProf()}
  msgrDraw()}
function msgrDraw(){const el=$('#msgr');if(!el||!msgrOn()||!el.dataset.init)return;
  const desk=matchMedia('(min-width:900px)').matches,chats=MS.view==='chats',o=cfg();
  el.classList.toggle('conv',!!CM.conv&&chats);
  $('#ms_t').textContent=chats?'الدردشات':MS.view==='tasks'?'مهامي':MS.view==='me'?'ملفي':MS.view==='ann'?'الإعلانات':'مواعيدي';$('#ms_s').textContent=(o.appTitle||o.name||'دفتر الفرقة')+' — فضاء الأعضاء';$('#ms_sr').hidden=!chats;
  el.querySelectorAll('.ms-nav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.id===MS.view)));const nb=$('#ms_nb');nb.textContent=CM.unread||'';nb.hidden=!CM.unread;{const ab=$('#ms_ab'),n=annUnseen();if(ab){ab.textContent=n||'';ab.hidden=!n}}annLoad();
  $('#ms_newg').hidden=!(CM.can&&chats);const B=$('#ms_body'),LM={};CM.msgs.forEach(m=>{if(!LM[m.ch]||m.at>=LM[m.ch].at)LM[m.ch]=m});
  if(chats){const C=cmChannels(),q=nrm(MS.q),all=[...C.top,...C.grp,...C.adm,...C.dm].filter(c=>!q||nrm(c.name).includes(q)).sort((a,b)=>(b.last-a.last)||a.name.localeCompare(b.name,'ar'));
    const h=all.map(c=>{const L=LM[c.ch];return `<button class="ms-row" data-ms="sel" data-id="${esc(c.ch)}" aria-current="${desk&&c.ch===CM.ch}">${msAv(c.name,c.ch)}<span class="ms-mid"><b>${esc(c.name)}</b><small>${L?esc((L.from===CM.me?'أنت: ':(c.ch==='g'||c.ch.startsWith('c:'))?L.fn+': ':'')+(L.poll?'\u{1F4CA} '+L.poll.title:L.img&&!L.text?'\u{1F4F7} صورة':L.text)):'ابدأ المحادثة'}</small></span><span class="ms-meta"><span>${msTime(L&&L.at)}</span>${c.un?`<span class="ms-un">${c.un}</span>`:''}</span></button>`}).join('')||'<div class="ms-note">لا نتائج</div>';
    if(B.dataset.v!=='c'+h){B.innerHTML=h;B.dataset.v='c'+h}}
  else if(MS.view==='ann'){const k='ann'+ANN.map(x=>x.id+x.at).join();if(B.dataset.v!==k){B.innerHTML='<div style="padding:8px 12px 18px">'+(annBox(true)||'<div class="ms-note">لا توجد إعلانات حاليًا.</div>')+'</div>';B.dataset.v=k}annSeen()}
  else if(MS.view==='me'){const k='me'+MS.pr;if(B.dataset.v!==k){B.innerHTML=msProfHtml();B.dataset.v=k}}
  else{if(B.dataset.v!==MS.view){B.innerHTML='<div id="cm_mine" style="padding:6px 12px 14px"></div>';B.dataset.v=MS.view}msMine(MS.view)}
  const H=$('#ms_head'),M=$('#ms_msgs'),nm=cmChName(CM.ch),hh=`<button class="ms-back" data-ms="back" aria-label="رجوع">→</button>${msAv(nm,CM.ch)}<span class="ms-mid"><b>${esc(nm)}</b><small>${CM.ch==='g'?'يراها كل الأعضاء والإدارة':CM.ch.startsWith('c:')?'مجموعة · '+((CM.groups.find(x=>'c:'+x.id===CM.ch)||{members:[]}).members.length)+' عضو':CM.ch.startsWith('a:')?'محادثة مع الإدارة':'محادثة خاصة'}</small></span>${CM.ch.startsWith('c:')&&(CM.admin||(CM.groups.find(x=>'c:'+x.id===CM.ch)||{}).by===CM.me)?'<button class="btn ghost sm" data-gr="edit">\u{270F}\u{FE0F}</button>':''}`;
  if(H.dataset.h!==hh){H.innerHTML=hh;H.dataset.h=hh}
  const wasEnd=M.scrollHeight-M.scrollTop-M.clientHeight<80,msgs=CM.msgs.filter(x=>x.ch===CM.ch),sig=msgs.length+'|'+(msgs.length?msgs[msgs.length-1].id:'')+'|'+CM.ch+'|'+plSig(msgs);
  if(M.dataset.sig!==sig){let day='',h='';for(const m of msgs){const d=new Date(m.at),dk=d.toDateString();if(dk!==day){day=dk;h+=`<div class="cm-day">${d.toLocaleDateString('ar-DZ-u-nu-latn',{weekday:'long',day:'numeric',month:'long'})}</div>`}
      const me=m.from===CM.me,grpc=CM.ch==='g'||CM.ch.startsWith('c:');h+=`<div class="ms-ln ${me?'me':''}${m.poll?' plw':''}">${!me&&grpc?uAv(m.from,m.fn):''}<div class="ms-b ${me?'me':''}${m.poll?' pl-m':''}">${!me&&(grpc||m.adm)?`<span class="who">${esc(m.adm?'الإدارة — '+m.fn:m.fn)}</span>`:''}${msgBody(m)}<span class="tm">${d.toLocaleTimeString('ar-DZ-u-nu-latn',{hour:'2-digit',minute:'2-digit'})}${m.ed?' · معدّلة':''}${me?`${!m.poll?` · <a href="#" data-ms="medit" data-id="${m.id}" style="color:inherit">تعديل</a>`:''} · <a href="#" data-ms="mdel" data-id="${m.id}" style="color:inherit">حذف</a>`:''}</span></div></div>`}
    M.innerHTML=h||'<div class="cm-day">لا رسائل بعد. ابدأ المحادثة.</div>';hydrateImgs(M);if(M.dataset.ch!==CM.ch||wasEnd||M.dataset.sig===undefined)M.scrollTop=M.scrollHeight;M.dataset.sig=sig;M.dataset.ch=CM.ch}
  if(CM.conv||desk)cmMark(CM.ch)}
async function msSend(){const ta=$('#ms_in'),t=ta?(ta.value||'').trim():'';if(!t||!auth)return;const ch=CM.ch;ta.value='';ta.style.height='auto';
  try{const r=await srv('chatSend',auth.token,ch,t);if(!r||!r.ok){ta.value=t;return toast((r&&r.msg)||'تعذّر الإرسال')}await cmPoll(true)}catch(e){ta.value=t;toast(e.message||'تعذّر الإرسال')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ms]');if(!b)return;const a=b.dataset.ms,id=b.dataset.id;
  if(a==='psave')return msProfSave();
  if(a==='pskip'){try{sessionStorage.setItem('ms_skip','1')}catch(er){}MS.view='chats';return msgrDraw()}
  if(a==='prm'){MS.pph='';MS.pr++;const mb=$('#modal .pf');if(mb){mb.parentElement.innerHTML=msProfHtml();return}return msgrDraw()}
  if(a==='v'){if(id==='me'&&MS.view!=='me'){MS.pph=undefined;MS.pr++}MS.view=id;CM.conv=false;if(id==='tasks'||id==='appts'){CM.mine=null;srv('mySpace',auth.token).then(r=>{CM.mine=r&&r.ok?r:{linked:false};msgrDraw()}).catch(()=>{})}return msgrDraw()}
  if(a==='sel'){CM.ch=id;CM.conv=true;const M=$('#ms_msgs');if(M)M.dataset.sig='';cmMark(id);msgrDraw();setTimeout(()=>{const t=$('#ms_in');if(t&&matchMedia('(min-width:900px)').matches)t.focus()},60);return}
  if(a==='back'){CM.conv=false;return msgrDraw()}
  if(a==='medit'){e.preventDefault();return msgEditModal(id)}
  if(a==='mdel'){e.preventDefault();if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='تأكيد الحذف؟';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='حذف'}},3000);return}srv('chatDel',auth.token,id).then(r=>{if(r&&r.ok)cmPoll(true);else toast((r&&r.msg)||'تعذّر الحذف')});return}
  if(a==='img'){const f=$('#ms_file');if(f)f.click();return}
  if(a==='send')return msSend()});
document.addEventListener('input',e=>{if(e.target.id==='ms_q'){MS.q=e.target.value;msgrDraw()}if(e.target.id==='ms_in'){e.target.style.height='auto';e.target.style.height=Math.min(120,e.target.scrollHeight)+'px'}});
document.addEventListener('keydown',e=>{if(e.target.id==='ms_in'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();msSend()}});
let cmBusy=false,cmT=null;
async function cmPoll(force){if(!auth||cmBusy)return;cmBusy=true;
  try{if(msgrOn()&&(MS.view==='tasks'||MS.view==='appts')){const r=await srv('mySpace',auth.token);CM.mine=r&&r.ok?r:{linked:false};msMine(MS.view)}
    else if(CM.view==='mine'&&tab==='community'){const r=await srv('mySpace',auth.token);CM.mine=r&&r.ok?r:{linked:false};cmMine()}
    const r=await srv('chatPull',auth.token,force?0:CM.ver);
    if(r&&r.ok){CM.ver=r.ver;CM.me=r.me;CM.admin=!!r.admin;CM.users=r.users;CM.msgs=r.msgs;CM.groups=r.groups||[];CM.can=!!r.canGroup;if(CM.ch.startsWith('c:')&&!CM.groups.some(g=>'c:'+g.id===CM.ch)){CM.ch='g';CM.conv=false}
      {const sg=CM.users.map(u=>u.id+':'+(u.pv||0)).join()+'|'+CM.groups.map(g=>g.id+':'+(g.pv||0)).join();if(sg!==AVSIG){AVSIG=sg;if(CM.users.some(u=>u.pv)||CM.groups.some(g=>g.pv))srv('chatAvs',auth.token).then(x=>{if(x&&x.ok){AV=x.av||{};GAV=x.gav||{};cmRedraw()}}).catch(()=>{});else{AV={};GAV={}}}}
      const old=CM.unread;cmCount();if(!CM.users.some(u=>u.id===CM.ch)&&!CM.msgs.length&&false){}
      if(tab==='community')cmDraw();else if(old!==CM.unread)render()}
    else if(r&&r.auth===false){}}
  catch(e){}finally{cmBusy=false}}
function cmLoop(){clearTimeout(cmT);cmT=setTimeout(async()=>{if(auth&&!document.hidden)await cmPoll(false);cmLoop()},tab==='community'?6000:45000)}
document.addEventListener('input',e=>{if(e.target.id==='cm_in'){CM.draft=e.target.value;e.target.style.height='auto';e.target.style.height=Math.min(120,e.target.scrollHeight)+'px'}});
document.addEventListener('keydown',e=>{if(e.target.id==='cm_in'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();cmSend()}});
async function wrSrv(fn,...a){try{const r=await srv(fn,auth.token,...a);if(!r||!r.ok){toast((r&&r.msg)||'تعذّر');return false}return true}catch(e){toast(e.message||'تعذّر');return false}}
async function cmSend(){const t=(CM.draft||'').trim();if(!t||!auth)return;const ch=CM.ch;CM.draft='';const ta=$('#cm_in');if(ta){ta.value='';ta.style.height='auto'}
  try{const r=await srv('chatSend',auth.token,ch,t);if(!r||!r.ok){CM.draft=t;if(ta)ta.value=t;return toast((r&&r.msg)||'تعذّر الإرسال')}await cmPoll(true)}catch(e){CM.draft=t;if(ta)ta.value=t;toast(e.message||'تعذّر الإرسال')}}
function hostPreview(h){
  HP={tok:h?h.tok:'',preview:true,channel:chanNorm(S.settings.hostChannel),cf:'',play:'',step:'home',org:{name:cfg().name||'',logo:cfg().logo||''},portal:portalCfg(),host:{name:h?h.name:''},reqs:h?S.hreq.filter(r=>r.hostId===h.id).map(r=>({occ:r.occ==='أخرى'?r.occx:r.occ,hon:r.hon,date:r.date,status:hostStatusOf(r,S.soirees),reply:r.reply||''})):[],f:null,msg:'',err:''};HP.f=hpEmpty();
  $('#app').hidden=true;document.body.classList.add('hostmode');hpRender();window.scrollTo(0,0)}
function hostClosePreview(){HP=null;document.body.classList.remove('hp-dkb');document.body.classList.remove('hostmode');$('#hostp').hidden=true;document.title=document.title.split(' — ')[0];render()}
document.addEventListener('input',e=>{const t=e.target;if(!HP||!t.dataset)return;
  if(t.dataset.hf){HP.f[t.dataset.hf]=t.value;if(t.dataset.hf==='date')hpDateWarn()}});
document.addEventListener('change',e=>{const t=e.target;if(!HP||!t.dataset)return;
  if(t.dataset.hf==='occ'){HP.f.occ=t.value;const x=$('#hp_occx');if(x)x.hidden=t.value!=='أخرى'}
  if(t.dataset.hf==='style')HP.f.style=t.value;
  if(t.dataset.hk!==undefined)HP.f.ack[+t.dataset.hk]=t.checked;
  if(t.dataset.hw!==undefined){const a=new Set(HP.f.how);t.checked?a.add(t.value):a.delete(t.value);HP.f.how=[...a];const x=$('#hp_howx');if(x)x.hidden=!a.has('أخرى')}});
document.addEventListener('input',e=>{const t=e.target;if(!t||t.dataset.hpq===undefined)return;const q=t.value.trim().toLowerCase();if(q&&!document.getElementById('cs-list')&&HP){HP.cv='latest';HP.play='';hpRender();const n=document.querySelector('.cs-q');if(n){n.value=t.value;n.focus()}}document.querySelectorAll('#cs-list .cs-rc').forEach(r=>{r.style.display=!q||r.textContent.toLowerCase().includes(q)?'':'none'})});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-hp]');if(!b||!HP)return;const a=b.dataset.hp;HP.msg='';
  if(a==='close')return hostClosePreview();
  if(a==='home'){HP.step='home';if(!HP.preview&&HP.tok)try{const r=await srv('hostBoot',HP.tok);if(r&&r.ok)HP.reqs=r.reqs||[]}catch(x){}HP.f=hpEmpty();hpRender();window.scrollTo(0,0);return}
  if(a==='chan'){HP.step='chan';HP.play='';HP.cv='';HP.cf='';hpRender();window.scrollTo(0,0);if(!window.CHANN){window.CHANN=[];srv('annList').then(r=>{if(r&&r.ok&&Array.isArray(r.ann)){window.CHANN=r.ann;if(HP&&HP.step==='chan')hpRender()}}).catch(()=>{})}return}
  if(a==='cv'){HP.cv=b.dataset.v||'';HP.cf='';HP.play='';hpRender();window.scrollTo(0,0);return}
  if(a==='all'){HP.all=!HP.all;hpRender();return}
  if(a==='cf'){const v=b.dataset.v||'';HP.cf=v;HP.cv=v?'k:'+v:'latest';hpRender();window.scrollTo(0,0);return}
  if(a==='stop'){HP.play='';hpRender();return}
  if(a==='slide'){csGo(+b.dataset.v);csStart();return}
  if(a==='go'){const t=document.getElementById(b.dataset.v);if(t)t.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(a==='like'){const id0=b.dataset.v;if(chLiked(id0))return toast('سجّلنا إعجابك من قبل');try{const L=JSON.parse(localStorage.getItem('troupe_liked')||'[]');L.push(id0);localStorage.setItem('troupe_liked',JSON.stringify(L))}catch(e){}
    srv('chReact',id0,'like').then(r=>{const e=document.getElementById('lk_'+id0);if(e&&r&&r.lk)e.textContent=r.lk}).catch(()=>{});b.textContent='\u2764\uFE0F أعجبك';const e0=document.getElementById('lk_'+id0);if(e0)e0.textContent=(+e0.textContent||0)+1;return}
  if(a==='share'){const q=new URLSearchParams(location.search);q.set('v',b.dataset.v);const u=location.origin+location.pathname+'?'+q.toString()+location.hash,v0=(HP.channel&&HP.channel.videos||[]).find(x=>x.id===b.dataset.v),t=(v0&&v0.t)||'إصدار جديد';
    try{if(navigator.share){await navigator.share({title:t,text:t+' — '+((HP.org&&HP.org.name)||'الفرقة'),url:u});return}}catch(e){if(e&&e.name==='AbortError')return}
    try{await navigator.clipboard.writeText(u);toast('نُسخ الرابط')}catch(e){prompt('انسخ الرابط',u)}return}
  if(a==='play'){try{if(!HP.sentPl)HP.sentPl={};if(!HP.sentPl[b.dataset.v]){HP.sentPl[b.dataset.v]=1;srv('chReact',b.dataset.v,'play').catch(()=>{})}}catch(e){}HP.play=b.dataset.v;HP.cv='r:'+b.dataset.v;if(HP.step!=='chan')HP.step='chan';hpRender();window.scrollTo(0,0);return}
  if(a==='rel'){HP.play='';HP.cv='r:'+b.dataset.v;hpRender();window.scrollTo(0,0);return}
  if(a==='start'){HP.step=0;hpRender();window.scrollTo(0,0);return}
  if(a==='prev'){HP.step=Math.max(0,HP.step-1);hpRender();window.scrollTo(0,0);return}
  if(a==='next'){if(HP.step>=1){const m=hpValid(HP.step);if(m){HP.msg=m;hpRender();return}}HP.step++;hpRender();window.scrollTo(0,0);return}
  if(a==='send'){const m=hpValid(3)||hpValid(2)||hpValid(1);if(m){HP.msg=m;hpRender();return}
    if(HP.busy)return;HP.busy=true;hpRender();
    try{if(!HP.preview){const f=HP.f,r=await srv('hostSubmit',HP.tok,{name:f.name,occ:f.occ,occx:f.occx,phone:f.phone,hon:f.hon,rel:f.rel,date:f.date,time:f.time,venue:f.venue,style:f.style,how:f.how,howx:f.howx,msg:f.msg,agree:true});if(!r||!r.ok){HP.busy=false;HP.msg=(r&&r.msg)||'تعذّر الإرسال.';hpRender();return}}
      HP.busy=false;HP.step='done';hpRender();window.scrollTo(0,0)}catch(x){HP.busy=false;HP.msg=x.message||'تعذّر الإرسال.';hpRender()}}});

/* ---------- تبويب الاستمارات (إدارة بوابة أصحاب السهرات) ---------- */
let formF='all';
const HREQ_ST={new:['جديد','warn'],review:['قيد الدراسة','warn'],converted:['حُوّل إلى سهرة','good'],rejected:['مرفوض','bad']};
const memLink=m=>{const b=(portalCfg().appUrl||'').trim()||location.href.split('#')[0].split('?')[0];return /claude\.ai/.test(b)?b+'#member-'+m.tok:b+(b.includes('?')?'&':'?')+'m='+m.tok};
function mmsgPanel(){if(lvl('members')<1)return'';const perms={edit:lvl('members')>=2,del:lvl('members')>=2&&(isAdminU()||flag('del'))};const L=[...S.mmsg].sort((a,b)=>num(b.createdAt)-num(a.createdAt)),nw=L.filter(r=>!r.reply&&r.st!=='read').length;
  if(!L.length)return`<section class="panel"><header><h3>رسائل الأعضاء</h3></header><div class="empty"><b>لا رسائل</b>يراسلك الأعضاء من فضائهم الخاص عبر رابطهم الشخصي (زر «إنشاء رابط الفضاء» في جدول الأعضاء).</div></section>`;
  return`<section class="panel"><header><h3>رسائل الأعضاء</h3><small>${nw?nw+' بلا رد':'كلها مُجاب عنها'}</small></header>${L.slice(0,30).map(r=>`<div class="todo" style="align-items:flex-start"><div class="tx"><b>${esc(r.name||memName(r.mid))}</b> <small class="num" style="display:inline">${new Date(num(r.createdAt)).toLocaleString('ar-DZ-u-nu-latn',{dateStyle:'medium',timeStyle:'short'})}</small><div style="white-space:pre-wrap;margin-top:4px">${esc(r.text)}</div>${r.reply?`<div class="notice info" style="margin-top:6px;white-space:pre-wrap"><b>ردّك:</b> ${esc(r.reply)}</div>`:''}</div><div class="rowact">${perms.edit?`<button class="btn ${r.reply?'ghost':''} sm" data-act="mmreply" data-id="${r.id}">${r.reply?'تعديل الرد':'رد'}</button>`:''}${r.reply&&perms.edit?``:''}${!r.reply&&r.st!=='read'&&perms.edit?`<button class="btn ghost sm" data-act="mmread" data-id="${r.id}">تمت القراءة</button>`:''}${perms.del?`<button class="btn danger sm" data-act="del" data-c="mmsg" data-id="${r.id}">حذف</button>`:''}</div></div>`).join('')}</section>`}
const hostLink=h=>{const b=(portalCfg().appUrl||'').trim()||location.href.split('#')[0].split('?')[0];return /claude\.ai/.test(b)?b+'#host-'+h.tok:b+(b.includes('?')?'&':'?')+'h='+h.tok};
const newTok=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return [...a].map(x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('')};
async function copyTxt(t){try{await navigator.clipboard.writeText(t);toast('نُسخ');return}catch(e){}const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();try{document.execCommand('copy');toast('نُسخ')}catch(e){toast('تعذّر النسخ')}x.remove()}
const hreqTitle=r=>(r.occ==='أخرى'?r.occx:r.occ)||'سهرة';
function vForms(){
  const hs=[...S.hosts].sort((a,b)=>num(b.createdAt)-num(a.createdAt)),rq=[...S.hreq].sort((a,b)=>num(b.createdAt)-num(a.createdAt));
  const fl=rq.filter(r=>formF==='all'||(r.st||'new')===formF),cn=k=>rq.filter(r=>(r.st||'new')===k).length,td=today(),min=(()=>{const d=new Date(Date.now()+15*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
  const cnt=h=>S.hreq.filter(r=>r.hostId===h.id).length;
  return`${readOnly()}
  <div class="bar-row"><p>يملأ صاحب السهرة الاستمارة من رابطه الخاص دون أن يرى المنصة. تصل الطلبات هنا، وتُحوَّل بضغطة إلى «الطلبات» في السهرات، ثم تظهر له حالة طلبه تلقائيًا.</p><div class="rowact">${addBtn('hostadd','رابط جديد لصاحب سهرة')}${perms.edit?'<button class="btn ghost" data-act="hportal">نصوص البوابة</button>':''}<button class="btn ghost" data-act="hprev" data-id="">معاينة البوابة</button></div></div>
  <section class="panel"><header><h3>\u{1F4FA} قناة الفرقة وإصداراتها</h3><small>${(chanNorm(S.settings.hostChannel)||{videos:[]}).videos.length} إصدار</small></header><div class="body"><p class="hint">تظهر في الاستمارة العامة وفي رابط كل صاحب سهرة: تعريف الفرقة وروابط التواصل وإصدارات الفرقة من يوتيوب. الصق رابط الفيديو فقط ويُجلب غلافه تلقائيًا.</p>
   ${perms.admin?`<div class="rowact"><button class="btn sm" data-act="chvadd">+ إصدار جديد</button><button class="btn ghost sm" data-act="chinfo">معلومات القناة</button></div>`:''}
   ${((S.settings.hostChannel||{}).videos||[]).map((v,i)=>`<div class="hp-req" style="margin-top:8px"><div>${ytId(v.v)?`<img src="https://i.ytimg.com/vi/${esc(ytId(v.v))}/default.jpg" alt="" style="width:72px;height:54px;object-fit:cover;border-radius:8px;float:inline-start;margin-inline-end:10px">`:'<span class="chip bad">رابط غير صالح</span>'}<b>${esc(v.t||'بدون عنوان')}</b><div class="hp-sm">${esc([CHK[v.k]||'',v.dt?fdate(v.dt):''].filter(Boolean).join(' · '))}</div></div>${perms.admin?`<div class="rowact"><button class="btn ghost sm" data-act="chvedit" data-id="${i}">تعديل</button>${i>0?`<button class="btn ghost sm" data-act="chvup" data-id="${i}">↑</button>`:''}<button class="btn ghost sm" data-act="chvdel" data-id="${i}">حذف</button></div>`:''}</div>`).join('')}</div></section>
  <section class="panel"><header><h3>\u{1F310} الرابط العام لطلب سهرة</h3><small>${S.settings.hostPublic===true?'<span class="chip good">مفعّل</span>':'<span class="chip bad">متوقف</span>'}</small></header><div class="body"><p class="hint">رابط واحد تنشره للجميع (فيسبوك، واتساب، إنستغرام…). من يملؤه تصلك طلبته هنا «جديد» فقط، ولا يُنشَر شيء للأعضاء قبل أن تحوّلها أنت إلى سهرة.</p><div class="rowact"><input readonly dir="ltr" value="${esc(hostLink({tok:'OpenRequestForm'}))}" style="flex:1;min-width:220px" onfocus="this.select()"><button class="btn ghost sm" data-act="pubcopy">نسخ الرابط</button>${isAdminU()?`<button class="btn sm" data-act="pubtog">${S.settings.hostPublic===true?'إيقاف الرابط العام':'تفعيل الرابط العام'}</button>`:''}</div></div></section>
  <section class="panel"><header><h3>روابط أصحاب السهرات</h3><small>${hs.length}</small></header>
  ${hs.length?`<div class="tablewrap"><table><thead><tr><th>الاسم</th><th>الهاتف</th><th class="r">الطلبات</th><th>الرابط</th><th></th></tr></thead><tbody>${hs.map(h=>`<tr${h.active===false?' style="opacity:.55"':''}><td><b>${esc(h.name)}</b>${h.note?`<br><small>${esc(h.note)}</small>`:''}${h.active===false?' <span class="chip bad">موقوف</span>':''}</td><td dir="ltr" class="num">${esc(h.phone||'—')}</td><td class="r num">${cnt(h)}</td><td><div class="rowact"><button class="btn ghost sm" data-act="hcopy" data-id="${h.id}">نسخ الرابط</button>${h.phone&&waNum(h.phone)?``:''}<button class="btn ghost sm" data-act="hprev" data-id="${h.id}">معاينة</button></div></td>
  <td>${perms.edit?`<div class="rowact"><button class="btn ghost sm" data-act="hosttog" data-id="${h.id}">${h.active===false?'تفعيل':'إيقاف'}</button><button class="btn ghost sm" data-act="hostadd" data-id="${h.id}">تعديل</button>${perms.del?`<button class="btn danger sm" data-act="del" data-c="hosts" data-id="${h.id}">حذف</button>`:''}</div>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><b>لا روابط بعد</b>أنشئ رابطًا خاصًا لصاحب السهرة وأرسله إليه ليملأ الاستمارة.</div>'}</section>
  <div class="rowact" style="margin:14px 0 10px"><button class="btn ${formF==='all'?'':'ghost'} sm" data-act="formf" data-id="all">الكل (${rq.length})</button>${Object.entries(HREQ_ST).map(([k,[l]])=>`<button class="btn ${formF===k?'':'ghost'} sm" data-act="formf" data-id="${k}">${l} (${cn(k)})</button>`).join('')}</div>
  ${fl.length?`<div class="cards">${fl.map(r=>{const k=r.st||'new',s=r.sid?S.soirees.find(x=>x.id===r.sid):null,[sl,sc]=HREQ_ST[k]||HREQ_ST.new,same=!s&&r.date&&S.soirees.some(x=>x.date===r.date&&['request','accepted'].includes(stOf(x))),soon=r.date&&r.date<min&&k!=='converted'&&k!=='rejected';
   return`<article class="soiree"><div class="hd"><div class="tt"><b>${esc(hreqTitle(r))}${r.hon?' — '+esc(r.hon):''}</b><span><span class="chip">${STYLE[r.style]||'—'}</span> <small class="num">${fdate(r.date)}</small> <small>· وردت ${esc(stamp(r.createdAt))}</small></span></div><div class="rowact"><span class="chip ${sc}">${sl}${s?' — '+(STSO[stOf(s)]||''):''}</span><button class="btn ghost sm" data-act="hpdf" data-id="${r.id}">تصدير PDF</button>${same?'<span class="chip warn">توجد سهرة في نفس اليوم</span>':''}${soon?'<span class="chip bad">أقل من 15 يومًا</span>':''}</div></div>
   <div class="soi-meta"><span><span class="k">المنسق:</span> ${esc(r.name)} · <bdi class="num" dir="ltr">${esc(r.phone)}</bdi></span><span><span class="k">علاقته بالمحتفى به:</span> ${esc(r.rel)}</span><span><span class="k">المكان:</span> ${esc(r.venue)}</span><span><span class="k">التوقيت (تحدده الفرقة):</span> ${r.ftime?esc(r.ftime):'<span class="chip warn">لم يُحدَّد بعد</span>'}</span>${r.hostName?`<span><span class="k">من رابط:</span> ${esc(r.hostName)}</span>`:''}<span><span class="k">عرف الجمعية عبر:</span> ${esc([...(r.how||[]).filter(x=>x!=='أخرى'),...(r.how||[]).includes('أخرى')?[r.howx||'أخرى']:[]].join('، ')||'—')}</span>${r.msg?`<span><span class="k">استفسار / ملاحظة:</span> ${esc(r.msg)}</span>`:''}${r.reply?`<span><span class="k">ردّنا عليه:</span> ${esc(r.reply)}</span>`:''}</div>
   ${perms.edit?`<div class="soi-meta">${k!=='converted'?`<button class="btn" data-act="hconv" data-id="${r.id}">تحويل إلى سهرة (طلب)</button>`:`<button class="btn ghost" data-act="hgo" data-id="${r.id}">فتح في السهرات</button>`}${k==='new'?`<button class="btn ghost" data-act="hreview" data-id="${r.id}">قيد الدراسة</button>`:''}${k!=='rejected'&&k!=='converted'?`<button class="btn danger" data-act="hrej" data-id="${r.id}">رفض</button>`:''}<button class="btn ghost" data-act="hreply" data-id="${r.id}">رد على المنسق</button>${lvl('whatsapp')>=1&&waNum(r.phone)?``:''}${perms.del?`<button class="btn danger" data-act="del" data-c="hreq" data-id="${r.id}">حذف</button>`:''}</div>`:''}</article>`}).join('')}</div>`:'<div class="panel"><div class="empty"><b>لا طلبات</b>تظهر هنا الاستمارات التي يملؤها أصحاب السهرات.</div></div>'}`}
function hostModal(id){
  const h=S.hosts.find(x=>x.id===id)||{name:'',phone:'',note:''};
  openModal({title:id?'تعديل رابط صاحب السهرة':'رابط جديد لصاحب سهرة',label:'حفظ',html:`${fld('اسم صاحب السهرة','h_n','text',h.name,'placeholder="يظهر له في ترحيب البوابة"')}${fld('هاتف الواتساب (اختياري، لإرسال الرابط إليه)','h_p','tel',h.phone||'','dir="ltr"')}${fld('ملاحظة داخلية (اختياري)','h_o','text',h.note||'')}<p class="hint">الرابط خاص به: يفتح له بوابة الاستمارة فقط دون أي جزء آخر من المنصة. يمكن إيقافه في أي وقت.</p>`,
  save:async()=>{if(!v('h_n'))return merr('اكتب اسم صاحب السهرة.');
    const d={name:v('h_n'),phone:v('h_p'),note:v('h_o'),tok:h.tok||newTok(),active:h.active!==false,createdAt:h.createdAt||Date.now()};
    if(await wr(()=>db.doc('hosts/'+(id||db.collection('hosts').doc().id)).set(d))){closeModal();if(!id)toast('أُنشئ الرابط — انسخه أو أرسله من الجدول')}}})}
const ptLines=a=>(a||[]).join('\n');
const chGet=()=>{const c=S.settings.hostChannel||{};return{name:c.name||'',bio:c.bio||'',url:c.url||'',links:[...(c.links||[])],videos:[...(c.videos||[])]}};
const chSave=c=>wr(()=>db.doc('settings/main').update({hostChannel:c}));
function chInfoModal(){const c=chGet();
  openModal({title:'معلومات قناة الفرقة',label:'حفظ',html:`${fld('اسم القناة','ch_n','text',c.name,'maxlength="80" placeholder="مثال: تالا آرت الفنية"')}${fld('رابط قناة يوتيوب','ch_u','url',c.url,'dir="ltr" placeholder="https://www.youtube.com/@..."')}
   <div class="field"><label for="ch_b">نبذة عن الفرقة</label><textarea id="ch_b" rows="5" maxlength="1200" style="width:100%">${esc(c.bio)}</textarea></div>
   <div class="field"><label for="ch_l">روابط أخرى (سطر لكل رابط بصيغة «الاسم: الرابط»)</label><textarea id="ch_l" rows="4" dir="ltr" style="width:100%" placeholder="فايسبوك: https://facebook.com/...">${esc(c.links.join('\n'))}</textarea></div>`,
  save:async()=>{const u=v('ch_u');if(u&&!/^https?:\/\//i.test(u))return merr('الرابط يبدأ بـ https://');const d={...chGet(),name:v('ch_n'),url:u,bio:document.getElementById('ch_b').value.trim(),links:document.getElementById('ch_l').value.split('\n').map(x=>x.trim()).filter(Boolean)};merr('جارٍ الحفظ…');if(await chSave(d))closeModal()}})}
function chVidModal(i){const c=chGet(),o=i>=0?c.videos[i]:{v:'',t:'',d:'',k:'song',dt:today(),a:'',o:'',p:'',w:false};window.CHP=o.p||'';if(!o)return;
  openModal({title:i>=0?'تعديل الإصدار':'إصدار جديد',label:'حفظ',html:`${fld('رابط الفيديو من يوتيوب','cv_u','url',o.v,'dir="ltr" placeholder="https://www.youtube.com/watch?v=..."')}${fld('عنوان الإصدار','cv_t','text',o.t,'maxlength="140"')}${fld('الفنان المؤدي','cv_a','text',o.a||'','maxlength="80" placeholder="اسم المنشد أو الفرقة"')}${fld('مناسبة الإصدار','cv_o','text',o.o||'','maxlength="120" placeholder="مثال: المولد النبوي، عيد الفطر…"')}<div class="field"><label for="cv_p">صورة الفنان (اختياري)</label><div style="display:flex;align-items:center;gap:10px"><img id="cv_pv" alt="" style="width:54px;height:54px;border-radius:50%;object-fit:cover;background:#ddd;${o.p?'':'display:none'}" ${o.p?`src="${esc(o.p)}"`:''}><input id="cv_p" type="file" accept="image/*"><button type="button" class="btn ghost sm" id="cv_px">إزالة</button></div></div>
   <div class="grid2">${sel('النوع','cv_k',Object.entries(CHK),o.k||'song')}${fld('تاريخ النشر','cv_d','date',o.dt||'')}</div>
   <label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="cv_w" ${o.w?'checked':''}> \u2B50 إصدار هذا الأسبوع (يظهر في الواجهة أولًا)</label>
   <div class="field"><label for="cv_x">وصف قصير (اختياري)</label><textarea id="cv_x" rows="3" maxlength="600" style="width:100%">${esc(o.d||'')}</textarea></div>`,
  save:async()=>{const u=v('cv_u');if(!ytId(u))return merr('الصق رابط فيديو يوتيوب صحيحًا (youtube.com أو youtu.be).');const n={v:u,t:v('cv_t'),k:v('cv_k'),dt:v('cv_d'),a:v('cv_a'),o:v('cv_o'),p:window.CHP||'',w:document.getElementById('cv_w').checked,d:document.getElementById('cv_x').value.trim()};if(n.w)c.videos.forEach(x=>{x.w=false});if(i>=0)c.videos[i]=n;else c.videos.unshift(n);merr('جارٍ الحفظ…');if(await chSave(c))closeModal()}})}
async function chVidAct(a,i,b){const c=chGet();if(!c.videos[i])return;
  if(a==='chvup'){[c.videos[i-1],c.videos[i]]=[c.videos[i],c.videos[i-1]];return chSave(c)}
  if(b.dataset.arm!=='1'){b.dataset.arm='1';const o=b.textContent;b.textContent='اضغط للتأكيد';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent=o}},3000);return}
  c.videos.splice(i,1);if(await chSave(c))toast('حُذف')}
function portalModal(){const P=portalCfg();
  openModal({title:'نصوص بوابة صاحب السهرة',label:'حفظ النصوص',html:`<p class="hint" style="margin-top:0">هذه النصوص يراها صاحب السهرة قبل ملء الاستمارة. اتركها كما هي أو عدّلها.</p>
   ${fld('رابط المنصة لبناء روابط أصحاب السهرات','p_url','url',P.appUrl||'','dir="ltr" placeholder="https://troupe-ledger.pages.dev"')}${fld('عنوان الاستمارة','p_title','text',P.title)}
   <div class="field"><label for="p_about">تعريف الجمعية</label><textarea id="p_about" rows="6" style="width:100%">${esc(P.about)}</textarea></div>${fld('غايتنا','p_goal','text',P.goal)}${fld('رسالتنا','p_mis','text',P.mission)}
   <div class="field"><label for="p_ct">وسائل التواصل (سطر لكل وسيلة بصيغة «العنوان: القيمة»)</label><textarea id="p_ct" rows="4" style="width:100%">${esc(ptLines(P.contacts))}</textarea></div>
   <div class="field"><label for="p_oc">المناسبات (سطر لكل مناسبة، ويُضاف خيار «أخرى» تلقائيًا)</label><textarea id="p_oc" rows="5" style="width:100%">${esc(ptLines(P.occasions))}</textarea></div>
   <div class="field"><label for="p_hw">كيف تعرّف على الجمعية؟ (سطر لكل خيار)</label><textarea id="p_hw" rows="4" style="width:100%">${esc(ptLines(P.how))}</textarea></div>
   <div class="field"><label for="p_tm">الشروط (افصل بين شرط وآخر بسطر فيه <bdi>---</bdi> فقط؛ أول سطر في كل شرط هو عنوانه)</label><textarea id="p_tm" rows="12" style="width:100%">${esc(P.terms.map(t=>t.h+'\n'+t.t).join('\n---\n'))}</textarea></div>
   <div class="field"><label for="p_th">رسالة الشكر</label><textarea id="p_th" rows="4" style="width:100%">${esc(P.thanks)}</textarea></div>
   <button class="btn ghost sm" type="button" data-act="phreset">استعادة النصوص الافتراضية</button>`,
  save:async()=>{const ln=id=>document.getElementById(id).value.split('\n').map(x=>x.trim()).filter(Boolean);
    const terms=document.getElementById('p_tm').value.split(/\n\s*---\s*\n/).map(b=>b.trim()).filter(Boolean).map(b=>{const i=b.indexOf('\n');return i<0?{h:b,t:''}:{h:b.slice(0,i).trim(),t:b.slice(i+1).trim()}});
    if(!terms.length)return merr('أبقِ شرطًا واحدًا على الأقل.');const oc=ln('p_oc');if(!oc.length)return merr('أبقِ مناسبة واحدة على الأقل.');const hw=ln('p_hw');if(!hw.length)return merr('أبقِ خيارًا واحدًا في «كيف تعرّف».');
    const url=v('p_url');if(url&&!/^https?:\/\//i.test(url))return merr('الرابط يبدأ بـ https://');
    const d={appUrl:url,title:v('p_title'),about:document.getElementById('p_about').value.trim(),goal:v('p_goal'),mission:v('p_mis'),contacts:ln('p_ct'),occasions:oc,how:hw,terms,thanks:document.getElementById('p_th').value.trim()};
    merr('جارٍ الحفظ…');if(await wr(()=>db.doc('settings/main').update({hostPortal:d})))closeModal()}})}
function hreplyModal(id,mode){const r=S.hreq.find(x=>x.id===id);if(!r)return;
  openModal({title:mode==='rej'?'رفض الطلب':'رد على صاحب السهرة',label:mode==='rej'?'رفض الطلب':'حفظ الرد',html:`<p class="hint" style="margin-top:0">${esc(hreqTitle(r))} — ${esc(r.name)}. يظهر هذا النص لصاحب السهرة في صفحته الخاصة.</p><div class="field"><label for="hr_t">${mode==='rej'?'سبب الرفض (اختياري)':'نص الرد'}</label><textarea id="hr_t" rows="4" style="width:100%">${esc(r.reply||'')}</textarea></div>`,
  save:async()=>{const d={reply:document.getElementById('hr_t').value.trim()};if(mode==='rej')d.st='rejected';if(await wr(()=>db.doc('hreq/'+id).update(d)))closeModal()}})}
async function hreqConvert(id){const r=S.hreq.find(x=>x.id===id);if(!r)return;
  const sid=db.collection('soirees').doc().id,occ=hreqTitle(r);
  const d={title:occ+(r.hon?' — '+r.hon:''),date:r.date,time:r.ftime||r.time||'',kind:'local',style:r.style==='plain'?'plain':'rhythm',venue:r.venue||'',hn:r.name,hp:r.phone,ha:'',amount:priceFor('local',r.style==='plain'?'plain':'rhythm'),note:['المحتفى به: '+(r.hon||'—'),'علاقة المنسق به: '+(r.rel||'—'),r.msg?'ملاحظة: '+r.msg:''].filter(Boolean).join(' · '),snd:'none',sndPrice:0,engM:'',engExt:false,engName:'',engPhone:'',eng:'',st:'request',plan:{},reqId:r.id,occ,hon:r.hon||'',rel:r.rel||''};
  if(await wr(()=>db.batch([['set','soirees/'+sid,d],['update','hreq/'+id,{st:'converted',sid,convAt:Date.now()}]]))){toast('أُضيفت إلى «الطلبات» في السهرات — أكمل الصوت والمهندس والثمن');}}

/* ---------- تصدير المحفوظات (PDF / Word) والقوالب ---------- */
const xe=t=>String(t==null?'':t).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function zipStore(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;
  for(const[name,txt]of files){const nb=enc.encode(name),bd=enc.encode(txt),crc=crc32(bd),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,crc,true);h.setUint32(18,bd.length,true);h.setUint32(22,bd.length,true);h.setUint16(26,nb.length,true);
    parts.push(new Uint8Array(h.buffer),nb,bd);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x21,true);c.setUint32(16,crc,true);c.setUint32(20,bd.length,true);c.setUint32(24,bd.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
    cd.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+bd.length}
  const cdl=cd.reduce((a,x)=>a+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdl,true);e.setUint32(16,off,true);
  const all=[...parts,...cd,new Uint8Array(e.buffer)],out=new Uint8Array(all.reduce((a,x)=>a+x.length,0));let p=0;for(const x of all){out.set(x,p);p+=x.length}return out.buffer}
const dRun=(t,o={})=>{const f=o.f||'Traditional Arabic';return`<w:r><w:rPr><w:rFonts w:ascii="${f}" w:hAnsi="${f}" w:cs="${f}"/>${o.b?'<w:b/><w:bCs/>':''}${o.c?`<w:color w:val="${o.c}"/>`:''}<w:sz w:val="${o.s||26}"/><w:szCs w:val="${o.s||26}"/><w:rtl/></w:rPr><w:t xml:space="preserve">${xe(t)}</w:t></w:r>`};
const dPara=(runs,o={})=>`<w:p><w:pPr>${o.pb?'<w:pageBreakBefore/>':''}${o.bd?`<w:pBdr><w:${o.bdt?'top':'bottom'} w:val="single" w:sz="8" w:space="6" w:color="${o.bd}"/></w:pBdr>`:''}<w:bidi/><w:spacing w:before="${o.sb||0}" w:after="${o.sa==null?60:o.sa}" w:line="${o.ln||340}" w:lineRule="auto"/>${o.jc?`<w:jc w:val="${o.jc}"/>`:''}</w:pPr>${runs}</w:p>`;
const repPairs=r=>[['المقام',r.maqam],['الريتم',r.tempo?(/^\d+$/.test(String(r.tempo))?r.tempo+' نبضة/د':r.tempo):''],['نوع الإيقاع',r.rtype],['الملحّن',r.comp],['المدة',r.dur?r.dur+' د':''],['النوع',STYLE[r.style]||'']].filter(x=>x[1]);
const LYC={'الفنان':'C2410C','المجموعة':'0E7490','الكل':'6D28D9'};
function repDocx(list){
  const NB=' '.repeat(10),org=cfg().name||'';let b='';
  list.forEach((r,i)=>{
    b+=dPara(dRun(r.title,{b:1,s:56,c:'13203F'}),{jc:'center',pb:i>0,sb:i?0:120,sa:80});
    const meta=[r.poet&&'الشاعر: '+r.poet,r.by&&'الأداء: '+r.by].filter(Boolean).join('   ·   ');
    if(meta)b+=dPara(dRun(meta,{s:24,c:'56637F'}),{jc:'center',sa:40});
    b+=dPara('',{jc:'center',bd:'2A78D6',sa:200});
    const L=lyParse(r.lyrics).filter((x,j,a)=>!(x.k==='sp'&&(j===0||a[j-1].k==='sp')));
    if(!L.some(x=>x.k==='l'))b+=dPara(dRun('لا كلمات مسجّلة بعد.',{s:24,c:'56637F'}),{jc:'center'});
    else for(const x of L){
      if(x.k==='sp')b+=dPara('',{jc:'center',sa:80});
      else if(x.k==='t')b+=dPara(dRun(x.x,{b:1,s:30,c:'2A78D6'}),{jc:'center',sb:160,sa:60});
      else b+=dPara((x.p?dRun('['+LYN[x.p]+'] ',{b:1,s:18,c:LYC[LYN[x.p]]||'56637F'}):'')+dRun(x.h[0]||'',{s:34})+(x.h[1]!==undefined?dRun(NB,{s:34})+dRun(x.h[1],{s:34}):''),{jc:'center',sa:40,ln:380})}
    const pr=repPairs(r);
    if(pr.length){b+=dPara(dRun('التلحين',{b:1,s:30,c:'2A78D6'}),{jc:'center',sb:320,sa:80,bd:'C9D5EA',bdt:1});
      b+=dPara(pr.map(([k,v],j)=>(j?dRun('     ',{s:24}):'')+dRun(k+': ',{s:24,c:'56637F'})+dRun(v,{b:1,s:26})).join(''),{jc:'center',sa:60})}
    if(r.note)b+=dPara(dRun(r.note,{s:22,c:'56637F'}),{jc:'center',sb:120})});
  if(org)b=dPara(dRun(org,{b:1,s:22,c:'56637F'}),{jc:'center',sa:60})+b;
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/><w:bidi/></w:sectPr></w:body></w:document>`;
  return zipStore([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/document.xml',doc]])}
function repDocHtml(list){
  const TGC={'الفنان':'#c2410c','المجموعة':'#0e7490','الكل':'#6d28d9'},FF="Amiri,'IBM Plex Sans Arabic',serif";
  return list.map((r,i)=>{
    const L=lyParse(r.lyrics).filter((x,j,a)=>!(x.k==='sp'&&(j===0||a[j-1].k==='sp')));
    const lines=L.some(x=>x.k==='l')?L.map(x=>x.k==='sp'?'<div class="rec" style="height:12px"></div>':x.k==='t'?`<h3 style="text-align:center;color:#2A78D6;font-size:16px;margin:16px 0 6px;font-family:${FF}">${esc(x.x)}</h3>`
      :`<div class="rec" style="display:flex;align-items:baseline;justify-content:center;gap:34px;margin:4px 0;font-size:20px;line-height:1.9;font-family:${FF}"><small style="font-size:10px;font-weight:700;min-width:52px;text-align:center;color:${x.p?TGC[LYN[x.p]]||'#56637F':'transparent'}">${x.p?esc(LYN[x.p]):'.'}</small><span style="flex:1;text-align:center">${esc(x.h[0]||'')}</span>${x.h[1]!==undefined?`<span style="flex:1;text-align:center">${esc(x.h[1])}</span>`:'<span style="flex:1"></span>'}</div>`).join(''):'<p style="text-align:center;color:#6B7893">لا كلمات مسجّلة بعد.</p>';
    const meta=[r.poet&&'الشاعر: '+r.poet,r.by&&'الأداء: '+r.by].filter(Boolean).join('   ·   '),pr=repPairs(r);
    return `${i?'<div class="pb"></div>':''}<h2 style="text-align:center;font-size:32px;margin:10px 0 4px;color:#13203F;font-family:${FF}">${esc(r.title)}</h2>${meta?`<p style="text-align:center;color:#56637F;margin:0">${esc(meta)}</p>`:''}<div style="height:3px;width:110px;background:#2A78D6;margin:10px auto 16px;border-radius:2px"></div>${lines}`
     +(pr.length?`<div class="rec" style="margin:24px 0 0;padding:12px 16px;border:1px solid #C9D5EA;border-radius:10px;background:#F4F8FE"><div style="text-align:center;font-weight:700;color:#2A78D6;margin-bottom:6px;font-size:15px">التلحين</div><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px 28px">${pr.map(([k,v])=>`<span><span style="color:#6B7893">${esc(k)}:</span> <b>${esc(v)}</b></span>`).join('')}</div></div>`:'')
     +(r.note?`<p style="text-align:center;color:#56637F;margin-top:10px">${esc(r.note)}</p>`:'')}).join('')}
async function repExport(l,f){const nm=l.length===1?l[0].title:'المحفوظات والأناشيد';
  if(f==='docx')await saveFile(nm+'.docx',repDocx(l));else await exportPdf((cfg().name||'الفرقة')+' — '+nm,[],nm+'.pdf',repDocHtml(l))}
function repExportModal(){
  const L=[...S.repertoire].sort((a,b)=>String(a.title).localeCompare(String(b.title),'ar'));
  openModal({title:'تصدير — المحفوظات',label:'تصدير',html:`<div class="grid2">${sel('الصيغة','re_f',[['pdf','PDF'],['docx','Word (.docx)']],'pdf')}${sel('المحتوى','re_s',[['all','كل المحفوظات ('+L.length+')'],...L.map(r=>[r.id,r.title])],'all')}</div><p class="hint">لكل نشيد صفحة مستقلة: العنوان في الوسط، ثم الكلمات، ثم التلحين (المقام والريتم ونوع الإيقاع) في آخره.</p>`,
  save:async()=>{const sc=v('re_s'),l=sc==='all'?L:L.filter(r=>r.id===sc);if(!l.length)return merr('لا محفوظات للتصدير.');merr('جارٍ التجهيز…');try{await repExport(l,v('re_f'));closeModal()}catch(e){merr(e.message||'تعذّر التصدير.')}}})}

/* ---------- تصدير الاستمارات (مستند PDF) + الرد من واتساب ---------- */
function formsDocHtml(list){
  const H2='style="font-size:18px;margin:6px 0 2px;color:#2A78D6;border-bottom:1px solid #C9D5EA;padding-bottom:4px"',H3='style="font-size:14px;margin:14px 0 3px;color:#13203F"',P='style="margin:2px 0 4px"',K='style="color:#56637F"';
  const ln=(k,v)=>v?`<p ${P}><span ${K}>${esc(k)}:</span> <b>${esc(v)}</b></p>`:'';
  return list.map((r,i)=>{const sv=r.sid?S.soirees.find(x=>x.id===r.sid):null,st=(HREQ_ST[r.st||'new']||HREQ_ST.new)[0]+(sv?' — '+(STSO[stOf(sv)]||''):'');
    const how=[...(r.how||[]).filter(x=>x!=='أخرى'),...(r.how||[]).includes('أخرى')?[r.howx||'أخرى']:[]].join('، ');
    return `${i?'<div class="pb"></div>':''}<h2 ${H2}>${esc(hreqTitle(r))}${r.hon?' — '+esc(r.hon):''}</h2><p style="margin:0 0 4px;color:#56637F">الحالة: ${esc(st)} · وردت ${esc(stamp(r.createdAt))}</p>`
     +`<h3 ${H3}>بيانات الحفل</h3>`+ln('المناسبة',hreqTitle(r))+ln('المحتفى به',r.hon)+ln('تاريخ الحفل',fdate(r.date))+ln('التوقيت (تحدده الفرقة)',r.ftime||'لم يُحدَّد بعد')+ln('المكان',r.venue)+ln('نوع الحفل',STYLE[r.style])
     +`<h3 ${H3}>مرسل الطلب (المنسق)</h3>`+ln('الاسم',r.name)+ln('الهاتف',r.phone)+ln('علاقته بالمحتفى به',r.rel)+ln('من رابط',r.hostName)
     +`<h3 ${H3}>معلومات إضافية</h3>`+(how?`<p ${P}><span ${K}>عرف الجمعية عبر:</span></p>${ulHtml(how.split('، '))}`:'')+(r.msg?`<p ${P}><span ${K}>استفسار أو ملاحظة:</span> ${esc(r.msg).replace(/\n/g,'<br>')}</p>`:'')+`<p ${P}><span ${K}>الشروط التنظيمية:</span> <b>قرأها ووافق عليها</b></p>`
     +(r.reply?`<h3 ${H3}>ردّ الفرقة</h3><p ${P}>${esc(r.reply).replace(/\n/g,'<br>')}</p>`:'')}).join('')}
async function formsPdf(l,nm){await exportPdf((cfg().name||'الفرقة')+' — '+nm,[],nm+'.pdf',formsDocHtml(l))}
let waRq='';
function waRqBuild(r,reply,time){
  const h=S.hosts.find(x=>x.id===r.hostId&&x.active!==false),st=hostStatusOf(r,S.soirees);
  return ['السلام عليكم ورحمة الله '+r.name+' \u{1F319}','بخصوص طلبكم لإحياء '+hreqTitle(r)+(r.hon?' ('+r.hon+')':'')+' \u{1F3B6}','','\u{1F4C5} التاريخ: '+fdate(r.date),time?'\u{23F0} التوقيت: '+time:'',r.venue?'\u{1F4CD} المكان: '+r.venue:'','\u{1F4CC} حالة الطلب: '+st,reply?'\n'+reply:'',h?'\n\u{1F517} رابط متابعة طلبكم:\n'+hostLink(h):'','\n'+(cfg().name||'الفرقة')+' \u{1F337}'].filter((x,i,a)=>x!==''||(a[i-1]!==''&&i>0)).join('\n').replace(/\n{3,}/g,'\n\n')}
function vWaReply(){
  if(lvl('forms')<1)return '';
  const list=[...S.hreq].sort((a,b)=>num(b.createdAt)-num(a.createdAt));
  if(!list.length)return `<section class="panel"><header><h3>الرد على أصحاب السهرات (من الاستمارات)</h3></header><div class="body"><p class="hint" style="margin:0">لا طلبات واردة بعد. تظهر هنا طلبات الاستمارة لتردّ على أصحابها وتحدد لهم التوقيت.</p></div></section>`;
  const r=list.find(x=>x.id===waRq)||list[0],sv=r.sid?S.soirees.find(x=>x.id===r.sid):null,time=r.ftime||(sv&&sv.time)||'',canSave=lvl('forms')>=2,msg=waRqBuild(r,r.reply||'',time);
  return `<section class="panel"><header><h3>الرد على أصحاب السهرات (من الاستمارات)</h3><small>${list.length} طلب</small></header><div class="body">
   <div class="grid2">${sel('الطلب','wr_req',list.map(x=>[x.id,hreqTitle(x)+(x.hon?' — '+x.hon:'')+' · '+x.name+(((x.st||'new')==='new')?' (جديد)':'')]),r.id)}${fld('التوقيت (تحدده الفرقة)','wr_time','time',time)}</div>
   <p class="hint" style="margin:6px 0"><b>${esc(r.name)}</b> · <bdi dir="ltr">${esc(r.phone)}</bdi> · ${fdate(r.date)} · ${esc(r.venue||'')} · ${STYLE[r.style]||''}</p>
   <div class="field"><label for="wr_text">نص الرد (هو نفسه الرد المكتوب في تبويب الاستمارات ويظهر لصاحب السهرة في صفحته)</label><textarea id="wr_text" rows="4" style="width:100%">${esc(r.reply||'')}</textarea></div>
   <div class="field"><label>معاينة الرسالة كما ستصل</label><div id="wr_prev" style="white-space:pre-wrap;border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--bg2,rgba(127,127,127,.08));line-height:1.8">${esc(msg)}</div></div>
   <div class="rowact"><button class="btn" data-act="wrsend" ${waNum(r.phone)?'':'disabled'}>فتح المحادثة وإرسال الرد</button>${S.settings.waDirect&&flag('wa')&&waNum(r.phone)?'<button class="btn ghost" data-act="wrdirect">إرسال مباشر</button>':''}${canSave?'<button class="btn ghost" data-act="wrsave">حفظ الرد والتوقيت</button>':''}<button class="btn ghost" data-act="wrcopy">نسخ الرسالة</button></div>
   ${waNum(r.phone)?'':'<p class="hint" style="color:var(--bad,#c33)">رقم المنسق غير صالح للواتساب.</p>'}</div></section>`}
const wrCur=()=>{const r=S.hreq.find(x=>x.id===(($('#wr_req')||{}).value||waRq));if(!r)return null;const reply=(document.getElementById('wr_text')||{value:''}).value.trim(),time=v('wr_time');return{r,reply,time,msg:waRqBuild(r,reply,time)}};
async function wrSave(c,mark){if(lvl('forms')<2)return true;
  const ops=[['update','hreq/'+c.r.id,{reply:c.reply,ftime:c.time,...(mark&&(c.r.st||'new')==='new'?{st:'review'}:{})}]];if(c.r.sid&&c.time&&S.soirees.some(x=>x.id===c.r.sid))ops.push(['update','soirees/'+c.r.sid,{time:c.time}]);
  return await wr(()=>db.batch(ops))}

/* ---------- تشغيل ---------- */
window.addEventListener('error',e=>{const L=document.getElementById('landing');if(L&&!BOOT&&!auth&&!HP)L.innerHTML='<div class="landing"><div class="logincard"><div class="notice">حدث خطأ في الصفحة: '+esc(e.message||'')+'</div></div></div>'});
setTimeout(()=>{if(!BOOT&&!HP){BOOT={err:'لم يستجب الخادم. تحقق من الإنترنت ثم أعد تحميل الصفحة.'};landSig='';render()}},15000);
(async()=>{
  const htk=await hostTok();if(htk){await hostRun(htk);return}
  cmLoop();
  const mtk=await memTok();if(mtk){await memRun(mtk);return}
  SPACE=await spaceMode();if(SPACE){tab='community';document.body.classList.add('spacemode')}
  try{render()}catch(e){document.body.insertAdjacentHTML('afterbegin','<pre style="padding:16px;direction:ltr">'+esc(e.stack||e.message)+'</pre>')}
  try{BOOT=await srv('boot');ANN=BOOT.ann||[];if(!BOOT.logo)BOOT.logo='logo.png?v=4';adminLvl=!!BOOT.owner;S.settings={name:BOOT.name,logo:BOOT.logo,appTitle:BOOT.appTitle||'',appSub:BOOT.appSub||''};await restoreAuth()}
  catch(e){BOOT={err:e.message||'خطأ'}}
  landSig='';render();
})();

})();

/* ---- الجوال: تحويل الجداول العريضة إلى قوائم مطوية (الاسم فقط، والتفاصيل عند الضغط) ---- */
function cardTables(root){
  if(innerWidth>700)return;
  (root||document).querySelectorAll('.tablewrap table:not([data-cd])').forEach(t=>{
    t.dataset.cd='1';
    if(t.closest('#wa_tbl')||t.querySelector('input,select,textarea'))return;
    const hs=[...t.querySelectorAll('thead th')].map(h=>h.textContent.trim());
    if(hs.length<4)return;
    const rows=[...t.querySelectorAll('tbody tr')];
    if(!rows.length||rows.some(r=>r.children.length!==hs.length))return;
    const list=document.createElement('div');list.className='dlist';
    rows.forEach(r=>{
      const c=[...r.children],d=document.createElement('details');d.className='drow';
      if(r.getAttribute('style'))d.setAttribute('style',r.getAttribute('style'));
      const sm=document.createElement('summary'),b=document.createElement('div');b.className='dbody';
      const g=document.createElement('div');g.className='dgrid';const act=document.createElement('div');act.className='rowact';
      c.forEach((td,i)=>{
        if(i===0){[...td.childNodes].forEach(n=>sm.appendChild(n));return}
        if(i===1&&hs[0]==='التاريخ'){sm.appendChild(document.createTextNode(' — '));[...td.childNodes].forEach(n=>sm.appendChild(n));return}
        if(!hs[i]){[...td.querySelectorAll('.rowact')].length?[...td.querySelector('.rowact').childNodes].forEach(n=>act.appendChild(n)):[...td.childNodes].forEach(n=>act.appendChild(n));return}
        if(!td.textContent.trim()&&!td.querySelector('button,a'))return;
        const l=document.createElement('span');l.textContent=hs[i];const v=document.createElement('b');v.className=td.className;[...td.childNodes].forEach(n=>v.appendChild(n));g.append(l,v)});
      d.appendChild(sm);if(g.children.length)b.appendChild(g);if(act.children.length)b.appendChild(act);d.appendChild(b);list.appendChild(d)});
    t.replaceWith(list)});
}
try{let _ct;new MutationObserver(()=>{clearTimeout(_ct);_ct=setTimeout(()=>{try{cardTables()}catch(e){}},60)}).observe(document.body,{childList:true,subtree:true})}catch(e){}

/* ---- إيموجيات للتسميات والأزرار ---- */
const EMO_L={'التاريخ':'📅','الوقت':'🕒','المكان':'📍','صاحب الحفل':'👤','صاحب السهرة':'👤','المنشّط':'🎤','المنشط':'🎤','جهاز الصوت':'🔊','مهندس الصوت':'🎚️','الصفة':'🏷️','الصنف':'📂','الوزن':'⚖️','النسبة المقترحة':'📊','المبلغ':'💰','الفئة':'📂','البيان':'📝','الحالة':'🔖','الهاتف':'📞','الملاحظات':'🗒️','ملاحظات':'🗒️','العنوان':'📌','النوع':'🏷️','المستخدمون':'👥','المسؤول':'👤','الموعد':'📅','التاريخ والوقت':'📅','هاتف':'📞','هاتفه':'📞','ملاحظة':'🗒️','التكلفة':'💰','المبلغ الإجمالي':'💰','العربون المدفوع':'💵','المتبقي':'🧾','الحاضرون':'✅','المسجَّلون':'📝','الأعضاء المخطَّطون':'👥','السهرة':'🎤','الوسيلة':'🚌'};
const EMO_B={'تعديل':'✏️','حذف':'🗑️','حفظ':'💾','إغلاق':'✖️','البطاقة والسجل':'🪪','واتساب':'💬','فتح السهرة':'📂','الكل حاضر':'✅','إضافة':'➕','تصدير':'📤','استيراد':'📥','طباعة':'🖨️','إلغاء':'↩️','نسخ':'📋','مشاركة':'🔗'};
const emo=k=>(EMO_L[k]?EMO_L[k]+' ':'')+k;
const EMO_K=[['حفل','🎉'],['حفظ','💾'],['تعديل','✏️'],['حذف','🗑️'],['إضافة','➕'],['جديد','🆕'],['إغلاق','✖️'],['إلغاء','↩️'],['تصدير','📤'],['استيراد','📥'],['طباعة','🖨️'],['نسخ','📋'],['مشاركة','🔗'],['بحث','🔍'],['واتساب','💬'],['البطاقة','🪪'],['الكل حاضر','✅'],['فتح','📂'],['تأكيد','✔️'],['استدعاء','📣'],['تذكير','⏰'],['رفع','⬆️'],['تنزيل','⬇️'],['خروج','🚪'],['رجوع','↩️'],['سهرة','🎤'],['سهرات','🎤'],['تدريب','🎼'],['تربص','⛺'],['حضور','📅'],['غياب','🚫'],['عضو','👤'],['أعضاء','👥'],['منصب','🏅'],['صلاح','🔐'],['مستخدم','👥'],['مصروف','🧾'],['مصاريف','🧾'],['إيراد','💵'],['صندوق','🏦'],['بنك','🏦'],['رصيد','💰'],['مبلغ','💰'],['ثمن','💰'],['مستحق','💰'],['موزع','👥'],['الباقي','🏦'],['تكلفة','💰'],['عربون','💵'],['منحة','🏅'],['تحليل','📊'],['إحصاء','📊'],['نسبة','📊'],['وزن','⚖️'],['محفوظ','🎵'],['نشيد','🎵'],['أناشيد','🎵'],['منشد','🎙️'],['منشط','🎤'],['عتاد','🧰'],['جهاز','🔊'],['صوت','🔊'],['رحلة','🚌'],['خرجة','🚌'],['سفر','🚌'],['حافلة','🚌'],['نقل','🚌'],['إعلان','📢'],['اجتماع','🤝'],['جلسة','🤝'],['استمارة','📋'],['أرشيف','🗄️'],['نسخة','💾'],['احتياط','💾'],['إعداد','⚙️'],['ملاحظ','🗒️'],['تاريخ','📅'],['موعد','📅'],['وقت','🕒'],['ساعة','🕒'],['مكان','📍'],['عنوان','📌'],['هاتف','📞'],['بريد','✉️'],['اسم','🏷️'],['صفة','🏷️'],['صنف','📂'],['فئة','📂'],['نوع','🏷️'],['حالة','🔖'],['بيان','📝'],['وصف','📝'],['مهمة','✅'],['مهام','✅'],['محادثة','💬'],['رسالة','✉️'],['إشعار','🔔'],['سجل','📜'],['تقرير','📑'],['ملخص','📑'],['لوحة الشرف','🏆'],['شرف','🏆'],['صورة','🖼️'],['شعار','🖼️'],['رمز','🔑'],['كلمة السر','🔑'],['كود','🔑'],['مسؤول','👤'],['صاحب','👤'],['مدة','⏳'],['عدد','🔢'],['رقم','🔢'],['ملف','📄'],['رابط','🔗']];
const EMO_RE=/\p{Extended_Pictographic}/u;
function emoOf(t){t=(t||'').trim();if(!t||t.length>40||EMO_RE.test(t))return '';for(const[k,e]of EMO_K)if(t.includes(k))return e;return ''}
function emojify(){
  document.querySelectorAll('.dgrid>span,h3,h4,th,summary b,.chip,.btn,.bar button,.tabs button,label,.k').forEach(e=>{
    if(e.dataset.em||e.closest('#toast'))return;e.dataset.em=1;
    if(e.matches('.btn')&&e.querySelector('svg,img'))return;
    if(e.tagName==='LABEL'){const n=[...e.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(n){const m=emoOf(n.textContent);if(m)n.textContent=m+' '+n.textContent.trimStart()}return}
    if(e.children.length>1&&!e.matches('summary b'))return;
    const n=[...e.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(!n||e.children.length&&!e.firstElementChild.matches('b,span,small'))return;
    const m=EMO_L[n.textContent.trim()]||emoOf(n.textContent);if(m)n.textContent=m+' '+n.textContent.trimStart()});
}
try{let _em;new MutationObserver(()=>{clearTimeout(_em);_em=setTimeout(()=>{try{emojify()}catch(e){}},80)}).observe(document.body,{childList:true,subtree:true})}catch(e){}

/* ---- الخط يتناسب ليبقى الاسم في سطر واحد ---- */
const FIT_SEL='.nm,summary b,.nowrow b,.sorow b,.ms-card h4,.wbar h2,.card h4';
function fitLines(){document.querySelectorAll(FIT_SEL).forEach(e=>{
  e.style.cssText+=';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;max-width:100%';e.style.fontSize='';
  let fs=parseFloat(getComputedStyle(e).fontSize);for(let i=0;i<9&&e.scrollWidth>e.clientWidth+1&&fs>10;i++){fs-=1;e.style.fontSize=fs+'px'}})}
try{let _ft;const go=()=>{clearTimeout(_ft);_ft=setTimeout(()=>{try{fitLines()}catch(e){}},120)};new MutationObserver(go).observe(document.body,{childList:true,subtree:true});addEventListener('resize',go)}catch(e){}

