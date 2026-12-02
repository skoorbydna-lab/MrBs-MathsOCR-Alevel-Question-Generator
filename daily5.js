/* Daily 5 — A-Level Maths daily skills quiz.
   Loaded by index.html. Questions come from the A-Level Maths Skills Checker generators
   (skills-gen.js, shared with the Quiz tab), which are only downloaded when Daily 5 is opened.
   Questions are made from the date, so every student who picks the same course on the same day
   gets the same five. */
(function(){
'use strict';
/* Revision timeline. Months count from 0, so [2027,5,3] is 3 June 2027.
   EXAMS = the OCR A-level Mathematics A (H240) papers, June 2027 timetable. */
const START=[2026,10,30];
const EXAMS=[{d:[2027,4,26],p:'Paper 1',n:'Pure Mathematics',t:'PM'},
 {d:[2027,5,9],p:'Paper 2',n:'Pure Mathematics and Statistics',t:'PM'},
 {d:[2027,5,16],p:'Paper 3',n:'Pure Mathematics and Mechanics',t:'PM'}];
const EXAM1=EXAMS[0].d,EXAMEND=EXAMS[EXAMS.length-1].d;
const GEN='skills-gen.js';

/* ---------- seeded random numbers ---------- */
function seedOf(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}
 h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return(h^=h>>>16)>>>0}
function rng(seed){let a=seedOf(seed);
 const f=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 return{f,sh:x=>{x=x.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}}}
/* the generators use Math.random, so swap in a seeded one while a question is being made */
function seeded(seed,fn){const R=rng(seed),old=Math.random;Math.random=R.f;try{return fn(R)}finally{Math.random=old}}

/* ---------- courses and the five question slots ---------- */
const LV={'Y12 Maths':{name:'Year 12 Maths',g:'Year 12 content',pools:['Y12 Maths'],fm:0},
 'Y13 Maths':{name:'Year 13 Maths',g:'All A-level content',pools:['Y13 Maths','Y12 Maths'],fm:0},
 'Y12 FM':{name:'Year 12 Further',g:'Core Pure 1, Stats, Mechanics',pools:['Y12 FM'],fm:1},
 'Y13 FM':{name:'Year 13 Further',g:'All Further Maths content',pools:['Y13 FM','Y12 FM'],fm:1}};
const LK=Object.keys(LV);
const SN={P:['Pure','Core Pure'],S:['Statistics','Further Statistics'],M:['Mechanics','Further Mechanics'],X:['Challenge','Challenge']};
const SC={P:'cp',S:'cs',M:'cm',X:'cx'};
/* slot: [strand, level] — level 0 is standard, 1 is challenge; X takes any strand */
const SL=[['P',0],['P',0],['S',0],['M',0],['X',1]];
const sName=(L,s)=>SN[s][LV[L].fm];

let SK=null,LOADP=null;
function load(){if(SK)return Promise.resolve(SK);if(window.SKG){SK=window.SKG;return Promise.resolve(SK)}
 return LOADP=LOADP||new Promise((ok,no)=>{const s=document.createElement('script');s.src=GEN;s.onload=()=>{SK=window.SKG;SK?ok(SK):no(new Error(GEN))};s.onerror=()=>{LOADP=null;no(new Error(GEN))};document.head.appendChild(s)})}

/* Chapters held back until they have been taught: course -> chapter number -> first day it can appear
   (months count from 0, so [2027,0,4] is Monday 4 January 2027). Year 13 Statistics and Mechanics are
   taught side by side from January to April, so each chapter joins the Daily 5 once its teaching should be done. */
const UNLOCK={'Y13 Maths':{
 13:[2027,0,4],14:[2027,0,4],15:[2027,0,4],                  // Pure: differential equations, numerical methods (being finished now)
 16:[2027,1,8],17:[2027,2,15],18:[2027,3,26],                 // Statistics: conditional probability, normal distribution, further hypothesis testing
 19:[2027,1,1],20:[2027,2,1],21:[2027,2,29],22:[2027,3,26]}}; // Mechanics: vectors, projectiles, forces in context, moments
const PC={};
/* every skill for a course and strand, e.g. all Pure subsections of Year 12 Maths */
function pool(L,s){const k=L+'|'+s;if(PC[k])return PC[k];const o=[];
 LV[L].pools.forEach(c=>SK.CH[c].forEach(ch=>{if(s!=='X'&&ch.s!==s)return;ch.sb.forEach((sb,i)=>{const key=SK.KK(c,ch,i);if(SK.G[key])o.push({k:key,c,ch,i,s:ch.s,topic:ch.nm,sub:sb})})}));
 return PC[k]=o}

/* ---------- dates ---------- */
const dayN=(y,m,d)=>Math.round((Date.UTC(y,m,d)-Date.UTC(START[0],START[1],START[2]))/864e5);
const LAST=dayN(...EXAMEND),FIRST=dayN(...EXAM1);
EXAMS.forEach(e=>e.day=dayN(...e.d));
const exOn=n=>EXAMS.find(e=>e.day==n);
const exDate=(e,o)=>new Date(Date.UTC(...e.d)).toLocaleDateString('en-GB',Object.assign({weekday:'short',day:'numeric',month:'short',timeZone:'UTC'},o||{}));
const dkey=n=>new Date(Date.UTC(START[0],START[1],START[2])+n*864e5).toISOString().slice(0,10);
function now(){const t=new Date();return dayN(t.getFullYear(),t.getMonth(),t.getDate())}
function fmtDay(n){return new Date(Date.UTC(START[0],START[1],START[2])+n*864e5).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})}

/* every skill comes up once in each cycle, so the whole list is covered before starting again */
const unl=x=>{const u=(UNLOCK[x.c]||{})[x.ch.n];return u?dayN(...u):-Infinity};
/* the skills available on a given day; the list only changes on unlock days, so each stretch between them is a "segment" */
function segOf(L,day){let st=-Infinity;LV[L].pools.forEach(c=>Object.values(UNLOCK[c]||{}).forEach(u=>{const d=dayN(...u);if(d<=day&&d>st)st=d}));return st}
const PA={};
function poolAt(L,s,day){const sg=segOf(L,day),k=L+'|'+s+'|'+sg;return PA[k]=PA[k]||pool(L,s).filter(x=>unl(x)<=sg)}
function order(L,s,sg,c,n){return rng(`order|${L}|${s}|${sg==-Infinity?'':sg+'|'}${c}`).sh([...Array(n).keys()])}
function cycleAt(L,s,day,pos){const sg=segOf(L,day),n=poolAt(L,s,day).length;if(sg!=-Infinity)pos-=sg*SL.filter(z=>z[0]==s).length;
 const c=Math.floor(pos/n),p=((pos%n)+n)%n,o=order(L,s,sg,c,n);
 if(c!==0){const pv=order(L,s,sg,c-1,n);if(o[0]==pv[n-1])[o[0],o[1]]=[o[1],o[0]]}return{o,p,n}}

/* one multiple-choice question from a skill; returns null if that skill can't be asked as multiple choice */
function mcq(x,lev,seed){return seeded(seed,R=>{
 for(let t=0;t<8;t++){const fns=[].concat(lev&&SK.GC[x.k]?SK.GC[x.k]:SK.G[x.k]),f=fns[Math.floor(R.f()*fns.length)];let raw=null;
  const g=l=>{const v=f(l);if(!raw)raw=v;return v};let m=null;try{m=SK.MC.build(g,lev)}catch(e){m=null}
  if(!m||!raw)continue;const ord=R.sh([0,1,2,3]);
  return{q:m.q,opts:ord.map(j=>m.o[j]),right:ord.indexOf(0),full:raw[1],key:x.k,topic:x.topic,sub:x.sub,s:x.s,c:x.c,n:x.ch.n,lev}}
 return null})}
function make(L,day,j){const[s,lev]=SL[j],ns=SL.filter(z=>z[0]==s).length,nth=SL.slice(0,j).filter(z=>z[0]==s).length;
 const P=poolAt(L,s,day);if(!P.length)return null;const{o,p,n}=cycleAt(L,s,day,day*ns+nth);
 for(let t=0;t<n;t++){const x=P[o[(p+t)%n]],q=mcq(x,lev,`${dkey(day)}|${L}|${j}|${t}`);if(q)return Object.assign(q,{slot:s})}
 return null}
const TC={};
function todays(L,day){const k=L+'|'+day;return TC[k]=TC[k]||SL.map((_,j)=>make(L,day,j))}
function practice(o,day,j){const x=pool(SKL(o),'X').find(y=>y.k==o.key)||{k:o.key,topic:o.topic,sub:o.sub,s:o.s,c:o.c,ch:{n:o.n}};
 const out=[];for(let i=0;out.length<3&&i<10;i++){const q=mcq(x,o.lev,`${dkey(day)}|${o.key}|${j}|p${i}`);if(q&&SK.MC.norm(q.q)!=SK.MC.norm(o.q)&&!out.some(z=>SK.MC.norm(z.q)==SK.MC.norm(q.q)))out.push(q)}return out}
const SKL=o=>LK.find(L=>LV[L].pools.includes(o.c))||'Y12 Maths';

/* ---------- storage ---------- */
const SKEY='alevel-daily5';let store={};try{store=JSON.parse(localStorage.getItem(SKEY)||'{}')}catch(e){}
store.d=store.d||{};store.dr=store.dr||{};store.h=store.h||[];
const saveS=()=>{try{localStorage.setItem(SKEY,JSON.stringify(store))}catch(e){}};
function recAns(L,o,ok){store.h.push([L,o.c,o.n,o.topic,ok?1:0,Date.now()]);if(store.h.length>6000)store.h.splice(0,store.h.length-6000)}

/* ---------- links back to the exam questions ---------- */
const BASE={'Y12 Maths':{P:12,S:12,M:12},'Y13 Maths':{P:13,S:13,M:13},'Y12 FM':{P:21,S:32,M:31},'Y13 FM':{P:22,S:32,M:31}};
function exTopic(c,s,n,name){const b=(BASE[c]||{})[s];if(!b)return null;const C=window.EXQ&&EXQ.chb&&EXQ.chb[b];
 if(C){const i=C.findIndex(x=>x&&x.toLowerCase()==String(name).toLowerCase().replace(/ \(sections? [^)]*\)$/,''));if(i>0)return b+'.'+i}return b+'.'+n}
function exBtn(L,o){if(!window.EXQ)return'';const t=exTopic(o.c,o.s,o.n,o.topic);if(!t)return'';const n=EXQ.count(L,t);
 return n?`<button class="d5-sm" data-ex="${esc(L)}|${t}">Exam questions on this chapter (${n})</button>`:''}

/* ---------- view ---------- */
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const M=s=>SK?SK.F(String(s)):esc(s);
const CSS=`
#d5v{--cx:var(--m);max-width:840px;margin:0 auto;padding:22px 16px 60px;font:16px/1.55 Georgia,serif;color:var(--ink)}
#d5v .fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.2;margin:0 2px;font-size:.95em}
#d5v .fr>i{font-style:normal;border-bottom:1.5px solid currentColor;padding:0 3px}#d5v .fr>b{font-weight:400;padding:0 3px}
#d5v .rt{display:inline-flex;align-items:stretch;margin:0 2px}
#d5v .rt .rd{width:.62em;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpath d='M2 60 L20 54 L44 94 L100 3' fill='none' stroke='black' stroke-width='2.4' vector-effect='non-scaling-stroke' stroke-linejoin='round'/%3E%3C/svg%3E") center/100% 100% no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpath d='M2 60 L20 54 L44 94 L100 3' fill='none' stroke='black' stroke-width='2.4' vector-effect='non-scaling-stroke' stroke-linejoin='round'/%3E%3C/svg%3E") center/100% 100% no-repeat}
#d5v .rt .rc{font-style:normal;border-top:.075em solid currentColor;padding:0 .12em 0 .04em;margin-left:-.04em}
#d5v .mx{display:inline-grid;vertical-align:middle;border-left:2px solid currentColor;border-right:2px solid currentColor;border-radius:7px;padding:0 7px;margin:0 3px;gap:0 14px;line-height:1.45;text-align:center}#d5v .mx i{font-style:normal}
.d5-top{display:flex;justify-content:space-between;align-items:flex-end;gap:14px 24px;flex-wrap:wrap}
.d5-date{font:500 14px system-ui,sans-serif;color:var(--mut)}
.d5-h{font:400 34px/1.1 Georgia,serif;margin:2px 0 0;letter-spacing:.01em}
.d5-cd{text-align:right;font:13px/1.35 system-ui,sans-serif;color:var(--mut)}
.d5-cd b{display:block;font:400 44px/1 Georgia,serif;color:var(--ink);font-variant-numeric:lining-nums}
.d5-run{position:relative;height:44px;margin:30px 0 22px}
.d5-run .ln{position:absolute;left:0;right:0;top:12px;height:4px;border-radius:2px;background:var(--line)}
.d5-run .dn{position:absolute;left:0;top:12px;height:4px;border-radius:2px;background:var(--acc)}
.d5-run .ex{position:absolute;top:8px;height:12px;border-radius:3px;background:repeating-linear-gradient(135deg,var(--h) 0 3px,transparent 3px 6px);opacity:.85}
.d5-run .nw{position:absolute;top:6px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:var(--bg);border:3px solid var(--acc)}
.d5-run .tk{position:absolute;top:24px;font:11px system-ui,sans-serif;color:var(--mut);transform:translateX(-50%);white-space:nowrap}
.d5-run .tk.x{color:var(--h);font-weight:700}
.d5-run .em{position:absolute;top:7px;width:14px;height:14px;margin-left:-7px;background:var(--h);transform:rotate(45deg);border-radius:2px;border:2px solid var(--bg)}.d5-run .em.past{opacity:.45}
.d5-exl{display:flex;flex-wrap:wrap;gap:8px;margin:-6px 0 18px;font:13px/1.3 system-ui,sans-serif}
.d5-exl span{flex:1 1 200px;border:1px solid var(--line);border-left:4px solid var(--h);border-radius:6px;padding:6px 10px;color:var(--ink)}
.d5-exl b{color:var(--h)}.d5-exl small{display:block;color:var(--mut)}.d5-exl .next{background:var(--card)}.d5-exl .past{opacity:.5}
#d5v .d5-strip .dy.exam{border-color:var(--h);border-style:solid}#d5v .d5-strip .dy.exam small{color:var(--h);font-weight:700}
.d5-lv{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--line);border-radius:10px;overflow:hidden;margin:0 0 10px}
.d5-lv button{background:none;border:0;border-left:1px solid var(--line);padding:11px 12px;color:var(--mut);font:600 15px system-ui,sans-serif;cursor:pointer;text-align:left}
.d5-lv button:first-child{border-left:0}.d5-lv button small{display:block;font-weight:400;font-size:12px;margin-top:1px}
.d5-lv button .sc{float:right;font-weight:600;color:var(--e);font-size:13px}
.d5-lv button.on{background:var(--card);color:var(--ink);box-shadow:inset 0 -3px 0 var(--acc)}
#d5v button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.d5-nav{margin:0 0 14px}
.d5-strip{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:4px;margin-bottom:8px}
.d5-strip .dy{background:none;border:1px solid var(--line);border-radius:6px;padding:4px 0 3px;color:var(--ink);font:600 14px system-ui,sans-serif;cursor:pointer;line-height:1.15;min-width:0}
.d5-strip .dy small{display:block;font-weight:400;font-size:10.5px;color:var(--mut)}
.d5-strip .dy i{display:block;font-style:normal;font-weight:500;font-size:10px;color:var(--mut);white-space:nowrap;overflow:hidden}
.d5-strip .dy.done{border-color:var(--e)}.d5-strip .dy.done i{color:var(--e)}
.d5-strip .dy.miss{border-style:dashed}.d5-strip .dy.miss i{color:var(--m)}
.d5-strip .dy.on{background:var(--card);box-shadow:inset 0 -3px 0 var(--acc);border-color:var(--acc)}
.d5-pick{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:13px system-ui,sans-serif;color:var(--mut)}
.d5-pick input{font:14px system-ui,sans-serif;padding:5px 8px;margin-left:6px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink);color-scheme:dark}
.d5-pick .d5-sm:disabled{opacity:.35;cursor:default}
.d5-stats{font:13px system-ui,sans-serif;color:var(--mut);margin:0 2px 20px;display:flex;gap:18px;flex-wrap:wrap;align-items:center}.d5-stats b{color:var(--ink)}
.d5-lead{font:14.5px/1.5 system-ui,sans-serif;color:var(--mut);margin:0 0 14px;max-width:64ch}
.d5-q{--sc:var(--acc);background:var(--card);border:1px solid var(--line);border-left:5px solid var(--sc);border-radius:6px;padding:14px 16px 16px;margin-bottom:14px}
.d5-q.cp,.d5-skill.cp{--sc:var(--cp)}.d5-q.cs{--sc:var(--cs)}.d5-q.cm{--sc:var(--cm)}.d5-q.cx{--sc:var(--cx)}
.d5-st{font:600 13px system-ui,sans-serif;color:var(--sc)}.d5-st span{color:var(--mut);font-weight:400;margin-left:8px}
.d5-qt{font-size:18px;margin:8px 0 12px;line-height:1.6}
.d5-op{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.d5-op button{display:flex;align-items:center;gap:10px;text-align:left;background:var(--bg);border:1.5px solid var(--line);border-radius:8px;padding:9px 12px;color:var(--ink);font:16.5px/1.45 Georgia,serif;cursor:pointer;min-height:48px}
.d5-op button:hover:not(:disabled){border-color:var(--sc)}
.d5-op button .lt{flex:0 0 auto;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:700 12.5px system-ui,sans-serif;border:1.5px solid var(--mut);color:var(--mut)}
.d5-op button.sel{border-color:var(--sc);box-shadow:0 0 0 2px color-mix(in srgb,var(--sc) 35%,transparent)}.d5-op button.sel .lt{background:var(--sc);border-color:var(--sc);color:var(--bg)}
.d5-op button:disabled{cursor:default;opacity:.5}
.d5-op button.right{opacity:1;border-color:var(--e);box-shadow:0 0 0 2px color-mix(in srgb,var(--e) 35%,transparent)}.d5-op button.right .lt{background:var(--e);border-color:var(--e);color:var(--bg)}
.d5-op button.wrong{opacity:1;border-color:var(--h)}.d5-op button.wrong .lt{background:var(--h);border-color:var(--h);color:var(--bg)}
.d5-sub{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:20px}
.d5-go{font:600 16px system-ui,sans-serif;padding:12px 22px;border:0;border-radius:8px;background:var(--acc);color:var(--bg);cursor:pointer}
.d5-sub span{font:13px system-ui,sans-serif;color:var(--mut)}
.d5-res{display:flex;align-items:center;gap:18px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 18px;margin-bottom:18px}
.d5-res .big{font:400 40px/1 Georgia,serif}.d5-res .big small{font-size:20px;color:var(--mut)}
.d5-res .msg{font:15px/1.4 system-ui,sans-serif;flex:1 1 220px}
.d5-res .pips{display:flex;gap:6px}.d5-res .pips i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:700 14px system-ui;font-style:normal;color:var(--bg)}
.d5-yours{font:15px/1.5 system-ui,sans-serif;margin:10px 0 0}.d5-yours b{font:600 15px system-ui,sans-serif}.d5-yours b.ok{color:var(--e)}.d5-yours b.no{color:var(--h)}
#d5v details{margin-top:10px;border-top:1px solid var(--line);padding-top:8px}
#d5v summary{cursor:pointer;font:600 14px system-ui,sans-serif;color:var(--sc);padding:3px 0}
.d5-full{font-size:16px;margin:6px 0 2px}
.d5-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.d5-more{margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)}
.d5-more h4{margin:0 0 8px;font:600 14px system-ui,sans-serif;color:var(--ink)}
.d5-pq{padding:10px 0;border-bottom:1px solid var(--line)}.d5-pq:last-child{border-bottom:0}
.d5-pq .d5-qt{font-size:16.5px;margin:0 0 8px}.d5-pq .d5-op button{font-size:15.5px;min-height:42px;padding:7px 10px}
.d5-fb{font:600 14px system-ui,sans-serif;margin-top:6px;min-height:1px}.d5-fb.ok{color:var(--e)}.d5-fb.no{color:var(--h)}.d5-fb span{font-weight:400;color:var(--ink)}
.d5-sm{font:600 13px system-ui,sans-serif;padding:7px 12px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}
.d5-sm.p{background:var(--acc);border-color:var(--acc);color:var(--bg)}
.d5-link{background:none;border:0;padding:0;font:600 13px system-ui,sans-serif;color:var(--acc);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.d5-msg{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:22px;font:15px/1.6 system-ui,sans-serif}
.pb{display:inline-block;font:700 11.5px system-ui,sans-serif;padding:2px 7px;border-radius:10px;margin-left:6px;color:var(--bg)}
.d5-prog{border-top:1px solid var(--line);padding-top:18px;margin-top:26px}.d5-prog h3{font:400 24px Georgia,serif;margin:0 0 4px}.d5-prog h3 small{font:13px system-ui,sans-serif;color:var(--mut);margin-left:6px}
.d5-prog .pg{margin:14px 0}.d5-prog h4{font:600 14px system-ui,sans-serif;margin:0 0 6px}.d5-prog h4 span{color:var(--mut);font-weight:400}
.d5-prog .pg.weak h4{color:var(--h)}.d5-prog .pg.mid h4{color:var(--m)}.d5-prog .pg.strong h4{color:var(--e)}
.d5-prog .pr{display:grid;grid-template-columns:minmax(0,1fr) 120px 64px auto;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}
.d5-prog .pn b{font:600 14.5px system-ui,sans-serif}.d5-prog .pn small{display:block;font:12px system-ui,sans-serif;color:var(--mut)}
.d5-prog .pbar{height:8px;border-radius:4px;background:var(--line);overflow:hidden}.d5-prog .pbar i{display:block;height:100%}.d5-prog .pbar i.weak{background:var(--h)}.d5-prog .pbar i.mid{background:var(--m)}.d5-prog .pbar i.strong{background:var(--e)}
.d5-prog .pc{font:600 14px system-ui,sans-serif;text-align:right}.d5-prog .pc small{display:block;font-weight:400;font-size:11px;color:var(--mut)}
.d5-foot{font:12.5px/1.5 system-ui,sans-serif;color:var(--mut);margin-top:28px;max-width:66ch}
@media (max-width:600px){.d5-strip{grid-template-columns:repeat(7,minmax(0,1fr))}#d5v{padding:14px 10px 60px}.d5-h{font-size:27px}.d5-cd{text-align:left}.d5-cd b{font-size:36px;display:inline;margin-right:6px}
 .d5-lv{grid-template-columns:1fr 1fr}.d5-lv button{padding:9px 8px;font-size:14px;border-top:1px solid var(--line)}.d5-lv button .sc{float:none;display:block}.d5-qt{font-size:17px}.d5-run .tk{font-size:10px}
 .d5-op{grid-template-columns:1fr}.d5-prog .pr{grid-template-columns:minmax(0,1fr) 54px}.d5-prog .pbar{display:none}.d5-prog .pr .d5-sm{grid-column:1/-1;justify-self:start}}
@media (prefers-reduced-motion:no-preference){.d5-res{animation:d5in .35s ease-out}@keyframes d5in{from{opacity:0;transform:translateY(6px)}}}
`;
let root=null;
function mount(){if(root)return;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 root=document.createElement('div');root.id='d5v';root.hidden=true;const w=document.querySelector('.wrap');(w?w.parentNode:document.body).insertBefore(root,w?w.nextSibling:null);
 root.addEventListener('change',e=>{const i=e.target;if(i.dataset.date!=null&&i.value){const[y,m,d]=i.value.split('-').map(Number);go(dayN(y,m-1,d))}});
 root.addEventListener('click',onClick)}
let LVL=null;const lv=()=>LV[LVL]?LVL:LV[store.lv]?store.lv:'Y12 Maths';
let VIEW=null,SHOWP=false;const BACK=365;
const vday=()=>{const t=now();if(VIEW==null||VIEW>t||VIEW<t-BACK)VIEW=null;return VIEW==null?t:VIEW};
const dk=()=>dkey(vday());
function streak(){const done=n=>{const r=store.d[dkey(n)];return r&&Object.values(r).some(x=>x.o!==0)};let n=now();if(!done(n))n--;let c=0;while(n>now()-BACK-1&&done(n)){c++;n--}return c}
function header(day){const nx=EXAMS.find(e=>e.day>=day),to=nx?nx.day-day:0,full=e=>exDate(e,{weekday:'long',month:'long',year:'numeric'});
 const cd=!nx?'':to==0?`<b>Today</b>${nx.p}: ${nx.n}. Good luck.`:`<b>${to}</b>${to==1?'day':'days'} until ${nx.p} (${nx.n})<br>${full(nx)}, ${nx.t}`;
 const list=`<div class="d5-exl">${EXAMS.map(e=>`<span class="${e.day<day?'past':e===nx?'next':''}"><b>${e.p}</b> ${exDate(e)} ${e.t}<small>${e.n}</small></span>`).join('')}</div>`;
 const pc=x=>Math.max(0,Math.min(100,x/LAST*100)).toFixed(2)+'%';
 const ticks=[];for(let y=START[0],m=START[1]+1;;m++){if(m>11){m=0;y++}const n=dayN(y,m,1);if(n>=LAST)break;if(n>0)ticks.push(`<span class="tk" style="left:${pc(n)}">${new Date(Date.UTC(y,m,1)).toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'})}</span>`)}
 return`<div class="d5-top"><div><div class="d5-date">${fmtDay(Math.min(Math.max(day,0),LAST))}</div><h2 class="d5-h">Daily 5</h2></div><div class="d5-cd" aria-live="polite">${cd}</div></div>
 <div class="d5-run" role="img" aria-label="Revision timeline showing Paper 1 on 26 May, Paper 2 on 9 June and Paper 3 on 16 June 2027"><div class="ln"></div><div class="dn" style="width:${pc(day)}"></div><div class="ex" style="left:${pc(FIRST)};width:${(100-FIRST/LAST*100).toFixed(2)}%"></div>${ticks.join('')}${EXAMS.map((e,i)=>`<span class="em${e.day<day?' past':''}" style="left:${pc(e.day)}" title="${e.p}: ${e.n}, ${full(e)} ${e.t}"></span><span class="tk x" style="left:${pc(e.day)};top:-16px">P${i+1}</span>`).join('')}<div class="nw" style="left:${pc(day)}" title="Today"></div></div>${list}`}
function levelBar(day){const k=dkey(day);return`<div class="d5-lv" role="tablist" aria-label="Choose a course">${LK.map(L=>{const r=(store.d[k]||{})[L];const s=r?r.r.filter(Boolean).length:null;
 return`<button role="tab" aria-selected="${L==lv()}" class="${L==lv()?'on':''}" data-lv="${esc(L)}">${s!=null?`<span class="sc">✓ ${s}/5</span>`:''}${LV[L].name}<small>${LV[L].g}</small></button>`}).join('')}</div>`}
const LET='ABCD';
function opts(o,attr,sel,res){return`<div class="d5-op">${o.opts.map((t,k)=>{let c='';if(res){if(k==o.right)c='right';else if(k==sel)c='wrong'}else if(k==sel)c='sel';
 return`<button type="button" class="${c}" ${attr}="${k}" ${res?'disabled':''} aria-pressed="${k==sel}"><span class="lt">${LET[k]}</span><span>${M(t)}</span></button>`}).join('')}</div>`}
function label(L,o,j){const s=SL[j]?SL[j][0]:o.s;return s=='X'?`Challenge<span>${esc(sName(L,o.s))} · ${esc(o.topic)}</span>`:`${esc(sName(L,o.s))}<span>${esc(o.topic)}: ${esc(o.sub)}</span>`}
function card(L,o,j,res,prac,sel){const cls=SC[SL[j][0]];
 const top=`<div class="d5-st">${label(L,o,j)}</div><div class="d5-qt">${M(o.q)}</div>`;
 if(!res)return`<div class="d5-q ${cls}">${top}${opts(o,'data-q'+j,sel)}</div>`;
 const ch=res.c[j],ok=res.r[j],full=M(o.full),short=M(o.opts[o.right]);
 return`<div class="d5-q ${cls}">${top}${opts(o,'data-x',ch,1)}
 <div class="d5-yours">${ch==null?'<b class="no">✗ No answer given.</b>':ok?'<b class="ok">✓ Correct.</b>':`<b class="no">✗ You chose ${LET[ch]}.</b> The answer is ${LET[o.right]}.`}</div>
 ${full!=short?`<details ${ok?'':'open'}><summary>Full answer</summary><div class="d5-full">${full}</div></details>`:''}
 <div class="d5-acts">${exBtn(L,o)}</div>
 ${ok||!prac||!prac.length?'':`<div class="d5-more"><h4>${prac.length==1?'One more':prac.length==2?'Two more':'Three more'} on ${esc(o.sub.charAt(0).toLowerCase()+o.sub.slice(1))}</h4>${prac.map((p,k)=>`<div class="d5-pq" data-j="${j}" data-k="${k}"><div class="d5-qt">${M(p.q)}</div>${opts(p,'data-pa',null)}<div class="d5-fb" aria-live="polite"></div></div>`).join('')}</div>`}</div>`}
function navBar(day){const t=now(),min=t-BACK,L=lv(),days=[];for(let n=t-13;n<=t;n++)days.push(n);
 const cell=n=>{const r=(store.d[dkey(n)]||{})[L],dt=new Date(Date.UTC(START[0],START[1],START[2])+n*864e5),wd=dt.toLocaleDateString('en-GB',{weekday:'short',timeZone:'UTC'}).slice(0,2);
  const sc=r?r.r.filter(Boolean).length:null;const ex=exOn(n);return`<button class="dy${n==day?' on':''}${r?' done':n<t?' miss':''}${ex?' exam':''}" data-day="${n}" aria-label="${fmtDay(n)}${ex?', '+ex.p+' exam':''}${r?', scored '+sc+' out of 5':n<t?', not done':''}" aria-pressed="${n==day}"><small>${ex?ex.p.replace('aper ',''):wd}</small>${dt.getUTCDate()}<i>${sc!=null?sc+'/5':n<t?'to do':n==t?'today':''}</i></button>`};
 return`<div class="d5-nav"><div class="d5-strip" role="group" aria-label="Recent days">${days.map(cell).join('')}</div>
 <div class="d5-pick"><button class="d5-sm" data-nav="-1" ${day<=min?'disabled':''} aria-label="Previous day">‹</button><label>Go to a day <input type="date" data-date min="${dkey(min)}" max="${dkey(t)}" value="${dkey(day)}"></label><button class="d5-sm" data-nav="1" ${day>=t?'disabled':''} aria-label="Next day">›</button>${day!=t?'<button class="d5-sm p" data-nav="0">Back to today</button>':''}</div></div>`}

/* ---------- strong and weak topics ---------- */
const RECENT=10,bandName={weak:'Needs work',mid:'Getting there',strong:'Strong'};
function stats(L){const m={};store.h.forEach(([l,c,n,topic,ok])=>{if(l!==L)return;const k=c+'|'+n;(m[k]=m[k]||{c,n,topic,all:[]}).all.push(ok)});
 Object.values(m).forEach(x=>{const r=x.all.slice(-RECENT);x.k=r.length;x.cc=r.reduce((a,b)=>a+b,0);x.p=x.cc/x.k;x.tot=x.all.length;x.band=x.k>=3&&x.p>=.8?'strong':x.p<.5?'weak':'mid'});return Object.values(m)}
function progressPanel(L){const all=stats(L);
 if(!all.length)return`<div class="d5-prog" id="d5prog"><h3>Strong and weak topics <small>${LV[L].name}</small></h3><p class="d5-lead" style="margin:0">Nothing here yet. Do some Daily 5s for ${LV[L].name} (practice questions count too) and your strongest and weakest chapters will show up here.</p></div>`;
 const grp=b=>all.filter(x=>x.band==b).sort((a,c)=>b=='strong'?c.p-a.p||c.k-a.k:a.p-c.p||c.k-a.k);
 const row=x=>{const ch=(SK.CH[x.c]||[]).find(z=>String(z.n)==String(x.n)),s=ch?ch.s:'P';
  return`<div class="pr"><div class="pn"><b>${esc(x.topic)}</b><small>${esc(x.c.replace('FM','Further Maths'))} · ${esc(sName(L,s))}</small></div><div class="pbar" aria-hidden="true"><i class="${x.band}" style="width:${Math.max(4,Math.round(x.p*100))}%"></i></div><div class="pc">${x.cc}/${x.k}<small>${x.tot>x.k?'last '+x.k:x.k==1?'question':'questions'}</small></div>${exBtn(L,{c:x.c,s,n:x.n,topic:x.topic}).replace(/Exam questions on this chapter/,'Exam questions')||'<span></span>'}</div>`};
 const sec=b=>{const g=grp(b);return g.length?`<div class="pg ${b}"><h4>${bandName[b]} <span>${g.length}</span></h4>${g.map(row).join('')}</div>`:''};
 return`<div class="d5-prog" id="d5prog"><h3>Strong and weak topics <small>${LV[L].name}</small></h3><p class="d5-lead" style="margin:0 0 10px;font-size:13px">By chapter, from your last ${RECENT} answers on each, including practice questions. Strong means at least 80% right over 3 or more questions; needs work means under half right.</p>${sec('weak')}${sec('mid')}${sec('strong')}</div>`}

/* ---------- main view ---------- */
let CURP=[],CURQ=[];
function render(){if(!root)mount();
 if(!SK){root.innerHTML=header(now())+`<div class="d5-msg">Loading today's questions…</div>`;
  load().then(render).catch(()=>{root.innerHTML=header(now())+`<div class="d5-msg">Couldn't load the question generators (<b>${GEN}</b>). Check that it is in the same folder as index.html.</div>`});return}
 const t=now(),day=vday(),L=lv(),past=day<t;let h=header(t);
 h=h.replace(/<div class="d5-date">[^<]*<\/div>/,`<div class="d5-date">${past?'Past day: ':''}${fmtDay(day)}</div>`);
 const k=dkey(day),res=(store.d[k]||{})[L];
 const Q=res&&res.qs?res.qs:todays(L,day);CURQ=Q;CURP=res?Q.map((o,j)=>o&&!res.r[j]?practice(o,day,j):[]):[];
 const sk=streak(),tot=Object.values(store.d).reduce((a,x)=>a+Object.keys(x).length,0);
 h+=navBar(day)+levelBar(day)+`<div class="d5-stats"><span>Streak <b>${sk} ${sk==1?'day':'days'}</b></span><span>Quizzes completed <b>${tot}</b></span><button class="d5-link" data-prog>${SHOWP?'Hide':'Your'} strong and weak topics</button></div>`;
 if(SHOWP)h+=progressPanel(L).replace('class="d5-prog"','class="d5-prog" style="margin:0 0 26px;border-top:0;padding-top:0"');
 if(!res){const dr=store.dr[k+'|'+L]||[];
  h+=`<p class="d5-lead">${past?`This is the Daily 5 from ${fmtDay(day)}. You haven't done it yet, so you can still have one attempt.`:`Two Pure questions, one Statistics, one Mechanics and a Challenge question. Choose an answer for each and submit when you're ready. You get one attempt per course per day, so work them out properly first.`}</p>`
  +Q.map((o,j)=>o?card(L,o,j,null,null,dr[j]):'').join('')+`<div class="d5-sub"><button class="d5-go" data-go>Submit answers</button><span>Answers can't be changed after you submit.</span></div>`}
 else{const sc=res.r.filter(Boolean).length,msg=['A tough set. Read through each answer below, then try the practice questions.','A start. Check the answers to see where it went wrong, then try the practice questions.','Some good work. Look at the ones you missed and try the practice questions on those topics.','More than half right. Check the answers and practice questions for the others.','Very nearly perfect. One to look at below.','Full marks. Try another course, or catch up on a day you missed.'][sc];
  const when=new Date(res.t);
  h+=`<div class="d5-res"><div class="big">${sc}<small>/5</small></div><div class="pips">${res.r.map((r,j)=>`<i style="background:var(--${SC[SL[j][0]]})" title="${SN[SL[j][0]][0]}: ${r?'correct':'incorrect'}">${r?'✓':'✗'}</i>`).join('')}</div><div class="msg">${msg}${past?`<br><small style="color:var(--mut)">Answered ${when.toLocaleDateString('en-GB',{day:'numeric',month:'long'})}${res.o===0?' (catch-up)':''}</small>`:''}</div></div>`
  +Q.map((o,j)=>o?card(L,o,j,res,CURP[j]):'').join('')+`<div class="d5-sub"><span>${past?'Use the days above to catch up on any you missed.':'A new Daily 5 appears tomorrow. '+(LK.filter(x=>!(store.d[k]||{})[x]).length?'You can still try the other courses today.':'You have done every course today.')}</span></div>`}
 h+=`<p class="d5-foot">Everyone who chooses the same course on the same day gets the same five questions. Every skill in the course comes up in turn, so the whole course is covered again and again before the exams (Paper 1 on 26 May, Paper 2 on 9 June and Paper 3 on 16 June 2027). Year 13 courses include Year 12 content for revision. Year 13 chapters that haven't been taught yet are added once they have: differential equations and the numerical methods chapters from January, and Statistics and Mechanics chapter by chapter from February to the end of April. You can go back up to 12 months to see your answers or catch up on days you missed; catch-up days don't count towards your streak. Your attempts are saved on this device only.</p>`;
 root.innerHTML=h}
function go(n){const t=now();n=Math.max(t-BACK,Math.min(t,n));VIEW=n==t?null:n;render();const nv=root.querySelector('.d5-nav');if(nv&&nv.scrollIntoView&&window.scrollY>nv.offsetTop)nv.scrollIntoView({block:'start'})}
function onClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.lv){LVL=d.lv;store.lv=LVL;saveS();render();return}
 if(d.day!=null){go(+d.day);return}
 if(d.nav!=null){const n=+d.nav;go(n===0?now():vday()+n);return}
 if(d.prog!=null){SHOWP=!SHOWP;render();return}
 if(d.ex){const i=d.ex.indexOf('|');closeV();window.EXQ&&EXQ.show(d.ex.slice(0,i),d.ex.slice(i+1));return}
 const qa=Object.keys(d).find(x=>/^q\d$/.test(x));
 if(qa){const j=+qa.slice(1),k=dk()+'|'+lv();store.dr[k]=store.dr[k]||[];store.dr[k][j]=+d[qa];saveS();
  b.parentNode.querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on)});return}
 if(d.go!=null){const day=vday(),L=lv(),k=dkey(day);if((store.d[k]||{})[L]){render();return}
  const Q=todays(L,day),dr=store.dr[k+'|'+L]||[],c=Q.map((_,j)=>dr[j]==null?null:dr[j]),blank=Q.filter((o,j)=>o&&c[j]==null).length;
  if(blank&&!confirm(`You have left ${blank} question${blank>1?'s':''} blank. Submit anyway? You only get one attempt.`))return;
  const r=Q.map((o,j)=>!!o&&c[j]===o.right);
  store.d[k]=store.d[k]||{};store.d[k][L]={c,r,t:Date.now(),o:day===now()?1:0,qs:Q};Q.forEach((o,j)=>o&&recAns(L,o,r[j]));delete store.dr[k+'|'+L];saveS();render();if(root.scrollIntoView)root.scrollIntoView({block:'start'});return}
 if(d.pa!=null){const pq=b.closest('.d5-pq'),j=+pq.dataset.j,k=+pq.dataset.k,p=CURP[j][k],ch=+d.pa,ok=ch==p.right;
  pq.querySelectorAll('[data-pa]').forEach(x=>{const n=+x.dataset.pa;x.disabled=true;if(n==p.right)x.classList.add('right');else if(n==ch)x.classList.add('wrong')});
  recAns(lv(),p,ok);saveS();const fb=pq.querySelector('.d5-fb');fb.className='d5-fb '+(ok?'ok':'no');
  const full=M(p.full),short=M(p.opts[p.right]);fb.innerHTML=(ok?'✓ Correct':'✗ Not quite. The answer is '+LET[p.right])+(full!=short?`<br><span>Full answer: ${full}</span>`:'');return}}

function openV(){mount();window.D5ON=true;const w=document.querySelector('.wrap');if(w)w.style.display='none';root.hidden=false;render();
 if(location.hash!=='#daily')try{history.replaceState(null,'','#daily')}catch(e){}if(typeof window.build=='function')try{window.build()}catch(e){}if(root.scrollIntoView&&window.scrollY>root.offsetTop)root.scrollIntoView({block:'start'})}
function closeV(){window.D5ON=false;if(!root)return;root.hidden=true;const w=document.querySelector('.wrap');if(w)w.style.display='';
 if(location.hash==='#daily')try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(typeof window.build=='function')try{window.build()}catch(e){}}
/* refresh at midnight if the page is left open */
let lastDay=now();setInterval(()=>{if(now()!==lastDay){lastDay=now();if(window.D5ON&&VIEW==null)render()}},60000);
window.D5={open:openV,close:closeV,render,_t:{LV,SL,pool,poolAt,make,todays,practice,dkey,dayN,load,FIRST,LAST}};
})();
