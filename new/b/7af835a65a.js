'use strict';
const MEM={};
const ST={get(k,d){try{const v=localStorage.getItem('nch2_'+k);return v===null?(k in MEM?MEM[k]:d):JSON.parse(v);}catch(e){return k in MEM?MEM[k]:d;}},
set(k,v){MEM[k]=v;try{localStorage.setItem('nch2_'+k,JSON.stringify(v));}catch(e){}}};
window.ST=ST;
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');
clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2000);}
const $=id=>document.getElementById(id);
const attr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function plural(n,a,b,c){const m=n%10,h=n%100;return(m===1&&h!==11)?a:(m>=2&&m<=4&&(h<12||h>14))?b:c;}
function short(q,n){const s=String(q).replace(/<(br|li|\/li|\/p|\/div)[^>]*>/gi,' ').replace(/<[^>]+>/g,'').replace(/\s*•\s*/g,' • ').replace(/([.:;])(?=[А-ЯA-Z])/g,'$1 ').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'').replace(/[\s•;:,—-]+$/,'')+'…':s;}
const PANES=(typeof window.PANES!=='undefined')?window.PANES:(window.PANES={});
const IC={
nb:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/><path d="m9 10 2 2 4-4"/>',
rk:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
hw:'<path d="M14.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.5z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h5"/>',
th:'<path d="M4 20V4l16 16z"/><path d="M8.5 15.5v-3.2l3.2 3.2z"/>',
ep:'<path d="M3 13h18"/><path d="M9 6.5v13" stroke-dasharray="1.6 2.6"/><circle cx="9" cy="4.8" r="1.7"/><circle cx="9" cy="20.2" r="1.7"/>',
ig:'<path d="M3.5 20.5 4.5 16 16.5 4a2.1 2.1 0 0 1 3 3L7.5 19z"/><path d="m14 6.5 3 3"/>',
tr:'<path d="M20 11.5A8 8 0 0 0 6.3 6.3L4 8.5"/><path d="M4 3.8v4.7h4.7"/><path d="M4 12.5a8 8 0 0 0 13.7 5.2l2.3-2.2"/><path d="M20 20.2v-4.7h-4.7"/><path d="m9.3 12.2 1.9 1.9 3.6-3.8"/>',
ask:'<path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.4A7.5 7.5 0 1 1 20 11.5z"/><path d="M12.5 8.2l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>',
lr:'<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/><path d="M5 14.5 19 9.5" stroke-dasharray="2 2"/>'
};
const SUBJ={
ng:{name:'Начертательная геометрия',short:'Начерт',tabs:[]},
ig:{name:'Инженерная графика',short:'Инж. графика',tabs:[]},
kg:{name:'Компьютерная графика',short:'Компьют. графика'},
epure:{name:'3D-модель и эпюр',short:'3D-модель'}
};
const NAVS=[
{id:'nb',name:'Тетрадь',short:'Тетрадь',h:'#/ng/tasks'},
{id:'hw',name:'ДЗ',short:'ДЗ',h:'#/dz'},
{id:'rk',name:'РК',short:'РК',get h(){return window.RK3P&&RK3P.curHref?RK3P.curHref():'#/ng/rk2';}},
{id:'ask',name:'Помощник',short:'Помощник',h:'#/'},
{id:'ep',name:'3D-модель',short:'3D',h:'#/epure',hide:true},
{id:'ig',name:'Инж. графика',short:'ИГ',h:'#/ig',soon:true}];
const NAV_IG=[{id:'ilr',ic:'lr',name:'Учиться',short:'Учиться',h:'#/ig/learn'},{id:'ihw',ic:'hw',name:'ДЗ',short:'ДЗ',h:'#/dz'},{id:'iwb',ic:'nb',name:'Тетрадь',short:'Тетрадь',h:'#/ig/wb'},{id:'iask',ic:'ask',name:'Помощник',short:'Помощник',h:'#/'}];
const subjOf=r=>r&&r.s==='dz'?(r.tab?(/^ig/.test(r.tab)&&IGON()?'ig':'ng'):(NAVSUBJ||'ng')):(r&&(r.s==='ig'||r.s==='part'))&&IGON()?'ig':'ng';let NAVSUBJ=null;
function navKey(r){if(r.s==='ig'||r.s==='part'){if(!IGON())return'ig';return{hw2:'hw',dz:'hw',wb:'nb',rk3:'rk'}[r.tab]||(r.s==='part'?'hw':'');}
if(r.s==='ng')return r.tab?{tasks:'nb',check:'rk',rk2:'rk',rk3:'rk',hw:'hw',var:'hw',dz:'hw',path:'th',cheat:'th',learn:'th',day:'th'}[r.tab]||'nb':'nghome';
if(r.s==='dz')return'hw';
if(r.s==='prep'&&(!r.tab||/^(ng|ig)\d$/.test(r.tab)))return'hw';
if(!r.s||r.s==='home')return'home';
return{epure:'ep',ig:'ig',part:'ig',rk:'rk'}[r.s]||'';}
const H=(...a)=>{const p=a.filter(x=>x!=null&&x!=='');return p.length?'#/'+p.map(x=>encodeURIComponent(x)).join('/'):'#/';};
const HDZ=(id,...a)=>/^(ng|ig)\d$/.test(id||'')?H(id,...a):'#/dz';
function buildNav(sj){
sj=sj||subjOf(parseHash(location.hash));NAVSUBJ=sj;
const svg=(ic,sz)=>`<svg viewBox="0 0 24 24" width="${sz||22}" height="${sz||22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[ic]}</svg>`;
const homeB=(href,s)=>`<a href="${href}" data-s="${s}" class="nv nv-home" aria-label="Главная"><span class="nvh-b"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H5.5A1.5 1.5 0 0 1 4 19z"/></svg></span><span class="ns">Главная</span></a>`;
if(false&&sj==='ig'){
const IGO=[NAV_IG[2],NAV_IG[1],NAV_IG[0],NAV_IG[3]];
$('navTop').innerHTML=IGO.map(n=>`<a href="${n.h}" data-s="${n.id}" class="nv"${/ask/.test(n.id)?' data-ask':''}>${svg(n.ic)}<span class="nl">${n.name}</span><span class="ns">${n.short}</span></a>`).join('');
const one=n=>`<a href="${n.h}" data-s="${n.id}" class="nv"${/ask/.test(n.id)?' data-ask':''}>${svg(n.ic)}<span class="ns">${n.short}</span></a>`;
$('navBot').innerHTML=one(IGO[0])+one(IGO[1])+homeB('#/','home')+one(IGO[2])+one(IGO[3]);
}else{
const NG=NAVS.filter(n=>n.id!=='ig'&&!n.hide&&n.id!=='ask');
const hr=n=>sj==='ig'?({nb:'#/ig/wb',rk:'#/ig/rk3'}[n.id]||n.h):n.h;
$('navTop').innerHTML=NG.map(n=>`<a href="${hr(n)}" data-s="${n.id}" class="nv"${n.id==='ask'?' data-ask':''}>${svg(n.id)}<span class="nl">${n.name}</span><span class="ns">${n.short}</span></a>`).join('');
const one=id=>{const n=NAVS.find(x=>x.id===id);return`<a href="${hr(n)}" data-s="${n.id}" class="nv"${n.id==='ask'?' data-ask':''}>${svg(n.id)}<span class="ns">${n.short}</span></a>`;};
const HOME='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H5.5A1.5 1.5 0 0 1 4 19z"/></svg>';
$('navBot').innerHTML=`<span class="nv-grp">${one('nb')+one('hw')+one('rk')}</span><a href="#/" data-s="home" class="nv nv-main" aria-label="Главная">${HOME}<span class="ns">Главная</span></a>`;
}
const bar=$('subjBar');if(bar){if(IGON()&&false){bar.hidden=false;
bar.innerHTML=`<a href="#/ng" role="tab" data-sj="ng" class="${sj==='ng'?'on':''}" aria-selected="${sj==='ng'}" title="Начертательная геометрия">Начерт</a><a href="#/ig" role="tab" data-sj="ig" class="${sj==='ig'?'on':''}" aria-selected="${sj==='ig'}" title="Инженерная графика">Инж. графика</a>`;}else{bar.hidden=true;bar.innerHTML='';}}
}
const TASKS_OF={1:[1,2],2:[3,4,5,6,7,8],3:[9],4:[10],5:[13,16],6:[14,15,11,12],7:[17,18,19,20],8:[21,22],
9:[23,24],10:[25,26,27,28,29],11:[35,36,37,38,39,40],12:[30,32],13:[31,33,34],14:[41,42,43,44,45,46,47,48,49,50]};
function tasksOf(id){return(TASKS_OF[id]||[]).filter(n=>WB3.get(n));}
function routeItems(){const out=[];
COURSE.forEach(l=>{out.push({k:'lesson',id:l.id});tasksOf(l.id).forEach(n=>out.push({k:'task',n}));});
return out;}
function lessonDone(id){return!!ST.get('done',{})[id];}
function taskState(key){return ST.get('wb3',{})[key]||0;}
function itemDone(it){return it.k==='lesson'?lessonDone(it.id):taskState(it.n)>0;}
function nextItem(){return routeItems().find(it=>!itemDone(it))||null;}
function itemHref(it){return it.k==='lesson'?H('ng','path',it.id):H('ng','path','t'+it.n);}
function itemLabel(it){if(it.k==='lesson'){const l=COURSE.find(x=>x.id===it.id);return'Урок '+l.id+'. '+l.title;}return'Задача №'+it.n;}
function itemSub(it){if(it.k==='lesson'){const l=COURSE.find(x=>x.id===it.id);return'теория, '+l.min+' мин';}return short(WB3.get(it.n).q,90);}
function progressNG(){const it=routeItems();const d=it.filter(itemDone).length;return{d,n:it.length,pc:it.length?Math.round(d/it.length*100):0};}
function progressIG(){const L=(window.IG?IG.lessons():[]),B=(window.IG?IG.labs():[]);
const d=L.filter(l=>IG.lessonDone(l.id)).length+B.filter(b=>IG.labDone(b.n)).length,n=L.length+B.length;
return{d,n,pc:n?Math.round(d/n*100):0};}
function renderHProg(){const hp=$('hprog');if(!hp||getComputedStyle(hp).display==='none')return;
const a=progressNG(),b=progressIG(),n=a.n+b.n,d=a.d+b.d,pc=n?Math.round(d/n*100):0;
$('hprog').innerHTML=`<span>${pc}%</span><div class="hbar"><i style="width:${pc}%"></i></div>`;
$('hprog').title='Общий прогресс: '+d+' из '+n+' шагов';}
let NEXT=null;
function setLast(o){try{ST.set('last',o);}catch(e){}}
function crumbHTML(list){
if(!list||list.length<2)return'';
return`<nav class="crumbs" aria-label="Вы здесь"><ol>${list.map((c,i)=>{const last=i===list.length-1;
return`<li${last?' aria-current="page"':''}>${c[1]&&!last?`<a href="${c[1]}">${c[0]}</a>`:`<span>${c[0]}</span>`}</li>`;}).join('')}</ol></nav>`;
}
function subtabsHTML(){return'';}
function nextHTML(n){
return`<section class="nextbar" aria-label="Что дальше"><div class="nx-t"><span class="nx-k">Дальше</span><b>${n.label}</b>${n.sub?`<small>${n.sub}</small>`:''}</div><button class="btn pri lg" data-next>Дальше →</button></section>`;
}
function pageHTML(o){
NEXT=o.next||null;
let h=`<div class="wrap page${o.cls?' '+o.cls:''}"><div class="ptop">${crumbHTML(o.crumbs)}${o.topNext&&NEXT?'<button class="btn pri sm ptop-next" data-next title="'+attr(NEXT.label)+'">Дальше →</button>':''}</div>`;
if(o.tabs)h+=subtabsHTML(o.tabs[0],o.tabs[1]);
h+=o.body;
if(NEXT&&!o.noBottom)h+=nextHTML(NEXT);
return h+'</div>';
}
document.addEventListener('click',e=>{
const b=e.target.closest&&e.target.closest('[data-next]');if(!b||!NEXT)return;
e.preventDefault();if(NEXT.before)NEXT.before();if(NEXT.href)nav(NEXT.href);else if(NEXT.fn)NEXT.fn();
});
const stateBadge=(v)=>v?`<span class="badge ok">${v}</span>`:'';
let CUR={s:'home'},CURH=null,POP=false,DEPTH=-1,REDIR=false;const SCR={};
function parseHash(h){
h=h||'';
if(/^#e3=/.test(h))return{s:'epure'};
const p=h.replace(/^#\/?/,'').split('/').filter(Boolean).map(x=>{try{return decodeURIComponent(x)}catch(e){return x}});
if(/^(ng|ig)\d$/.test(p[0]||''))return{s:'dz',tab:p[0],item:p[1]||null,sub:p[2]||null,extra:p[3]||null,short:true};
const s=['ng','ig','kg','epure','part','about','author','privacy','consent','topic','me','dz','rk','live','ask','prep','method','honesty','teach','offline','cab','pro'].includes(p[0])?p[0]:'home';
return{s,tab:p[1]||null,item:p[2]||null,sub:p[3]||null,extra:p[4]||null};
}
function nav(h){if(location.hash!==h){try{location.hash=h;}catch(e){}}route();}
function redir(h){try{history.replaceState(null,'',h);}catch(e){try{location.replace(h);}catch(e2){}}REDIR=true;route();REDIR=false;}
function route(){
const h=location.hash||'#/';
if(h===CURH)return;
{const vv=document.getElementById('view');if(vv&&vv.dataset.snap&&!(vv.dataset.snap==='home'?/^#\/?$/:/^#\/ng\/rk3\/?$/).test(h)){delete vv.dataset.snap;vv.innerHTML='';}}
if(CURH!=null)SCR[CURH]=window.scrollY;
const prev=CURH;CURH=h;
const r=parseHash(h),pop=POP;
{const hs=history.state;if(hs&&typeof hs.dz==='number')DEPTH=hs.dz;else{if(!REDIR||DEPTH<0)DEPTH++;try{history.replaceState(Object.assign({},hs||{},{dz:DEPTH}),'');}catch(e){}}}
const top=()=>{if(pop&&SCR[h]!=null)window.scrollTo(0,SCR[h]);else if(!/^#\/about\/legal$/.test(h))window.scrollTo(0,0);};
const go=()=>{POP=pop;render(r);top();POP=false;requestAnimationFrame(()=>requestAnimationFrame(top));};
const key=x=>{const q=parseHash(x||'#/');return[q.s,q.tab,q.item].join('/');};
const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const deckH=x=>/^#\/dz(\/(ng|ig))?\/?$/.test(x||'');
if(prev!=null&&document.startViewTransition&&!rm&&!document.hidden&&key(prev)!==key(h)&&!deckH(prev)&&!deckH(h)){try{const vt=document.startViewTransition(go);vt.finished.then(top,()=>{});vt.ready.catch(()=>{});if(vt.updateCallbackDone)vt.updateCallbackDone.catch(()=>{});}catch(e){go();}}
else go();
ST.set('route',h);
}
document.addEventListener('keydown',e=>{if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,tag=t&&t.tagName;
if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;if(window.SEARCH){e.preventDefault();SEARCH.open('');}});
try{history.scrollRestoration='manual';}catch(e){}
window.addEventListener('popstate',()=>{POP=((location.hash||'#/')!==CURH);});
window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-ask]');if(!a)return;e.preventDefault();
const inp=document.querySelector('#hsearch .sr-in');
if(inp&&document.body.dataset.subj==='home'){document.getElementById('hsearch').scrollIntoView({block:'start',behavior:'smooth'});setTimeout(()=>inp.focus({preventScroll:true}),250);}
else if(window.SEARCH)SEARCH.open();});
{const sb=document.getElementById('stuckBtn');if(sb)sb.addEventListener('click',()=>{if(window.SEARCH)SEARCH.open('');});
}
try{history.scrollRestoration='manual';}catch(e){}
function teardown(){
if(typeof PLR!=='undefined'&&PLR&&PLR.destroy){PLR.destroy();PLR=null;}
try{clearInterval(Qt);}catch(e){}
document.body.classList.remove('present','inplayer');
try{if(typeof LIVESHOW!=='undefined')LIVESHOW.stop();}catch(e){}
try{const sh=document.getElementById('fxSheet');if(sh)sh.remove();}catch(e){}
}
function render(r){
teardown();
CUR=r;const v=$('view');
try{sessionStorage.setItem('site_last',location.hash||'#/');}catch(e){}
document.body.dataset.subj=r.s;document.body.classList.toggle('owner',FLAGS.owner());
{const sj=subjOf(r);if(sj!==NAVSUBJ)buildNav(sj);const bar=$('subjBar');if(bar&&!bar.hidden)bar.querySelectorAll('a').forEach(a=>{const on=a.dataset.sj===sj;a.classList.toggle('on',on);a.setAttribute('aria-selected',on);});
const nk=navKey(r);document.querySelectorAll('.nav a').forEach(a=>{const on=a.dataset.s===nk;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}
if(r.tab&&(r.s==='ng'||r.s==='ig'))ST.set('tab_'+r.s,r.tab);
let title='Начерт';
try{
switch(r.s){
case'ng':title=viewNG(v,r);break;
case'ig':title=viewIG(v,r);break;
case'dz':title=viewDZ(v,r);break;
case'rk':if(r.tab==='ig'){setTimeout(()=>redir('#/ig/rk3'),0);title='РК3 по инже';break;}title=RKG.view(v,r);break;
case'prep':title=(window.PREPDZ&&PREPDZ.view(v,r))||(window.PREP?PREP.view(v,r):viewHome(v));break;
case'kg':title=viewKG(v);break;
case'part':title=viewPart(v);break;
case'epure':title=viewEpure(v);break;
case'pro':title=window.PRO?PRO.view(v,r):viewHome(v);break;
case'about':title=viewAbout(v);break;
case'method':title=window.NIGHT?NIGHT.method(v):viewMethod(v);break;
case'honesty':title=window.NIGHT?NIGHT.honesty(v):viewHome(v);break;
case'teach':title=window.NIGHT?NIGHT.teach(v):viewHome(v);break;
case'offline':title=window.NIGHT&&NIGHT.offline?NIGHT.offline(v):viewHome(v);break;
case'author':title=viewHome(v);setTimeout(()=>AUTHOR.open(),300);break;
case'live':title=r.tab==='show'?LIVESHOW.view(v,r.item):viewLive(v);break;
case'ask':title=viewLive(v,r.tab);break;
case'me':title=OWNER.view(v,r);break;
case'cab':title=viewCab(v);break;
case'privacy':title=viewDoc(v,'privacy');break;
case'consent':title=viewDoc(v,'consent');break;
case'topic':title=window.TOPICUI?TOPICUI.view(v,r.tab):viewHome(v);break;
default:title=viewHome(v);
}
}catch(e){console.error(e);v.innerHTML='<div class="wrap page"><div class="box warn"><h4>Ошибка</h4>Страница не открылась. <a href="#/">На главную</a></div></div>';}
document.title=title?title+' · Начерт':'Начерт — начертательная геометрия по шагам';
try{if(title&&!v.querySelector('h1')){const h1=document.createElement('h1');h1.className='sr-only';h1.textContent=title;v.prepend(h1);}}catch(e){}
try{catPerch(v,r);}catch(e){}
renderHProg();
try{PROMO.paintBar(r);}catch(e){}
try{v.classList.remove('vin');void v.offsetWidth;v.classList.add('vin');FX.reveal(v);}catch(e){}
try{FX.loadViews();}catch(e){}
try{let f=document.getElementById('shareFab');if(!f){f=document.createElement('button');f.id='shareFab';f.type='button';f.className='sharefab';f.setAttribute('aria-label','Поделиться этой страницей');f.innerHTML='<span aria-hidden="true">↗</span> Поделиться';f.onclick=()=>FX.share(document.title);document.body.appendChild(f);}f.hidden=true;}catch(e){}
buildNavLinks();
try{v.focus({preventScroll:true});}catch(e){}
}
function buildNavLinks(){}
function go(t){const m={course:H('ng','path'),notebook:H('ng','tasks'),tickets:H('ng','check','tickets'),train:H('ng','check','train'),ref:H('ng','cheat'),lab:H('epure'),ig:H('ig','path'),about:H('about'),part:H('part'),home:'#/',lesson:H('ng','path')};nav(m[t]||H(t));}
const FX={
buzz(p){
try{
if(matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const now=performance.now();if(now-(FX._bt||0)<45)return;FX._bt=now;
const PAT={tick:6,light:10,medium:16,success:[8,70,14],error:[14,45,14,45,14]};
if(typeof p==='number')p=p<=6?'tick':p<=10?'light':'medium';
else if(Array.isArray(p))p=p.length>=5?'error':'success';
p=PAT[p]!=null?p:'tick';
if(navigator.vibrate){navigator.vibrate(PAT[p]);return;}
p=PAT[p];
let h=FX._h;if(!h){const l=document.createElement('label');l.setAttribute('aria-hidden','true');l.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;l.appendChild(i);document.body.appendChild(l);h=FX._h=l;}
const n=Array.isArray(p)?Math.min(3,Math.ceil(p.length/2)):1;
for(let k=0;k<n;k++)setTimeout(()=>{try{h.click();}catch(e){}},k*70);
}catch(e){}
},
reveal(root){
if(!('IntersectionObserver'in window)||(matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches))return;
const els=[...root.querySelectorAll('.scard,.hgo-c,.hpain-i,.lcard,.ab-stats>*,.box,.tcard')].slice(0,60);
els.forEach((e,i)=>{e.classList.add('rv');e.style.setProperty('--d',Math.min(i%8,7)*45+'ms');});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}}),{threshold:.08});
els.forEach(e=>io.observe(e));
}
};
window.FX=FX;
FX.share=function(title,url){
url=url||location.href;title=title||document.title;
const text='Начерт · '+title;
if(navigator.share){navigator.share({title:text,text:'Смотри, как это разобрано по шагам:',url}).catch(()=>{});return;}
const done=()=>toast('Ссылка скопирована — кидай в чат');
try{navigator.clipboard.writeText(url).then(done,()=>{prompt('Скопируй ссылку',url);});}catch(e){prompt('Скопируй ссылку',url);}
};
FX.day=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
FX.stats=()=>{const f=ST.get('fx',{days:[],total:0,keys:[],badges:[]});f.days=f.days||[];f.keys=f.keys||[];f.badges=f.badges||[];return f;};
FX.streak=()=>{const f=FX.stats();const set=new Set(f.days);let n=0;const d=new Date();if(!set.has(FX.day()))d.setDate(d.getDate()-1);
for(;;){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(set.has(k)){n++;d.setDate(d.getDate()-1);}else break;}return n;};
FX.touch=()=>{try{const f=FX.stats(),t=FX.day();if(!f.days.includes(t)){f.days.push(t);f.days=f.days.slice(-120);ST.set('fx',f);}}catch(e){}};
const BADGES=[[1,'Первый шаг','🚀'],[5,'Втянулся','⚡'],[10,'Чертёжник','📐'],[25,'Рука набита','✍️'],[50,'Мастер эпюра','🏆'],[89,'Все задачи','👑']];
FX.win=function(key){
try{const f=FX.stats();FX.touch();const f2=FX.stats();let isNew=false;
if(key&&!f2.keys.includes(key)){f2.keys.push(key);f2.total=f2.keys.length;isNew=true;}
const got=BADGES.filter(b=>f2.total>=b[0]&&!f2.badges.includes(b[0]));
got.forEach(b=>f2.badges.push(b[0]));ST.set('fx',f2);
FX.confetti();
const st=FX.streak();
let msg='';if(got.length){const b=got[got.length-1];msg='Новый значок: '+b[2]+' '+b[1];}else if(isNew){msg='Разобрано задач: '+f2.total+(st>1?' · серия '+st+' дн. 🔥':'');}else if(st>1){msg='Серия '+st+' дн. 🔥';}
}catch(e){}
};
FX.confetti=function(){
try{if(matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const w=document.createElement('div');w.className='cfw';w.setAttribute('aria-hidden','true');
const C=['#2340c8','#ffb020','#22b573','#ff5d73','#7c5cff','#18b6e8'];
for(let i=0;i<34;i++){const e=document.createElement('i');const a=(Math.random()*2-1)*70,dist=180+Math.random()*260;
e.style.cssText='--x:'+(Math.sin(a*Math.PI/180)*dist).toFixed(0)+'px;--y:'+(-Math.cos(a*Math.PI/180)*dist*.9).toFixed(0)+'px;--r:'+((Math.random()*720-360)|0)+'deg;--c:'+C[i%C.length]+';--d:'+(Math.random()*120|0)+'ms;--s:'+(6+Math.random()*7|0)+'px';
w.appendChild(e);}
document.body.appendChild(w);setTimeout(()=>w.remove(),1800);}catch(e){}
};
FX.chime=function(){
try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=FX._ac||(FX._ac=new AC());
const play=()=>{const t0=ctx.currentTime+.02,out=ctx.createGain();out.gain.value=.22;out.connect(ctx.destination);
[[1318.5,0],[1975.5,.115]].forEach(([f,d])=>[[1,1],[2.01,.32],[3.02,.12]].forEach(([m,a])=>{const o=ctx.createOscillator(),g=ctx.createGain();
o.type='sine';o.frequency.value=f*m;g.gain.setValueAtTime(0,t0+d);g.gain.linearRampToValueAtTime(a,t0+d+.008);g.gain.exponentialRampToValueAtTime(.0008,t0+d+(m>1?.35:.95));
o.connect(g);g.connect(out);o.start(t0+d);o.stop(t0+d+1);}));};
if(ctx.state==='running')return play();
ctx.resume().then(()=>{if(ctx.state==='running')play();else throw 0;}).catch(()=>{const t=Date.now(),once=()=>{removeEventListener('pointerdown',once,true);if(Date.now()-t<12e3)ctx.resume().then(play).catch(()=>{});};
addEventListener('pointerdown',once,true);});}catch(e){}};
FX.party=function(){
try{if(matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const c=document.createElement('canvas'),dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;c.className='fxp';c.setAttribute('aria-hidden','true');
c.width=W*dpr;c.height=H*dpr;c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
document.body.appendChild(c);const g=c.getContext('2d');g.scale(dpr,dpr);
const C=['#1E6FD9','#4C8DFF','#7FB0FF','#3B4FD6','#BFD6FF','#FFFFFF','#E5312B','#FFC94D'],P=[];
const burst=(x,y,dir,n)=>{for(let i=0;i<n;i++){const a=(-90+dir*(18+Math.random()*42))*Math.PI/180,v=9+Math.random()*9;
P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:6+Math.random()*6,h:3+Math.random()*5,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:C[i%C.length],sh:i%5===0,t:0});}};
burst(0,H,1,70);burst(W,H,-1,70);
for(let i=0;i<60;i++)P.push({x:Math.random()*W,y:-20-Math.random()*H*.5,vx:(Math.random()-.5)*2,vy:2+Math.random()*2,w:6+Math.random()*5,h:3+Math.random()*4,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:C[i%C.length],sh:i%4===0,t:0});
const t0=performance.now();let last=t0;
const fr=now=>{const dt=Math.min(2,(now-last)/16.7);last=now;const life=now-t0;g.clearRect(0,0,W,H);
P.forEach(p=>{p.vy+=.32*dt;p.vx*=Math.pow(.985,dt);p.vy*=Math.pow(.985,dt);p.x+=p.vx*dt+Math.sin((life+p.w*90)/260)*.6;p.y+=p.vy*dt;p.r+=p.vr*dt;
g.save();g.globalAlpha=life>2200?Math.max(0,1-(life-2200)/600):1;g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;
if(p.sh){g.beginPath();g.arc(0,0,p.h*.7,0,7);g.fill();}else{g.scale(1,Math.cos(life/120+p.w));g.fillRect(-p.w/2,-p.h/2,p.w,p.h);}g.restore();});
if(life<2800)requestAnimationFrame(fr);else c.remove();};
requestAnimationFrame(fr);}catch(e){}};
FX.paid=function(){try{FX.chime();}catch(e){}try{FX.buzz('success');}catch(e){}try{FX.party();}catch(e){}};
FX.statsHTML=function(){return'';};
FX._statsOld=function(){
const f=FX.stats(),st=FX.streak();if(!f.total&&!st)return'';
const b=BADGES.filter(x=>f.total>=x[0]);const last=b[b.length-1];
return`<div class="fxrow" aria-label="Твой прогресс на этом устройстве"><div class="fxc"><b>${st?'🔥 '+st:'0'}</b><span>${plural(st,'день','дня','дней')} подряд</span></div><div class="fxc"><b>${f.total}</b><span>${plural(f.total,'задача','задачи','задач')} разобрано</span></div>${last?`<div class="fxc"><b>${last[2]}</b><span>${last[1]}</span></div>`:''}</div>`;
};
FX.sheet=function(o){
try{const old=document.getElementById('fxSheet');if(old)old.remove();
const w=document.createElement('div');w.id='fxSheet';w.className='fxs';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',o.title||'Меню');
w.innerHTML=`<div class="fxs-bg" data-x></div><div class="fxs-p"><div class="fxs-grab" aria-hidden="true"></div>${o.head||''}${o.body||''}${o.items.some(it=>it.g)?`<div class="fxs-g" style="--n:${Math.max(3,o.items.filter(it=>it.g).length)}">${o.items.map((it,i)=>it.g?`<button type="button" class="fxs-a" data-i="${i}"><span class="fxs-ai" aria-hidden="true">${it.icon}</span><span>${it.label}</span></button>`:'').join('')}</div>`:''}<div class="fxs-l">${o.items.map((it,i)=>it.g?'':`<button type="button" class="fxs-i" data-i="${i}"><span class="fxs-ic" style="--ic:${it.c||'var(--blue)'}" aria-hidden="true">${it.icon}</span><span class="fxs-t"><b>${it.label}</b>${it.sub?`<small>${it.sub}</small>`:''}</span></button>`).join('')}</div><button type="button" class="fxs-cancel" data-x>${o.cancel||'Отмена'}</button></div>`;
const close=()=>{w.classList.remove('on');document.removeEventListener('keydown',kd);setTimeout(()=>w.remove(),260);try{if(o.back&&o.back.focus)o.back.focus({preventScroll:true});}catch(e){}try{if(o.onClose)o.onClose();}catch(e){}};
const kd=e=>{if(e.key==='Escape')close();};
w.addEventListener('click',e=>{if(e.target.closest('[data-x]')){close();return;}const b=e.target.closest('[data-i]');if(!b)return;const it=o.items[+b.dataset.i];FX.buzz(8);const keep=it.fn(b);if(keep!==true)close();});
const p=()=>w.querySelector('.fxs-p');let y0=null;
w.addEventListener('touchstart',e=>{if(e.target.closest('.fxs-l')&&p().scrollTop>0)return;y0=e.touches[0].clientY;},{passive:true});
w.addEventListener('touchmove',e=>{if(y0==null)return;const d=e.touches[0].clientY-y0;if(d>0)p().style.transform='translateY('+d+'px)';},{passive:true});
w.addEventListener('touchend',e=>{if(y0==null)return;const d=(e.changedTouches[0]||{}).clientY-y0;y0=null;p().style.transform='';if(d>90)close();});
document.body.appendChild(w);document.addEventListener('keydown',kd);
requestAnimationFrame(()=>{w.classList.add('on');const pp=w.querySelector('.fxs-p');pp.tabIndex=-1;try{pp.focus({preventScroll:true});}catch(e){}});
FX.buzz(6);return{close};
}catch(e){return null;}
};
FX.copy=function(text,okMsg){
const ok=()=>FX.note(okMsg||'Ссылка скопирована — кидай в чат');
const fb=()=>{try{const t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();ok();}catch(e){prompt('Скопируй ссылку',text);}};
try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(ok,fb);else fb();}catch(e){fb();}
};
FX.saveBlob=function(bl,name){const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href);},1500);};
const QR=(function(){
const TOT=[0,26,44,70,100,134,172,196,242,292,346],ECL=[0,10,16,26,18,24,16,18,22,22,26],NB=[0,1,1,1,2,2,4,4,4,5,5];
const AL=[0,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x;}return z&255;};
const divisor=d=>{const r=new Array(d).fill(0);r[d-1]=1;let root=1;
for(let i=0;i<d;i++){for(let j=0;j<d;j++){r[j]=mul(r[j],root);if(j+1<d)r[j]^=r[j+1];}root=mul(root,2);}return r;};
const rem=(data,dv)=>{const r=new Array(dv.length).fill(0);
for(const b of data){const f=b^r.shift();r.push(0);for(let i=0;i<r.length;i++)r[i]^=mul(dv[i],f);}return r;};
function make(text){
const bytes=Array.from(new TextEncoder().encode(text));
let v=1;for(;v<=10;v++){const cap=TOT[v]-ECL[v]*NB[v];const bits=4+(v<10?8:16)+bytes.length*8;if(bits<=cap*8)break;}
if(v>10)return null;
const n=v*4+17,dataCap=TOT[v]-ECL[v]*NB[v];
const bb=[];const put=(val,len)=>{for(let i=len-1;i>=0;i--)bb.push((val>>>i)&1);};
put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(b=>put(b,8));
put(0,Math.min(4,dataCap*8-bb.length));while(bb.length%8)bb.push(0);
const dat=[];for(let i=0;i<bb.length;i+=8){let x=0;for(let j=0;j<8;j++)x=x<<1|bb[i+j];dat.push(x);}
for(let p=0xEC;dat.length<dataCap;p^=0xEC^0x11)dat.push(p);
const nb=NB[v],ec=ECL[v],short=Math.floor(TOT[v]/nb),nShort=nb-TOT[v]%nb,dv=divisor(ec),blocks=[];
for(let i=0,k=0;i<nb;i++){const len=short-ec+(i<nShort?0:1),d=dat.slice(k,k+len);k+=len;blocks.push({d,e:rem(d,dv)});}
const cw=[];const maxD=Math.max(...blocks.map(b=>b.d.length));
for(let i=0;i<maxD;i++)blocks.forEach(b=>{if(i<b.d.length)cw.push(b.d[i]);});
for(let i=0;i<ec;i++)blocks.forEach(b=>cw.push(b.e[i]));
const M=[...Array(n)].map(()=>new Array(n).fill(false)),F=[...Array(n)].map(()=>new Array(n).fill(false));
const set=(x,y,b)=>{M[y][x]=!!b;F[y][x]=true;};
for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=n||y>=n)continue;const d=Math.max(Math.abs(dx),Math.abs(dy));set(x,y,d!==2&&d!==4);}};
finder(3,3);finder(n-4,3);finder(3,n-4);
const al=AL[v],last=al.length-1;
al.forEach((a,i)=>al.forEach((b,j)=>{if((i===0&&j===0)||(i===0&&j===last)||(i===last&&j===0))return;
for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(a+dx,b+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);}));
const fmt=mask=>{const d=(0<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const bits=((d<<10)|r)^0x5412;
const g=i=>(bits>>>i)&1;
for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
for(let i=0;i<8;i++)set(n-1-i,8,g(i));for(let i=8;i<15;i++)set(8,n-15+i,g(i));set(8,n-8,1);};
fmt(0);
if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const bits=v<<12|r;
for(let i=0;i<18;i++){const b=(bits>>>i)&1,a=n-11+i%3,c=Math.floor(i/3);set(a,c,b);set(c,a,b);}}
let k=0;
for(let right=n-1;right>=1;right-=2){if(right===6)right=5;
for(let vert=0;vert<n;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?n-1-vert:vert;
if(!F[y][x]){M[y][x]=k<cw.length*8?((cw[k>>>3]>>>(7-(k&7)))&1)===1:false;k++;}}}
const MF=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,
(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
const apply=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&MF[m](x,y))M[y][x]=!M[y][x];};
const penalty=()=>{let p=0,dark=0;const line=get=>{let run=1;for(let i=1;i<=n;i++){if(i<n&&get(i)===get(i-1))run++;else{if(run>=5)p+=run-2;run=1;}}};
for(let i=0;i<n;i++){line(j=>M[i][j]);line(j=>M[j][i]);}
for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3;}
const A=[1,0,1,1,1,0,1,0,0,0,0],B=A.slice().reverse();
for(let i=0;i<n;i++)for(let j=0;j+11<=n;j++){let a=true,b=true,c=true,d=true;
for(let t=0;t<11;t++){const h=M[i][j+t]?1:0,w=M[j+t][i]?1:0;if(h!==A[t])a=false;if(h!==B[t])b=false;if(w!==A[t])c=false;if(w!==B[t])d=false;}
p+=40*(a+b+c+d);}
for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(M[y][x])dark++;
p+=10*(Math.ceil(Math.abs(dark*20-n*n*10)/(n*n))-1);return p;};
let best=0,bp=Infinity;
for(let m=0;m<8;m++){apply(m);fmt(m);const p=penalty();if(p<bp){bp=p;best=m;}apply(m);}
apply(best);fmt(best);
return{n,m:M,v};
}
function svg(text,px){const q=make(text);if(!q)return'';const n=q.n,s=n+8;let d='';
for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.m[y][x])d+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';
return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${px||240}" height="${px||240}" shape-rendering="crispEdges" role="img" aria-label="QR-код ссылки"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#0f1420"/></svg>`;}
return{make,svg};
})();
const LOGO={
tg:'<svg viewBox="0 0 24 24" width="30" height="30"><defs><linearGradient id="tgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2AABEE"/><stop offset="1" stop-color="#229ED9"/></linearGradient></defs><circle cx="12" cy="12" r="11.6" fill="#fff"/><path fill="url(#tgG)" d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>',
vk:'<svg viewBox="0 0 24 24" width="30" height="30"><rect x="1" y="1" width="22" height="22" rx="6" fill="#fff"/><path fill="#0077FF" d="M15.684 0H8.316C1.592 0 0 1.592 0 8.316v7.368C0 22.408 1.592 24 8.316 24h7.368C22.408 24 24 22.408 24 15.684V8.316C24 1.592 22.391 0 15.684 0zm3.692 17.123h-1.744c-.66 0-.864-.525-2.05-1.727-1.033-1-1.49-1.135-1.744-1.135-.356 0-.458.102-.458.593v1.575c0 .424-.135.678-1.253.678-1.846 0-3.896-1.118-5.335-3.202C4.624 10.857 4.03 8.57 4.03 8.096c0-.254.102-.491.593-.491h1.744c.44 0 .61.203.78.677.863 2.49 2.303 4.675 2.896 4.675.22 0 .322-.102.322-.66V9.721c-.068-1.186-.695-1.287-.695-1.71 0-.204.17-.407.44-.407h2.744c.373 0 .508.203.508.643v3.473c0 .372.17.508.271.508.22 0 .407-.136.813-.542 1.254-1.406 2.151-3.574 2.151-3.574.119-.254.322-.491.763-.491h1.744c.525 0 .644.27.525.643-.22 1.017-2.354 4.031-2.354 4.031-.186.305-.254.44 0 .78.186.254.796.779 1.203 1.253.745.847 1.32 1.558 1.473 2.05.17.49-.085.744-.576.744z"/></svg>',
qr:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>',
more:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
link:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
img:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 9"/></svg>'};
(function(){
const hit=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
const area=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
function segsOf(svg){
const S=[];const add=(x1,y1,x2,y2,w)=>{if(isFinite(x1+y1+x2+y2))S.push([x1,y1,x2,y2,w]);};
const wOf=e=>{const sw=parseFloat(e.getAttribute('stroke-width'))||1,st=(e.getAttribute('stroke')||'').toLowerCase();
if(st==='none'||st==='#ffffff')return 0;if(st==='#9dbbe0')return.35;return Math.max(.5,Math.min(3,sw));};
svg.querySelectorAll('line').forEach(e=>{const w=wOf(e);if(w)add(+e.getAttribute('x1'),+e.getAttribute('y1'),+e.getAttribute('x2'),+e.getAttribute('y2'),w);});
svg.querySelectorAll('path').forEach(e=>{if(e.closest('.back'))return;const w=wOf(e);if(!w)return;const d=e.getAttribute('d')||'';
if(/^[ML0-9.,\s\-Z]+$/i.test(d)&&!/[A]/i.test(d)){const n=d.match(/-?\d*\.?\d+(e-?\d+)?/g).map(Number);for(let i=2;i+1<n.length;i+=2)add(n[i-2],n[i-1],n[i],n[i+1],w);return;}
try{const L=e.getTotalLength(),k=Math.min(200,Math.max(4,Math.ceil(L/5)));let p=e.getPointAtLength(0);for(let i=1;i<=k;i++){const q=e.getPointAtLength(L*i/k);add(p.x,p.y,q.x,q.y,w);p=q;}}catch(_){}});
svg.querySelectorAll('circle,ellipse').forEach(e=>{const r=+e.getAttribute('r')||0,rx=+e.getAttribute('rx')||r,ry=+e.getAttribute('ry')||r;if(Math.max(rx,ry)<=6)return;const w=wOf(e);if(!w)return;
const cx=+e.getAttribute('cx'),cy=+e.getAttribute('cy');let px=cx+rx,py=cy;for(let i=1;i<=48;i++){const a=i/48*2*Math.PI,qx=cx+rx*Math.cos(a),qy=cy+ry*Math.sin(a);add(px,py,qx,qy,w);px=qx;py=qy;}});
return S;
}
function clipLen(s,r){let t0=0,t1=1;const dx=s[2]-s[0],dy=s[3]-s[1];
const P=[-dx,dx,-dy,dy],Q=[s[0]-r.x,r.x+r.w-s[0],s[1]-r.y,r.y+r.h-s[1]];
for(let i=0;i<4;i++){if(P[i]===0){if(Q[i]<0)return 0;}else{const t=Q[i]/P[i];if(P[i]<0){if(t>t1)return 0;if(t>t0)t0=t;}else{if(t<t0)return 0;if(t<t1)t1=t;}}}
return(t1-t0)*Math.hypot(dx,dy);}
function declutter(svg){
if(!svg||svg.dataset.dc)return;const T=[...svg.querySelectorAll('text.lbl')];if(!T.length){svg.dataset.dc=1;return;}
let bb0;try{bb0=T[0].getBBox();}catch(e){return;}if(!bb0||(!bb0.width&&!bb0.height))return;
svg.dataset.dc=1;
T.forEach(t=>{if(t.dataset.x0===undefined){t.dataset.x0=t.getAttribute('x');t.dataset.y0=t.getAttribute('y');}else{t.setAttribute('x',t.dataset.x0);t.setAttribute('y',t.dataset.y0);}});
const vb=svg.viewBox&&svg.viewBox.baseVal,VB=vb&&vb.width?{x:vb.x,y:vb.y,w:vb.width,h:vb.height}:null;
const dots=[...svg.querySelectorAll('circle')].map(c=>{const r=+c.getAttribute('r')||0;if(r>6)return null;const x=+c.getAttribute('cx'),y=+c.getAttribute('cy');return{x:x-r-1,y:y-r-1,w:2*r+2,h:2*r+2};}).filter(Boolean);
const segs=segsOf(svg),G=24,grid=new Map();
segs.forEach((s,i)=>{const x0=Math.floor(Math.min(s[0],s[2])/G),x1=Math.floor(Math.max(s[0],s[2])/G),y0=Math.floor(Math.min(s[1],s[3])/G),y1=Math.floor(Math.max(s[1],s[3])/G);
for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const k=gx+','+gy;(grid.get(k)||grid.set(k,[]).get(k)).push(i);}});
const lineCost=r=>{const seen=new Set();let c=0;for(let gx=Math.floor(r.x/G);gx<=Math.floor((r.x+r.w)/G);gx++)for(let gy=Math.floor(r.y/G);gy<=Math.floor((r.y+r.h)/G);gy++){const L=grid.get(gx+','+gy);if(L)L.forEach(i=>{if(seen.has(i))return;seen.add(i);c+=clipLen(segs[i],r)*segs[i][4];});}return c;};
const L=T.map((t,i)=>{const b=t.getBBox();const ax=parseFloat(t.dataset.ax),ay=parseFloat(t.dataset.ay);return{t,i,b:{x:b.x,y:b.y,w:b.width,h:b.height},ax,ay,len:(t.textContent||'').length,pt:t.classList.contains('pt')};}).filter(o=>o.b.w>0);
L.sort((a,b)=>(b.pt-a.pt)||(a.len>4)-(b.len>4)||a.i-b.i);
const placed=[];
L.forEach(o=>{const{w,h}=o.b,pad=Math.max(1,h*.08);
const cands=[{dx:0,dy:0,pen:0}];
if(isFinite(o.ax)&&isFinite(o.ay)){const r0=Math.max(3,h*.28);
[[1,-1,0],[1,0,.6],[-1,-1,.3],[1,1,.5],[0,-1,.4],[-1,0,.7],[-1,1,.8],[0,1,.6]].forEach(([ux,uy,pr])=>[1,1.9,3,4.2].forEach((k,ki)=>{const r=r0*k+(ki?h*.35*ki:0);
const left=ux>0?o.ax+r*(uy?0.75:1):ux<0?o.ax-r*(uy?0.75:1)-w:o.ax-w/2,top=uy<0?o.ay-r*(ux?0.75:1)-h:uy>0?o.ay+r*(ux?0.75:1):o.ay-h/2;
cands.push({dx:left-o.b.x,dy:top-o.b.y,pen:pr+ki*2.2});}));}
else[.75,1.2,1.7,2.3].forEach((k,ki)=>[[0,-1],[0,1],[1,0],[-1,0],[1,-1],[-1,-1],[1,1],[-1,1]].forEach(([dx,dy])=>cands.push({dx:dx*k*h*(dx&&!dy?1.1:1),dy:dy*k*h,pen:1+ki*2})));
let best=null,bs=1e18;
for(const c of cands){const r={x:o.b.x+c.dx+pad,y:o.b.y+c.dy+h*.12,w:w-2*pad,h:h*.76};
let cost=lineCost(r)*(window.LBLW||1)+c.pen*h*.6+Math.hypot(c.dx,c.dy)*.04;
for(const p of placed){const a=area(r,p);if(a)cost+=200+a*4;}
for(const d of dots){const a=area(r,d);if(a)cost+=150+a*4;}
if(VB&&(r.x<VB.x||r.y<VB.y||r.x+r.w>VB.x+VB.w||r.y+r.h>VB.y+VB.h))cost+=400;
if(cost<bs){bs=cost;best={c,r};}}
if(best&&(best.c.dx||best.c.dy)){['x','y'].forEach((a,j)=>{const v=parseFloat(o.t.getAttribute(a))||0;o.t.setAttribute(a,(v+(j?best.c.dy:best.c.dx)).toFixed(2));});}
placed.push(best?best.r:o.b);});
}
const run=root=>{(root.matches&&root.matches('svg.dwg')?[root]:[...(root.querySelectorAll?root.querySelectorAll('svg.dwg:not([data-dc])'):[])]).forEach(declutter);};
window.DECLUTTER=declutter;
const mo=new MutationObserver(ms=>{let any=false;for(const m of ms)if(m.addedNodes.length){any=true;break;}if(any)requestAnimationFrame(()=>run(document.body));});
const start=()=>{mo.observe(document.body,{childList:true,subtree:true});run(document.body);};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
window.addEventListener('resize',()=>requestAnimationFrame(()=>run(document.body)));
})();
(function(){const SEL='#e3S,#lnS,#lbS,#lpS,.lb-h,.e3-zm';let lock=false;
document.addEventListener('touchstart',e=>{const t=e.target;lock=!!(t&&t.closest&&t.closest(SEL));},{passive:true,capture:true});
document.addEventListener('touchmove',e=>{if(lock&&e.cancelable)e.preventDefault();},{passive:false,capture:true});
['touchend','touchcancel'].forEach(n=>document.addEventListener(n,()=>{lock=false;},{passive:true,capture:true}));})();
function CAT(kind){return'';
kind=kind||'peek';
const closed=kind==='happy'||kind==='wave'||kind==='purr',sleep=kind==='sleep',oops=kind==='oops',think=kind==='think';
let eyes;
if(closed)eyes='<path d="M42 43q7-7 14 0M64 43q7-7 14 0" fill="none" stroke="#141a26" stroke-width="3.4" stroke-linecap="round"/>';
else if(sleep)eyes='<path d="M42 42q7 5 14 0M64 42q7 5 14 0" fill="none" stroke="#141a26" stroke-width="3" stroke-linecap="round"/>';
else if(oops)eyes='<g class="cat-eyes"><circle cx="49.5" cy="42" r="6.4" fill="#141a26"/><circle cx="70.5" cy="42" r="6.4" fill="#141a26"/><circle cx="51.5" cy="40" r="2" fill="#fff"/><circle cx="72.5" cy="40" r="2" fill="#fff"/></g>';
else{const dy=think?-3:0;
eyes=`<g class="cat-eyes"><g class="${think?'':'cat-pu'}"><ellipse cx="49.5" cy="${42+dy}" rx="4.6" ry="5.2" fill="#141a26"/><circle cx="51.2" cy="${40+dy}" r="1.6" fill="#fff"/></g><g class="${think?'':'cat-pu'}"><ellipse cx="70.5" cy="${42+dy}" rx="4.6" ry="5.2" fill="#141a26"/><circle cx="72.2" cy="${40+dy}" r="1.6" fill="#fff"/></g></g>`;}
const armR=kind==='wave'?'<g class="cat-paw"><path d="M92 58c10-10 16-24 12-34-6 8-10 18-14 28z" fill="#1d2638"/></g>':'<path d="M93 62c11 9 14 24 7 33-4-9-8-18-12-27z" fill="#1d2638"/>';
const extra=think?'<g class="cat-q"><circle cx="106" cy="16" r="10" fill="var(--surf,#fff)" stroke="var(--line2,#d6d9e0)" stroke-width="1.4"/><text x="106" y="21" text-anchor="middle" font-size="14" font-weight="800" fill="#1f45c8" font-family="system-ui,sans-serif">?</text></g>'
:oops?'<path class="cat-drop" d="M100 26q4 6 0 9q-4-3 0-9z" fill="#5aa9ff"/>'
:sleep?'<g class="cat-z" font-family="system-ui,sans-serif" font-weight="800" fill="#7c8597"><text x="98" y="26" font-size="10">z</text><text x="106" y="16" font-size="13">Z</text></g>':'';
const cheeks=closed?'<circle cx="38" cy="52" r="4.5" fill="#ff8a9a" opacity=".5"/><circle cx="82" cy="52" r="4.5" fill="#ff8a9a" opacity=".5"/>':'<circle cx="38" cy="52" r="4.5" fill="#ff8a9a" opacity=".3"/><circle cx="82" cy="52" r="4.5" fill="#ff8a9a" opacity=".3"/>';
return`<svg class="cat peng cat-${kind}" viewBox="0 8 120 108" aria-hidden="true">
    <ellipse cx="46" cy="108" rx="11" ry="5.5" fill="#f39a1e"/><ellipse cx="74" cy="108" rx="11" ry="5.5" fill="#f39a1e"/>
    <path d="M27 62c-11 9-14 24-7 33 4-9 8-18 12-27z" fill="#1d2638"/>${armR}
    <path d="M60 18c27 0 39 29 39 57 0 23-16 35-39 35S21 98 21 75c0-28 12-57 39-57z" fill="#1d2638"/>
    <path d="M60 50c18 0 27 16 27 31 0 17-11 25-27 25S33 98 33 81c0-15 9-31 27-31z" fill="#fff"/>
    <path d="M36 61q24 13 48 0v6q-24 13-48 0z" fill="#e0262d"/><path d="M76 66l9 15-8 2-6-14z" fill="#c41e24"/>
    <ellipse cx="48" cy="42" rx="12" ry="12.5" fill="#fff"/><ellipse cx="72" cy="42" rx="12" ry="12.5" fill="#fff"/>${eyes}
    <path d="M53 52q7-3 14 0l-7 9z" fill="#f6a21e" stroke="#f6a21e" stroke-width="2" stroke-linejoin="round"/>${cheeks}${extra}</svg>`;
}
function CATSAY(kind,html,cls){return`<div class="catsay ${cls||''}"><span class="catsay-c">${CAT(kind)}</span>${html?`<div class="catsay-b">${html}</div>`:''}</div>`;}
const CAT_SPOT={'ng/path':'peek','ng/tasks':'sleep','ng/hw':'think','ng/check':'peek','ng/cheat':'think','ig':'peek','ig/path':'peek','kg':'sleep','kg/path':'sleep','about':'wave','topic':'think'};
function catPerch(v,r){return;
const key=r.s+(r.tab?'/'+r.tab:''),kind=r.item==null?(CAT_SPOT[key]||CAT_SPOT[r.s]):null;if(!kind)return;
const intro=v.querySelector('.intro')||v.querySelector('h1:not(.sr-only)');if(!intro||intro.querySelector('.perch'))return;
intro.classList.add('has-perch');intro.insertAdjacentHTML('afterbegin',`<button type="button" class="perch" data-cat="${kind}" aria-label="Лука — талисман">${CAT(kind)}</button>`);
}
const MEOW=['Привет, я Лука!','Ещё задачку?','Спроси меня у чертежа','Линии связи ⟂ оси x','Учись, я посторожу','Покручу в 3D?'];
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.perch,.foot-cat');if(!b||b.dataset.busy)return;b.dataset.busy=1;
const k=b.dataset.cat||'peek';b.innerHTML=CAT('purr')+`<span class="perch-say">${MEOW[Math.floor(Math.random()*MEOW.length)]}</span>`;b.classList.add('purr');try{FX.buzz&&FX.buzz(6);}catch(_){}
setTimeout(()=>{b.innerHTML=CAT(k);b.classList.remove('purr');delete b.dataset.busy;},1800);});
(function(){let raf=0,X=0,Y=0;
const look=()=>{raf=0;document.querySelectorAll('.perch .cat-pu,.hs-cat .cat-pu').forEach(pu=>{const svg=pu.ownerSVGElement,r=svg&&svg.getBoundingClientRect();if(!r||!r.width||r.bottom<0||r.top>innerHeight)return;
const k=120/r.width,cx=r.left+(+pu.getAttribute('cx'))/k,cy=r.top+(+pu.getAttribute('cy'))/k,dx=X-cx,dy=Y-cy,d=Math.hypot(dx,dy)||1,m=Math.min(2.4,d/40);
pu.style.animation='none';pu.style.transform=`translate(${(dx/d*m).toFixed(2)}px,${(dy/d*m*0.8).toFixed(2)}px)`;});};
const mv=e=>{X=e.clientX;Y=e.clientY;if(!raf)raf=requestAnimationFrame(look);};
if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){document.addEventListener('pointermove',mv,{passive:true});document.addEventListener('pointerdown',mv,{passive:true});}
})();
try{const fc=document.getElementById('footCat');if(fc){fc.innerHTML=CAT('sleep');fc.dataset.cat='sleep';}}catch(e){}
FX.juicyBtn=function(cls){const mini=k=>LOGO[k].replace(/width="30" height="30"/,'width="20" height="20"').replace('id="tgG"','id="tgG'+(++FX._jn)+'"').replace('url(#tgG)','url(#tgG'+FX._jn+')');
return`<button type="button" class="btn juicy ${cls||''}" data-sharesite><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg><span>Поделиться</span><span class="jz" aria-hidden="true">${mini('tg')}${mini('vk')}</span></button>`;};
FX._jn=0;
FX.shareMenu=function(o){
o=o||{};let url=o.url||location.href;if(window.SHAREURL&&url.indexOf(location.origin)===0)url=SHAREURL(url);
const title=(o.title||document.title).replace(/\s*[·—|-]\s*Начерт$/,''),text=o.text||title;
const enc=encodeURIComponent,items=[];
items.push({g:1,icon:LOGO.tg,label:'Telegram',fn:()=>{window.open('https://t.me/share/url?url='+enc(url)+'&text='+enc(text),'_blank','noopener');}});
items.push({g:1,icon:LOGO.vk,label:'ВКонтакте',fn:()=>{window.open('https://vk.com/share.php?url='+enc(url)+'&title='+enc(text),'_blank','noopener');}});
if(QR.make(url))items.push({g:1,icon:LOGO.qr,label:'QR-код',fn:()=>{setTimeout(()=>FX.qrSheet(url,title,o.back),220);}});
if(navigator.share)items.push({g:1,icon:LOGO.more,label:'Ещё',fn:()=>{navigator.share({title:text,text:'Смотри, как это разобрано по шагам:',url}).catch(()=>{});}});
items.push({icon:LOGO.link,label:'Скопировать ссылку',sub:'',c:'#5d6577',fn:()=>{FX.copy(url);}});
if(o.png)items.push({icon:LOGO.img,label:o.pngLabel||'Чертёж картинкой',sub:'PNG — отправить или сохранить',c:'#9b2335',fn:()=>{
FX.note('Готовлю картинку…');
Promise.resolve().then(o.png).then(bl=>{if(!bl)throw 0;const name=o.file||'chertezh.png';
let f=null;try{f=new File([bl],name,{type:'image/png'});}catch(e){}
if(f&&navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:text,text:url}).catch(()=>{});
FX.saveBlob(bl,name);FX.note('Картинка сохранена');}).catch(()=>FX.note('Не удалось собрать картинку'));}});
{const it=window.A2HS&&A2HS.shareItem(o.back);if(it)items.push(it);}
const head=o.preview?`<div class="fxs-h fxs-hp"><div class="fxs-pv">${o.preview}</div><div><b>${escH(o.heading||'Поделиться')}</b><span>${attr(short(title,90))}</span>${o.note?`<em>${escH(o.note)}</em>`:''}</div></div>`
:`<div class="fxs-h"><b>${escH(o.heading||'Поделиться')}</b><span>${attr(short(title,80))}</span>${o.note?`<em>${escH(o.note)}</em>`:''}</div>`;
return FX.sheet({title:o.heading||'Поделиться',back:o.back,items,head});
};
FX.qrSheet=function(url,title,back){
return FX.sheet({title:'QR-код',back,head:`<div class="fxs-h"><b>Наведи камеру телефона</b><span>${attr(short(title,80))}</span></div>`,
body:`<div class="fxs-qr">${QR.svg(url,260)}</div>`,
items:[{icon:LOGO.link,label:'Скопировать ссылку',sub:'',c:'#5d6577',fn:()=>{FX.copy(url);}}]});
};
const PROMO=(function(){
const botUrl=()=>'#/ask';
const ready=true;
const PROMO_RK2_LAST=[2026,11,13];
const PROMO_DAYS={'2026-11-10':'20:00','2026-11-11':'18:00'};
const PROMO_MOVED={'2026-11-11':'20:00'};
const PROMO_QA={};
const PROMO_MIN=60;
const rk2On=()=>{const[y,m,d]=PROMO_RK2_LAST;return Date.now()<new Date(y,m-1,d+1).getTime();};
const WDN=['вс','пн','вт','ср','чт','пт','сб'];
const mskDay=t=>new Date(t+3*36e5).toISOString().slice(0,10);
const startOf=(day,hm)=>{const[y,mo,d]=day.split('-').map(Number),[hh,mm]=hm.split(':').map(Number);return Date.UTC(y,mo-1,d,hh,mm)-3*36e5;};
function next(now){now=now||Date.now();const today=mskDay(now),tomorrow=mskDay(now+864e5);
const d=Object.keys(PROMO_DAYS).sort().find(k=>startOf(k,PROMO_DAYS[k])+PROMO_MIN*6e4>now);if(!d)return null;
const start=startOf(d,PROMO_DAYS[d]),[y,mo,dd]=d.split('-').map(Number),wd=new Date(Date.UTC(y,mo-1,dd)).getUTCDay();
return{day:d,time:PROMO_DAYS[d],start,live:now>=start,moved:PROMO_MOVED[d]||'',qa:!!PROMO_QA[d],
rel:d===today?'сегодня':d===tomorrow?'завтра':WDN[wd]+' '+String(dd).padStart(2,'0')+'.'+String(mo).padStart(2,'0')};}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function cardHTML(){
if(!ready)return'';
const rk=rk2On(),n=next(),tm=n?n.time:'20:00';
if(!n)return'';
const pill=n?(n.live?'<i aria-hidden="true"></i>Идёт':(n.rel==='сегодня'?'<i aria-hidden="true"></i>':'')+cap(n.rel)):'Бесплатно';
const when=n?`<p class="pmn-m">${n.live?'Эфир идёт · ':cap(n.rel)+' в '}<b>${n.live?'подключайся':tm}</b>${n.live?'':' по МСК'}</p>${n.moved&&!n.live?`<p class="pmn-mv">Перенос с ${n.moved}</p>`:''}`
:`<p class="pmn-m">В <b>${tm}</b> по МСК</p>`;
const btn=(k,t,l)=>`<a class="pmn-b" href="${attr(botUrl('site'))}" data-promo="${k}" aria-label="${l}">${t}</a>`;
if(rk&&n&&n.qa)return`<section class="pmn" data-promo-card aria-labelledby="pmH">
     <span class="pmn-pill">${n.live?'<i aria-hidden="true"></i>Идёт':'Бесплатно'}</span><span class="pmn-moon" aria-hidden="true"></span>
     <h2 class="pmn-t" id="pmH">РК2<span>${n.rel==='завтра'?'завтра?':'скоро?'}</span></h2>
     <p class="pmn-s">Консультация и ответы на&nbsp;вопросы</p>
     <p class="pmn-m">Разберём то, что непонятно <b>тебе</b></p><div class="pmn-sp"></div>
     ${btn('rk2','Задать вопрос →','Записаться на консультацию по РК2')}</section>`;
return rk?`<section class="pmn" data-promo-card aria-labelledby="pmH">
     <span class="pmn-pill">${pill}</span><span class="pmn-moon" aria-hidden="true"></span>
     <h2 class="pmn-t" id="pmH">РК2<span>завтра?</span></h2>
     <p class="pmn-s">Бесплатный разбор в эфире</p>
     ${when}<div class="pmn-sp"></div>
     ${btn('rk2','Я приду →','Записаться на разбор РК2')}</section>`
:`<section class="pmn dz" data-promo-card aria-labelledby="pmH">
     <span class="pmn-pill">Бесплатно</span><span class="pmn-moon" aria-hidden="true"></span>
     <h2 class="pmn-t" id="pmH">ДЗ 2–3<span>не идёт?</span></h2>
     <p class="pmn-s">Бесплатный разбор в эфире</p>
     ${when}<div class="pmn-sp"></div>
     ${btn('dz','Записаться →','Записаться на разбор ДЗ')}</section>`;
}
document.addEventListener('click',ev=>{
const t=ev.target.closest&&ev.target.closest('[data-promo]');if(!t)return;
try{window.TRACK&&TRACK('promo',{mode:t.getAttribute('data-promo')});}catch(e){}
});
function paintBar(r){const el=document.getElementById('liveBar');if(!el)return;
const n=next(),show=ready&&n&&n.rel==='сегодня'&&r&&r.s!=='home'&&r.s!=='live';
el.hidden=!show;if(!show){el.innerHTML='';return;}
if(n.qa){el.innerHTML=`<div class="lb-in"><span class="lb-dot" aria-hidden="true"></span><span class="lb-t"><b>${n.live?'Консультация идёт':'Консультация по РК2'}</b> — ответы на вопросы, бесплатно</span>
      <a class="lb-go" href="${attr(botUrl('bar'))}" data-promo="bar">${n.live?'Подключиться →':'Задать вопрос →'}</a></div>`;return;}
el.innerHTML=`<div class="lb-in"><span class="lb-dot" aria-hidden="true"></span><span class="lb-t">${n.live?'<b>Эфир идёт</b> — бесплатный разбор РК2':`<b>Сегодня в ${n.time} МСК</b> — бесплатный эфир по РК2${n.moved?` (перенесли с ${n.moved})`:''}`}</span>
      <a class="lb-go" href="${attr(botUrl('bar'))}" data-promo="bar">${n.live?'Подключиться →':'Записаться →'}</a></div>`;}
const askUrl=()=>'#/ask';
const askHTML=(src,title,sub)=>ready?`<aside class="askb" aria-label="Задать вопрос"><div class="askb-t"><b>${title||'Остался вопрос?'}</b><span>${sub||'Отвечу лично, прямо здесь. Можно с фото чертежа.'}</span></div>
    <a class="askb-go" href="${attr(askUrl(src))}" data-promo="ask-${attr(src||'site')}">Задать вопрос →</a></aside>`:'';
return{cardHTML,rk2On,botUrl,ready:()=>ready,paintBar,next,askUrl,askHTML};
})();
const A2HS=(function(){
let BIP=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;paint();});
window.addEventListener('appinstalled',()=>{BIP=null;ST.set('a2hs_done',1);paint();try{FX.note('Готово! Начерт — на главном экране');}catch(e){}});
const ua=navigator.userAgent||'';
function env(){
const ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const android=/Android|OpenHarmony|HarmonyOS/i.test(ua);
const standalone=!!(navigator.standalone||(window.matchMedia&&['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(m=>matchMedia('(display-mode: '+m+')').matches)));
const tg=typeof window.TelegramWebviewProxy!=='undefined'||typeof window.TelegramWebviewProxyProto!=='undefined'||/Telegram/i.test(ua);
const inapp=!tg&&(/FBAN|FBAV|Instagram|VKAndroidApp|VKClient|vkclient|com\.vkontakte|MicroMessenger|OKApp|\bLine\//.test(ua)||(android&&/; wv\)/.test(ua))||(ios&&!/Safari\/|CriOS|FxiOS|EdgiOS|YaBrowser|OPiOS/.test(ua)));
const mobile=ios||android||(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<820);
const macSafari=!ios&&/Macintosh/.test(ua)&&/Version\/(1[7-9]|[2-9]\d)/.test(ua)&&/Safari\//.test(ua)&&!/Chrome|Chromium|Edg|Firefox|YaBrowser|OPR/.test(ua);
return{ios,android,standalone,tg,inapp,mobile,macSafari,bip:!!BIP};
}
const sv=(d,extra)=>`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra||''}>${d}</svg>`;
const G={
share:sv('<path d="M12 14.5V3"/><path d="m7.5 7 4.5-4.5L16.5 7"/><path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 10H16"/>'),
plus:sv('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>'),
dotsH:sv('<circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/>'),
dotsV:sv('<circle cx="12" cy="5.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.6" fill="currentColor" stroke="none"/>'),
compass:sv('<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4z"/><circle cx="12" cy="12" r=".9" fill="currentColor" stroke="none"/>'),
burger:sv('<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>'),
phone:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 8.5v6M9 11.5h6"/><path d="M10.5 18.5h3"/></svg>'
};
const K=(g,t)=>`<span class="ai-k">${g?G[g]:''}${t?`<span>${t}</span>`:''}</span>`;
const step=(main,more)=>`<li><div><p>${main}</p>${more?`<small>${more}</small>`:''}</div></li>`;
const hero=(t,s,cls)=>`<div class="ai-hero ${cls||''}"><span class="ai-ic" aria-hidden="true"></span><div><b>${t}</b><span>${s}</span></div></div>`;
const installURL=()=>location.href.split('#')[0]+'#/install';
function content(e){
const W=e.ios?'Safari':'браузере';
if(e.tg)return{
head:hero(e.ios?'Сначала откроем в Safari':'Сначала откроем в браузере','Telegram не умеет добавлять сайты на главный экран — это делает '+(e.ios?'Safari':'браузер телефона')+'. Займёт полминуты.','ai-tg'),
steps:e.ios?[
step(`Нажми ${K('dotsH')} в правом верхнем углу`,'Это меню встроенного браузера Telegram — рядом с адресом сайта.'),
step('Выбери «Открыть в Safari»','Сайт откроется в Safari.'),
step('В Safari сразу появится подсказка, что нажать дальше','Ещё три нажатия — и Начерт на экране «Домой».')
]:[
step(`Нажми ${K('dotsV')} в правом верхнем углу`,'Это меню встроенного браузера Telegram — рядом с адресом сайта.'),
step('Выбери «Открыть в…» и подтверди','Telegram переспросит, открыть ли ссылку в браузере, — нажми «Открыть». Сайт откроется в браузере телефона: Chrome, Яндекс или другом.'),
step('В браузере сразу появится подсказка, что нажать дальше','Ещё пара нажатий — и Начерт на главном экране.')
],
copy:'Не получается? Скопируй ссылку и вставь её в адресную строку '+(e.ios?'Safari':'браузера')+'.'
};
if(e.inapp)return{
head:hero(e.ios?'Сначала откроем в Safari':'Сначала откроем в браузере','Сайт открыт внутри приложения — отсюда на главный экран не добавить.'),
steps:[
step(`Нажми ${K(e.ios?'dotsH':'dotsV')} или ${K('compass')} в углу экрана`,'Обычно вверху справа или внизу.'),
step(`Выбери «Открыть в ${e.ios?'Safari':'браузере'}»`,'Там сразу появится подсказка, что нажать дальше.')
],
copy:'Нет такого пункта? Скопируй ссылку и вставь её в '+W+'.'
};
if(e.ios)return{
head:hero('Начерт на экране «Домой»','Значок рядом с приложениями: открывается в один тап, на весь экран, без вкладок и поиска ссылки в чатах.'),
steps:[
step(`Нажми ${K('share','Поделиться')}`,`Нет такой кнопки? Нажми ${K('dotsH')} рядом с адресной строкой, а там — «Поделиться».`),
step(`Пролистай вниз и выбери ${K('plus','На экран «Домой»')}`,'Он ниже ряда с контактами и приложениями.'),
step('Нажми «Добавить» вверху справа','Переключатель «Открыть как веб-приложение», если он есть, оставь включённым.')
],
tip:'Нет пункта «На экран „Домой“»? Пролистай список до конца. Если нет и там — сайт открыт внутри другого приложения: открой его в Safari и повтори.'
};
if(e.android)return{
head:hero('Начерт на главном экране','Значок рядом с приложениями: открывается в один тап, на весь экран, без вкладок и поиска ссылки в чатах.'),
steps:[
step(`Открой меню браузера ${K('dotsV')}`,`Обычно вверху справа, у некоторых — внизу. В Samsung Internet — ${K('burger')} внизу справа.`),
step('Выбери «Установить приложение» или «Добавить на главный экран»','В других браузерах пункт может называться «Добавить ярлык», «Добавить на домашний экран» или «Добавить страницу на» → «Главный экран».'),
step('Подтверди: «Установить» или «Добавить»','Значок появится на главном экране, иногда — сначала в списке всех приложений.')
],
tip:'Нет такого пункта в меню? Значит, сайт открыт внутри другого приложения — выбери «Открыть в Chrome» или «Открыть в браузере» и повтори.'
};
if(e.macSafari)return{
head:hero('Начерт в Dock','Отдельное окно без вкладок — как обычное приложение на Mac.'),
steps:[step('В строке меню выбери «Файл» → «Добавить в Dock»'),step('Нажми «Добавить»','Значок Начерта появится в Dock и в Launchpad.')]
};
return{
head:hero('Начерт на телефоне','Удобнее всего — значком на главном экране телефона. Наведи камеру на код: Начерт откроется и подскажет, что нажать.'),
qr:true
};
}
let SH=null;
function open(o){
o=o||{};const e=env();
if(e.standalone){FX.note('Начерт уже открыт как приложение');return;}
const c=content(e),items=[];
if(e.bip&&!e.tg&&!e.inapp){
items.push({icon:G.phone,label:e.mobile?'Установить на главный экран':'Установить на компьютер',sub:'Откроется окно — нажми «Установить»',c:'#1668dc',fn:()=>{prompt();}});
SH=FX.sheet({title:'На главный экран',back:o.back,cancel:'Не сейчас',head:hero(e.mobile?'Начерт на главном экране':'Начерт как приложение',e.mobile?'Значок рядом с приложениями: открывается в один тап, на весь экран, без вкладок и поиска ссылки в чатах.':'Отдельное окно без вкладок, значок на панели задач и в меню «Пуск».'),items,onClose:done});
return;
}
if(c.copy||c.qr)items.push({icon:LOGO.link,label:'Скопировать ссылку',sub:installURL().replace(/^https?:\/\//,''),c:'#5d6577',fn:()=>{FX.copy(installURL(),'Ссылка скопирована — вставь её в '+(e.ios?'Safari':'браузер'));return true;}});
let restore=null;
if((e.tg||e.inapp)&&!/^#\/install\b/.test(location.hash)){restore=location.hash||'#/';try{history.replaceState(history.state,'','#/install');}catch(_){}}
const body=(c.steps?`<ol class="ai-steps">${c.steps.join('')}</ol>`:'')
+(c.qr?`<div class="fxs-qr ai-qr">${QR.svg(installURL(),220)}</div>`:'')
+(c.tip?`<p class="ai-tip">${c.tip}</p>`:'')+(c.copy?`<p class="ai-tip">${c.copy}</p>`:'');
SH=FX.sheet({title:'На главный экран',back:o.back,cancel:'Понятно',head:c.head,body,items,onClose:()=>{if(restore!=null){try{history.replaceState(history.state,'',restore);}catch(_){}}done();}});
}
function done(){SH=null;if(/^#\/install\b/.test(location.hash)){try{history.replaceState(history.state,'','#/');if(typeof CURH!=='undefined')CURH='#/';}catch(_){}}}
function prompt(){
if(!BIP){open();return;}
const ev=BIP;BIP=null;
try{ev.prompt();ev.userChoice.then(r=>{if(r&&r.outcome==='accepted'){ST.set('a2hs_done',1);}paint();}).catch(()=>{});}catch(_){open();}
if(SH){try{SH.close();}catch(_){}}
}
function showCard(){const e=env();if(e.standalone||ST.get('a2hs_done',0))return false;
const h=+ST.get('a2hs_hide',0);if(h&&Date.now()-h<14*864e5)return false;
return e.mobile||e.bip;}
function cardHTML(){
if(!showCard())return'';
const e=env();
return`<div class="ai-card" data-a2hs-card><span class="ai-ic" aria-hidden="true"></span><div class="ai-ct"><div><b>${e.ios?'Начерт на экране «Домой»':'Начерт на главном экране'}</b><span>Открывай в один тап, как приложение — без поиска ссылки в чатах</span></div><button type="button" class="ai-cb" data-a2hs>${G.plus}<span>${e.bip&&!e.tg?'Установить':'Добавить'}</span></button></div><button type="button" class="ai-cx" data-a2hs-hide aria-label="Скрыть">${sv('<path d="M6 6l12 12M18 6 6 18"/>')}</button></div>`;
}
function paint(){document.querySelectorAll('[data-a2hs-card]').forEach(c=>{if(!showCard()){c.remove();return;}const b=c.querySelector('[data-a2hs] span');if(b)b.textContent=BIP&&!env().tg?'Установить':'Добавить';});}
document.addEventListener('click',ev=>{
const x=ev.target.closest&&ev.target.closest('[data-a2hs-hide]');
if(x){ST.set('a2hs_hide',Date.now());const c=x.closest('[data-a2hs-card]');if(c){c.classList.add('out');setTimeout(()=>c.remove(),260);}FX.note('Скрыли. Добавить можно в меню «Поделиться»');return;}
const b=ev.target.closest&&ev.target.closest('[data-a2hs]');if(!b)return;ev.preventDefault();FX.buzz(8);
const e=env();if(e.bip&&!e.tg&&!e.inapp)prompt();else open({back:b});
});
function shareItem(back){const e=env();if(e.standalone)return null;
return{icon:G.phone,label:e.mobile||e.bip?'На главный экран':'На главный экран телефона',sub:'Открывать в один тап, как приложение',c:'#1668dc',fn:()=>{setTimeout(()=>open({back}),220);}};}
return{env,open,cardHTML,shareItem,prompt};
})();
window.A2HS=A2HS;
function changesHTML(owner){return(window.CHANGES||[]).filter(c=>!c.rel||FLAGS.on(c.rel)).map(c=>`<div class="ch-v"><div class="ch-h"><b>${c.v}</b><span>${c.d}</span></div><ul>${c.items.map(x=>'<li>'+x+'</li>').join('')}</ul>${owner&&c.hidden?c.hidden.map(h=>`<div class="ch-hid"><em>на проверке${FLAGS.on(h.flag)?' · включено':''}</em>${h.t}</div>`).join(''):''}</div>`).join('');}
const BOOKS={
tb:{k:'Учебник',t:'Начертательная геометрия',a:'Жирных Б.Г., Серёгин В.И., Шарикян Ю.Э.',p:'М.: Изд-во МГТУ им. Н.Э. Баумана, 2015',c:'#3f74b8',
used:'теория — точка, прямая, плоскость, способы преобразования чертежа, позиционные и метрические задачи, поверхности. На сайте изложена своими словами, с собственными чертежами.'},
wb:{k:'Рабочая тетрадь',t:'Начертательная геометрия. Рабочая тетрадь',a:'Жирных Б.Г., Новоселова Л.В.',p:'М.: Изд-во МГТУ им. Н.Э. Баумана',c:'#3a7a55',
used:'условия задач и исходные данные. Решения, пошаговые построения и пояснения подготовлены для сайта.'},
mu:{k:'Методические указания',t:'Выполнение домашних заданий по начертательной геометрии',a:'Камзолов Е.П., Покровская М.В., Добровольская Н.А.',p:'М.: МВТУ им. Н.Э. Баумана, 1986',c:'#b45309',
used:'состав домашних заданий и требования к их выполнению и оформлению.'}
};
const BKI={find:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
lib:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V6l8-3 8 3v13"/><path d="M8 19v-8M12 19v-8M16 19v-8M3 21h18"/></svg>',
cite:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>'};
FX.book=function(id,back){const b=BOOKS[id];if(!b)return;
const q=encodeURIComponent(b.a.split(',')[0].split(' ')[0]+' '+b.t),cite=b.a+' '+b.t+'. — '+b.p+'.';
return FX.sheet({title:b.t,back,head:`<div class="bk-card"><div class="bk-cv" style="--bk:${b.c}">${escH(b.k.replace('Методические','Метод.'))}</div><div class="bk-tx"><div class="bk-k">${b.k}</div><b>${escH(b.t)}</b><span>${escH(b.a)}</span><span>${escH(b.p)}</span></div></div>
    <div class="bk-used"><b>Что взято на сайт:</b> ${b.used}</div>`,
items:[{icon:BKI.lib,label:'Национальная электронная библиотека',sub:'поиск книги на rusneb.ru',c:'#3f74b8',fn:()=>{window.open('https://rusneb.ru/search/?q='+q,'_blank','noopener');}},
{icon:BKI.lib,label:'Библиотека МГТУ им. Н.Э. Баумана',sub:'library.bmstu.ru — электронный каталог',c:'#3f74b8',fn:()=>{window.open('https://library.bmstu.ru/','_blank','noopener');}},
{icon:BKI.find,label:'Найти в интернете',sub:'поиск по названию и авторам',c:'#0e7490',fn:()=>{window.open('https://yandex.ru/search/?text='+q,'_blank','noopener');}},
{icon:BKI.cite,label:'Скопировать для списка литературы',sub:cite.slice(0,60)+'…',c:'#5d6577',fn:()=>{FX.copy(cite,'Скопировано — вставь в список литературы');}}]});};
try{const fv=document.getElementById('footVer');if(fv&&window.CHANGES)fv.textContent='Версия '+CHANGES.filter(c=>!c.rel||FLAGS.on(c.rel))[0].v+' · что нового';}catch(e){}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href="#/"]');if(a&&window.SEARCH&&SEARCH.clearKeep)SEARCH.clearKeep();},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-book]');if(!b)return;e.preventDefault();FX.book(b.dataset.book,b);});
FX.svgPng=function(svg,cap,sub){
return new Promise((res,rej)=>{try{
const vb=svg.viewBox&&svg.viewBox.baseVal;if(!vb||!vb.width)return rej();
const k=Math.max(2,Math.min(4,1400/vb.width)),W=Math.round(vb.width*k),H=Math.round(vb.height*k);
const c=svg.cloneNode(true);c.removeAttribute('style');c.setAttribute('width',W);c.setAttribute('height',H);c.setAttribute('xmlns','http://www.w3.org/2000/svg');
const css='text.lbl{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:11.5px;fill:#111827;font-weight:600;paint-order:stroke;stroke:#fff;stroke-width:3.4px;stroke-linejoin:round}text.lbl.pt{font-size:12px}text.lbl.a,text.lbl.dim,text.lbl.note{fill:#1f3fbf}text.lbl.r,text.lbl.ang{fill:#b93a10}text.lbl.g{fill:#0d7a3e}text.lbl.s,text.lbl.note{font-size:10.5px}text.lbl.s{fill:#5b6473}';
const st=document.createElementNS('http://www.w3.org/2000/svg','style');st.textContent=css;c.insertBefore(st,c.firstChild);
const src=new XMLSerializer().serializeToString(c);
const im=new Image();im.onload=()=>{try{
const M=Math.round(28*k/2.4),HT=cap?Math.round(54*k/2.4):0,HB=Math.round(40*k/2.4),cw=W+M*2,ch=H+HT+HB+M;
const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const g=cv.getContext('2d');
g.fillStyle='#fbfcff';g.fillRect(0,0,cw,ch);
const fs=Math.round(17*k/2.4);
if(cap){g.fillStyle='#0f1420';g.font='700 '+fs+'px Geologica,Golos Text,system-ui,sans-serif';g.textBaseline='middle';g.fillText(String(cap).replace(/<[^>]+>/g,'').slice(0,90),M,HT/2+M/3);
if(sub){g.fillStyle='#5d6577';g.font='500 '+Math.round(fs*.78)+'px Golos Text,system-ui,sans-serif';g.fillText(String(sub).replace(/<[^>]+>/g,'').slice(0,110),M,HT/2+M/3+fs);}}
g.drawImage(im,M,HT+M/2,W,H);
g.fillStyle='#2340c8';g.fillRect(M,ch-HB+4,Math.round(6*k/2.4),Math.round(6*k/2.4)*3);
g.fillStyle='#2340c8';g.font='700 '+Math.round(fs*.82)+'px Geologica,system-ui,sans-serif';g.textBaseline='middle';g.fillText('Начерт',M+Math.round(14*k/2.4),ch-HB/2);
g.fillStyle='#8b93a5';g.font='500 '+Math.round(fs*.7)+'px IBM Plex Mono,monospace';g.textAlign='right';g.fillText((location.host||'')+' · разбор по шагам',cw-M,ch-HB/2);
cv.toBlob(b=>b?res(b):rej(),'image/png');}catch(e){rej(e);}};
im.onerror=rej;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);
}catch(e){rej(e);}});
};
FX.share=function(title,url){return FX.shareMenu({title,url});};
document.addEventListener('click',e=>{const b=e.target.closest('#shareBtn');if(!b)return;
const svg=document.querySelector('#view .pl-paper svg.dwg');
FX.shareMenu({title:document.title,back:b,png:svg?()=>FX.svgPng(svg,document.title.replace(/ · Начерт$/,''),''):null});});
FX.note=function(m){try{let n=document.getElementById('fxNote');if(!n){n=document.createElement('div');n.id='fxNote';n.className='fxnote';n.setAttribute('role','status');n.setAttribute('aria-live','polite');document.body.appendChild(n);}
n.textContent=m;n.classList.remove('on');void n.offsetWidth;n.classList.add('on');clearTimeout(n._t);n._t=setTimeout(()=>n.classList.remove('on'),2200);}catch(e){}};
const ODO=(function(){
const H=1.15,BASE=10,N=60,RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const STRIP='<span class="odo-s" aria-hidden="true">'+Array.from({length:N},(_,i)=>'<b>'+(i%10)+'</b>').join('')+'</span>';
const pos=(d,p,ms)=>{const s=d.firstChild;s.style.transition=ms&&!RM?'transform '+ms+'ms cubic-bezier(.16,.84,.18,1)':'none';s.style.transform='translateY('+(-p*H)+'em)';};
function build(el,txt){const w=el.querySelector('.odo-win');w.innerHTML=[...txt].map(c=>/\d/.test(c)?'<span class="odo-d">'+STRIP+'</span>':'<i class="odo-sep"></i>').join('');
w.dataset.fmt=txt.replace(/\d/g,'0');el._p=[...w.querySelectorAll('.odo-d')].map(d=>{pos(d,BASE,0);return BASE;});}
function roll(el,txt,intro){const ds=[...el.querySelectorAll('.odo-d')],dg=[...txt].filter(c=>/\d/.test(c)).map(Number),k=ds.length;
ds.forEach((d,i)=>{let p=el._p[i];if(p>=BASE+10){p=BASE+p%10;pos(d,p,0);}
let t=p-p%10+dg[i];if(t<p)t+=10;if(intro)t+=10*Math.round(3*(i+1)/k);
if(t===p)return;const ms=intro?1100+i*150:700+Math.min(3,(t-p))*120;
void d.offsetWidth;d.classList.add('mv');pos(d,t,ms);el._p[i]=t;
clearTimeout(d._t);d._t=setTimeout(()=>{d.classList.remove('mv');const q=BASE+t%10;pos(d,q,0);el._p[i]=q;},ms+40);});}
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);el._seen=true;if(el._want)requestAnimationFrame(()=>roll(el,el._want,true));}),{threshold:.6}):null;
function set(el,n,label){const txt=Math.round(n).toLocaleString('ru-RU').replace(/\s/g,' '),w=el.querySelector('.odo-win'),fresh=w.dataset.fmt!==txt.replace(/\d/g,'0');
el.setAttribute('aria-label',txt+' '+(label||''));if(fresh)build(el,txt);
if(el._want===txt&&!fresh)return;el._want=txt;
if(!el._seen){if(io&&!RM){io.observe(el);return;}el._seen=true;}
roll(el,txt,fresh&&!RM&&!io);}
return{html:()=>'<div class="odo" data-odo role="img" aria-label="просмотры"><div class="odo-win"></div></div>',set};
})();
const METRIKA_ID=113262916;
let VIEWS=null,VIEWS_ASK=false,VIEWS_LIVE=false,VIEWS_FRESH=false,VIEWS_AT=0;
try{localStorage.removeItem('nch2_views');const c=JSON.parse(localStorage.getItem('nch2_vw')||'null');if(c&&c.n>=50){VIEWS=c.n;VIEWS_LIVE=Date.now()-c.t<60e3;}}catch(e){}
FX.viewsHTML=function(cls){return`<div class="vc ${cls||''}${VIEWS==null?' wait':''}" data-views ${VIEWS==null?'':'data-done="1"'} title="Просмотры: Яндекс Метрика и GoatCounter, без двойного счёта"><span class="vc-dot" aria-hidden="true"></span><b class="vc-n">${VIEWS==null?'':VIEWS.toLocaleString('ru-RU')}</b><span class="vc-l">${VIEWS==null?'просмотров':plural(VIEWS,'просмотр','просмотра','просмотров')}</span></div>`;};
function paintViews(){
const els=document.querySelectorAll('[data-views]');
if(VIEWS==null){els.forEach(el=>{el.hidden=true;});return;}
document.querySelectorAll('[data-odo]').forEach(el=>{const b=el.closest('.ownc-v,.hab-v');if(b)b.hidden=false;ODO.set(el,VIEWS,plural(VIEWS,'просмотр','просмотра','просмотров'));});
const txt=VIEWS.toLocaleString('ru-RU'),lab=plural(VIEWS,'просмотр','просмотра','просмотров');
els.forEach(el=>{const b=el.querySelector('.vc-n'),l=el.querySelector('.vc-l');el.hidden=false;el.classList.remove('wait');el.dataset.done=1;
if(b.textContent!==txt)b.textContent=txt;if(l.textContent!==lab)l.textContent=lab;});
}
window.GC_COUNT=c=>c?fetch('https://'+c+'.goatcounter.com/counter/TOTAL.json?start=2026-01-01',{credentials:'omit',cache:'no-store'})
.then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{const t=String(j.count==null?'':j.count).replace(/\D/g,'');if(!t)throw'нет числа';return+t;}):Promise.reject('выключен');
function fetchViews(){
const today=new Date(Date.now()+3*3600e3).toISOString().slice(0,10);
const yest=new Date(Date.now()+3*3600e3-864e5).toISOString().slice(0,10);
const file=fetch('../views.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
const gc=c=>GC_COUNT(c).catch(()=>null);
return file.then(f=>{const from=f.day&&f.day<today&&f.day>=yest?f.day:today;
const ym=fetch('https://api-metrika.yandex.net/stat/v1/data?ids='+METRIKA_ID+'&metrics=ym:s:pageviews&dimensions=ym:s:date&date1='+from+'&date2='+today+'&accuracy=full',{credentials:'omit',cache:'no-store'})
.then(r=>r.ok?r.json():Promise.reject()).then(j=>{const o={};(j.data||[]).forEach(row=>{const n=Math.round(+row.metrics[0]);if(Number.isFinite(n))o[row.dimensions[0].name]=n;});return o;}).catch(()=>({}));
return Promise.all([f,ym,gc(window.GC_CODE),gc(window.GC_OK_CODE)]);}).then(([f,y,all,ok])=>{
let n=Math.round(+(f.pageviews||0));
if(f.base&&f.day){const v=x=>Math.max(x.ym||0,x.c||0)+(x.r||0),p=f.gc||{},days={};
const cell=d=>days[d]=days[d]||Object.assign({ym:null,c:0,r:0},(f.days||{})[d]);
Object.entries(y).forEach(([d,k])=>{if(d>f.base.upto){const t=cell(d);t.ym=Math.max(t.ym||0,k);}});
const dAll=all!=null&&p.all!=null&&all>=p.all?all-p.all:0,okOn=ok!=null&&p.ok!=null&&ok>=p.ok;
if(dAll||okOn){const t=cell(f.day<today&&f.day>=yest?f.day:today);
if(okOn){const dOk=ok-p.ok;t.c+=dOk;t.r+=Math.max(0,dAll-dOk);}else t.c+=dAll;}
Object.entries(days).forEach(([d,t])=>{n+=v(t)-v(Object.assign({ym:null,c:0,r:0},(f.days||{})[d]));});}
return n>=50?n:Promise.reject();});}
window.VIEWS_PROBE=()=>fetch('https://api-metrika.yandex.net/stat/v1/data?ids='+METRIKA_ID+'&metrics=ym:s:pageviews,ym:s:visits&date1=2024-01-01&date2=today&accuracy=full',{credentials:'omit',cache:'no-store'})
.then(r=>r.ok?r.json().then(j=>'просмотров '+Math.round(j.totals[0])+', визитов '+Math.round(j.totals[1])+' · '+new Date().toLocaleTimeString('ru-RU')):'ошибка '+r.status+(r.status===403?' — статистика счётчика закрыта':''))
.catch(e=>'нет ответа: '+(e&&e.message||e));
FX.loadViews=function(force){
if(VIEWS!=null)paintViews();
if((VIEWS_LIVE&&!force)||VIEWS_ASK||Date.now()-VIEWS_AT<15e3)return;VIEWS_ASK=true;VIEWS_AT=Date.now();
const old=VIEWS;
fetchViews().then(n=>{VIEWS=VIEWS_FRESH?Math.max(n,old||0):n;VIEWS_FRESH=VIEWS_LIVE=true;try{localStorage.setItem('nch2_vw',JSON.stringify({n:VIEWS,t:Date.now()}));}catch(e){}if(VIEWS!==old)paintViews();})
.catch(()=>{if(VIEWS==null)paintViews();}).then(()=>{VIEWS_ASK=false;});
};
const viewsTick=()=>{try{if(document.visibilityState==='visible'&&document.querySelector('[data-views],[data-odo]'))FX.loadViews(true);}catch(e){}};
setInterval(()=>{try{if(document.visibilityState==='visible'&&document.querySelector('[data-odo]'))FX.loadViews(true);}catch(e){}},20e3);
setInterval(viewsTick,15e3);
document.addEventListener('visibilitychange',viewsTick);window.addEventListener('pageshow',viewsTick);window.addEventListener('focus',viewsTick);window.addEventListener('online',viewsTick);
function tnumHTML(cls){const all=WB3.tasks.map(t=>t.n).filter(n=>typeof n==='number'),mx=Math.max(...all);
return`<form class="tnum ${cls||''}" data-tnum novalidate><label for="tn_${cls||'x'}"><b>Задача из тетради</b></label>
   <div class="tnum-f"><span class="tnum-no" aria-hidden="true">№</span><input id="tn_${cls||'x'}" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" placeholder="1–${mx}" aria-label="Номер задачи"><button type="submit" class="btn pri">Открыть →</button></div></form>`;}
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('[data-tnum]');if(!f)return;e.preventDefault();
const i=f.querySelector('input'),n=parseInt((i.value||'').replace(/\D/g,''),10);
if(n&&WB3.get(n)){FX.buzz(8);nav(H('ng','tasks',n));return;}
FX.buzz('error');i.classList.remove('bad');void i.offsetWidth;i.classList.add('bad');
FX.note(i.value?'Задачи №'+i.value+' нет: в тетради 1–'+Math.max(...WB3.tasks.map(t=>+t.n||0)):'Впиши номер задачи');i.focus();});
document.addEventListener('input',e=>{const i=e.target;if(i&&i.closest&&i.closest('[data-tnum]')){i.value=i.value.replace(/\D/g,'').slice(0,2);i.classList.remove('bad');}});
const SITE_TITLE='Начерт — начертательная и инженерная графика по шагам';
document.addEventListener('click',e=>{const b=e.target.closest('[data-sharesite]');if(!b)return;e.preventDefault();
FX.shareMenu({title:SITE_TITLE,url:location.href.split('#')[0],back:b,text:'Вся начертательная геометрия по шагам: тетрадь, РК, ДЗ'});});
let DAYC=null;
function taskOfDay(){
const d=new Date(),k=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
if(DAYC&&DAYC.k===k)return DAYC;if(!window.DAYTOPIC)return null;
const i=k%DAYTOPIC.parts.length,p=DAYTOPIC.parts[i];DAYC={k,i,t:{n:'день'},P:p,n:p.steps.length};return DAYC;}
function dayFrame(D,s){return DRAW.svg(PLAYER.scene(D.P,s));}
function dayCardHTML(){
const D=taskOfDay();if(!D)return'';
const T=DAYTOPIC;
return`<section class="hday" aria-labelledby="hdayH" data-day>
    <a class="hday-pic" href="${H('ng','day',D.i)}" aria-label="Открыть тему дня">${dayFrame(D,0)}<span class="hday-cap" aria-hidden="true">Дано</span><span class="hday-live" aria-hidden="true"><i></i>строится по шагам</span></a>
    <div class="hday-t"><span class="hday-k">Тема дня</span>
      <h2 id="hdayH">Преобразование плоскости через горизонталь и фронталь</h2>
      <div class="hday-m">${T.parts.length} способов на одном треугольнике: замена плоскостей, вращение, перемещение</div>
      <div class="hday-chips">${T.parts.map((p,i)=>`<a href="${H('ng','day',i)}">${p.short}</a>`).join('')}</div>
      <div class="hday-b"><a class="btn pri" href="${H('ng','day',D.i)}">Разобрать →</a></div></div>
  </section>`;}
function dayPlay(){
const card=document.querySelector('[data-day]'),D=taskOfDay();if(!card||!D)return;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches){card.querySelector('.hday-pic').innerHTML=dayFrame(D,D.n);return;}
let s=0,vis=true,tm=0;
const pic=card.querySelector('.hday-pic'),cap=card.querySelector('.hday-cap');
const show=()=>{const old=pic.querySelector('svg');const tmp=document.createElement('div');tmp.innerHTML=dayFrame(D,s);const nw=tmp.firstElementChild;
if(old&&nw){old.replaceWith(nw);}cap.textContent=s?('Шаг '+s+' из '+D.n+(D.P.steps[s-1]&&D.P.steps[s-1].t?' · '+D.P.steps[s-1].t:'')):'Дано';
nw&&DRAWIN(nw.querySelectorAll('.g-new :is(line,path,polyline), .g-new circle'),90);};
const loop=()=>{if(!card.isConnected){clearTimeout(tm);return;}if(vis){s=s>=D.n?0:s+1;show();}tm=setTimeout(loop,s>=D.n?3200:1700);};
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;},{threshold:.35});io.observe(card);}
tm=setTimeout(loop,1400);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sharetask]');if(!b)return;const n=b.dataset.sharetask,t=WB3.get(n);if(!t)return;
const svg=b.closest('.hday')&&b.closest('.hday').querySelector('svg.dwg');
FX.shareMenu({title:'Задача дня №'+n+' — '+short(t.q,90),url:location.href.split('#')[0]+H('ng','tasks',n),back:b,file:'zadacha-'+n+'.png',png:svg?()=>FX.svgPng(svg,'Задача №'+n,short(t.q,110)):null});});
document.addEventListener('click',e=>{const t=e.target.closest('.pl-mode,.pl-part,.hw-pills a,.e3-chip,.chip[data-pre],.fxs-a');if(t)FX.buzz('tick');},true);
function guideHTML(title,steps){return`<ol class="gd" aria-label="${attr(title)}"><li class="gd-h">${title}</li>${steps.map((x,i)=>`<li class="${i?'':'on'}"><b>${i+1}</b><span>${x}</span>${i?'':'<i>начни здесь</i>'}</li>`).join('')}</ol>`;}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-scroll]');if(!b)return;e.preventDefault();const el=document.querySelector(b.dataset.scroll);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}});
function resumeTarget(){
const L=ST.get('last',null);let tgt=null;
if(L&&L.href&&/^#\//.test(L.href)){
tgt=L;
if(L.kind==='lesson'&&lessonDone(L.id)||L.kind==='task'&&L.ctx==='path'&&taskState(L.id)>0){
const nx=nextItem();if(nx)tgt={s:'ng',href:itemHref(nx),label:itemLabel(nx),sub:itemSub(nx)};}
if(/^ig/.test(L.kind||'')||L.s==='ig')tgt=null;
if(tgt&&L.kind==='iglesson'&&window.IG&&IG.lessonDone(L.id)){const nx=IG.lessons().find(x=>!IG.lessonDone(x.id));if(nx)tgt={s:'ig',href:H('ig','path',nx.id),label:'Урок '+nx.id+'. '+nx.title,sub:'Инженерная графика'};}
}
return tgt;
}
function ringSVG(pc,size){const R=40,C=2*Math.PI*R;
return`<svg class="ring" viewBox="0 0 96 96" width="${size||56}" height="${size||56}" aria-hidden="true"><circle cx="48" cy="48" r="${R}" fill="none" stroke="var(--line2)" stroke-width="9"/><circle cx="48" cy="48" r="${R}" fill="none" stroke="var(--blue)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pc/100)}" transform="rotate(-90 48 48)"/></svg>`;}
const HOME_SCOPES=[['all','Везде'],['ng','Начерт'],['ig','Инж. графика']];
function homeScope(){const s=ST.get('home_scope','all');return HOME_SCOPES.some(x=>x[0]===s)?s:'all';}
function quickHits(q,scope){
const out=[],s=String(q||'').toLowerCase().replace(/ё/g,'е').trim();if(!s)return out;
const task=n=>{const t=WB3.get(n);if(t)out.push({tag:'Тетрадь · начерт',t:'Задача №'+n+' — '+short(t.q,130),w:'Разбор по шагам',h:H('ng','tasks',n)});};
const igv=n=>{if(n>=1&&n<=30&&window.IG_VARS)out.push({tag:'ДЗ 2 · инж. графика',t:'Вариант '+n+' — построение изображений',w:'Условие, деталь в 3D и готовый лист',h:HDZ('ig2',n)});};
let m=/^(?:задач[аиу]?\s*)?№?\s*(\d{1,2})$/.exec(s);
if(m){const n=+m[1];if(scope!=='ig')task(n);if(scope!=='ng')igv(n);return out;}
m=/^(?:мой\s+)?(?:вариант|вар\.?|в)\s*№?\s*(\d{1,2})$/.exec(s);if(m){if(scope!=='ng')igv(+m[1]);return out;}
m=/^(?:дз|домашка)\s*№?\s*(\d)\s*[,.]?\s*(?:вариант|вар\.?|в\.?)?\s*№?\s*(\d{1,2})$/.exec(s);
if(m&&window.DZR){[['ng','ДЗ · начерт'],['ig','ДЗ · инж. графика']].forEach(([c,tag])=>{const d=DZR.get(c+m[1]),n=+m[2];
if(d&&scope!==(c==='ng'?'ig':'ng')&&DZR.has(d.id,n)){out.push({tag,t:d.label+', вариант '+n+' — '+short(d.title||'',100),w:'Разбор по шагам, 3D и лист А3',h:HDZ(d.id,n)});
if(window.METHOD)out.push({tag,t:d.label+' — методичка: '+short(d.title||'',90),w:'Алгоритм твоего типа, пример, защита',h:HDZ(d.id)});}});
if(out.length)return out;}
m=/^дз\s*№?\s*(\d)\s*([абвbc]?)$/.exec(s);
if(m&&scope!=='ig'&&window.DZR){const d=DZR.get('ng'+m[1]);if(d)out.push({tag:'ДЗ · начерт',t:'ДЗ №'+d.num+' — '+short(d.title||'',110),w:window.METHOD?'Методичка: алгоритм, пример, разбор своего варианта':'Любой вариант по шагам, методика, лист',h:HDZ(d.id)});}
if(m&&scope!=='ng'&&window.DZR){const d=DZR.get('ig'+m[1]);if(d)out.push({tag:'ДЗ · инж. графика',t:(d.label||'Задание №'+d.num)+' — '+short(d.title||'',110),w:window.METHOD?'Методичка: алгоритм, проверка листа, разбор своего варианта':'Найди свой вариант: деталь в 3D и готовый лист',h:HDZ(d.id)});}
return out;}
let SURFART=null;
function surfArt(){if(SURFART)return SURFART;
const N=30,R=58,h=62,tw=1.85,pit=0.36,cp=Math.cos(pit),sp=Math.sin(pit),cx=100,cy=100,f=v=>Math.round(v*10)/10;
const P=(th,z)=>{const x=R*Math.cos(th),y=R*Math.sin(th);return[cx+x,cy-z*cp+y*sp,y*cp+z*sp];};
const L=[];[1,-1].forEach(sg=>{for(let i=0;i<N;i++){const a=2*Math.PI*i/N,A=P(a,-h),B=P(a+sg*tw,h),dz=(A[2]+B[2])/2/R;L.push({A,B,dz,sg,i});}});
L.sort((p,q)=>p.dz-q.dz);
const ell=z=>{const q=[];for(let k=0;k<=72;k++){const p=P(2*Math.PI*k/72,z);q.push(f(p[0])+','+f(p[1]));}return q.join(' ');};
const hi=L.filter(l=>l.sg===1).reduce((p,q)=>q.dz>p.dz?q:p);
SURFART=`<svg class="hc-art" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="hcGl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="100" cy="104" rx="88" ry="80" fill="url(#hcGl)"/>
    <polyline points="${ell(-h)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/>
    ${L.map((l,k)=>l===hi?'':`<line x1="${f(l.A[0])}" y1="${f(l.A[1])}" x2="${f(l.B[0])}" y2="${f(l.B[1])}" stroke="#fff" stroke-opacity="${f((0.2+0.75*(l.dz+1)/2)*100)/100}" stroke-width="${l.dz>0?1:.7}" stroke-linecap="round" pathLength="1" style="--d:${(k*0.022).toFixed(3)}s"/>`).join('')}
    <polyline points="${ell(h)}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.1"/>
    <line class="hc-g" x1="${f(hi.A[0])}" y1="${f(hi.A[1])}" x2="${f(hi.B[0])}" y2="${f(hi.B[1])}" stroke="#ffd34d" stroke-width="2.6" stroke-linecap="round" pathLength="1"/>
  </svg>`;return SURFART;}
let ROTART='',RK2ART='';
function rotCardArt(){if(ROTART)return ROTART;
const{s3,a3,m3,d3,c3,l3,u3,lp3,s2,a2,m2,u2,pp}=EPX,f=v=>Math.round(v*10)/10;
const A=[70,8,34],B=[30,22,62],C=[40,58,6],Dp=lp3(B,C,(B[2]-A[2])/(B[2]-C[2])),k=u3(s3(Dp,A));
const rot=(X,th)=>{const r=s3(X,A),c=Math.cos(th),sn=Math.sin(th);return a3(A,a3(a3(m3(r,c),m3(c3(k,r),sn)),m3(k,d3(k,r)*(1-c))));};
const r=s3(B,a3(A,m3(k,d3(s3(B,A),k)))),t=m3(u3([r[0],r[1],0]),l3(r)),TH=Math.atan2(d3(k,c3(r,t)),d3(r,t));
const w=u3([k[1],-k[0],0]),E=u3(a3(a3(m3(k,-.55),m3(w,.75)),[0,0,.55])),R=u3(c3([0,0,1],E)),U=c3(E,R),P=X=>{const q=s3(X,A);return[100+d3(q,R)*1.5,112-d3(q,U)*1.5];};
const pt=p=>f(p[0])+','+f(p[1]),tri=th=>[A,rot(B,th),rot(C,th)].map(X=>pt(P(X))).join(' ');
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,seq=[];
for(let i=0;i<=24;i++)seq.push(ease(i/24));for(let i=0;i<14;i++)seq.push(1);for(let i=24;i>=0;i--)seq.push(ease(i/24));for(let i=0;i<10;i++)seq.push(0);
const vals=seq.map(x=>tri(TH*x)).join(';'),bx=seq.map(x=>f(P(rot(B,TH*x))[0])).join(';'),by=seq.map(x=>f(P(rot(B,TH*x))[1])).join(';');
const pl=[[-12,-6,0],[118,-6,0],[118,80,0],[-12,80,0]].map(X=>pt(P(X))).join(' ');
const arc=[];for(let i=0;i<=30;i++)arc.push(pt(P(rot(B,TH*i/30))));
const ax0=P(lp3(A,Dp,-.5)),ax1=P(lp3(A,Dp,1.8)),Bf=P(rot(B,TH));
const all=[ax0,ax1,[ax1[0]+30,ax1[1]-12]];seq.forEach(x=>[A,rot(B,TH*x),rot(C,TH*x)].forEach(X=>all.push(P(X))));[[-12,-6,0],[118,-6,0],[118,80,0],[-12,80,0]].forEach(X=>all.push(P(X)));
const x0=Math.min(...all.map(p=>p[0]))-6,x1=Math.max(...all.map(p=>p[0]))+6,y0=Math.min(...all.map(p=>p[1]))-6,y1=Math.max(...all.map(p=>p[1]))+6;
ROTART=`<svg class="hc-art hc-rart" viewBox="${f(x0)} ${f(y0)} ${f(x1-x0)} ${f(y1-y0)}" aria-hidden="true"><defs><radialGradient id="rcGl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="${f((x0+x1)/2)}" cy="${f((y0+y1)/2)}" rx="${f((x1-x0)/2)}" ry="${f((y1-y0)/2)}" fill="url(#rcGl)"/>
    <polygon points="${pl}" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".45" stroke-width=".9"/>
    <text x="${f(P([110,74,0])[0])}" y="${f(P([110,74,0])[1])}" fill="#fff" fill-opacity=".7" font-size="10" font-weight="700" font-family="Golos Text,system-ui,sans-serif">π₁</text>
    <polygon points="${tri(0)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".9" stroke-dasharray="3 3"/>
    <polygon points="${tri(TH)}" fill="#ffd34d" fill-opacity=".1" stroke="#ffd34d" stroke-opacity=".45" stroke-width=".9"/>
    <polyline points="${arc.join(' ')}" fill="none" stroke="#ffb067" stroke-width="1.4" stroke-linecap="round" pathLength="1" class="hc-dash"/>
    <polygon points="${tri(0)}" fill="#ffd34d" fill-opacity=".22" stroke="#fff" stroke-width="2" stroke-linejoin="round"><animate attributeName="points" dur="7s" repeatCount="indefinite" values="${vals}"/></polygon>
    <line x1="${f(ax0[0])}" y1="${f(ax0[1])}" x2="${f(ax1[0])}" y2="${f(ax1[1])}" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="12 3 2 3"/>
    <text x="${f(ax1[0]+3)}" y="${f(ax1[1]-3)}" fill="#fff" font-size="10.5" font-weight="800" font-family="Golos Text,system-ui,sans-serif">h ≡ i</text>
    <circle r="3.4" fill="#ffd34d" stroke="#fff" stroke-width="1.2"><animate attributeName="cx" dur="7s" repeatCount="indefinite" values="${bx}"/><animate attributeName="cy" dur="7s" repeatCount="indefinite" values="${by}"/></circle>
    <circle cx="${f(P(A)[0])}" cy="${f(P(A)[1])}" r="3" fill="#fff"/>
    <text x="${f(Bf[0]+5)}" y="${f(Bf[1]+11)}" fill="#ffd34d" font-size="10" font-weight="800" font-family="Golos Text,system-ui,sans-serif">B̄</text>
  </svg>`;return ROTART;}
function rk2CardArt(){if(RK2ART)return RK2ART;
const t=RK9.byId('nv'),it=t.D.it,bb=EPX.bbox(it),f=v=>Math.round(v*10)/10,n=t.steps.length;
const sc=190/Math.max(bb[2]-bb[0],bb[3]-bb[1]),ox=100-(bb[0]+bb[2])/2*sc,oy=100-(bb[1]+bb[3])/2*sc,X=p=>[f(p[0]*sc+ox),f(p[1]*sc+oy)];
const sty={main:['#fff',1.5,1],v4:['#ffd34d',1.6,1],v5:['#ffd34d',2,1],ax:['#fff',.9,.55],ax2:['#fff',.9,.75],thin:['#fff',.7,.5],aux:['#fff',.7,.5],link:['#fff',.5,.28],res:['#ffd34d',1.8,1],rot:['#fff',.9,.7]};
let g='';
const T=10,kt=st=>{const a=Math.min(.62,st/(n+1)*.62),b=a+.06;return[a,b].map(x=>x.toFixed(3));};
const draw=st=>{const[a,b]=kt(st);return`<animate attributeName="stroke-dashoffset" dur="${T}s" repeatCount="indefinite" values="1;1;0;0;0" keyTimes="0;${a};${b};.9;1"/><animate attributeName="opacity" dur="${T}s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;${a};${(+a+.005).toFixed(3)};.84;.9;1"/>`;};
const show=st=>{const[a,b]=kt(st);return`<animate attributeName="opacity" dur="${T}s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;${b};${(+b+.02).toFixed(3)};.84;.9;1"/>`;};
it.forEach(o=>{const s=sty[o.c];
if(o.k==='poly')g+=`<path opacity="0" d="M${o.ps.map(p=>X(p).join(' ')).join('L')}Z" fill="#ffd34d" fill-opacity=".16">${show(o.st)}</path>`;
if(o.k==='seg'&&s)g+=`<path opacity="0" d="M${X(o.p).join(' ')}L${X(o.q).join(' ')}" stroke="${s[0]}" stroke-opacity="${s[2]}" stroke-width="${s[1]}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1">${draw(o.st)}</path>`;
if(o.k==='circ')g+=`<circle opacity="0" cx="${X(o.o)[0]}" cy="${X(o.o)[1]}" r="${f(o.r*sc)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1">${draw(o.st)}</circle>`;
if(o.k==='pt'&&o.r!==0&&(o.c==='main'||o.c==='v5'||o.c==='res'))g+=`<circle opacity="0" cx="${X(o.p)[0]}" cy="${X(o.p)[1]}" r="2" fill="#b91c1c" stroke="${o.c==='main'?'#fff':'#ffd34d'}" stroke-width="1.1">${show(o.st)}</circle>`;});
RK2ART=`<svg class="hc-art hc-rart" viewBox="0 0 200 200" aria-hidden="true">${g}</svg>`;return RK2ART;}
let IG4ART='';
const HCFRAME=(function(){let busy=0;const mark=()=>{busy=performance.now();};
['scroll','touchmove','wheel'].forEach(e=>addEventListener(e,mark,{passive:true,capture:true}));
return(t,last)=>t-last>=33&&t-busy>180&&(!window.LOWEND||document.readyState==='complete');})();
const SXART=(function(){
const H=100,Rb=48,zc=36,r=19,Lc=84,NA=36,NZ=10,NL=18,EL=.34,ce=Math.cos(EL),se=Math.sin(EL),T=20;
const w=z=>Rb*(H-z)/H,kq=Math.hypot(1,Rb/H);
const coneF=p=>(Math.hypot(p[0],p[1])-w(p[2]))/kq,cylF=p=>Math.hypot(p[1],p[2]-zc)-r;
const L=(()=>{const v=[-.5,.45,.75],n=Math.hypot(...v);return v.map(x=>x/n);})();
const Q=[];
for(let i=0;i<NA;i++)for(let j=0;j<NZ;j++){const a0=2*Math.PI*i/NA,a1=2*Math.PI*(i+1)/NA,z0=H*j/NZ,z1=H*(j+1)/NZ,am=(a0+a1)/2,P=(a,z)=>[w(z)*Math.cos(a),w(z)*Math.sin(a),z];
Q.push({v:[P(a0,z0),P(a1,z0),P(a1,z1),P(a0,z1)],n:[Math.cos(am)*H/Math.hypot(H,Rb),Math.sin(am)*H/Math.hypot(H,Rb),Rb/Math.hypot(H,Rb)],m:'cone',cut:p=>cylF(p)<0&&Math.abs(p[0])<=Lc});}
for(let i=0;i<NA;i++){const a0=2*Math.PI*i/NA,a1=2*Math.PI*(i+1)/NA;Q.push({v:[[Rb*Math.cos(a1),Rb*Math.sin(a1),0],[Rb*Math.cos(a0),Rb*Math.sin(a0),0],[0,0,0]],n:[0,0,-1],m:'cone'});}
for(let i=0;i<NA;i++)for(let j=0;j<NL;j++){const a0=2*Math.PI*i/NA,a1=2*Math.PI*(i+1)/NA,x0=-Lc+2*Lc*j/NL,x1=-Lc+2*Lc*(j+1)/NL,am=(a0+a1)/2,P=(x,a)=>[x,r*Math.cos(a),zc+r*Math.sin(a)];
Q.push({v:[P(x0,a0),P(x1,a0),P(x1,a1),P(x0,a1)],n:[0,Math.cos(am),Math.sin(am)],m:'cyl',cut:p=>coneF(p)<0&&p[2]>=0&&p[2]<=H});}
[-1,1].forEach(sg=>{const v=[];for(let i=0;i<NA;i++){const a=2*Math.PI*i/NA*(sg>0?1:-1);v.push([sg*Lc,r*Math.cos(a),zc+r*Math.sin(a)]);}Q.push({v,n:[sg,0,0],m:'cap'});});
Q.forEach(q=>{if(q.cut&&q.v.every(p=>q.cut(p)))q.hide=true;});
const CUR=[-1,1].map(sx=>{const o=[];for(let i=0;i<=120;i++){const f=2*Math.PI*i/120,y=r*Math.cos(f),z=zc+r*Math.sin(f),d=w(z)*w(z)-y*y;if(d<0)continue;const x=sx*Math.sqrt(d);
const nc=[x,y,Math.hypot(x,y)*Rb/H],nl=Math.hypot(...nc);o.push({p:[x,y,z],nc:nc.map(v=>v/nl),ny:[0,Math.cos(f),Math.sin(f)]});}return o;});
const COL={cone:[244,246,252],cyl:[255,200,48],cap:[255,214,92]};
function frame(cv,th){const ctx=cv.getContext('2d'),W=cv.width,Hc=cv.height,sc=Math.min(W,Hc)/172,c=Math.cos(th),sn=Math.sin(th),lw=Math.max(1,W/260);
const rot=([x,y,z])=>[x*c-y*sn,x*sn+y*c,z],vis=n=>{const m=rot(n);return m[1]*ce+m[2]*se;};
const pr=([X,Y,z])=>[W/2+X*sc,Hc*.56+(-(z-H*.42)*ce+Y*se)*sc],dep=([X,Y,z])=>Y*ce+z*se;
ctx.clearRect(0,0,W,Hc);
const g=ctx.createRadialGradient(W/2,Hc*.56+H*.42*ce*sc+6*sc,0,W/2,Hc*.56+H*.42*ce*sc+6*sc,95*sc);g.addColorStop(0,'rgba(0,10,50,.5)');g.addColorStop(1,'rgba(0,10,50,0)');
ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(W/2,Hc*.56+H*.42*ce*sc+6*sc,95*sc,95*se*sc,0,0,2*Math.PI);ctx.fill();
const list=[];
Q.forEach(q=>{if(q.hide)return;const n=rot(q.n),v=n[1]*ce+n[2]*se;if(v<=1e-4)return;const vs=q.v.map(rot),lit=.46+.54*Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]),k=COL[q.m];
list.push({d:vs.reduce((s,p)=>s+dep(p),0)/vs.length,p:vs.map(pr),col:`rgb(${k.map(x=>Math.round(x*lit)).join(',')})`});});
list.sort((a,b)=>a.d-b.d);ctx.lineJoin='round';
list.forEach(q=>{ctx.beginPath();q.p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=q.col;ctx.fill();ctx.strokeStyle=q.col;ctx.lineWidth=.9;ctx.stroke();});
ctx.strokeStyle='rgba(8,24,72,.7)';ctx.lineWidth=1.3*lw;
[-1,1].forEach(sg=>{if(vis([sg,0,0])<=0)return;ctx.beginPath();for(let i=0;i<=NA;i++){const a=2*Math.PI*i/NA,p=pr(rot([sg*Lc,r*Math.cos(a),zc+r*Math.sin(a)]));i?ctx.lineTo(...p):ctx.moveTo(...p);}ctx.stroke();});
CUR.forEach(cu=>{let seg=[];const flush=()=>{if(seg.length>1){ctx.lineCap='round';ctx.beginPath();seg.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=6*lw;ctx.stroke();ctx.strokeStyle='#e0202e';ctx.lineWidth=3.4*lw;ctx.stroke();}seg=[];};
cu.forEach(o=>{if(vis(o.nc)>-.2&&vis(o.ny)>-.05)seg.push(pr(rot(o.p)));else flush();});flush();});}
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,TH0=.18;
function mount(cv){if(cv.dataset.on)return;cv.dataset.on='1';let raf=0,seen=false;const t0=performance.now();
const size=()=>{const b=cv.getBoundingClientRect(),d=Math.min(window.LOWEND?1:1.5,devicePixelRatio||1);cv.width=Math.max(10,Math.round(b.width*d));cv.height=Math.max(10,Math.round(b.height*d));};
const th=t=>TH0+.42*Math.sin(2*Math.PI*((t-t0)/1000)/T);
let last=-1e9;const draw=t=>{raf=0;if(!cv.isConnected)return;if(HCFRAME(t,last)){last=t;frame(cv,th(t));}if(seen&&!RM&&document.visibilityState==='visible')raf=requestAnimationFrame(draw);};
size();frame(cv,TH0);
if('ResizeObserver'in window)new ResizeObserver(()=>{size();if(!raf)frame(cv,th(performance.now()));}).observe(cv);
if('IntersectionObserver'in window)new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen&&!raf)raf=requestAnimationFrame(draw);}).observe(cv);else{seen=true;raf=requestAnimationFrame(draw);}
document.addEventListener('visibilitychange',()=>{if(seen&&!raf&&document.visibilityState==='visible')raf=requestAnimationFrame(draw);});}
const scan=()=>document.querySelectorAll('canvas[data-sxart]:not([data-on])').forEach(mount);
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});scan();
return{mount,scan};
})();
const IG5ART=(function(){
const R=50,HH=34,r=19,NS=48,EL=.52,ce=Math.cos(EL),se=Math.sin(EL),T=16;
const L=(()=>{const v=[-.45,.55,.75],n=Math.hypot(...v);return v.map(x=>x/n);})();
const hex=k=>{const a=Math.PI/3*k+Math.PI/6;return[R*Math.cos(a),R*Math.sin(a)];};
const hexAt=a=>{const k=Math.floor(((a-Math.PI/6)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)/(Math.PI/3)),p=hex(k),q=hex(k+1),d=[Math.cos(a),Math.sin(a)];
const ex=q[0]-p[0],ey=q[1]-p[1],den=d[0]*ey-d[1]*ex,t=(p[0]*ey-p[1]*ex)/den;return[d[0]*t,d[1]*t];};
const F=[];
for(let k=0;k<6;k++){const p=hex(k),q=hex(k+1),a=Math.PI/3*k+Math.PI/3;F.push({v:[[p[0],p[1],-HH],[q[0],q[1],-HH],[q[0],q[1],HH],[p[0],p[1],HH]],n:[Math.cos(a),Math.sin(a),0],m:'body',e:1});}
for(let i=0;i<NS;i++){const a0=2*Math.PI*i/NS,a1=2*Math.PI*(i+1)/NS,c0=[r*Math.cos(a0),r*Math.sin(a0)],c1=[r*Math.cos(a1),r*Math.sin(a1)],h0=hexAt(a0+1e-9),h1=hexAt(a1-1e-9),am=(a0+a1)/2;
F.push({v:[[c0[0],c0[1],HH],[h0[0],h0[1],HH],[h1[0],h1[1],HH],[c1[0],c1[1],HH]],n:[0,0,1],m:'top'});
F.push({v:[[c1[0],c1[1],-HH],[h1[0],h1[1],-HH],[h0[0],h0[1],-HH],[c0[0],c0[1],-HH]],n:[0,0,-1],m:'top'});
F.push({v:[[c0[0],c0[1],HH],[c1[0],c1[1],HH],[c1[0],c1[1],-HH],[c0[0],c0[1],-HH]],n:[-Math.cos(am),-Math.sin(am),0],m:'hole'});}
const COL={body:[236,240,250],top:[248,250,255],hole:[255,200,48]};
function frame(cv,th){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,sc=Math.min(W,H)/(2*R+30),c=Math.cos(th),sn=Math.sin(th);
const rot=([x,y,z])=>[x*c-y*sn,x*sn+y*c,z];
const pr=([X,Y,z])=>[W/2+X*sc,H/2+(-z*ce+Y*se)*sc+HH*.12*sc];
ctx.clearRect(0,0,W,H);
const g=ctx.createRadialGradient(W/2,H/2+(HH*ce+R*se*.2)*sc,0,W/2,H/2+(HH*ce+R*se*.2)*sc,R*1.2*sc);g.addColorStop(0,'rgba(0,8,40,.55)');g.addColorStop(1,'rgba(0,8,40,0)');
ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(W/2,H/2+(HH*ce+HH*.12)*sc+6*sc,R*1.25*sc,R*1.25*se*sc,0,0,2*Math.PI);ctx.fill();
const list=[];
F.forEach(f=>{const n=rot(f.n),vis=n[1]*ce+n[2]*se;if(vis<=1e-4)return;
const vs=f.v.map(rot),d=vs.reduce((s,[,Y,z])=>s+Y*ce+z*se,0)/vs.length;
const lit=.42+.58*Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]),k=COL[f.m];
list.push({d,p:vs.map(pr),col:`rgb(${k.map(x=>Math.round(x*lit)).join(',')})`,e:f.e});});
list.sort((a,b)=>a.d-b.d);
ctx.lineJoin='round';
list.forEach(q=>{ctx.beginPath();q.p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=q.col;ctx.fill();
ctx.strokeStyle=q.col;ctx.lineWidth=.8;ctx.stroke();
if(q.e){ctx.strokeStyle='rgba(10,28,80,.55)';ctx.lineWidth=1.2*(cv._d||devicePixelRatio);ctx.stroke();}});
ctx.strokeStyle='rgba(10,28,80,.6)';ctx.lineWidth=1.2*(cv._d||devicePixelRatio);ctx.beginPath();
for(let k=0;k<=6;k++){const h=hex(k),p=pr(rot([h[0],h[1],HH]));k?ctx.lineTo(...p):ctx.moveTo(...p);}ctx.stroke();
ctx.beginPath();for(let i=0;i<=NS;i++){const a=2*Math.PI*i/NS,p=pr(rot([r*Math.cos(a),r*Math.sin(a),HH]));i?ctx.lineTo(...p):ctx.moveTo(...p);}ctx.stroke();}
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function mount(cv){if(cv.dataset.on)return;cv.dataset.on='1';let raf=0,seen=false,t0=performance.now();
const size=()=>{const b=cv.getBoundingClientRect(),d=Math.min(window.LOWEND?1:1.5,devicePixelRatio||1);cv._d=d;cv.width=Math.max(10,Math.round(b.width*d));cv.height=Math.max(10,Math.round(b.height*d));};
let last=-1e9;const draw=t=>{raf=0;if(!cv.isConnected)return;if(HCFRAME(t,last)){last=t;frame(cv,-.5+2*Math.PI*((t-t0)/1000)/T);}if(seen&&!RM&&document.visibilityState==='visible')raf=requestAnimationFrame(draw);};
size();frame(cv,-.5);
if('ResizeObserver'in window)new ResizeObserver(()=>{size();if(!raf)frame(cv,-.5+2*Math.PI*((performance.now()-t0)/1000)/T);}).observe(cv);
if('IntersectionObserver'in window)new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen&&!raf)raf=requestAnimationFrame(draw);}).observe(cv);else{seen=true;raf=requestAnimationFrame(draw);}
document.addEventListener('visibilitychange',()=>{if(seen&&!raf&&document.visibilityState==='visible')raf=requestAnimationFrame(draw);});}
const scan=()=>document.querySelectorAll('canvas[data-ig5art]:not([data-on])').forEach(mount);
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});scan();
return{mount,scan};
})();
function ig4CardArt(){if(IG4ART)return IG4ART;
const f=v=>Math.round(v*10)/10,W=80,D=44,prof=[[0,0],[80,0],[80,50],[52,50],[52,26],[28,26],[28,50],[0,50]];
const el=.5,ce=Math.cos(el),se=Math.sin(el),NF=72,T=14;
const P=(x,y,z,th)=>{x-=W/2;y-=D/2;z-=25;const c=Math.cos(th),s=Math.sin(th),X=x*c-y*s,Y=x*s+y*c;return[X,-z*ce+Y*se];};
const ths=[];for(let i=0;i<=NF;i++)ths.push(-.7+2*Math.PI*i/NF);
const all=[];ths.forEach(th=>prof.forEach(([x,z])=>[0,D].forEach(y=>all.push(P(x,y,z,th)))));{const rr=Math.hypot(W,D)/2+6,c=P(W/2,D/2,-6,0);all.push([c[0]-rr,c[1]+rr*se+2],[c[0]+rr,c[1]-rr*se],P(W/2,D/2,64,0));}
const x0=Math.min(...all.map(p=>p[0]))-4,x1=Math.max(...all.map(p=>p[0]))+4,y0=Math.min(...all.map(p=>p[1]))-4,y1=Math.max(...all.map(p=>p[1]))+4;
const pts=(q,th)=>q.map(([x,y,z])=>{const p=P(x,y,z,th);return f(p[0])+','+f(p[1]);}).join(' ');
const anim=q=>`<animate attributeName="points" dur="${T}s" repeatCount="indefinite" values="${ths.map(th=>pts(q,th)).join(';')}"/>`;
const poly=(q,fill,fo,st,sw,extra)=>`<polygon points="${pts(q,ths[0])}" fill="${fill}" fill-opacity="${fo}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${extra||''}>${anim(q)}</polygon>`;
const front=prof.map(([x,z])=>[x,0,z]),back=prof.map(([x,z])=>[x,D,z]);
const cut=new Set([3,4,5]);
let g=poly(back,'#fff',.06,'#fff',.9,' stroke-opacity=".45"');
prof.forEach(([x,z],i)=>{const[u,w]=prof[(i+1)%prof.length],q=[[x,0,z],[u,0,w],[u,D,w],[x,D,z]];
g+=cut.has(i)?poly(q,'#ffd34d',.34,'#ffd34d',1.5,' filter="url(#i4Gw)"'):poly(q,'#fff',.07,'#fff',1,' stroke-opacity=".75"');});
g+=poly(front,'#fff',.14,'#fff',2);
{const fl=P(W/2,D/2,-6,0),r=Math.hypot(W,D)/2+6,top=P(W/2,D/2,64,0),bot=P(W/2,D/2,-14,0);
g=`<ellipse cx="${f(fl[0])}" cy="${f(fl[1])}" rx="${f(r)}" ry="${f(r*se)}" fill="#000" fill-opacity=".22"/><ellipse cx="${f(fl[0])}" cy="${f(fl[1])}" rx="${f(r)}" ry="${f(r*se)}" fill="none" stroke="#9cc2ff" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="3 4"/>`+g
+`<line x1="${f(top[0])}" y1="${f(top[1])}" x2="${f(bot[0])}" y2="${f(bot[1])}" stroke="#fff" stroke-opacity=".7" stroke-width="1" stroke-dasharray="10 3 2 3"/>`;}
IG4ART=`<svg class="hc-art hc-rart" viewBox="${f(x0)} ${f(y0)} ${f(x1-x0)} ${f(y1-y0)}" aria-hidden="true"><defs><radialGradient id="i4Gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><filter id="i4Gw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <ellipse cx="${f((x0+x1)/2)}" cy="${f((y0+y1)/2)}" rx="${f((x1-x0)/1.7)}" ry="${f((y1-y0)/1.7)}" fill="url(#i4Gl)"/>${g}</svg>`;
return IG4ART;}
function homeCards(){const pm=PROMO.cardHTML();
const left=pm||`<a class="hc hc-rot hc-sx" href="#/ng/surf/x" aria-label="Пересечение поверхностей: выбери две фигуры и двигай их">
    <span class="hc-t hc-sxt">Пересечение поверхностей</span>
    <canvas class="hc-art hc-rart hc-cv hc-sxcv" data-sxart aria-hidden="true"></canvas></a>`;
return left+`<a class="hc hc-rot hc-ig" href="${HDZ('ig5')}" aria-label="ДЗ 5 по инженерной графике: тело с отверстием и вырезом">
    <span class="hc-t hc-big"><span>ДЗ</span><b>5</b></span>
    <canvas class="hc-art hc-rart hc-cv" data-ig5art aria-hidden="true"></canvas></a>`;}
const APPIC={"nb":"<rect x=\"5\" y=\"2.5\" width=\"15\" height=\"19\" rx=\"3.2\"/><rect class=\"k\" x=\"9.5\" y=\"7\" width=\"7\" height=\"2.2\" rx=\"1.1\"/><rect class=\"k\" x=\"9.5\" y=\"11\" width=\"7\" height=\"2.2\" rx=\"1.1\"/><rect class=\"k\" x=\"9.5\" y=\"15\" width=\"4.5\" height=\"2.2\" rx=\"1.1\"/><rect x=\"3\" y=\"6\" width=\"4\" height=\"2.4\" rx=\"1.2\"/><rect x=\"3\" y=\"10.8\" width=\"4\" height=\"2.4\" rx=\"1.2\"/><rect x=\"3\" y=\"15.6\" width=\"4\" height=\"2.4\" rx=\"1.2\"/><rect class=\"k\" x=\"5\" y=\"6\" width=\"1.2\" height=\"2.4\"/><rect class=\"k\" x=\"5\" y=\"10.8\" width=\"1.2\" height=\"2.4\"/><rect class=\"k\" x=\"5\" y=\"15.6\" width=\"1.2\" height=\"2.4\"/>",
"hw":"<path d=\"M7 2.5h7.2c.7 0 1.3.3 1.8.7l3.8 3.8c.5.5.7 1.1.7 1.8V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5z\"/><path class=\"k\" d=\"M14.5 2.5V7a1.5 1.5 0 0 0 1.5 1.5h4.5\" /><path class=\"ks\" d=\"m8.3 14.3 2.6 2.6 5-5.2\"/>",
"rk":"<rect x=\"9.5\" y=\"1.5\" width=\"5\" height=\"2.6\" rx=\"1.3\"/><rect x=\"11\" y=\"3\" width=\"2\" height=\"3\"/><rect x=\"17.2\" y=\"4.6\" width=\"3\" height=\"2.4\" rx=\"1.2\" transform=\"rotate(45 18.7 5.8)\"/><circle cx=\"12\" cy=\"13.8\" r=\"8.2\"/><path class=\"ks\" d=\"M12 13.8V9.3\"/><circle class=\"k\" cx=\"12\" cy=\"13.8\" r=\"1.6\"/>",
"th":"<path d=\"M2.5 5.2c0-.6.4-1.1 1-1.2 2.9-.6 5.6-.2 7.9 1.4.4.3.6.7.6 1.2v13.2c-2.5-1.6-5.4-2-8.4-1.3a.9.9 0 0 1-1.1-.9z\"/><path d=\"M21.5 5.2c0-.6-.4-1.1-1-1.2-2.9-.6-5.6-.2-7.9 1.4-.4.3-.6.7-.6 1.2v13.2c2.5-1.6 5.4-2 8.4-1.3.5.1 1.1-.3 1.1-.9z\"/>",
"grid":"<rect x=\"5\" y=\"2.5\" width=\"15\" height=\"19\" rx=\"3.2\"/><rect x=\"3\" y=\"6\" width=\"4\" height=\"2.4\" rx=\"1.2\"/><rect x=\"3\" y=\"10.8\" width=\"4\" height=\"2.4\" rx=\"1.2\"/><rect x=\"3\" y=\"15.6\" width=\"4\" height=\"2.4\" rx=\"1.2\"/><rect class=\"k\" x=\"5\" y=\"6\" width=\"1.2\" height=\"2.4\"/><rect class=\"k\" x=\"5\" y=\"10.8\" width=\"1.2\" height=\"2.4\"/><rect class=\"k\" x=\"5\" y=\"15.6\" width=\"1.2\" height=\"2.4\"/><rect class=\"k\" x=\"9.2\" y=\"7\" width=\"3.2\" height=\"3.2\" rx=\".8\"/><rect class=\"k\" x=\"13.6\" y=\"7\" width=\"3.2\" height=\"3.2\" rx=\".8\"/><rect class=\"k\" x=\"9.2\" y=\"11.4\" width=\"3.2\" height=\"3.2\" rx=\".8\"/><rect class=\"k\" x=\"13.6\" y=\"11.4\" width=\"3.2\" height=\"3.2\" rx=\".8\"/><rect class=\"k\" x=\"9.2\" y=\"15.8\" width=\"3.2\" height=\"2.2\" rx=\".8\"/><rect class=\"k\" x=\"13.6\" y=\"15.8\" width=\"3.2\" height=\"2.2\" rx=\".8\"/>",
"sheet":"<rect x=\"2.5\" y=\"3.5\" width=\"19\" height=\"17\" rx=\"3\"/><rect class=\"k\" x=\"12.5\" y=\"14\" width=\"7\" height=\"4.6\" rx=\"1\"/><rect x=\"15.6\" y=\"14\" width=\"1\" height=\"4.6\"/><rect x=\"12.5\" y=\"15.9\" width=\"7\" height=\".9\"/><rect class=\"k\" x=\"5.5\" y=\"6.5\" width=\"5.5\" height=\"5.5\" rx=\"1\"/><rect x=\"7\" y=\"8\" width=\"2.5\" height=\"2.5\" rx=\".4\"/>",
"cube":"<path d=\"M12 2.2 20.6 7 12 11.8 3.4 7z\"/><path d=\"M3.4 7 12 11.8v10L3.4 17z\" opacity=\".72\"/><path d=\"M20.6 7 12 11.8v10l8.6-4.8z\" opacity=\".48\"/>",
"square":"<path d=\"M3.5 5.2c0-1.2 1.4-1.8 2.3-.9l14 14c.9.9.3 2.3-.9 2.3h-14c-.8 0-1.4-.6-1.4-1.4z\"/><path class=\"k\" d=\"M7.5 12.4v4.3c0 .4.3.6.6.6h4.3c.5 0 .8-.6.4-1L8.5 12c-.4-.4-1-.1-1 .4z\"/><rect class=\"k\" x=\"3.5\" y=\"9\" width=\"2.4\" height=\"1.2\" rx=\".6\"/><rect class=\"k\" x=\"3.5\" y=\"12.4\" width=\"1.6\" height=\"1.2\" rx=\".6\"/><rect class=\"k\" x=\"3.5\" y=\"15.8\" width=\"2.4\" height=\"1.2\" rx=\".6\"/>"};
const HBN_ART={
'Тетрадь':'<rect x="26" y="12" width="78" height="98" rx="8"/><path d="M40 38h50M40 54h50M40 70h50M40 86h32"/><path d="M18 26h16M18 46h16M18 66h16M18 86h16"/>',
'ДЗ':'<rect x="8" y="22" width="106" height="80" rx="4"/><rect x="16" y="30" width="90" height="64"/><path d="M66 94V78h40M66 86h40M82 78v16"/><path d="M26 74V44h22v12h14v18z"/>',
'РК':'<circle cx="60" cy="68" r="42"/><path d="M52 14h16M60 14v12M92 30l8-8"/><path d="M60 68V40M60 68l18 12"/><path d="M60 30v6M98 68h-6M60 106v-6M22 68h6"/>',
'Обучение':'<path d="M60 32c-14-9-32-10-48-5v70c16-5 34-4 48 5z"/><path d="M60 32c14-9 32-10 48-5v70c-16-5-34-4-48 5z"/><path d="M24 44c9-2 18-2 26 1M24 58c9-2 18-2 26 1M24 72c9-2 18-2 26 1M70 45c8-3 17-3 26-1M70 59c8-3 17-3 26-1"/>'};
function bentoHTML(title,items){
return`<div class="hbn-col"><h3 class="hbn-h">${title}</h3>${items.map(([h,t,c,k])=>`<a class="hbn-c ${k} hbn-${c}" href="${h}"><svg class="hbn-art" viewBox="0 0 120 120" aria-hidden="true">${HBN_ART[t]||''}</svg><b>${t}</b></a>`).join('')}</div>`;}
function appsHTML(c,title,items){
return`<div class="hap hap-${c}"><h3>${title}</h3><div class="hap-g">${items.map(([h,t,ic,n,hot])=>`<a href="${h}"><span class="hap-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${APPIC[ic]}</svg>${n?`<b>${n}</b>`:''}</span>${t}</a>`).join('')}</div></div>`;}
const HN_DEFS='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
'<linearGradient id="hnCone" x1="0" x2="1"><stop offset="0" stop-color="#a9bde9"/><stop offset=".4" stop-color="#ffffff"/><stop offset=".65" stop-color="#e4ebfb"/><stop offset="1" stop-color="#93aae0"/></linearGradient>'+
'<linearGradient id="hnCyl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a0"/><stop offset=".4" stop-color="#ffcf3a"/><stop offset="1" stop-color="#d99a06"/></linearGradient>'+
'<radialGradient id="hnSph" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#d6e0f7"/><stop offset="1" stop-color="#93aae0"/></radialGradient>'+
'<linearGradient id="hnHyp" x1="0" x2="1"><stop offset="0" stop-color="#9fb4e6"/><stop offset=".45" stop-color="#f4f7ff"/><stop offset="1" stop-color="#8ea6df"/></linearGradient></defs></svg>';
const BN_VEIL='<span class="bn-veil"><svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/><path d="M4 3.5 20 20.5"/></svg><b>Откроется совсем скоро</b><small>РК3 по начерту</small></span>';
const BN_LOCK='<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.6"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/><circle cx="12" cy="15.3" r="1.3" fill="currentColor"/></svg>';
let BN_ASKED=false;
function homeNews(){
const R=window.RK3P,ng=R&&R.curHref?R.curHref():H('ng','rk3'),open=!!(R&&R.paid&&R.paid());
if(R&&R.access&&!open&&!BN_ASKED){BN_ASKED=true;try{R.access().then(()=>{const m=$('hnews');if(m&&m.isConnected&&R.paid())m.innerHTML=homeNews();}).catch(()=>{});}catch(e){}}
const ngTile=open?`<a class="hn-c bn" data-k="ng" href="${ng}" aria-label="Подготовка к РК3 по начертательной геометрии"><canvas class="bn-art" data-bnart="heart" aria-hidden="true"></canvas><b class="bn-t">РК3 <span>по начерту</span></b></a>`
:`<div class="hn-c bn bn-lock" data-k="ng"><canvas class="bn-art" data-bnart="heart" aria-hidden="true"></canvas><a class="bn-cov" href="${H('ng','rk3')}" aria-label="Подготовка к РК3 по начерту — что внутри"></a>
      <span class="bn-veil">${BN_LOCK}<b>РК3 по начерту</b><small>11 шагов, теория и пробный РК</small><a class="bn-go" href="${H('ng','rk3','buy')}">Разблокировать</a></span></div>`;
return ngTile+
`<a class="hn-c bn" data-k="ig" href="#/ig/rk3" aria-label="Подготовка к РК3 по инженерной графике"><canvas class="bn-art" data-bnart="hsph" aria-hidden="true"></canvas><b class="bn-t">РК3 <span>по инже</span></b></a>`;}
let HSTAT=null;
function homeStats(){if(HSTAT)return HSTAT;
const steps=t=>(t.parts&&t.parts.length?t.parts.reduce((a,p)=>a+(p.steps||[]).length,0):(t.steps||[]).length);
let vars=0;try{DZR.list().forEach(d=>{vars+=d.course==='ng'?DZR.numbers(d.id).length:(d.V?Object.keys(d.V).length:(d.count||0));});}catch(e){}
return HSTAT={tasks:WB3.tasks.length+(window.IG_WB||[]).length,steps:WB3.tasks.reduce((a,t)=>a+steps(t),0),vars};}
function homeFit(){const pg=$('v8h');if(!pg)return;if(innerWidth>=760){pg.style.removeProperty('--hn-h');pg.style.removeProperty('--ag-h');return;}
const hd=document.getElementById('hdr'),nb=document.querySelector('.nav-bot'),vis=e=>e&&getComputedStyle(e).display!=='none'?e.getBoundingClientRect().height:0;
if(!homeFit.H||homeFit.W!==innerWidth){homeFit.H=innerHeight;homeFit.W=innerWidth;}
const gap=15,gut=12,W=pg.clientWidth||innerWidth-gut*2,cw=(W-gap)/2,visible=homeFit.H-vis(hd)-vis(nb);
const F=Math.max(0,visible-gap*3-(120+140+50+58+32+16)),nh=Math.round(Math.min(120+F*.6,cw*1.3)),ah=Math.max(300,visible-gap*3-nh);
pg.style.setProperty('--hn-h',nh+'px');pg.style.setProperty('--ag-h',ah+'px');}
window.addEventListener('resize',()=>{try{homeFit();}catch(e){}});
function viewCab(v){
const J=(k,d)=>{try{const x=JSON.parse(localStorage.getItem(k)||'null');return x==null?d:x;}catch(e){return d;}};
const P=J('lk_profile',{})||{},vr=dzVar();
const L=window.LKS,S=L&&L.sync&&L.sync.state,user=S&&S.user,tok=(()=>{try{return!!localStorage.getItem('lk_tok');}catch(e){return false;}})();
const nm=String(P.name||'').trim();
const MAT=[[H('ng','tasks'),'Тетрадь по начерту','задачи с разбором по шагам'],['#/dz/ng','ДЗ по начерту',vr?'разборы варианта '+vr:'выбери вариант ниже'],[window.RK3P?RK3P.curHref():H('ng','rk2'),'РК по начерту','подготовка по шагам'],
[H('ig','wb'),'Тетрадь по инже','разборы и 3D'],['#/dz/ig','ДЗ по инже',vr?'разборы варианта '+vr:'выбери вариант ниже'],['#/ig/rk3','РК по инже','подготовка по шагам']];
v.innerHTML=`<div class="wrap page cab2">
   <section class="cab2-hd"><b>${nm?attr(nm):'Студент'}</b><span>${[P.group?attr(P.group):'',vr?'вариант '+vr:''].filter(Boolean).join(' · ')||'Заполни данные ниже'}</span></section>
   <section class="cab2-sec" aria-labelledby="cabMat"><h2 id="cabMat">Мои материалы</h2>
    <ul class="cab2-mat">${MAT.map(([h,t,s])=>`<li><a href="${h}"><span>${t}<small>${s}</small></span><i aria-hidden="true">›</i></a></li>`).join('')}</ul></section>
   <section class="cab2-sec" aria-labelledby="cabMe"><h2 id="cabMe">Данные</h2>
    <form class="cab2-f" id="cabF">
     <label><span>Имя</span><input name="name" autocomplete="given-name" maxlength="40" value="${attr(nm)}" placeholder="Как к тебе обращаться"></label>
     <label><span>Группа</span><input name="group" maxlength="20" value="${attr(P.group||'')}" placeholder="Например, ИУ1-11Б"></label>
     <label><span>Вариант ДЗ</span><input name="variant" inputmode="numeric" pattern="[0-9]*" maxlength="2" value="${vr||''}" placeholder="1–30"></label>
     <button type="submit" class="btn pri">Сохранить</button><span class="cab-ok" id="cabOk" role="status"></span>
    </form></section>
   <section class="cab2-sec cab2-sync">${user||tok?`<p><b>Прогресс сохраняется в аккаунте</b>${user&&user.email?attr(user.email):''}</p><button type="button" class="btn ghost" id="cabOut">Выйти</button>`
:`<p><b>Сохрани прогресс</b>Войди — и он будет на всех устройствах</p><span class="cab2-in"><a class="btn cab2-tg" id="cabTg" href="../lk/#/login/tg"><svg class="cab2-tgi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M5.4 11.8 17.3 7.2c.6-.2 1 .1.9.9l-2 9.5c-.1.7-.6.8-1.1.5l-3-2.2-1.5 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.2-.2 0-.3-.4-.1l-6.9 4.4-3-.9c-.6-.2-.7-.6.1-.9Z" fill="#2aabee"/></svg>Telegram</a><a class="btn pri" id="cabIn" href="../lk/#/login">Войти</a></span>`}</section>
   <p class="cab2-legal"><a href="#/about/legal">Правовая информация</a></p>
  </div>`;
const f=$('cabF');f.addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(f),n=+fd.get('variant')||0,Q=Object.assign({},J('lk_profile',{})||{},{name:String(fd.get('name')||'').trim(),group:String(fd.get('group')||'').trim().toUpperCase()});
if(n>=1&&n<=30){Q.variant=n;dzSetVar(n);}else if(!fd.get('variant'))dzSetVar(0);
if(L&&L.saveProfile)L.saveProfile(Q);else try{localStorage.setItem('lk_profile',JSON.stringify(Q));}catch(_){}
try{L&&L.sync&&L.sync.profile&&L.sync.profile({name:Q.name,group:Q.group,variant:Q.variant});}catch(_){}
$('cabOk').textContent='Сохранено';try{FX.buzz('success');}catch(_){}setTimeout(()=>{if(location.hash==='#/cab')viewCab(v);},700);});
['cabIn','cabTg'].forEach(id=>{const li=$(id);if(li)li.addEventListener('click',()=>{try{localStorage.setItem('lk_ret','/new/#/cab');}catch(_){}});});
const lo=$('cabOut');if(lo)lo.addEventListener('click',()=>{const done=()=>{try{localStorage.removeItem('lk_tok');localStorage.removeItem('rk3_snap');sessionStorage.removeItem('rk3_acc');}catch(_){}viewCab(v);};if(L&&L.sync)L.sync.logout().then(done,done);else done();});
NEXT=null;return'Личный кабинет';}
function viewHome(v){
const chips=['задача 47','ДЗ 5 вариант 12','что такое горизонталь','как построить разрез'];
const tile=(h,t)=>`<a class="bh-tile" href="${h}"><b>${t}</b><i aria-hidden="true">›</i></a>`;
const snapIn=v.dataset.snap==='home'?v.querySelector('.sr-in'):null,typed=snapIn?snapIn.value:'',typedFocus=!!snapIn&&document.activeElement===snapIn;
v.innerHTML=`<div class="wrap page home bh" id="v8h">
   <section class="bh-news" aria-label="Сейчас важно"><div class="hn" id="hnews">${homeNews()}</div></section>
   <section class="bh-ai" id="hsearch" aria-labelledby="agH">
    <h1 id="agH" class="bh-h">Чем помочь?</h1>
    <div class="bh-bar"><button type="button" class="bh-back" aria-label="Закрыть поиск"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="bh-box"><div id="hsMount"></div></div></div>
    <div class="ag-say bh-say" id="agSay" hidden aria-live="polite"></div>
   </section>
   <section class="bh-dirs" aria-label="Разделы">
    <div class="bh-col"><h2>Начерт</h2>${tile(H('ng','tasks'),'Тетрадь')}${tile('#/dz/ng','ДЗ')}${tile(window.RK3P?RK3P.curHref():H('ng','rk2'),'РК')}</div>
    <div class="bh-col"><h2>Инж. графика</h2>${tile(H('ig','wb'),'Тетрадь')}${tile('#/dz/ig','ДЗ')}${tile('#/ig/rk3','РК')}</div>
   </section>
   <footer class="bh-foot rh-foot">
    <div class="bh-fact"><div class="bh-fv">${FX.viewsHTML('rh-vc')}</div><button type="button" class="bh-share" data-sharesite><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14V3"/><path d="m8 7 4-4 4 4"/><path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5H16"/></svg>Поделиться</button></div>
    <div class="bh-fbot"><button type="button" class="bh-logo" data-author aria-label="Андрей Матханов"><img class="lg-w" src="../img/logo-mathanov-w.webp" alt="mathanov." width="110" height="19"><img class="lg-b" src="../img/logo-mathanov-b.webp" alt="" width="110" height="19"></button><i aria-hidden="true">·</i><a href="#/about/legal">Правовая информация</a><i aria-hidden="true">·</i><a href="https://t.me/andrew18m" target="_blank" rel="noopener">Поддержка: @andrew18m</a></div>
   </footer>
  </div>`;
NEXT=null;
try{RKS.load(()=>{const m=$('hnews');if(m&&m.isConnected)m.innerHTML=homeNews();});}catch(e){}
try{FX.loadViews();}catch(e){}
if(window.SEARCH){const page=$('v8h'),api=SEARCH.mount($('hsMount'),{id:'srH',flag:page,keep:true,noAuto:true,quiet:true,scope:()=>'all',ph:window.MM_OFF?'Задача, тема, вариант ДЗ':'Найти или спросить'});
const form=api.input.closest('form');
if(window.MM_OFF){const h=$('agH');if(h)h.textContent='Поиск';
form.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();api.input.blur();},true);
api.input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){const act=$('srHres')&&$('srHres').querySelector('a.sr-it.act');if(act)return;e.preventDefault();e.stopPropagation();api.input.blur();}},true);}
else{
const go=document.createElement('button');go.type='button';go.className='v9-go bh-go';go.setAttribute('data-aifull','');go.setAttribute('aria-label','Спросить');
go.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
form.appendChild(go);
form.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();if(api.val().trim())go.click();},true);
api.input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){const act=$('srHres')&&$('srHres').querySelector('a.sr-it.act');if(act)return;e.preventDefault();e.stopPropagation();if(api.val().trim())go.click();}},true);}
const quick=()=>{const res=$('srHres');if(!res)return;const hs=quickHits(api.val(),'all');if(!hs.length)return;
res.insertAdjacentHTML('afterbegin',`<section class="sr-g sr-q" data-g="quick">${hs.map((x,i)=>`<a class="sr-it v7-n" id="srHq${i}" href="${x.h}" role="option"><span class="sr-tag">${x.tag}</span><b class="sr-t">${attr(x.t)}</b><span class="sr-w">${x.w} →</span></a>`).join('')}</section>`);
const hrefs=new Set(hs.map(x=>x.h));res.querySelectorAll('.sr-g:not(.sr-q) a.sr-it').forEach(a=>{if(hrefs.has(a.getAttribute('href')))a.remove();});
res.querySelectorAll('.sr-g:not(.sr-q)').forEach(g=>{if(!g.querySelector('a.sr-it'))g.remove();});};
api.input.addEventListener('input',quick);
const addMic=()=>{try{if(window.VOICE&&api.input.isConnected)VOICE.mic(form,{submit:false});}catch(e){}};
if(window.VOICE)addMic();else window.addEventListener('load',addMic,{once:true});
const ag=window.AGENT&&!window.MM_OFF?AGENT.bind({jelly:null,say:$('agSay'),input:api,res:()=>$('srHres'),chips:v.querySelector('.ag-chips')}):null;
v.querySelectorAll('[data-hq]').forEach(b=>b.addEventListener('click',()=>{api.run(b.dataset.hq);quick();if(ag)ag.react();api.focus();}));
const kq=POP?SEARCH.keep():'';if(kq){api.run(kq);quick();if(ag)ag.react();}
if(typed.trim()){api.run(typed);quick();if(ag)ag.react();}if(typedFocus)api.focus();}
if(/^#\/install\b/.test(location.hash))setTimeout(()=>{if(/^#\/install\b/.test(location.hash)&&!document.getElementById('fxSheet'))A2HS.open();},450);
delete v.dataset.snap;HOMESNAP.later();
return'';
}
const HOMESNAP={
key(){let k='';try{let tv=localStorage.getItem('lk_tok');try{tv=JSON.parse(tv)||tv;}catch(_){}if(tv){let hh=0;for(let i=0;i<tv.length;i++)hh=(hh*31+tv.charCodeAt(i))|0;k=(hh>>>0).toString(36);}}catch(e){}return k;},
html(){const pg=$('v8h');if(!pg)return null;const c=pg.cloneNode(true);
c.className='wrap page home bh';c.removeAttribute('style');
c.querySelectorAll('canvas').forEach(x=>{['data-on','style','width','height'].forEach(k=>x.removeAttribute(k));});
c.querySelectorAll('.sr-in').forEach(x=>{x.setAttribute('placeholder','');x.removeAttribute('value');x.setAttribute('aria-expanded','false');x.removeAttribute('aria-activedescendant');});
c.querySelectorAll('.sr-res,.sr-live').forEach(x=>{x.innerHTML='';});
c.querySelectorAll('.sr-clr,.ag-say').forEach(x=>x.setAttribute('hidden',''));
return c.outerHTML;},
data(){const h=this.html();if(!h)return null;const nb=$('navBot'),nt=$('navTop');
const clean=x=>x?x.innerHTML.replace(/ class="([^"]*)"/g,(m,c)=>' class="'+c.split(/\s+/).filter(w=>w&&w!=='hov').join(' ')+'"'):'';
return{v:h,b:clean(nb),n:clean(nt)};},
save(){try{if(!/^#?\/?$/.test(location.hash))return;const d=this.data();if(!d)return;
localStorage.setItem('home_snap',JSON.stringify(Object.assign({t:Date.now(),k:this.key(),w:innerWidth>=760?1:0},d)));}catch(e){}},
later(){clearTimeout(this.tm);this.tm=setTimeout(()=>this.save(),1500);}
};
window.HOMESNAP=HOMESNAP;
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')HOMESNAP.save();});
let LID=null,CURT=null,PLR=null;
function viewNG(v,r){
if(r.tab==='dz')return dzOld('ng',r);
if(r.tab==='day')return viewDay(v,r);
if(r.tab==='rk2')return RK2.view(v,r);
if(r.tab==='rk3')return RK3P.view(v,r);
if(r.tab==='surf')return r.item==='x'&&window.SURFX?SURFX.view(v,r.sub):SURFLAB.view(v,r.item);
if(r.tab==='rot')return ROT.view(v,r.item);
if(!r.tab){setTimeout(()=>redir('#/'),0);return'Начерт';}
const tab=['path','tasks','hw','check','cheat','learn','var'].includes(r.tab)?r.tab:null;
if(!tab)return viewNG(v,{s:'ng',tab:'tasks'});
if(tab==='learn')return LEARN.view(v,r.item,r.sub);
if(tab==='hw'||tab==='var'){setTimeout(()=>redir(dzLegacy(r)),0);return'ДЗ';}
if(tab==='path'){if(r.item==null)return ngPath(v);if(/^t\d+$/.test(r.item))return openTaskView(v,+r.item.slice(1),'path',r.sub);return ngLesson(v,+r.item);}
if(tab==='tasks'){if(r.item==null)return ngTasks(v);return openTaskView(v,+r.item,'tasks',r.sub);}
if(tab==='check'){
if(r.item==='gym')return GYM.view(v,r.sub,r.extra);
const mode=['quiz','tickets','train'].includes(r.item)?r.item:null;
if(r.sub!=null&&mode==='tickets')return openTaskView(v,r.sub,'tk',r.extra);
if(r.sub!=null&&mode==='train')return openTaskView(v,+r.sub,'train',r.extra);
return ngCheck(v,mode);
}
return ngCheat(v,r.item==='th'?'th':'sg',r.sub);
}
const NGC=(...more)=>more;
function ngPath(v){
let html='',part='',nextL=null;
COURSE.forEach(l=>{
if(l.part!==part){if(part)html+='</div>';part=l.part;html+=`<h2 class="tg-h">${part}</h2><div class="thg">`;}
const ts=tasksOf(l.id),ld=lessonDone(l.id),nx=!ld&&!nextL;if(nx)nextL=l.id;
html+=`<a class="tg-c${ld?' done':''}${nx?' next hl':''}" href="${H('ng','path',l.id)}">${nx?`<span class="tg-nx">${COURSE.some(x=>lessonDone(x.id))?'следующий урок':'начни здесь'}</span>`:''}
      <span class="tg-n">${ld?'✓':String(l.id).padStart(2,'0')}</span>
      <b>${l.title}</b><span class="tg-g">${l.goal}</span>
      <span class="tg-m">${l.min} мин${ts.length?' · '+ts.length+' '+plural(ts.length,'задача','задачи','задач'):''}${l.key?' · <i>ключевая тема</i>':''}</span></a>`;
});
if(part)html+='</div>';
const tops=(window.TOPICS&&TOPICS.list||[]).filter(t=>t.subj!=='ig');
const topHTML=tops.length?`<h2 class="tg-h" id="howto">Как решать: по типам задач</h2>
   <p class="th-sub">Для каждого типа — зачем он нужен, порядок построения, частые ошибки, примеры и задачи из тетради.</p>
   <div class="th-tl">${tops.map((t,i)=>`<a href="${H('topic',t.id)}"><i>${String(i+1).padStart(2,'0')}</i><b>${t.title}</b><span aria-hidden="true">→</span></a>`).join('')}</div>`:'';
v.innerHTML=pageHTML({crumbs:[['Теория']],next:null,noBottom:true,body:`
   <div class="intro">
    <h1>Теория</h1>
    <div class="thq"><a href="${H('ng','cheat')}"><b>Шпаргалка</b><span>формулы и правила на одной странице</span></a><a href="${H('ng','cheat','th')}"><b>22 вопроса РК1</b><span>ответы на теорию к рубежному</span></a></div>
   </div>
   ${html}
   ${topHTML}
   <div class="th-epw"><a class="th-ep" href="${H('epure')}"><span class="th-ep-t"><em>Интерактив · попробуй руками</em><b>3D-модель и эпюр</b><span>Двигай точку в пространстве — и смотри, как из трёх проекций рождается чертёж. Один ползунок — и π₁ с π₃ складываются в π₂.</span><i>Открыть 3D-модель →</i></span>
     <svg class="th-ep-pic" viewBox="0 0 220 170" aria-hidden="true"><g fill="none" stroke-linejoin="round">
      <path d="M40 120 L120 150 L200 110 L120 80 Z" fill="rgba(220,42,34,.30)" stroke="rgba(255,160,150,.95)"/>
      <path d="M40 120 L40 30 L120 0 L120 80 Z" fill="rgba(120,160,255,.30)" stroke="rgba(190,210,255,.95)"/>
      <path class="th-ep-p3" d="M120 80 L120 0 L200 30 L200 110 Z" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.85)"/>
      <g class="th-ep-pt"><path d="M95 62 L95 112 M95 62 L72 50 M95 62 L150 76" stroke="#fff" stroke-dasharray="4 4" stroke-opacity=".85"/>
      <circle cx="95" cy="62" r="6" fill="#dc2a22" stroke="#fff" stroke-width="2"/><circle cx="95" cy="112" r="4" fill="#fff"/><circle cx="72" cy="50" r="4" fill="#fff"/><circle cx="150" cy="76" r="4" fill="#fff"/></g></g></svg></a></div>`});
NEXT=null;
return'Теория';
}
const LAB_AT={5:['length','replace'],7:['lines'],9:['plane']};
const LAB_INFO={length:'Длина отрезка и углы наклона: двигай точки и смотри, как меняется натуральная величина.',
replace:'Замена плоскостей проекций: новая плоскость «показывает» отрезок в натуральную величину.',
lines:'Две прямые: пересекаются, скрещиваются или параллельны. Двигай точки и проверяй.',
plane:'Плоскость: следы, точка и прямая в плоскости, параллельность.'};
function lessonNextTarget(id){
const ts=tasksOf(id),t=ts.find(n=>!taskState(n));
if(t)return{label:'Задача №'+t,sub:'закрепим урок на задаче: '+short(WB3.get(t).q,80),href:H('ng','path','t'+t),before:()=>setLessonDone(id,true)};
const nx=COURSE.find(x=>x.id===id+1);
if(nx)return{label:'Урок '+nx.id+'. '+nx.title,sub:'теория, '+nx.min+' мин',href:H('ng','path',nx.id),before:()=>setLessonDone(id,true)};
return{label:'Подготовка к РК',sub:'билеты, вопросы теории, пробный РК',href:H('ng','check'),before:()=>setLessonDone(id,true)};
}
const HANDS={
1:{n:'лист бумаги, ручка',corner:1,d:['Согни лист пополам под прямым углом: одна половина лежит на столе — это π₁, другая стоит — π₂. Линия сгиба — ось x.','Держи кончик ручки над углом — это точка A. Покажи пальцем, куда она «упадёт» на π₁ (прямо вниз) и на π₂ (прямо назад), отметь A′ и A″.','Разогни лист в плоскость: A′ и A″ оказались на одном перпендикуляре к сгибу. Это и есть эпюр.']},
2:{n:'лист A4 или заготовка',corner:1,d:['Сложи угол трёх плоскостей: π₂ — стена, π₁ — пол, π₃ — боковая стена справа.','Поставь в угол точку (комочек бумаги на ручке) и покажи три её проекции. Какая координата видна на какой плоскости?','Разверни: π₁ — вниз, π₃ — вправо. Ось y разошлась на две — найди обе.']},
3:{n:'два карандаша',d:['Держи карандаш над столом горизонтально и поворачивай его, не меняя высоты: он остаётся горизонталью. Его «тень» на столе — во всю длину.','Теперь прислони карандаш к «стене» (π₂) и наклоняй — это фронталь: на стене он виден во всю длину.','Скажи вслух: какая проекция горизонтали параллельна оси x и почему.']},
4:{n:'карандаш, лист',d:['Поставь карандаш вертикально на лист-π₁: сверху он виден точкой — это горизонтально-проецирующая прямая.','Положи его перпендикулярно «стене» π₂: спереди — точка.','Отметь на вертикальном карандаше две точки. Посмотри сверху: видна только верхняя — это конкурирующие точки.']},
5:{n:'карандаш, линейка',d:['Держи карандаш наклонно над столом. Опусти из концов «нитки» вниз (покажи пальцами) — получились проекция и две высоты.','Увидь прямоугольный треугольник: катет — проекция на столе, второй катет — разность высот, гипотенуза — сам карандаш.','Измерь линейкой проекцию и карандаш: проекция короче. Когда они равны?']},
6:{n:'карандаш, сложенный лист',d:['Поставь лист углом (π₁ и π₂). Продолжи наклонный карандаш до встречи со «столом» и со «стеной».','Точки, где карандаш упёрся в π₁ и π₂, — его следы. Отметь их.','Поверни карандаш так, чтобы следа на π₁ не было. Что это за прямая?']},
7:{n:'два карандаша',d:['Покажи три положения: карандаши пересекаются, параллельны, скрещиваются (крест-накрест на разной высоте, не касаясь).','Посмотри на скрещивающиеся сверху и спереди: «точки пересечения» проекций не на одной линии связи.','Найди, какой карандаш выше в месте кажущегося пересечения, — это видимость.']},
8:{n:'угольник или угол листа',d:['Положи прямой угол на стол: тень на столе — прямой угол.','Подними одну сторону, а другую держи параллельно столу: тень угла всё ещё прямая.','Теперь наклони обе стороны: тень перестала быть прямым углом. Сформулируй условие своими словами.']},
9:{n:'тетрадь или картонка',d:['Плоскость — это тетрадь. Положи её на стол (горизонтальная), поставь к «стене» (фронтальная), поставь ребром (проецирующая).','Посмотри на тетрадь, стоящую ребром, сверху: она видна линией — это и есть «собирательное» свойство.','Наклони тетрадь произвольно — общее положение: ни сверху, ни спереди она не видна линией.']},
10:{n:'картонка, карандаш',d:['Держи картонку наклонно (общее положение). Проведи по ней карандашом линию, которая везде на одной высоте над столом, — это горизонталь плоскости.','Проведи линию, параллельную «стене», — фронталь.','Покажи пальцем, как они выглядят сверху и спереди: где проекция параллельна оси x?']},
11:{n:'картонка, карандаш, пластилин',d:['Воткни карандаш в картонку перпендикулярно (через пластилин).','Проведи на картонке горизонталь и фронталь: карандаш перпендикулярен обеим.','Посмотри сверху: проекция карандаша перпендикулярна проекции горизонтали. Спереди — проекции фронтали.']},
12:{n:'наклонная картонка, карандаш',d:['Наклони картонку и положи на неё карандаш — он скатится по линии наибольшего наклона.','Проверь: эта линия перпендикулярна горизонтали картонки.','Угол между картонкой и столом — это угол между линией ската и её тенью на столе.']},
13:{n:'бумажный треугольник',d:['Вырежи треугольник и держи над столом.','Положи параллельно столу: сверху он виден в натуральную величину. Поставь ребром — сверху отрезок.','Наклони произвольно: обе проекции — треугольники, но искажённые.']},
14:{n:'лист бумаги, карандаш',d:['Проткни лист карандашом наклонно. Точка, где карандаш проходит лист, — точка встречи.','Посмотри сверху: часть карандаша под листом скрыта — видимость меняется ровно в точке встречи.','Скажи план вслух: «прямая пробивает плоскость — ищу точку встречи через вспомогательную плоскость».']}
};
function handsHTML(id){const h=HANDS[id];if(!h)return'';
return`<div class="box hands"><h4>Руками · 2 минуты</h4>Прежде чем читать — сделай. Так образ в голове строится из движения рук, а не из чужой картинки.<ol>${h.d.map(x=>`<li>${x}</li>`).join('')}</ol><div class="hn-need">Нужно: ${h.n}${h.corner?` · <button type="button" class="linkbtn" data-print="corner">заготовка угла плоскостей (A4)</button>`:''}</div></div>`;}
function ngLesson(v,id){
const l=COURSE.find(x=>x.id===id);if(!l){redir(H('ng','path'));return'';}
LID=id;
const ts=tasksOf(id),prev=COURSE.find(x=>x.id===id-1),d=lessonDone(id);
setLast({s:'ng',kind:'lesson',id,href:H('ng','path',id),label:'Урок '+id+'. '+l.title,sub:'Начертательная геометрия · теория'});
const nxt=lessonNextTarget(id);
let h=`<div class="lesson" id="lessonBody"><div class="lhead">
    <div class="eyebrow">Урок ${String(id).padStart(2,'0')} · ${l.part} · ${l.min} мин${d?' · <span class="badge ok">Пройдено</span>':''}</div>
    <h1>${l.title}</h1>
    <div class="goal"><b>Цель:</b> ${l.goal}</div></div>`;
h+=handsHTML(id);
l.blocks.forEach((b,i)=>{h+=renderBlock(b,i);});
h+='</div>';
const labs=(LAB_AT[id]||[]).map(k=>(window.LABS||[]).find(x=>x.id===k)).filter(Boolean);
if(labs.length)h+=`<section class="tryit" aria-labelledby="tryH"><div class="eyebrow">Попробуй сам</div><h2 id="tryH">Интерактив к уроку</h2>
    ${labs.length>1?`<div class="seg" role="tablist">${labs.map((x,i)=>`<button role="tab" data-lab="${x.id}" class="${i?'':'on'}">${x.t}</button>`).join('')}</div>`:''}
    <div id="labHost" class="labhost"></div></section>`;
h+=`<div class="lesson"><div class="nextinfo">${ts.length?`<div class="eyebrow">Задачи к уроку</div><div class="sti">${ts.map(n=>`<a class="it s${taskState(n)}" href="${H('ng','path','t'+n)}">№${n}${taskState(n)?' · '+(taskState(n)===2?'решено':'разобрано'):''}</a>`).join('')}</div>`:''}</div></div>`;
const prevLink=prev?`<a class="backlink" href="${H('ng','path',prev.id)}">← Предыдущий урок: ${prev.title}</a>`:'';
v.innerHTML=pageHTML({crumbs:[['Теория',H('ng','path')],['Урок '+id]],topNext:true,next:nxt,body:h+`<div class="lesson">${prevLink}</div>`});
NEXT=nxt;
if(labs.length){
const host=$('labHost'),mount=k=>{const L=labs.find(x=>x.id===k);mountLab(host,L)};
mount(labs[0].id);
v.querySelectorAll('.tryit [data-lab]').forEach(b=>b.onclick=()=>{v.querySelectorAll('.tryit [data-lab]').forEach(x=>{x.classList.toggle('on',x===b);});mount(b.dataset.lab);});
}
bindLessonInteractions();
return'Урок '+id+'. '+l.title;
}
function mountLab(host,L){if(!L){host.innerHTML='';return;}
try{host.innerHTML='';L.render(host);}catch(e){console.error(e);host.innerHTML='<div class="box warn"><h4>Интерактив</h4>Не удалось загрузить интерактив. Обнови страницу.</div>';}}
function setLessonDone(id,v){const d=ST.get('done',{});d[id]=v;ST.set('done',d);renderHProg();}
function openLesson(id){nav(H('ng','path',id));}
const DZ_SECS=[['cond','Условие'],['how','Как решать'],['ex','Пример'],['faq','Ошибки и защита'],['my','Сверить ответы'],['3d','Все тела в 3D']];
const DZ_3D={ng4:1};
const vesc=x=>String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const dzCourse=c=>c==='ig'?'Инженерная графика':'Начертательная геометрия';
const dzSubj=c=>c==='ig'?'Инж. графика':'Начерт';
function dzVar(){let n=0;try{n=+ST.get('dzvar',0)||0;if(!n){const o=ST.get('dzmine',{})||{};n=+o.ng||+o.ig||+Object.values(o).find(x=>+x>0)||+localStorage.getItem('nch2_igvar')||0;}}catch(e){}return n>=1&&n<=30?n:0;}
function dzSetVar(n){n=n>=1&&n<=30?n:0;ST.set('dzvar',n);try{['nch2_igvar','nch2_hwvar_2','nch2_hwvar_3'].forEach(k=>{if(n)localStorage.setItem(k,String(n));else localStorage.removeItem(k);});localStorage.removeItem('nch2_dzmine');}catch(e){}}
const dzMyN=d=>{const n=dzVar();return n&&n<=dzCount(d)?n:0;};
const dzCheckId=(id,code)=>id==='ng2'?{'2a':'2','2b':'2b','2c':'2c'}[code]:id==='ng3'?'3':null;
const dzChecks=d=>dzTypesOf(d).map(t=>dzCheckId(d.id,t.code)).filter((x,i,a)=>x&&window.HWCHECK&&HWCHECK.has(x)&&a.indexOf(x)===i);
const stW=n=>{const m=n%100,k=n%10;return(m>=11&&m<=14)?'шагов':k===1?'шаг':(k>=2&&k<=4)?'шага':'шагов';};
const dzSteps=t=>t?(t.parts||[t]).reduce((s,p)=>s+(p.steps||[]).length,0):0;
const DZ_RU=new WeakSet();
function dzExample(d,code){const f=d.examples&&d.examples[code];if(!f)return null;let t=null;try{t=f();}catch(e){console.error(e);}
if(t&&!DZ_RU.has(t)){DZ_RU.add(t);try{WB3.ruDec(t);}catch(e){}}return t;}
function dzCount(d){return d.V?Object.keys(d.V).length:(d.count||0);}
function dzTypesOf(d){return d.types||[{code:'all',from:1,to:dzCount(d),name:'Варианты 1–'+dzCount(d),text:d.text||''}];}
const dzBeta=d=>d.beta?' <i class="dz-beta">бета</i>':'';
const dzTyName=t=>t.name.replace(/^\d[а-яa-z]? · /,'');
const dzThumb=(d,n)=>d.id==='ig2'?'../ig/v'+String(n).padStart(2,'0')+'.jpg':'../dz/ig/'+d.num+'/img/v'+String(n).padStart(2,'0')+'.jpg';
const dzBetaNote=()=>`<div class="igx-beta dz-betab" role="note"><i>Бета</i><span><b>Раздел новый.</b> Решение строится по 3D-модели детали, прочитанной с чертежа задания. Сверь картинку варианта со своим заданием; нашёл расхождение — напиши, исправим.</span></div>`;
const DZ_BACK='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const dzBackHTML=h=>`<a class="dzx-back" href="${h}" data-dzback>${DZ_BACK}Назад</a>`;
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-dzback]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;if(DEPTH>0){e.preventDefault();history.back();}});
const DZ_PL='abvgde';
const DZ_SEND='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H6.5a4 4 0 0 0-4 4v8.5a4 4 0 0 0 4 4H13a4 4 0 0 0 4-4V15"/><path d="M15 9.8v2.7L21 8l-6-4.5v2.7C11 6.6 8.6 10 8.6 15.5 10 12.2 12.2 10.3 15 9.8z"/></svg>';
const dzShareHTML=(h,t,label,sub)=>`<button type="button" class="dzx-share${sub?' lg':''}" data-dzlink="${attr(h)}" data-title="${attr(t||'')}">${DZ_SEND}<span><b>${label||'Поделиться'}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;
const SHARE_STUB=/^(dz|ng|ig|epure|rk|ng\/rk2|ng\/path|(ng|ig)\d(\/\d{1,2})?|ng\/tasks\/\d{1,2}|ig\/wb\/\d{1,2})$/;
window.SHAREURL=function(h){h=String(h==null?location.hash:h);const at=h.indexOf('#');if(at<0&&/^https?:/.test(h))return h;h=at<0?'':h.slice(at);
const seg=h.replace(/^#\/?/,'').split('/').filter(Boolean),m=/^t(\d+)$/.exec(seg[2]||'');
if(seg[0]==='ng'&&seg[1]==='path'&&m)seg.splice(1,2,'tasks',m[1]);
for(let k=Math.min(seg.length,3);k>0;k--){const p=seg.slice(0,k).join('/');if(SHARE_STUB.test(p)){const rest=seg.slice(k).join('/');return location.origin+'/'+p+'/'+(rest?'?s='+rest:'');}}
return location.origin+'/'+(seg.length?'#/'+seg.join('/'):'');};
function dzLinkSet(b,h,t){if(!b)return;b.dataset.dzlink=h;b.dataset.title=t||'';}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dzlink]');if(!b)return;e.preventDefault();
const url=SHAREURL(b.dataset.dzlink);
try{FX.buzz('light');FX.shareMenu({url,title:b.dataset.title||document.title,heading:b.classList.contains('lg')?'Скинуть группе':'Поделиться'});}catch(_){try{FX.copy(url);}catch(__){}}});
function dzWidget(c){if(window.METHOD)return METHOD.dzList(c);const L=DZR.list(c);if(!L.length)return'';const m=dzVar(),sel=L.find(d=>d.id===ST.get('dzw_'+c,''))||L[0];
return`<section class="dzw" data-c="${c}" aria-label="ДЗ · ${dzCourse(c)}"><span class="dzw-k">ДЗ · ${dzCourse(c)}</span><h2>Открой свой вариант</h2>
    <div class="dzw-dz" role="radiogroup" aria-label="Какое ДЗ" style="--n:${L.length}">${L.map(d=>`<button type="button" role="radio" data-id="${d.id}" aria-checked="${d===sel}" class="${d===sel?'on':''}">ДЗ ${d.num}</button>`).join('')}</div>
    <p class="dzw-t">${vesc(sel.title)}${dzBeta(sel)}</p>
    <div class="dzw-go"><input inputmode="numeric" pattern="[0-9]*" maxlength="2" placeholder="№" autocomplete="off" value="${m||''}" aria-label="Мой вариант (один на все ДЗ)"><button type="button" class="btn dzw-open">Открыть вариант</button></div>
    <div class="dzw-l">${m?`<span class="dzw-mine">★ Мой вариант ${m}</span>`:''}${sel.method?`<a href="${HDZ(sel.id,'how')}">Как решать →</a>`:''}</div></section>`;}
function dzWidgetBind(v){v.querySelectorAll('.dzw').forEach(w=>{const c=w.dataset.c,inp=w.querySelector('input'),cur=()=>DZR.get(w.querySelector('.dzw-dz .on').dataset.id);
const foot=()=>{const d=cur(),n=dzVar();w.querySelector('.dzw-t').innerHTML=vesc(d.title)+dzBeta(d);
w.querySelector('.dzw-l').innerHTML=(n?`<span class="dzw-mine">★ Мой вариант ${n}</span>`:'')+(d.method?`<a href="${HDZ(d.id,'how')}">Как решать →</a>`:'');};
w.querySelectorAll('.dzw-dz button').forEach(b=>b.addEventListener('click',()=>{w.querySelectorAll('.dzw-dz button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on);});ST.set('dzw_'+c,b.dataset.id);foot();try{FX.buzz('tick');}catch(e){}}));
inp.addEventListener('input',()=>{const n=parseInt(inp.value,10);if(n>=1&&n<=30){dzSetVar(n);v.querySelectorAll('.dzw input').forEach(x=>{if(x!==inp)x.value=n;});v.querySelectorAll('.dzw').forEach(x=>x.__foot&&x.__foot());}});
w.__foot=foot;
const go=()=>{const d=cur(),n=parseInt(inp.value,10),N=dzCount(d);if(!(n>=1&&n<=N)){inp.focus();try{FX.note('Номер варианта — от 1 до '+N);}catch(e){}return;}dzSetVar(n);nav(HDZ(d.id,n));};
w.querySelector('.dzw-open').addEventListener('click',go);inp.addEventListener('keydown',e=>{if(e.key==='Enter')go();});});}
function dzHub(v,only){
const first=only?[only]:NAVSUBJ==='ig'?['ig','ng']:['ng','ig'];
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'dzx',body:`
   <div class="intro"><h1>${only?'ДЗ · '+dzCourse(only):'Домашние задания'}</h1></div>
   <div class="dzw-two">${first.map(dzWidget).join('')}</div>
   ${dzShareHTML('#/dz','Все ДЗ по начерту и инженерной графике — разбор своего варианта по шагам','Скинуть группе','каждый впишет свой вариант')}
   <details class="dzx-rules"><summary>Как оформить и защитить ДЗ</summary><div class="hw-rg">
    <div><b>Лист</b><p>Каждая задача — на отдельном листе (обычно А3). Рамка и основная надпись — по ГОСТ 2.301 и 2.104. Слева от основной надписи — таблица координат заданных точек.</p></div>
    <div><b>Построения</b><p>Сначала тонко карандашом. Линии построения не стирай: по ним проверяют ход решения. Это и есть черновик — на сайте он в цвете, чтобы было видно, что откуда взялось.</p></div>
    <div><b>Обводка</b><p>Заданное и найденное — сплошной основной линией, построения — сплошной тонкой, невидимое — штриховой (ГОСТ 2.303). Надписи — шрифтом 5 и 3,5 (ГОСТ 2.304). Это чистовик.</p></div>
    <div><b>Защита</b><p>Объясни каждый шаг: что строишь, зачем и по какой теореме. Типичные вопросы — в «Ошибки и защита» каждого ДЗ.</p></div></div></details>`});
dzWidgetBind(v);
return'ДЗ';}
function subjHome(v,c){
const svg=ic=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[ic]}</svg>`;
const nT=(window.WB3&&WB3.tasks?WB3.tasks.length:89),nW=(window.IG_WB||[]).length;
const R=c==='ng'?[['#/prep','lr','Подготовка к ДЗ и РК','курс по этапам: подзадачи перед решением'],[H('ng','tasks'),'nb','Рабочая тетрадь','все '+nT+' задач — разбор каждой по шагам'],[H('ng','rk2'),'rk','Подготовка к РК','план по шагам, билеты, пробный РК'],[H('epure'),'ep','3D-модель и эпюр','двигай точку — эпюр строится сам']]
:[['#/prep','lr','Подготовка к ДЗ и РК','курс по этапам: подзадачи перед решением'],[H('ig','rk3'),'rk','РК3 по инже','тренажёр: третий вид по двум, разрезы, деталь по чертежу — задания подбираются под тебя'],[H('ig','learn'),'lr','Учиться с нуля','виды, разрезы, сечения — один вариант по шагам'],[H('ig','points'),'tr','Защита точек','как найти две недостающие проекции точки'],[H('ig','wb'),'nb','Рабочая тетрадь',(nW?nW+' заданий: ':'')+'тела с отверстиями']];
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'dzx sjh',body:`
   <div class="intro"><h1>${dzCourse(c)}</h1></div>
   ${dzWidget(c)}
   <ul class="dzx-list sjh-list">${R.map(([h,ic,t,sub])=>`<li><a class="dzx-main" href="${h}"><span class="dzx-no" aria-hidden="true">${svg(ic)}</span><span class="dzx-t"><b>${t}</b><small>${sub}</small></span><span class="dzx-arr" aria-hidden="true">›</span></a></li>`).join('')}</ul>`});
dzWidgetBind(v);NEXT=null;
return dzCourse(c);}
const DZSEEN='nch_dzseen';
function dzSeen(id,k){try{const a=JSON.parse(localStorage.getItem(DZSEEN)||'{}')||{};if(k){a[id]=a[id]||{};a[id][k]=Date.now();localStorage.setItem(DZSEEN,JSON.stringify(a));}return a[id]||{};}catch(e){return{};}}
function dzDue(d){const p=window.PREP&&PREP.PLANS&&PREP.PLANS[d.id],w=p&&p.w;if(!w)return null;
const DAY=864e5,t=Date.UTC(2026,7,31)+((w-1)*7+4)*DAY,x=new Date(t),r=new Date(),now=Date.UTC(r.getFullYear(),r.getMonth(),r.getDate()),left=Math.round((t-now)/DAY);
const MON=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','нояб','дек'],WD=['вс','пн','вт','ср','чт','пт','сб'];
return{w,txt:WD[x.getUTCDay()]+', '+x.getUTCDate()+' '+MON[x.getUTCMonth()],left,st:left<0?'past':left<=7?'soon':'ok'};}
const dzPlain=(h,n)=>{const t=String(h||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,t.lastIndexOf(' ',n)).replace(/[,;:—–-]\s*$/,'')+'…':t;};
function dzPath(d,o){o=o||{};
const P=window.PREP&&PREP.PLANS&&PREP.PLANS[d.id],g=P?PREP.planProg(d.id):null,seen=dzSeen(d.id),m=dzMyN(d),has=m&&DZR.has(d.id,m),ng=d.course==='ng';
const S=[];
if(P){const nx=P.skills.findIndex((x,i)=>!PREP.stDone(d.id,i)),done=g.done===g.n;
S.push({k:'prep',done,t:'Подготовка',s:done?`Все ${g.n} уровней пройдены — навыки готовы`:`${g.done} из ${g.n} уровней · следующий: «${vesc(P.skills[nx].t)}»`,bar:g.n?g.done/g.n:0,
h:'#/prep/'+d.id,b:done?'Повторить':g.done?'Продолжить':'Начать'});}
if(d.method)S.push({k:'how',done:!!seen.how,t:'Методичка',s:'Главная мысль, алгоритм твоего типа, пример',h:HDZ(d.id,'how'),b:'Открыть'});
S.push(has?{k:'var',done:!!seen.var,t:'Свой вариант',s:`Вариант ${m} · ${ng?'сначала «Решаю сам», подсказка — на каждом шаге':'3D-модель, разбор по шагам и лист'}`,h:HDZ(d.id,m),b:'Открыть',change:1}
:m?{k:'var',done:false,t:'Свой вариант',s:`Вариант ${m}: разбор этого типа ещё готовится — пока метод и пример`,h:HDZ(d.id,'how'),b:'Метод',change:1}
:{k:'var',done:false,t:'Свой вариант',s:'Выбери номер — он запомнится для всех ДЗ',h:HDZ(d.id),b:'Выбрать вариант',pick:!!o.page});
const chk=[];if(d.method)chk.push(['Ошибки и защита',HDZ(d.id,'faq')]);if(dzChecks(d).length)chk.push(['Сверить ответы',HDZ(d.id,'my')]);if(!ng)chk.push(['Нормоконтроль листа','#/ig/nk']);
if(chk.length)S.push({k:'faq',done:!!seen.faq,t:'Самопроверка',s:ng?'Типичные ошибки, вопросы на защите'+(dzChecks(d).length?', сверка своих ответов':''):'Типичные ошибки и проверка листа по ГОСТ',h:chk[0][1],b:'Открыть',more:chk.slice(1)});
return{S,now:S.findIndex(x=>!x.done),has,m};
}
function dzRoute(d,o){o=o||{};const{S,now,has}=dzPath(d,o);
const N=n=>Array.from({length:n},(_,i)=>i+1);
return`<ol class="dr${o.deck?' deck':''}">${S.map((x,i)=>`<li class="dr-s${x.done?' done':''}${i===now?' now':''}" data-k="${x.k}">
    <span class="dr-n" aria-hidden="true">${x.done?'✓':i+1}</span>
    <div class="dr-b"><div class="dr-t"><b>${x.t}</b>${i===now?'<span class="dr-now">Сейчас</span>':''}</div><small>${x.s}</small>
      ${x.bar!=null?`<span class="dr-bar"><i style="width:${Math.round(x.bar*100)}%"></i></span>`:''}
      ${x.pick?`<div class="dzx-nums c6 dr-nums"${i===now?'':' hidden'}>${N(dzCount(d)).map(n=>DZR.has(d.id,n)?`<a href="${HDZ(d.id,n)}" data-setvar="${n}">${n}</a>`:`<span class="off" title="разбор этого типа готовится">${n}</span>`).join('')}</div>`:''}
      ${x.more&&x.more.length?`<span class="dr-more">${x.more.map(([t,h])=>`<a href="${h}">${t}</a>`).join('')}</span>`:''}
      ${x.change&&o.page?`<button type="button" class="dr-ch" data-dzchange>Другой вариант</button>`:''}</div>
    ${x.pick&&o.page?(i===now?'':`<button type="button" class="dr-go" data-dzpick aria-expanded="false">${x.b}</button>`)
:`<a class="dr-go" href="${x.h}"${x.k==='var'&&has?' data-dzvar':''} aria-label="${x.t}: ${x.b}"><span>${x.b}</span></a>`}</li>`).join('')}</ol>`;}
window.dzRoute=dzRoute;window.dzPath=dzPath;window.dzDue=dzDue;
function dzCard(v,d){
const ig=d.course==='ig',due=dzDue(d),ess=dzPlain(d.method&&(d.method.essence||d.method.idea)||d.text,190);
const ex=[];if(dzHasSec(d,'cond'))ex.push(['Условия вариантов',HDZ(d.id,'cond')]);if(dzHasSec(d,'ex'))ex.push(['Пример по шагам',HDZ(d.id,'ex')]);if(dzHasSec(d,'3d'))ex.push(['Все тела в 3D',HDZ(d.id,'3d')]);
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'dzx dzc'+(ig?' igx':''),body:`<div class="dzc-hd">${dzBackHTML(HDZ())}
      <div class="dzc-k">${dzCourse(d.course)} · ${vesc(d.label)}${d.beta?'<i class="dzc-beta">бета</i>':''}</div>
      <h1>${vesc(d.title)}</h1>
      <div class="dzc-meta">${due?`<span class="dzc-due ${due.st}">${due.st==='past'?'Срок был':'Сдать до'} ${due.txt}</span><span>${due.left>=0?(due.left===0?'сегодня':'через '+due.left+' дн.'):'неделя '+due.w}</span>`:''}<span>${dzCount(d)} вариантов</span></div>
      ${ess?`<p class="dzc-ess">${vesc(ess)}</p>`:''}</div>
    <h2 class="dzc-h">Путь к сдаче</h2>
    ${dzRoute(d,{page:true})}
    ${ig?`<details class="dzx-pics"><summary>Не помнишь номер — найди по картинке</summary><div class="igx-grid dz-vgrid">${DZR.numbers(d.id).map(n=>`<a class="igx-v" href="${HDZ(d.id,n)}" data-setvar="${n}"><span class="igx-img"><img alt="" loading="lazy" decoding="async" src="${dzThumb(d,n)}"></span><b>Вариант ${n}</b></a>`).join('')}</div></details>`:''}
    ${ex.length?`<div class="dzc-ex"><span>Ещё по заданию</span>${ex.map(([t,h])=>`<a href="${h}">${t}</a>`).join('')}</div>`:''}
    <p class="dzc-note">Шаги можно проходить в любом порядке — «Сейчас» подсказывает, с чего логичнее продолжить. <a href="#/method">Почему так</a></p>`});
const skipGate=()=>{try{window.PREP&&PREP.skipGate&&PREP.skipGate(d.id);}catch(e){}};
v.querySelectorAll('[data-setvar]').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();dzSetVar(+a.dataset.setvar);skipGate();redir(a.getAttribute('href'));}));
v.querySelectorAll('[data-dzvar]').forEach(a=>a.addEventListener('click',skipGate));
v.querySelectorAll('.dr-s').forEach(li=>li.addEventListener('click',e=>{if(e.target.closest('a,button,.dr-nums'))return;const a=li.querySelector('.dr-go');if(a)a.click();}));
const pk=v.querySelector('[data-dzpick]');if(pk)pk.onclick=()=>{const g=v.querySelector('.dr-nums');if(!g)return;g.hidden=!g.hidden;pk.setAttribute('aria-expanded',String(!g.hidden));pk.querySelector('span')||0;pk.textContent=g.hidden?'Выбрать вариант':'Скрыть';};
const ch=v.querySelector('[data-dzchange]');if(ch)ch.onclick=()=>{dzSetVar(0);dzCard(v,d);const s=v.querySelector('.dr-s[data-k="var"]');if(s)s.scrollIntoView({block:'center',behavior:'smooth'});};
return d.label+' · '+d.title;}
function dzPick(v,d){
const has=n=>DZR.has(d.id,n),N=dzCount(d),ig=d.course==='ig';
const num=n=>has(n)?`<a href="${HDZ(d.id,n)}" data-setvar="${n}">${n}</a>`:`<span class="off" title="решение этого типа готовится">${n}</span>`;
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const grid=`<div class="dzx-nums c6">${range(1,N).map(num).join('')}</div>`;
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'dzx'+(ig?' igx':''),body:dzTop(d,vesc(d.label)+' · '+vesc(d.title)+dzBeta(d))+dzPills(d,'')+(window.PREP?PREP.card(d.id):'')+
`<h2 class="dzx-h">Какой у тебя вариант?</h2>${grid}
   ${ig?`<details class="dzx-pics"><summary>Не помнишь номер — найди по картинке</summary><div class="igx-grid dz-vgrid">${DZR.numbers(d.id).map(n=>`<a class="igx-v" href="${HDZ(d.id,n)}" data-setvar="${n}"><span class="igx-img"><img alt="" loading="lazy" decoding="async" src="${dzThumb(d,n)}"></span><b>Вариант ${n}</b></a>`).join('')}</div></details>`:''}`});
v.querySelectorAll('[data-setvar]').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();dzSetVar(+a.dataset.setvar);redir(a.getAttribute('href'));}));
return d.label+' · '+d.title;}
const dzList=a=>a&&a.length?`<ul class="hw-err">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`:'';
const dzQA=a=>a&&a.length?`<div class="hw-qa">${a.map(q=>`<details><summary>${vesc(q.q)}</summary><p>${q.a}</p></details>`).join('')}</div>`:'';
function dzNums(d,t){const m=dzMyN(d);
return`<div class="var-nums">${Array.from({length:t.to-t.from+1},(_,i)=>t.from+i).map(n=>DZR.has(d.id,n)?`<a href="${HDZ(d.id,n)}"${m===n?' class="mine" title="Мой вариант"':''}>${n}</a>`:`<span class="off" title="решатель этого типа в работе">${n}</span>`).join('')}</div>`;}
function dzCond(d){const types=d.types?dzTypesOf(d):[];
if(!types.length)return`${d.text?`<section class="hw-sec"><p class="dz-text">${vesc(d.text)}</p></section>`:''}${d.sheet&&d.sheet.length?`<section class="hw-sec"><h2>Что сдать: лист А3</h2><ol class="hw-err">${d.sheet.map(x=>`<li>${x}</li>`).join('')}</ol></section>`:''}`;
return types.map(t=>{const ex=d.examples&&d.examples[t.code],cols=t.cols,pts=t.given||d.given||[];
const dimT=cols&&d.V?`<div class="hc-tw dz-dims"><table><thead><tr><th>№</th>${cols.map(c=>`<th>${vesc(DZ_COLS[c]||c)}</th>`).join('')}</tr></thead><tbody>${Array.from({length:t.to-t.from+1},(_,i)=>t.from+i).map(n=>`<tr><td>${n}</td>${cols.map(c=>`<td>${d.V[n][c]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
return`<section class="hw-sec dz-type" id="t-${t.code}"><div class="dz-range">Варианты ${t.from}–${t.to}</div><h2>${vesc(t.name)}</h2>
      ${t.text?`<p class="dz-text">${vesc(t.text)}</p>`:''}${pts.length?`<p class="dz-given">Дано в таблице варианта: ${pts.map(p=>'<b>'+p+'</b>').join(', ')} — координаты x, y, z, мм.</p>`:''}${dimT}
      ${dzNums(d,t)}
      <div class="dz-links"><a href="${HDZ(d.id,'how')}#m-${t.code}">Как решать этот тип →</a>${ex?`<a href="${HDZ(d.id,'ex',t.code)}">Пример по шагам →</a>`:''}</div></section>`;}).join('')+
(d.sheet?`<section class="hw-sec"><h2>Что должно быть на листе</h2>${dzList(d.sheet)}</section>`:'');}
const DZ_COLS={Dk:'Dк',dk:'dк',Hk:'Hк',Xk:'Xк',Yk:'Yк',Xc:'Xц',Yc:'Yц',Zc:'Zц',Dc:'Dц',Dp:'Dп',Xp:'Xп',Yp:'Yп',Xt:'Xт',Yt:'Yт',Dt:'Dт',Rt:'Rт',phi:'φ°',alpha:'α°',beta:'β°'};
function dzHow(d){const m=d.method;if(!m)return'<div class="box">Методика этого задания пишется.</div>';
const types=dzTypesOf(d),T=m.types||{};
const plan=p=>`<ol class="hw-algo">${p.map(a=>`<li><b>${vesc(a.t)}.</b> ${a.d}${a.why?`<span class="dz-why"><i>Почему так:</i> ${a.why}</span>`:''}</li>`).join('')}</ol>`;
const blocks=types.filter(t=>T[t.code]).map(t=>{const x=T[t.code];
return`<section class="hw-sec dz-mt" id="m-${t.code}">${d.types?`<div class="dz-range">Варианты ${t.from}–${t.to}</div><h2>${vesc(t.name)}</h2>`:'<h2>Порядок построения</h2>'}
      ${x.idea?`<p class="dz-idea">${x.idea}</p>`:''}${x.plan?plan(x.plan):''}
      ${x.answer?`<p class="dz-ans"><b>Что в ответе.</b> ${x.answer}</p>`:''}${x.check&&x.check.length?`<div class="dz-chk"><b>Проверь себя</b>${dzList(x.check)}</div>`:''}
      ${d.examples&&d.examples[t.code]?`<a class="dz-exl" href="${HDZ(d.id,'ex',t.code)}">▶ Этот тип — пример по шагам</a>`:''}</section>`;}).join('');
const other=types.filter(t=>!T[t.code]);
return`${m.essence?`<section class="hw-sec"><h2>Суть задания</h2><p>${m.essence}</p></section>`:''}
    ${m.idea?`<section class="hw-sec dz-key"><h2>Главная мысль</h2><p>${m.idea}</p></section>`:''}
    ${types.length>1?`<nav class="dz-jump" aria-label="Типы вариантов"><b>Твой тип:</b>${types.map(t=>`<a href="#m-${t.code}" data-jump="m-${t.code}">${t.from}–${t.to} · ${vesc(dzTyName(t))}</a>`).join('')}</nav>`:''}
    ${blocks}${other.length&&m.extra?`<section class="hw-sec hw-var">${m.extra}</section>`:''}
    ${m.sheet&&m.sheet.length?`<section class="hw-sec"><h2>Оформление листа</h2>${dzList(m.sheet)}</section>`:''}
    ${m.theory&&m.theory.length?`<section class="hw-sec"><h2>Что повторить</h2><ul class="hw-links">${m.theory.map(x=>`<li><a href="${x.h}">${vesc(x.t)}</a></li>`).join('')}</ul></section>`:''}`;}
function dzFaq(d){const m=d.method||{},T=m.types||{},types=dzTypesOf(d);
const mis=types.filter(t=>T[t.code]&&T[t.code].mistakes&&T[t.code].mistakes.length),def=types.filter(t=>T[t.code]&&T[t.code].defense&&T[t.code].defense.length);
const one=types.length<2||Object.keys(T).length<2;
const out=`<section class="hw-sec"><h2>Типичные ошибки</h2>${dzList(m.mistakes)}${mis.map(t=>`${one?'':`<h3 class="dz-h3">${vesc(t.name)}</h3>`}${dzList(T[t.code].mistakes)}`).join('')}</section>
    <section class="hw-sec"><h2>Что спрашивают на защите</h2>${dzQA(m.defense)}${def.map(t=>`${one?'':`<h3 class="dz-h3">${vesc(t.name)}</h3>`}${dzQA(T[t.code].defense)}`).join('')}</section>`;
return /<li>|<details>/.test(out)?out:'<div class="box">Список ошибок и вопросов защиты для этого задания пишется.</div>';}
function dzMy(d){return`<p class="lead">Выбери свой вариант в таблице и впиши свои ответы — сайт сверит их с условием задачи.</p>${dzChecks(d).map(x=>`<div class="dz-ck" data-ck="${x}">${HWCHECK.html(x)}</div>`).join('')}`;}
function dzPills(d,on){const m=dzMyN(d),ok=m&&DZR.has(d.id,m),ng=d.course==='ng',L=[];
L.push(['',ng?'Разбор по шагам':'Разбор',ok?HDZ(d.id,m):HDZ(d.id)]);
if(ng&&ok&&d.id==='ng3')L.push(['sheet','Как на листе',HDZ(d.id,m,'sheet')]);
if(ng&&ok){L.push(['list','Чистовик',HDZ(d.id,m,'list')]);L.push(['draft','Черновик',HDZ(d.id,m,'draft')]);}
if(dzChecks(d).length)L.push(['my','Сверить ответы',HDZ(d.id,'my')]);
if(DZ_3D[d.id])L.push(['3d','Все в 3D',HDZ(d.id,'3d')]);
return`<nav class="dzx-pills" aria-label="${vesc(d.label)}">${L.map(([k,t,h])=>`<a href="${h}"${k===on?' class="on" aria-current="page"':''}>${t}</a>`).join('')}</nav>`;}
const dzHasSec=(d,k)=>k==='3d'?!!DZ_3D[d.id]:k==='ex'?!!d.examples:k==='my'?dzChecks(d).length>0:k==='cond'?!!(d.types||d.text||d.sheet):(k==='how'||k==='faq')&&!!d.method;
function dz3D(v,d,sub){
const my=dzMyN(d),types=dzTypesOf(d),nums=t=>Array.from({length:t.to-t.from+1},(_,i)=>t.from+i);
const body=`<p class="d3-lead">Каждое тело ДЗ — объёмная модель по размерам твоего варианта. Крути пальцем, смотри «Спереди» и «Сверху» — это и есть твой эпюр; листай шаги — линии пересечения строятся прямо на телах.</p>
    ${my&&DZR.has(d.id,my)?`<button type="button" class="d3-my" data-d3="${my}"><span>Мой вариант</span><b>${my}</b><i>Открыть в 3D →</i></button>`:''}
    <div class="d3-grid">${types.map(t=>`<section class="d3-c" aria-label="Варианты ${t.from}–${t.to}">
      <button type="button" class="d3-pic" data-d3="${my&&my>=t.from&&my<=t.to?my:t.from}" aria-label="Открыть в 3D: варианты ${t.from}–${t.to}"><img src="../img/ng4-3d-${t.code}.webp" alt="" width="640" height="400" loading="lazy" decoding="async"><span>3D</span></button>
      <div class="d3-t"><span class="d3-k">Варианты ${t.from}–${t.to}</span><b>${vesc(t.name)}</b></div>
      <div class="d3-n" role="group" aria-label="Вариант">${nums(t).map(n=>`<button type="button" data-d3="${n}"${n===my?' class="mine" title="Мой вариант"':''}>${n}</button>`).join('')}</div></section>`).join('')}</div>`;
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'hwwrap dzwrap dzx',body:dzTop(d,vesc(d.label)+' · все тела в 3D')+dzPills(d,'3d')+body});
dzPillsScroll(v);
const go=n=>{if(!window.TASK3D||!DZR.has(d.id,n))return;const b=v.querySelector('.d3-my'),x=[...v.querySelectorAll('[data-d3="'+n+'"]')];
x.forEach(e=>e.classList.add('busy'));if(b)b.disabled=true;
setTimeout(()=>{try{const r=DZR.solve(d.id,n);TASK3D.open(r.task,0,0);}catch(e){console.error(e);}x.forEach(e=>e.classList.remove('busy'));if(b)b.disabled=false;},30);};
v.querySelectorAll('[data-d3]').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.d3)));
if(sub&&/^\d+$/.test(sub))setTimeout(()=>go(+sub),60);
return d.label+' · все тела в 3D';}
function dzTop(d,title,share){return`<div class="dzx-top">${dzBackHTML(HDZ(d.id))}<h1>${title}</h1>${share||''}</div>`;}
function condRepHTML(d,n){let sent=false;try{sent=!!localStorage.getItem('crep_'+d.id+'_'+n);}catch(e){}
if(sent)return`<div class="crep"><span class="crep-ok">✓ Автор знает, что вариант ${n} не сходится с условием, — поправит</span></div>`;
return`<div class="crep" data-crep="${vesc(d.id)}" data-n="${n}" data-where="${vesc(dzCourse(d.course)+' · '+d.label+' · вариант '+n)}"><button type="button" class="crep-b" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>Не сходится с условием задания?</button></div>`;}
document.addEventListener('click',e=>{const box=e.target.closest&&e.target.closest('.crep[data-crep]');if(!box)return;
const id=box.dataset.crep,n=+box.dataset.n,where=box.dataset.where,api=String(self.CLUB_API||'').replace(/\/$/,'');
if(e.target.closest('.crep-b')){
box.innerHTML=`<div class="crep-f" role="group" aria-label="Сообщить об ошибке"><b>Вариант ${n} не совпадает с заданием?</b><p>Напиши, что не так: какое изображение, какой размер или форма. Автор получит сообщение сразу и переделает вариант.</p>
      <textarea maxlength="1500" placeholder="Например: на главном виде вырез — трапеция, а на сайте треугольник; размер 35 — не 40"></textarea>
      <div class="crep-a"><button type="button" class="crep-go">Отправить</button><button type="button" class="crep-no">Отмена</button></div><div class="crep-er" role="alert"></div></div>`;
const ta=box.querySelector('textarea');if(ta)ta.focus();return;}
if(e.target.closest('.crep-no')){box.outerHTML=condRepHTML(DZR.get(id),n);return;}
if(e.target.closest('.crep-go')){const b=e.target.closest('.crep-go'),er=box.querySelector('.crep-er'),text=(box.querySelector('textarea')||{}).value||'';
if(!api){location.hash='#/ask';return;}
b.disabled=true;b.textContent='Отправляю…';er.textContent='';
const h={'content-type':'application/json'};try{const t=localStorage.getItem('lk_tok');if(t)h.authorization='Bearer '+t;}catch(x){}
fetch(api+'/api/report',{method:'POST',headers:h,cache:'no-store',body:JSON.stringify({dz:id,n,where,src:HDZ(id,n),text:text.trim()})})
.then(r=>r.json().catch(()=>({})).then(j=>{if(!r.ok)throw new Error(j.error||('Ошибка '+r.status));}))
.then(()=>{try{localStorage.setItem('crep_'+id+'_'+n,String(Date.now()));}catch(x){}box.outerHTML=`<div class="crep"><span class="crep-ok" role="status">✓ Отправлено. Спасибо — автор поправит вариант ${n}</span></div>`;})
.catch(x=>{b.disabled=false;b.textContent='Отправить ещё раз';er.innerHTML=vesc(x&&x.message&&!/fetch/i.test(x.message)?x.message:'Нет связи с сервером.')+' Или <a href="#/ask">задай вопрос</a>.';});}});
function dzSec(v,d,sec,sub){
if(sec==='3d')return dz3D(v,d,sub);
if(sec==='ex'){const types=dzTypesOf(d).filter(t=>d.examples&&d.examples[t.code]);const code=sub||(types.length===1?types[0].code:null);
if(code&&d.examples&&d.examples[code])return dzExView(v,d,code);
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'hwwrap dzwrap dzx',body:dzTop(d,vesc(d.label)+' · пример')+dzPills(d,'ex')+
`<div class="dz-grid">${types.map(t=>{const tk=dzExample(d,t.code),s=dzSteps(tk);
return`<a class="dz-card dz-cm" href="${HDZ(d.id,'ex',t.code)}"><span class="dz-num">Варианты ${t.from}–${t.to}</span><b>${vesc(t.name)}</b><small>▶ ${s} ${stW(s)}</small></a>`;}).join('')}</div>`});
return d.label+' · пример';}
const t=(DZ_SECS.find(x=>x[0]===sec)||DZ_SECS[0])[1];
const body=sec==='how'?dzHow(d):sec==='faq'?dzFaq(d):sec==='my'?dzMy(d):dzCond(d);
if(sec==='how'||sec==='faq')dzSeen(d.id,sec);if(sec==='my')dzSeen(d.id,'faq');
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'hwwrap dzwrap dzx',body:dzTop(d,vesc(d.label)+' · '+t)+dzPills(d,sec)+body});
if(sec==='my')v.querySelectorAll('.dz-ck').forEach(b=>{try{HWCHECK.bind(b,b.dataset.ck);}catch(e){}});
dzPillsScroll(v);
v.querySelectorAll('[data-jump]').forEach(a=>a.addEventListener('click',e=>{const el=document.getElementById(a.dataset.jump);if(el){e.preventDefault();el.scrollIntoView({behavior:'smooth',block:'start'});}}));
setLast({s:d.course,kind:'dz',id:d.id+'/'+sec,href:HDZ(d.id,sec),label:d.label+'. '+t,sub:dzCourse(d.course)+' · ДЗ'});
return d.label+' · '+t;}
function dzPillsScroll(v){const tb=v.querySelector('.dzx-pills'),on=tb&&tb.querySelector('a.on');if(on)tb.scrollLeft=Math.max(0,on.offsetLeft-tb.offsetLeft-16);}
function dzExView(v,d,code){const task=dzExample(d,code),t=(d.types||[]).find(x=>x.code===code)||{name:''};
if(!task){v.innerHTML=pageHTML({crumbs:null,body:dzTop(d,vesc(d.label)+' · пример')+'<div class="box warn">Пример не построился.</div>'});return d.label;}
const L=Object.keys(d.examples),i=L.indexOf(code),nx=L[i+1];
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'taskwrap hwwrap',body:
dzTop(d,vesc(d.label)+' · пример')+`<div class="hw-plate slim" role="note">Пример: ${vesc(t.name)}.</div><div id="dzPl"></div>`});
document.body.classList.add('inplayer');
PLR=PLAYER.mount($('dzPl'),task,{backHref:HDZ(),backLabel:'Ко всем ДЗ',afterText:nx?'Следующий тип':'Мой вариант',onDone:()=>{try{location.hash=nx?HDZ(d.id,'ex',nx):HDZ(d.id);}catch(e){}}});
setLast({s:d.course,kind:'dz',id:d.id+'/ex/'+code,href:HDZ(d.id,'ex',code),label:d.label+' · пример: '+t.name,sub:dzCourse(d.course)+' · ДЗ'});
return d.label+' · пример';}
const dzVarTitle=(d,n)=>`<span class="dzx-tl">${vesc(d.label)}<i> · ${vesc(d.title)}</i></span><span class="dzx-tn">вариант ${n}</span>`;
function dzVariant(v,d,n,extra){
if(false&&window.PREP&&PREP.gate&&PREP.gate(v,d.id,()=>{document.title=dzVariant(v,d,n,extra)+' · Начерт';try{scrollTo(0,0);}catch(e){}},'вариант '+n))return d.label+' · подготовка';
if(d.course==='ig'){if(dzMyN(d)===n)dzSeen(d.id,'var');return dzPart(v,d,n);}
const mode=extra==='list'?'final':extra==='draft'?'draft':extra==='sheet'&&d.id==='ng3'?'sheet':'steps',t=DZR.typeOf(d.id,n)||{name:''},base=HDZ(d.id,n),pl=extra&&extra.length===1?DZ_PL.indexOf(extra):-1;
const miss=html=>{v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'hwwrap dzwrap dzx',body:dzTop(d,vesc(d.label)+' · вариант '+n)+html});return d.label+' · вариант '+n;};
if(!d.V||!d.V[n])return miss(`<div class="box warn">Нет варианта ${n}. <a href="${HDZ()}">Впиши свой вариант</a></div>`);
if(!DZR.has(d.id,n))return miss(`<div class="box warn"><h4>${vesc(d.label)}, вариант ${n}</h4>Решатель для типа «${vesc(t.name)}» ещё в работе. Пока — <a href="${HDZ(d.id,'how')}#m-${t.code}">как решать этот тип</a>${d.examples&&d.examples[t.code]?` и <a href="${HDZ(d.id,'ex',t.code)}">пример по шагам</a>`:''}.</div>`);
let res;try{res=DZR.solve(d.id,n);}catch(e){console.error(e);res={why:String(e&&e.message||e)};}
if(!res||!res.task)return miss('<div class="box warn">Вариант не решился: '+vesc(res&&res.why||'')+'</div>');
const meta=DZR.meta(d.id,n),parts=res.task.parts||[res.task],pi=pl>0&&pl<parts.length?pl:0,mine=dzMyN(d)===n;
if(mine)dzSeen(d.id,'var');
const on=mode==='final'?'list':mode==='draft'?'draft':mode==='sheet'?'sheet':'';
const pills=mine?dzPills(d,on):`<nav class="dzx-pills" aria-label="Вариант ${n}"><a href="${base}"${on===''?' class="on"':''}>Разбор по шагам</a>${d.id==='ng3'?`<a href="${base}/sheet"${on==='sheet'?' class="on"':''}>Как на листе</a>`:''}<a href="${base}/list"${on==='list'?' class="on"':''}>Чистовик</a><a href="${base}/draft"${on==='draft'?' class="on"':''}>Черновик</a></nav>`;
const headTop=dzTop(d,dzVarTitle(d,n),dzShareHTML(mode==='steps'&&pi?HDZ(d.id,n,DZ_PL[pi]):HDZ(d.id,n,...(mode==='steps'?[]:[extra])),d.label+', вариант '+n+' — разбор по шагам'));
const head=dzTop(d,dzVarTitle(d,n),dzShareHTML(mode==='steps'&&pi?HDZ(d.id,n,DZ_PL[pi]):HDZ(d.id,n,...(mode==='steps'?[]:[extra])),d.label+', вариант '+n+' — разбор по шагам'))+pills+(window.METHOD?METHOD.strip(d,n):'')+condRepHTML(d,n);
if(mode==='sheet'){v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'hwwrap dzx dzx-varp',body:`${head}
      <p class="var-note">Разбор как на листе: <b>А</b> — алгоритм словами, <b>Б</b> — в пространстве, <b>В</b> — на чертеже, по строчке на шаг. Чёрным — данные, синим — новые проекции и повёрнутое, красным — ответ; новое на шаге — оранжевым, обратный переход (точку — назад на π₁ и π₂) — фиолетовым. Данные — твоего варианта ${n}.</p>
      <div id="dzSheetPl"></div>${PROMO.askHTML('dz3-'+n,'Не сходится с твоим листом?','Приложи фото листа — отвечу лично, прямо здесь.')}`});
try{const V=d.V[n];EPX.player($('dzSheetPl'),()=>PYR({A:V.A,B:V.B,C:V.C,S:V.S}));}catch(e){console.error(e);$('dzSheetPl').textContent='Разбор не построился';}
dzPillsScroll(v);return meta.title+' · вариант '+n+' · как на листе';}
if(mode==='steps'){v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'taskwrap hwwrap dzx dzx-varp dzx-clean',body:`${headTop}<div id="dzPl"></div>`});
document.body.classList.add('inplayer');
const onPart=k=>{const x=k&&parts.length>1?[DZ_PL[k]]:[],h=HDZ(d.id,n,...x),lbl=parts.length>1&&parts[k]&&parts[k].l?', задача '+parts[k].l:'';
if(location.hash!==h){try{history.replaceState(history.state,'',h);CURH=location.hash;}catch(e){}}
dzLinkSet(v.querySelector('.dzx-top .dzx-share'),h,d.label+', вариант '+n+lbl+' — разбор по шагам');};
const tryKey='nch_dzmode',tryM=(()=>{if(!mine||d.course!=='ng')return undefined;try{return(JSON.parse(localStorage.getItem(tryKey)||'{}')||{})[d.id]||'try';}catch(e){return'try';}})();
PLR=PLAYER.mount($('dzPl'),res.task,{backHref:HDZ(d.id),backLabel:'К заданию',afterText:'Чистовик листа',posKey:base,start:pi?'p'+(pi+1)+'s0':undefined,onPart,mode:'watch',noModes:true,noForm:true,drag:true,luka:/^ng[1-5]$/.test(d.id)?{dz:d.id,n}:null,lean:true,foot:`<div class="pl-foot">${condRepHTML(d,n)}</div>`,
onMode:m=>{if(!mine||d.course!=='ng')return;try{const o=JSON.parse(localStorage.getItem(tryKey)||'{}')||{};o[d.id]=m;localStorage.setItem(tryKey,JSON.stringify(o));}catch(e){}},onDone:()=>{try{location.hash=base+'/list';}catch(e){}}});}
else{const sh=SHEET.ng(res,meta,mode,{bare:mode!=='draft'}),fname=d.id+'-v'+n+(mode==='draft'?'-chernovik':'-chistovik');
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'hwwrap varwrap dzx dzx-varp',body:`${head}
      ${mode==='draft'?`<p class="var-note">${mode==='draft'?'Черновик':'Чистовик'} листа: формат ${sh.format}, масштаб ${sh.scale}. ${mode==='draft'?'Построения в цвете — видно, что откуда взялось; так проверяют ход решения.':'Линии по ГОСТ 2.303: данное и найденное — основной, построения — тонкой, невидимое — штриховой.'}</p>`:''}
      <div class="var-acts"><button class="btn pri" type="button" id="varPrint">Открыть для печати (А3, 100 %)</button></div>
      <div class="var-sheet">${sh.svg.replace(/width="297mm" height="420mm"/,'width="100%" style="height:auto;max-width:900px;display:block;margin:0 auto;background:#fff"')}</div>`});
const b=$('varPrint');if(b)b.addEventListener('click',()=>SHEET.print(sh.svg,meta.title+' · вариант '+n,fname));}
dzPillsScroll(v);
setLast({s:d.course,kind:'dz',id:d.id+'/'+n,href:base,label:meta.title+' · вариант '+n,sub:dzCourse(d.course)+' · ДЗ'});
return meta.title+' · вариант '+n+(mode==='steps'?'':mode==='final'?' · чистовик':' · черновик');}
function dzPart(v,d,n){let m=null;try{m=d.part(n);}catch(e){console.error(e);}
if(!m||!window.IGUI){v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'igx dzwrap dzx',body:dzTop(d,vesc(d.label)+' · вариант '+n)+`<div class="box warn"><h4>${vesc(d.label)}, вариант ${n}</h4>Этого варианта пока нет. <a href="${HDZ()}">Впиши свой вариант</a>.</div>`});return d.label+' · вариант '+n;}
IGUI.partPage(v,{model:m,direct:true,head:'<div class="dzx-clean">'+dzTop(d,dzVarTitle(d,n),dzShareHTML(HDZ(d.id,n),d.label+', вариант '+n+' — разбор по шагам, 3D и лист'))+'</div>',
crumbs:null,title:'Вариант '+n,back:[HDZ(d.id),'К заданию'],docTitle:d.label+' · вариант '+n,beta:'',
img:d.img?d.img(n):'',learn:!!d.learn,tb:{name:'Вариант '+n,sub:m.title||d.title,task:d.label},fig:d.label+(m.title?' · '+m.title:', вариант '+n),q:'Достроить виды и выполнить необходимые разрезы.',luka:/^ig[3-6]$/.test(d.id)?{dz:d.id,n}:null,
sheet:d.id==='ig2'?null:mode=>IGS.sheet({md:m,nv:n,key:d.id+'-'+n,dims:m.dims||[]},mode),
bottom:condRepHTML(d,n)});
setLast({s:d.course,kind:'dz',id:d.id+'/'+n,href:HDZ(d.id,n),label:d.label+' · вариант '+n,sub:dzCourse(d.course)+' · ДЗ'});
return d.label+' · вариант '+n;}
function dzView(v,r){
if(!window.DZR){v.innerHTML=pageHTML({crumbs:null,body:'<div class="box warn"><h4>ДЗ</h4>Раздел не загрузился. Обнови страницу.</div>'});return'ДЗ';}
if(!r.tab)return dzHub(v);
const d=DZR.get(r.tab);if(!d||!d.num){setTimeout(()=>redir(HDZ()),0);return'ДЗ';}
if(r.item&&/^\d+$/.test(r.item))return dzVariant(v,d,+r.item,r.sub);
if(window.METHOD&&(!r.item||r.item==='how'||r.item==='faq'||r.item==='m'))return METHOD.view(v,d,r.item==='how'?'algo':r.item==='faq'?'err':r.item==='m'?r.sub:null);
if(r.item&&dzHasSec(d,r.item))return dzSec(v,d,r.item,r.sub);
if(r.item){setTimeout(()=>redir(HDZ(d.id)),0);return d.label;}
return dzCard(v,d);}
function viewDZ(v,r){if(r.short||!r.tab)return dzView(v,r);
if((r.tab==='ng'||r.tab==='ig')&&!r.item&&window.DZR){NAVSUBJ=r.tab;return dzHub(v,r.tab);}
setTimeout(()=>redir(/^(ng|ig)\d$/.test(r.tab)?HDZ(r.tab,r.item,r.sub,r.extra):HDZ()),0);return'ДЗ';}
function dzOld(c,r){const id=r.item?c+r.item:'';setTimeout(()=>redir(id?HDZ(id,r.sub,r.extra):HDZ()),0);return'ДЗ';}
function dzLegacy(r){const L={'1':'ng1','2':'ng2','2b':'ng2','2c':'ng2','3':'ng3','4a':'ng4','4b':'ng4','4':'ng4','5':'ng5'},T={'2':'2a','2b':'2b','2c':'2c','4a':'4a2','4b':'4b3'};
if(r.tab==='hw'){const id=L[String(r.item||'').toLowerCase()];if(!id)return HDZ();return r.sub==='ex'?HDZ(id,'ex',T[r.item]||''):HDZ(id,T[r.item]&&id==='ng2'?'how':'');}
const m=/^dz(\d)$/.exec(r.item||'');if(!m)return HDZ();return HDZ('ng'+m[1],r.sub||'',r.sub?r.extra||'':'');}
const SECS=[['Проецирование точки',1,8],['Проецирование прямой. Следы',9,16],['Взаимное положение прямых',17,22],
['Плоскость. Точка и прямая в плоскости',23,30],['Плоские фигуры',31,34],['Прямая и плоскость. Две плоскости',35,50],
['Способы преобразования чертежа',51,67],['Поверхности и их пересечения',68,78],['Задачи повышенной трудности',79,89]];
function secOf(n){const s=SECS.find(s=>n>=s[1]&&n<=s[2]);return s?{t:s[0]}:null;}
const SURFCARD=`<a class="surfcard" href="#/ng/surf"><svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M8 38 C14 20 20 14 24 10 C28 14 34 20 40 38" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8 38 L24 10 M16 38 L24 10 M32 38 L24 10 M40 38 L24 10" stroke="currentColor" stroke-width="1.2" opacity=".55"/><path d="M8 38 Q24 46 40 38" fill="none" stroke="#d4322c" stroke-width="2.4"/></svg><span><b>Как образуются поверхности — в 3D</b><small>Коноид, геликоиды, гиперболоид, тор: образующая движется, поверхность «заметается». В задачах раздела — кнопки «3D» и «▶ Как образуется».</small></span><i aria-hidden="true">→</i></a><a class="surfcard" href="#/ng/surf/x"><svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M6 20 H42 M6 32 H42" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M17 6 V42 M31 6 V42" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/><path d="M17 20 Q24 28 31 20 M17 32 Q24 24 31 32" fill="none" stroke="#d4322c" stroke-width="2.6"/></svg><span><b>Как пересекаются поверхности — в 3D</b><small>Два цилиндра, сфера и конус, тор: линия пересечения вычисляется вживую — проницание, врезка, теорема Монжа, кривая Вивиани, посредники.</small></span><i aria-hidden="true">→</i></a>`;
let nbFilter='all',nbQuery='';
const NB_NOW={ng:[['2026-11-23',72]],ig:[['2026-11-23',11]]};
function nbNow(c){const L=NB_NOW[c]||[],t=new Date(Date.now()+3*3600e3).toISOString().slice(0,10);let n=null;L.forEach(([d,k])=>{if(d<=t)n=k;});return n;}
function nbRing(v,o){
const key='nb_cur_'+o.id,items=o.items,now=nbNow(o.id);let start=now!=null?items.findIndex(it=>it.n===now):-1;
if(start<0)start=items.findIndex(it=>it.n===ST.get(key,null));if(start<0)start=Math.max(0,items.findIndex(it=>!it.done));
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'nb2',body:`
   <nav class="nb-sj" aria-label="Предмет"><a href="#/ng/tasks" class="${o.id==='ng'?'on':''}">Начерт</a><a href="#/ig/wb" class="${o.id==='ig'?'on':''}">Инжа</a></nav>
   <div class="nb2-hd"><h1>Тетрадь</h1><span class="nb2-cnt"><b id="nbCur">${items[start].n}</b> / ${items[items.length-1].n}</span></div>
   <div id="nbRing"></div>
   <div class="nb2-go"><form id="nbJump" role="search" aria-label="Перейти к номеру"><span>№</span><input id="nbNum" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="${items[start].n}" aria-label="Номер задачи"></form>
    <a class="nb2-open" id="nbOpen" href="${items[start].href}">Открыть<span aria-hidden="true">→</span></a></div>
   ${o.more||''}`});
NEXT=null;
if(!window.RING)return;
const R=RING.mount($('nbRing'),{items,start,label:o.subj+' · тетрадь',onFront:(it)=>{ST.set(key,it.n);const c=$('nbCur'),b=$('nbOpen');if(c)c.textContent=it.n;if(b){b.href=it.href;b.firstChild.textContent=o.open+' '+it.n+' ';}}});
const f=$('nbJump'),inp=$('nbNum');
const jump=()=>{const n=parseInt(inp.value,10);const i=items.findIndex(it=>it.n===n);if(i>=0&&R)R.go(i);else if(inp.value){f.classList.remove('bad');void f.offsetWidth;f.classList.add('bad');}};
inp.addEventListener('input',()=>{clearTimeout(inp._t);inp._t=setTimeout(jump,350);});
f.addEventListener('submit',e=>{e.preventDefault();const n=parseInt(inp.value,10),it=items.find(x=>x.n===n);if(it)nav(it.href);});
}
const NB_COL='abcfdeghi';
function ngTasks(v){
const items=WB3.tasks.map(t=>t.n).filter(n=>typeof n==='number').sort((a,b)=>a-b).map(n=>{const si=Math.max(0,SECS.findIndex(s=>n>=s[1]&&n<=s[2]));
return{n,href:H('ng','tasks',n),col:NB_COL[si%NB_COL.length],sec:SECS[si][0],done:taskState(n)>0,aria:'Задача '+n};});
nbRing(v,{id:'ng',subj:'Начерт',open:'Задача',items});
return'Решённая тетрадь';
}
function renderNB(){
const chips=[['all','Все'],['new','Не начаты'],['1','Разобраны'],['2','Решил сам']];
$('nbChips').innerHTML=chips.map(c=>`<button class="chip${nbFilter===c[0]?' on':''}" data-f="${c[0]}" aria-pressed="${nbFilter===c[0]}">${c[1]}</button>`).join('');
document.querySelectorAll('#nbChips .chip').forEach(c=>c.onclick=()=>{nbFilter=c.dataset.f;renderNB();});
const q=nbQuery.toLowerCase().trim();
let html='';
SECS.forEach(s=>{
let cells='',cnt=0,have=0;
for(let n=s[1];n<=s[2];n++){
const t=WB3.get(n);if(t)have++;
const st=taskState(n);
if(t){
if(nbFilter==='new'&&st)continue;if(nbFilter==='1'&&st!==1)continue;if(nbFilter==='2'&&st!==2)continue;
if(q&&!(t.q+' '+(t.ans||'')).toLowerCase().includes(q))continue;
cells+=`<a class="tile s${st}" href="${H('ng','tasks',n)}"><b>${n}${window.has3D&&has3D(t)?'<i class="t3b" title="Можно посмотреть в 3D">3D</i>':''}</b><span>${short(t.q,64)}</span>${st?`<em class="tst">${st===2?'Решено сам':'Разобрано'}</em>`:''}</a>`;cnt++;
}else if(!q&&nbFilter==='all'){cells+=`<div class="tile off"><b>${n}</b><span>скоро</span></div>`;cnt++;}
}
if(cnt)html+=`<div class="grp">${s[0]} <i>${have}/${s[2]-s[1]+1}</i></div>${s[1]===68&&!q?SURFCARD:''}<div class="tiles">${cells}</div>`;
});
$('nbList').innerHTML=html||'<div class="empty">Ничего не нашлось.</div>';
}
function taskByKey(k){
if(typeof k==='number'||/^\d+$/.test(String(k)))return WB3.get(+k);
for(const tk of(typeof TK3!=='undefined'?TK3:[]))for(const t of tk.tasks)if(t.key===k)return t;
return null;
}
function tkFlat(){const a=[];(typeof TK3!=='undefined'?TK3:[]).forEach(tk=>tk.tasks.forEach(t=>a.push({tk,t})));return a;}
let PL_END=null;
function openTaskView(v,key,ctx,start){
const endKey=PL_END;PL_END=null;
const t=taskByKey(key);if(!t){redir(H('ng','tasks'));return'';}
const tryNow=start==='try';if(tryNow)start=null;
CURT=key;
const isTk=ctx==='tk';
let crumbs,after=null,afterText='',prev=null;
const sec=(secOf(+key)||{}).t;
const tno='Задача №'+key;
if(ctx==='path'){
crumbs=[['Теория',H('ng','path')],[tno]];
const it=routeItems(),i=it.findIndex(x=>x.k==='task'&&x.n===+key),nx=i<0?nextItem():(it[i+1]||null);
const pv=i>0?it[i-1]:null;if(pv)prev={href:itemHref(pv),label:pv.k==='lesson'?'Урок '+pv.id:'Задача №'+pv.n,short:pv.k==='lesson'?'Урок '+pv.id:'№'+pv.n,task:pv.k==='task'?String(pv.n):null};
after=nx?{href:itemHref(nx)}:{href:H('ng','check')};afterText=nx?(nx.k==='lesson'?'Дальше: урок '+nx.id+' — '+COURSE.find(x=>x.id===nx.id).title:'Дальше: задача №'+nx.n):'Дальше: подготовка к РК';
setLast({s:'ng',kind:'task',ctx:'path',id:+key,href:H('ng','path','t'+key),label:'Задача №'+key,sub:short(t.q,90)});
}else if(ctx==='tasks'){
crumbs=[['Тетрадь',H('ng','tasks')],[tno]];
const all=WB3.tasks.map(x=>x.n).filter(n=>typeof n==='number').sort((a,b)=>a-b),i=all.indexOf(+key),nx=i>=0&&i<all.length-1?all[i+1]:null;
after=nx!=null?{href:H('ng','tasks',nx)}:{href:H('ng','check')};afterText=nx!=null?'Дальше: задача №'+nx:'Дальше: подготовка к РК';
const pv=i>0?all[i-1]:null;if(pv!=null)prev={href:H('ng','tasks',pv),label:'Задача №'+pv,short:'№'+pv,task:String(pv)};
setLast({s:'ng',kind:'task',ctx:'tasks',id:+key,href:H('ng','tasks',key),label:'Задача №'+key,sub:short(t.q,90)});
}else if(ctx==='tk'){
const fl0=tkFlat(),me=fl0.find(x=>x.t.key===key),rk2=!!(me&&me.tk.rk===2),fl=fl0.filter(x=>!!x.tk.rk===rk2),i=fl.findIndex(x=>x.t.key===key),cur=fl[i]||{tk:{title:'Билет'},t};
crumbs=rk2?[['РК2',H('ng','rk2')],['Билет РК2 · задача '+(t.idx||'')]]:[['Подготовка к РК',H('ng','check')],['Билеты',H('ng','check','tickets')],[cur.tk.title+' · задание '+(t.idx||'')]];
const pv=i>0?fl[i-1]:null;if(pv)prev={href:H('ng','check','tickets',pv.t.key),label:pv.tk.title+', задание '+pv.t.idx,short:'Задание '+pv.t.idx,task:String(pv.t.key)};
const nx=fl[i+1];after=nx?{href:H('ng','check','tickets',nx.t.key)}:{href:rk2?H('ng','rk2'):H('ng','check','tickets')};afterText=nx?'Дальше: '+nx.tk.title+', задание '+nx.t.idx:rk2?'Дальше: к разделу РК2':'Дальше: к списку билетов';
setLast({s:'ng',kind:'ticket',href:H('ng','check','tickets',key),label:cur.tk.title+' · задание '+(t.idx||''),sub:'Билеты РК'});
}else{
crumbs=[['Подготовка к РК',H('ng','check')],['Пробный РК',H('ng','check','train')],[tno]];
after={href:H('ng','check','train')};afterText='Дальше: назад в тренинг';
}
v.innerHTML=`<div class="wrap page taskwrap"><div class="ptop">${crumbHTML(crumbs)}</div><div id="plMount"></div></div>`;
NEXT=null;
document.body.classList.add('inplayer');
const back=ctx==='path'?{href:H('ng','path'),label:'К теории'}:ctx==='tk'?(/^R2-/.test(String(key))?{href:H('ng','rk2'),label:'К РК2'}:{href:H('ng','check','tickets'),label:'К билетам'}):ctx==='tasks'?{href:H('ng','tasks'),label:'К тетради'}:{href:H('ng','check','train'),label:'К пробному РК'};
PLR=PLAYER.mount($('plMount'),t,{
luka:{task:/^\d+$/.test(String(key))?+key:key},noModes:true,noForm:true,drag:true,
backHref:back.href,backLabel:back.label,related:relatedFor(key),start:(endKey===String(key)?'end':start),prev,
mode:tryNow?'try':undefined,noResume:tryNow,rep:window.LEARN?LEARN.repFor(key):null,
onPrev:()=>{if(!prev)return;PL_END=prev.task;nav(prev.href);},
afterText,
onLast:(mode)=>{const m=ST.get('wb3',{});const val=mode==='try'?2:1;if((m[key]||0)<val){m[key]=val;ST.set('wb3',m);renderHProg();}if(window.LEARN)LEARN.seen(key);},
onDone:()=>{nav(after.href);}
});
return isTk?'Билеты РК':tno+' — разбор по шагам';
}
function relatedFor(key){
try{const T=(window.TAGS&&TAGS.map)||{},me=T['ng-task:'+key];if(!me||!me.topic)return[];
const out=[];Object.keys(T).forEach(k=>{if(/^ng-task:/.test(k)&&T[k].topic===me.topic&&k!=='ng-task:'+key){const n=+k.slice(8);if(n)out.push(n);}});
out.sort((a,b)=>Math.abs(a-key)-Math.abs(b-key));
return out.slice(0,3).map(n=>({label:'Задача №'+n,href:H('ng','tasks',n)}));
}catch(e){return[];}}
function openTask(key,opt){
opt=opt||{};const k=/^\d+$/.test(String(key))?+key:key;
if(typeof k==='string')nav(H('ng','check','tickets',k));
else if(opt.ctx==='train')nav(H('ng','check','train',k));
else if(opt.ctx==='path')nav(H('ng','path','t'+k));
else nav(H('ng','tasks',k));
}
const CHECK_MODES=[['tickets','Билеты РК'],['train','Пробный РК'],['gym','Тренажёр',1],['quiz','Быстрый тест',1]];
const RK_ZERO=[
{t:'Вечер 1 · Точка и прямая',items:[['L',1],['L',3],['L',5],['L',8]]},
{t:'Вечер 2 · Плоскость',items:[['L',9],['L',10],['L',12],['L',13]]},
{t:'Вечер 3 · Билеты',items:[['T','T2-1'],['T','T2-HF'],['T','T1-1'],['T','T1-2'],['T','T3-1'],['Q','th']]}];
function rkItem(it){
if(it[0]==='L'){const l=COURSE.find(x=>x.id===it[1]);if(!l)return null;return{href:H('ng','path',l.id),label:'Урок '+l.id+'. '+l.title,ok:lessonDone(l.id)};}
if(it[0]==='T'){const t=taskByKey(it[1]);if(!t)return null;const tk=(TK3||[]).find(x=>x.tasks.includes(t));return{href:H('ng','check','tickets',it[1]),label:(tk&&/Билет/.test(tk.title)?'Билет':'Типовая')+': '+short(t.q,64),ok:taskState(it[1])>0};}
return{href:H('ng','cheat','th'),label:'22 вопроса теории РК1 — прочитать короткие ответы',ok:!!ST.get('th_seen',0)};}
function rkZeroHTML(){
const days=RK_ZERO.map(d=>({t:d.t,items:d.items.map(rkItem).filter(Boolean)})),all=days.reduce((a,d)=>a.concat(d.items),[]),done=all.filter(x=>x.ok).length;
return`<section class="rkz" aria-labelledby="rkzH"><div class="rkz-top"><div><h2 id="rkzH">Не понимаешь начерт, а РК скоро?</h2><p>Пройди этот план за три вечера — сверху вниз. Галочки ставятся сами.</p></div><div class="rkz-pc"><b>${done}/${all.length}</b><span>готово</span></div></div>
    <div class="rkz-bar"><i style="width:${all.length?Math.round(done/all.length*100):0}%"></i></div>
    <div class="rkz-days">${days.map(d=>`<div class="rkz-d"><h3>${d.t}</h3>${d.items.map(x=>`<a class="rkz-i${x.ok?' ok':''}" href="${x.href}"><span class="rkz-c" aria-hidden="true">${x.ok?'✓':''}</span><span>${x.label}</span></a>`).join('')}</div>`).join('')}</div></section>`;}
const RK_TYPES=[
{t:'Достроить проекцию точки или фигуры в плоскости',lesson:13,ex:'T2-1',tasks:[23,28,36]},
{t:'Горизонталь и фронталь плоскости',lesson:10,ex:'T2-HF',tasks:[24,29]},
{t:'Положение плоскости, точка в плоскости',lesson:9,ex:'T1-1',tasks:[23,24,25]},
{t:'Построить фигуру по условиям (ромб, квадрат, параллельность)',lesson:11,ex:'T1-2',tasks:[27,31,33,34]},
{t:'Натуральная величина, углы прямой, отрезок заданной длины',lesson:5,ex:'T3-1',tasks:[13]},
{t:'Угол наклона плоскости (линия наибольшего наклона)',lesson:12,ex:'T3-1',tasks:[30,32]}];
function rkTypesHTML(){
return`<section class="rkt" aria-labelledby="rktH"><h2 id="rktH">Какие задачи бывают на РК</h2><p class="rkt-sub">Каждый билет собран из таких типов. Разберись с типом — и решишь любую его версию.</p>
    <div class="rkt-l">${RK_TYPES.map((x,i)=>{const l=COURSE.find(c=>c.id===x.lesson),ts=x.tasks.filter(n=>WB3.get(n));
return`<div class="rkt-c"><span class="rkt-n">${i+1}</span><b>${x.t}</b><div class="rkt-a">
        ${l?`<a href="${H('ng','path',l.id)}">📖 Теория: ${l.title}</a>`:''}
        <a href="${H('ng','check','tickets',x.ex)}">🎯 Пример из билета</a>
        ${ts.length?`<span class="rkt-ts">📘 В тетради: ${ts.map(n=>`<a href="${H('ng','tasks',n)}">№${n}</a>`).join(' ')}</span>`:''}</div></div>`;}).join('')}</div></section>`;}
function rkHub(v){
const ex=ST.get('exams',[]),last=ex[ex.length-1];
const L=RK_TYPES.map(x=>({t:x.t,h:H('ng','check','tickets',x.ex),ok:taskState(x.ex)>0})).concat([{t:'Пробный РК1',h:H('ng','check','train'),ok:!!(last&&last.pct>=70)}]);
const N=L.length,done=L.filter(x=>x.ok).length,cur=L.findIndex(x=>!x.ok),pc=Math.round(done/N*100);
v.innerHTML=pageHTML({crumbs:null,next:null,noBottom:true,cls:'rkp-page rkq',body:`
   ${window.RK2?RK2.tabsHTML(1):''}
   <section class="rkp-hero rkq-hero">
    <h1>Подготовка к РК1</h1>
    <p class="rkq-lead">Точка, прямая и плоскость: проекции, горизонталь и фронталь, натуральная величина и углы.</p>
    <div class="rkq-meter" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${done}" aria-label="Пройдено ${done} из ${N} шагов">
     <div class="rkq-mt"><b>${done===N?'Все шаги пройдены':'Пройдено '+done+' из '+N+' шагов'}</b><span>${pc}%</span></div>
     <div class="rkq-bar"><i style="width:${pc}%"></i></div></div>
    <a class="btn pri lg rkp-go" href="${cur<0?L[N-1].h:L[cur].h}">${cur<0?'Повторить: пробный РК1':done?'Продолжить: шаг '+(cur+1):'Начать: шаг 1'} →</a>
   </section>
   <ol class="rkq-steps" aria-label="${N} шагов">${L.map((x,i)=>`<li class="${x.ok?'ok':''}${i===cur?' now':''}"><a href="${x.h}"><span class="rkq-n">${x.ok?'✓':i+1}</span><b>${x.t}</b></a></li>`).join('')}</ol>`});
return'Подготовка к РК1 · Подготовка к РК';
}
function ngCheck(v,mode){
if(!mode)return rkHub(v);
ST.set('checkmode',mode);
const i=CHECK_MODES.findIndex(m=>m[0]===mode);
const intro={quiz:'Вопросы с выбором ответа на время. Ошибки разберём в конце.',
tickets:'Задания из билетов РК1. Реши на бумаге, потом открой разбор по шагам и сверься.',
train:'Пробный РК: задачи из разных разделов и таймер. Есть карточки для повторения и карта слабых мест.'}[mode];
v.innerHTML=pageHTML({crumbs:[['Подготовка к РК',H('ng','check')],[CHECK_MODES[i][1]]],next:null,noBottom:true,body:`
   <div class="intro"><h1>${CHECK_MODES[i][1]}</h1><p class="lead">${intro}</p></div>
   <div class="seg modeseg" role="tablist" aria-label="Способ подготовки">${CHECK_MODES.filter(m=>!m[2]||m[0]===mode).map(m=>`<a role="tab" href="${H('ng','check',m[0])}" class="${m[0]===mode?'on':''}"${m[0]===mode?' aria-selected="true"':' aria-selected="false"'}>${m[1]}</a>`).join('')}</div>
   ${mode==='quiz'?'<div id="qzSetup"></div><div id="qzRun" style="display:none"></div><div id="qzDone" style="display:none"></div>':mode==='tickets'?'<div id="tkList"></div>':'<div id="trRoot" class="trroot"></div>'}`});
if(mode==='quiz')renderQZ();
else if(mode==='tickets')renderTK();
else if(PANES.train&&PANES.train.render)PANES.train.render($('trRoot'));
return CHECK_MODES[i][1]+' · Подготовка к РК';
}
function renderTK(){
const T=(typeof TK3!=='undefined'?TK3:[]).filter(x=>!x.rk);
if(!T.length){$('tkList').innerHTML='<div class="empty">Билеты добавляются.</div>';return;}
const jump=`<nav class="tk-jump" aria-label="Билеты">${T.map((tk,i)=>`<a href="#tk${i}"><b>${tk.title}</b><span>${tk.who}</span></a>`).join('')}</nav>`;
$('tkList').innerHTML=`<div class="tk-note"><b>Это примеры, а не билеты этого года.</b> Задания на РК каждый раз новые, но того же типа. Реши эти — и ты умеешь решать билет.</div>`+(()=>{const h=T.flatMap(tk=>tk.tasks).find(t=>t.hot);return h?`<a class="tk-hot" href="${H('ng','check','tickets',h.key)}"><span class="tk-hot-b">Разбери первым</span><b>Четырёхугольник ABDC с линиями уровня</b><span>Самый частый формат РК-1: D′ по линиям уровня, деление отрезка, угол прямой и угол плоскости — на одном чертеже.</span><i>Смотреть разбор →</i></a>`:'';})()+jump+T.map((tk,i)=>`<section class="tk" id="tk${i}">
    <div class="tkhead"><div class="tk-kind">${tk.kind||''}</div>
      <div class="n">${tk.title}</div><div class="tk-who">для: <b>${tk.who||'всех'}</b></div></div>
    <div class="tkbody">${tk.tasks.map(t=>`<div class="tktask${t.hot?' hot':''}">
       <div class="q"><b>${t.idx}.</b> ${t.hot?'<span class="tk-hot-b sm">частый формат РК-1</span> ':''}${t.q}</div>
       <div class="sheet" style="border-color:#e6e3dd">${DRAW.svg({items:t.given,alt:'Условие'})}</div>
       <div class="tkacts" style="margin-top:14px">
         <a class="btn pri" href="${H('ng','check','tickets',t.key)}">Разбор по шагам →</a>
         ${taskState(t.key)?`<span class="badge ok">${taskState(t.key)===2?'Решено сам':'Разобрано'}</span>`:''}</div></div>`).join('')}</div>
    ${tk.foot?`<div class="tkfoot">${tk.foot}</div>`:''}</section>`).join('')
+`<p class="fine">Реши на бумаге сам, потом открой разбор и сравни ход построения.</p>`;
$('tkList').querySelectorAll('.tk-jump a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const el=document.querySelector(a.getAttribute('href'));if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}));
}
function ngCheat(v,mode,focus){
v.innerHTML=pageHTML({crumbs:[['Теория',H('ng','path')],[mode==='th'?'22 вопроса РК1':'Шпаргалка']],
next:{label:'Подготовка к РК',sub:'тест, билеты и тренинг',href:H('ng','check')},body:`
   <div class="intro"><h1>Шпаргалка</h1></div>
   <div class="seg modeseg" role="tablist"><a role="tab" href="${H('ng','cheat')}" class="${mode==='sg'?'on':''}">Формулы и правила</a><a role="tab" href="${H('ng','cheat','th')}" class="${mode==='th'?'on':''}">22 вопроса РК1</a></div>
   ${mode==='sg'?`<div class="gap" style="margin:16px 0"><button class="btn sm" onclick="window.print()">Печать / PDF</button></div><div class="sg" id="sgList"></div>`
:`<div class="tools"><div class="srch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="thq" type="search" aria-label="Поиск по вопросам" placeholder="Искать: «прямой угол», «горизонталь», «НВ»…" value="${attr(thQuery)}"></div></div><div id="thList"></div>`}`});
if(mode!=='sg')ST.set('th_seen',1);
if(mode==='sg')renderSG();else{if(focus&&thQuery){thQuery='';$('thq').value='';}$('thq').addEventListener('input',e=>{thQuery=e.target.value;renderTH();});renderTH();
if(focus)setTimeout(()=>{const el=document.getElementById('th'+focus);if(el){el.classList.add('open');el.scrollIntoView({block:'center'});}},80);}
return mode==='th'?'22 вопроса РК1':'Шпаргалка';
}
function renderBlock(b,i){
switch(b.t){
case'text':return`<div class="blk">${b.c}</div>`;
case'rule':return`<div class="box rule"><h4>${b.h||'Правило'}</h4>${b.c}</div>`;
case'warn':return`<div class="box warn"><h4>Внимание</h4>${b.c}</div>`;
case'tip':return`<div class="box tip"><h4>Приём</h4>${b.c}</div>`;
case'steps':return`<div class="blk">${b.h?`<h3 style="margin-bottom:10px">${b.h}</h3>`:''}
      <ol class="steps">${b.items.map(s=>`<li>${s}</li>`).join('')}</ol></div>`;
case'fig':return`<figure><div class="sheet">${DRAW.svg(b.scene)}</div>
      ${b.cap?`<figcaption>${b.cap}</figcaption>`:''}</figure>`;
case'table':return`<table class="t"><thead><tr>${b.head.map(x=>`<th>${x}</th>`).join('')}</tr></thead>
      <tbody>${b.rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
case'epure':return`<div class="blk"><div class="box tip" style="margin-bottom:12px"><h4>Интерактив</h4>${b.c}</div>
      <a class="btn blue" href="#/epure">Открыть 3D-модель →</a></div>`;
case'wb':return'';
case'check':return renderCheck(b,i);
}
return'';
}
function renderCheck(b,i){
return`<div class="chk" data-chk="${i}">
    <div class="eyebrow" style="margin-bottom:14px">Проверка · ${b.q.length} ${plural(b.q.length,'вопрос','вопроса','вопросов')}</div>
    ${b.q.map((q,j)=>`<div class="cq" data-q="${j}" style="margin-bottom:22px">
      <div style="font-weight:600;font-size:16px;margin-bottom:11px">${j+1}. ${q.q}</div>
      ${q.o.map((o,k)=>`<div class="opt" data-k="${k}"><div class="lt">${'АБВГ'[k]}</div><div>${o}</div></div>`).join('')}
      <div class="exp"></div></div>`).join('')}</div>`;
}
function bindLessonInteractions(){
const l=COURSE.find(x=>x.id===LID);if(!l)return;
document.querySelectorAll('#lessonBody .chk').forEach(ch=>{
const bi=+ch.dataset.chk,blk=l.blocks[bi];
ch.querySelectorAll('.cq').forEach(cq=>{
const qi=+cq.dataset.q,q=blk.q[qi];
cq.querySelectorAll('.opt').forEach(op=>op.onclick=()=>{
if(cq.dataset.lock)return;cq.dataset.lock=1;
cq.querySelectorAll('.opt').forEach(o=>{o.classList.add('lk');
const k=+o.dataset.k;if(k===q.c)o.classList.add('ok');else if(o===op)o.classList.add('no');});
cq.querySelector('.exp').innerHTML=`<div class="expl"><b>${+op.dataset.k===q.c?'Верно.':'Мимо.'}</b> ${q.e}</div>`;
try{TRACK('check_answer',{where:'lesson',lesson:String(l.id),ok:+op.dataset.k===q.c?1:0});}catch(e){}
});
});
});
}
let thQuery='';
function renderTH(){
const q=thQuery.toLowerCase().trim();
const list=ALL_THEORY.filter(t=>!q||(t.q+' '+t.short+' '+t.a).toLowerCase().includes(q));
if(!list.length){$('thList').innerHTML='<div class="empty">Ничего не нашлось.</div>';return;}
let html='',blk='';
list.forEach(t=>{if(t.block!==blk){blk=t.block;html+=`<div class="grp">${blk}</div>`;}
html+=`<div class="wbrow" id="th${t.id}">
      <div class="wbh"><div class="wbn">${t.id>100?'+':t.id}</div>
        <div class="wbq"><b style="font-weight:600">${t.q}</b>
          <div style="font-size:13.5px;color:var(--mut);margin-top:4px;font-style:italic">${t.short}</div></div>
        <div class="wbtag">${t.ref}</div></div>
      <div class="wbb">${t.a}</div></div>`;});
$('thList').innerHTML=html;
document.querySelectorAll('#thList .wbh').forEach(h=>h.onclick=()=>h.parentElement.classList.toggle('open'));
}
function renderSG(){$('sgList').innerHTML=CHEAT.map(c=>
`<div class="sgb"><h5>${c[0]}</h5><ul>${c[1].map(l=>`<li>${l}</li>`).join('')}</ul></div>`).join('');}
const QS={n:15,lvl:0,time:45};
let QQ=[],Qi=0,Qs=0,Qw=[],Qt=null,Ql=0,Qlock=false;
function renderQZ(){
const best=ST.get('qbest',0);
$('qzSetup').innerHTML=`<div class="card pad" style="max-width:560px">
   <h3 style="margin-bottom:16px">Настройки теста</h3>
   <div style="margin-bottom:14px"><div style="font-size:13px;color:var(--mut);margin-bottom:6px">Вопросов</div>
    <div class="chips" id="qn">${[10,15,25,999].map(v=>`<button class="chip${QS.n===v?' on':''}" data-v="${v}">${v===999?'все':v}</button>`).join('')}</div></div>
   <div style="margin-bottom:14px"><div style="font-size:13px;color:var(--mut);margin-bottom:6px">Сложность</div>
    <div class="chips" id="ql">${[[0,'любая'],[1,'база'],[2,'средне'],[3,'жёстко']].map(v=>`<button class="chip${QS.lvl===v[0]?' on':''}" data-v="${v[0]}">${v[1]}</button>`).join('')}</div></div>
   <div style="margin-bottom:20px"><div style="font-size:13px;color:var(--mut);margin-bottom:6px">Время на вопрос</div>
    <div class="chips" id="qt">${[[30,'30 с'],[45,'45 с'],[90,'90 с'],[0,'без лимита']].map(v=>`<button class="chip${QS.time===v[0]?' on':''}" data-v="${v[0]}">${v[1]}</button>`).join('')}</div></div>
   <button class="btn pri" onclick="qzStart()">Начать</button>
   <div style="margin-top:12px;font-family:var(--mono);font-size:12px;color:var(--mut)">${best?'лучший результат: '+best+'%':'тест ещё не пройден'}</div></div>`;
[['qn','n'],['ql','lvl'],['qt','time']].forEach(([id,k])=>
$(id).querySelectorAll('.chip').forEach(b=>b.onclick=()=>{QS[k]=+b.dataset.v;renderQZ();}));
}
function qzStart(){
let pool=QUIZ.filter(q=>QS.lvl===0||q.lvl===QS.lvl).slice();
for(let i=pool.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[pool[i],pool[j]]=[pool[j],pool[i]];}
QQ=pool.slice(0,Math.min(QS.n,pool.length));Qi=0;Qs=0;Qw=[];
$('qzSetup').style.display='none';$('qzDone').style.display='none';$('qzRun').style.display='';qzShow();
}
function qzShow(){
Qlock=false;const q=QQ[Qi];
$('qzRun').innerHTML=`<div class="card pad" style="max-width:700px">
   <div class="qmeta"><div style="font-family:var(--mono);font-size:12px;color:var(--mut)">Вопрос ${Qi+1} из ${QQ.length} · верно: ${Qs}</div>
     <div class="timer" id="tm">${QS.time?QS.time+' c':'∞'}</div></div>
   <div class="pbar"><i style="width:${Qi/QQ.length*100}%"></i></div>
   <div style="font-family:var(--mono);font-size:11px;color:var(--red);letter-spacing:1px;margin-bottom:6px">${q.t.toUpperCase()}</div>
   <h3 style="margin-bottom:16px;line-height:1.35">${q.q}</h3>
   <div id="qo">${q.o.map((o,i)=>`<div class="opt" data-k="${i}"><div class="lt">${'АБВГ'[i]}</div><div>${o}</div></div>`).join('')}</div>
   <div id="qe"></div>
   <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn pri" id="qnx" style="display:none" onclick="qzNext()">Дальше →</button></div></div>`;
$('qo').querySelectorAll('.opt').forEach(e=>e.onclick=()=>qzAns(+e.dataset.k));
clearInterval(Qt);
if(QS.time>0){Ql=QS.time;Qt=setInterval(()=>{Ql--;const t=$('tm');if(!t)return;
t.textContent=Ql+' c';t.className='timer'+(Ql<=5?' c':Ql<=12?' w':'');
if(Ql<=0){clearInterval(Qt);qzAns(-1);}},1000);}
}
function qzAns(i){
if(Qlock)return;Qlock=true;clearInterval(Qt);const q=QQ[Qi];
$('qo').querySelectorAll('.opt').forEach(e=>{const k=+e.dataset.k;e.classList.add('lk');
if(k===q.c)e.classList.add('ok');else if(k===i)e.classList.add('no');});
if(i===q.c)Qs++;else Qw.push({q,g:i});
try{TRACK('check_answer',{where:'quiz',ok:i===q.c?1:0});}catch(e){}
$('qe').innerHTML=`<div class="expl"><b>${i===q.c?'Верно.':(i<0?'Время вышло.':'Мимо.')}</b> ${q.e}</div>`;
const b=$('qnx');b.style.display='';b.textContent=Qi===QQ.length-1?'Результат →':'Дальше →';
}
function qzNext(){Qi++;if(Qi>=QQ.length)qzEnd();else qzShow();}
function qzEnd(){
clearInterval(Qt);$('qzRun').style.display='none';
const pc=Math.round(Qs/QQ.length*100),best=ST.get('qbest',0);if(pc>best)ST.set('qbest',pc);
let v,col;
if(pc>=90){v='Отлично. Ты готов — держи темп.';col='var(--green)';}
else if(pc>=75){v='Хорошо. Добей слабые места ниже.';col='var(--blue)';}
else if(pc>=50){v='Средне. Ошибки внизу — это план на вечер.';col='var(--amber)';}
else{v='Пока слабо, и это нормально на старте. Вернись к курсу и приходи снова.';col='var(--red)';}
const R=42,C=2*Math.PI*R;
$('qzDone').style.display='';
$('qzDone').innerHTML=`<div class="card pad" style="max-width:700px;text-align:center">
    <div style="position:relative;display:inline-grid;place-items:center">
      <svg width="110" height="110" viewBox="0 0 100 100"><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--line2)" stroke-width="8"/>
      <circle cx="50" cy="50" r="${R}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round"
        stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pc/100)}" transform="rotate(-90 50 50)"/></svg>
      <div style="position:absolute;font-family:var(--disp);font-size:26px;font-weight:600">${pc}%</div></div>
    <h3 style="margin:10px 0 4px">${Qs} из ${QQ.length}</h3>
    <p style="color:var(--mut);margin:0 auto;max-width:440px">${v}</p>
    <div class="res"><div><b>${Qs}</b><span>ВЕРНО</span></div><div><b style="color:var(--red)">${QQ.length-Qs}</b><span>ОШИБОК</span></div>
      <div><b>${Math.max(pc,best)}%</b><span>ЛУЧШИЙ</span></div></div>
    <div class="gap" style="justify-content:center"><button class="btn pri" onclick="qzStart()">Ещё раз</button>
      <button class="btn" onclick="qzBack()">Настройки</button></div></div>
   ${Qw.length?`<div class="card pad" style="max-width:700px;margin-top:16px">
    <h3 style="margin-bottom:6px">Разбор ошибок</h3>
    <p style="color:var(--mut);font-size:14px;margin:0 0 14px">Ошибки полезнее побед — они показывают, где именно дырка.</p>
    ${Qw.map(w=>`<div style="border-left:3px solid var(--red);padding:10px 14px;margin-bottom:11px;background:var(--surf2);border-radius:0 9px 9px 0">
      <div style="font-weight:600;margin-bottom:5px">${w.q.q}</div>
      <div style="font-size:13.5px;color:var(--red)">Твой ответ: ${w.g<0?'— (время вышло)':w.q.o[w.g]}</div>
      <div style="font-size:13.5px;color:var(--green)">Верно: ${w.q.o[w.q.c]}</div>
      <div style="font-size:13.5px;color:var(--mut);margin-top:4px">${w.q.e}</div></div>`).join('')}</div>`:''}`;
renderHProg();
}
function qzBack(){$('qzDone').style.display='none';$('qzSetup').style.display='';renderQZ();}
window.IG3=(function(){
const P={
cyl:(r,z0,z1,o)=>Object.assign({t:'cyl',r,z0,z1,x:0,y:0},o||{}),
cone:(r0,r1,z0,z1,o)=>Object.assign({t:'cone',r0,r1,z0,z1,x:0,y:0},o||{}),
box:(sx,sy,z0,z1,o)=>Object.assign({t:'box',sx,sy,z0,z1,x:0,y:0,a:0},o||{}),
ngon:(n,s,z0,z1,o)=>Object.assign({t:'ngon',n,s,z0,z1,x:0,y:0,a:0},o||{}),
npyr:(n,s0,s1,z0,z1,o)=>Object.assign({t:'npyr',n,s0,s1,z0,z1,x:0,y:0,a:0},o||{}),
hcyl:(ax,r,c,u0,u1,o)=>Object.assign({t:'hcyl',ax,r,cx:c[0],cz:c[1],u0,u1},o||{}),
hp:(n,o)=>{const l=Math.hypot(...n);const u=n.map(v=>v/l);return{t:'hp',n:u,c:u[0]*o[0]+u[1]*o[1]+u[2]*o[2]};},
U:(...k)=>({t:'u',k}),S:(a,...k)=>({t:'s',a,k}),I:(...k)=>({t:'i',k}),
holes:(n,d,D,z0,z1,a0,step)=>{const out=[];for(let i=0;i<n;i++){const a=((a0||0)+(step||360/n)*i)*Math.PI/180;out.push(P.cyl(d/2,z0,z1,{x:D/2*Math.cos(a),y:D/2*Math.sin(a)}));}return out;}
};
const len2=(x,y)=>Math.hypot(x,y);
function sdCapZ(d2,z,z0,z1){const h=(z1-z0)/2,dz=Math.abs(z-(z0+z1)/2)-h;const ax=Math.max(d2,0),az=Math.max(dz,0);return Math.min(Math.max(d2,dz),0)+Math.hypot(ax,az);}
function ngon2(x,y,n,s,a){const ap=s/2;let m=-1e9;for(let i=0;i<n;i++){const t=a*Math.PI/180+(i+.5)*2*Math.PI/n;m=Math.max(m,x*Math.cos(t)+y*Math.sin(t)-ap);}return m;}
function J(nd,x,y,z){
switch(nd.t){
case'cyl':return sdCapZ(len2(x-nd.x,y-nd.y)-nd.r,z,nd.z0,nd.z1);
case'cone':{const t=Math.min(1,Math.max(0,(z-nd.z0)/(nd.z1-nd.z0))),r=nd.r0+(nd.r1-nd.r0)*t,k=Math.cos(Math.atan2(nd.r1-nd.r0,nd.z1-nd.z0));return sdCapZ((len2(x-nd.x,y-nd.y)-r)*Math.abs(k),z,nd.z0,nd.z1);}
case'box':{const c=Math.cos(-nd.a*Math.PI/180),s=Math.sin(-nd.a*Math.PI/180),px=(x-nd.x)*c-(y-nd.y)*s,py=(x-nd.x)*s+(y-nd.y)*c;
const dx=Math.abs(px)-nd.sx/2,dy=Math.abs(py)-nd.sy/2,d2=Math.min(Math.max(dx,dy),0)+Math.hypot(Math.max(dx,0),Math.max(dy,0));return sdCapZ(d2,z,nd.z0,nd.z1);}
case'ngon':return sdCapZ(ngon2(x-nd.x,y-nd.y,nd.n,nd.s,nd.a),z,nd.z0,nd.z1);
case'npyr':{const t=Math.min(1,Math.max(0,(z-nd.z0)/(nd.z1-nd.z0))),s=nd.s0+(nd.s1-nd.s0)*t,k=Math.cos(Math.atan2((nd.s1-nd.s0)/2,nd.z1-nd.z0));return sdCapZ(ngon2(x-nd.x,y-nd.y,nd.n,s,nd.a)*Math.abs(k),z,nd.z0,nd.z1);}
case'hcyl':{const u=nd.ax==='x'?x:y,v=nd.ax==='x'?y:x;const d2=Math.hypot(v-(nd.ax==='x'?0:nd.cx),z-nd.cz)-nd.r;const h=(nd.u1-nd.u0)/2,du=Math.abs(u-(nd.u0+nd.u1)/2)-h;
return Math.min(Math.max(d2,du),0)+Math.hypot(Math.max(d2,0),Math.max(du,0));}
case'hp':return nd.n[0]*x+nd.n[1]*y+nd.n[2]*z-nd.c;
case'sph':return Math.hypot(x-(nd.x||0),y-(nd.y||0),z-(nd.z||0))-nd.r;
case'u':return Math.min(...nd.k.map(c=>J(c,x,y,z)));
case'i':return Math.max(...nd.k.map(c=>J(c,x,y,z)));
case's':return Math.max(J(nd.a,x,y,z),...nd.k.map(c=>-J(c,x,y,z)));
}
return 1e9;
}
const CSG=(function(){
const EPS=1e-5,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const newell=V=>{let nx=0,ny=0,nz=0,cx=0,cy=0,cz=0;const L=V.length;for(let i=0;i<L;i++){const a=V[i],b=V[(i+1)%L];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1]);cx+=a[0];cy+=a[1];cz+=a[2];}
const l=Math.hypot(nx,ny,nz)||1,n=[nx/l,ny/l,nz/l];return{n,w:(n[0]*cx+n[1]*cy+n[2]*cz)/L};};
const dedup=V=>{const o=[];V.forEach(v=>{const q=o[o.length-1];if(!q||Math.hypot(q.p[0]-v.p[0],q.p[1]-v.p[1],q.p[2]-v.p[2])>1e-7)o.push(v);});while(o.length>1&&Math.hypot(o[0].p[0]-o[o.length-1].p[0],o[0].p[1]-o[o.length-1].p[1],o[0].p[2]-o[o.length-1].p[2])<=1e-7)o.pop();return o;};
const poly=(V,flatN)=>{V=dedup(V);if(V.length<3)return null;const pl=newell(V.map(v=>v.p));if(flatN)V=V.map(v=>({p:v.p,n:pl.n}));return{v:V,pl};};
const flipPl=pl=>({n:[-pl.n[0],-pl.n[1],-pl.n[2]],w:-pl.w});
const pflip=P=>({v:P.v.slice().reverse().map(v=>({p:v.p,n:[-v.n[0],-v.n[1],-v.n[2]]})),pl:flipPl(P.pl)});
function split(pl,P,cf,cb,f,b){const n=pl.n,w=pl.w,V=P.v,L=V.length,ty=new Array(L);let all=0;
for(let i=0;i<L;i++){const d=dot(n,V[i].p)-w,t=d<-EPS?2:d>EPS?1:0;all|=t;ty[i]=t;}
if(all===0){(dot(n,P.pl.n)>0?cf:cb).push(P);return;}if(all===1){f.push(P);return;}if(all===2){b.push(P);return;}
const fv=[],bv=[];
for(let i=0;i<L;i++){const j=(i+1)%L,ti=ty[i],tj=ty[j],vi=V[i],vj=V[j];if(ti!==2)fv.push(vi);if(ti!==1)bv.push(vi);
if((ti|tj)===3){const t=(w-dot(n,vi.p))/dot(n,[vj.p[0]-vi.p[0],vj.p[1]-vi.p[1],vj.p[2]-vi.p[2]]),v={p:lerp(vi.p,vj.p,t),n:lerp(vi.n,vj.n,t)};fv.push(v);bv.push(v);}}
if(fv.length>=3)f.push({v:fv,pl:P.pl});if(bv.length>=3)b.push({v:bv,pl:P.pl});}
const node=()=>({pl:null,f:null,b:null,ps:[]});
function build(root,polys){const st=[[root,polys]];while(st.length){const[nd,ps]=st.pop();if(!ps.length)continue;if(!nd.pl)nd.pl=ps[0].pl;const F=[],B=[];
for(const P of ps)split(nd.pl,P,nd.ps,nd.ps,F,B);if(F.length){nd.f=nd.f||node();st.push([nd.f,F]);}if(B.length){nd.b=nd.b||node();st.push([nd.b,B]);}}}
function nodes(root){const o=[],st=[root];while(st.length){const n=st.pop();if(!n)continue;o.push(n);st.push(n.f,n.b);}return o;}
function invert(root){nodes(root).forEach(n=>{n.ps=n.ps.map(pflip);if(n.pl)n.pl=flipPl(n.pl);const t=n.f;n.f=n.b;n.b=t;});}
function clip(root,polys){const out=[],st=[[root,polys]];while(st.length){const[nd,ps]=st.pop();if(!nd.pl){for(const p of ps)out.push(p);continue;}const F=[],B=[];
for(const P of ps)split(nd.pl,P,F,B,F,B);if(F.length){if(nd.f)st.push([nd.f,F]);else for(const p of F)out.push(p);}if(B.length&&nd.b)st.push([nd.b,B]);}return out;}
const clipTo=(a,b)=>nodes(a).forEach(n=>{n.ps=clip(b,n.ps);});
const all=r=>{const o=[];nodes(r).forEach(n=>{for(const p of n.ps)o.push(p);});return o;};
const mk=ps=>{const n=node();build(n,ps);return n;};
const union=(A,B)=>{const a=mk(A),b=mk(B);clipTo(a,b);clipTo(b,a);invert(b);clipTo(b,a);invert(b);build(a,all(b));return all(a);};
const subtract=(A,B)=>{const a=mk(A),b=mk(B);invert(a);clipTo(a,b);clipTo(b,a);invert(b);clipTo(b,a);invert(b);build(a,all(b));invert(a);return all(a);};
const intersect=(A,B)=>{const a=mk(A),b=mk(B);invert(a);clipTo(b,a);invert(b);clipTo(a,b);clipTo(b,a);build(a,all(b));invert(a);return all(a);};
const NS=r=>Math.max(28,Math.min(144,Math.round(r*2.6)));
function loft(B,T,zb,zt,nf){const P=[],n=B.length,push=p=>{if(p)P.push(p);};
for(let i=0;i<n;i++){const j=(i+1)%n,pts=[[B[i][0],B[i][1],zb],[B[j][0],B[j][1],zb],[T[j][0],T[j][1],zt],[T[i][0],T[i][1],zt]],ix=[i,j,j,i];
push(poly(pts.map((p,k)=>({p,n:nf?nf(ix[k]):[0,0,0]})),!nf));}
push(poly(B.slice().reverse().map(q=>({p:[q[0],q[1],zb],n:[0,0,-1]}))));push(poly(T.map(q=>({p:[q[0],q[1],zt],n:[0,0,1]}))));
return P;}
const circ=(cx,cy,r,n)=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return[cx+r*Math.cos(a),cy+r*Math.sin(a)];});
const reg=(cx,cy,ap,n,a0)=>{const R=ap/Math.cos(Math.PI/n);return Array.from({length:n},(_,i)=>{const a=a0*Math.PI/180+i*2*Math.PI/n;return[cx+R*Math.cos(a),cy+R*Math.sin(a)];});};
const mapP=(P,f)=>P.map(p=>poly(p.v.map(v=>({p:f(v.p,1),n:f(v.n,0)})))).filter(Boolean);
function prim(nd){
switch(nd.t){
case'cyl':{const n=NS(nd.r);return loft(circ(nd.x,nd.y,nd.r,n),circ(nd.x,nd.y,nd.r,n),nd.z0,nd.z1,i=>{const a=i/n*2*Math.PI;return[Math.cos(a),Math.sin(a),0];});}
case'cone':{const n=NS(Math.max(nd.r0,nd.r1)),k=(nd.r1-nd.r0)/(nd.z1-nd.z0),l=Math.hypot(1,k);
return loft(circ(nd.x,nd.y,nd.r0,n),circ(nd.x,nd.y,nd.r1,n),nd.z0,nd.z1,i=>{const a=i/n*2*Math.PI;return[Math.cos(a)/l,Math.sin(a)/l,-k/l];});}
case'box':{const a=nd.a*Math.PI/180,c=Math.cos(a),s=Math.sin(a),R=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>{const x=q[0]*nd.sx/2,y=q[1]*nd.sy/2;return[nd.x+x*c-y*s,nd.y+x*s+y*c];});return loft(R,R,nd.z0,nd.z1,null);}
case'ngon':{const R=reg(nd.x,nd.y,nd.s/2,nd.n,nd.a);return loft(R,R,nd.z0,nd.z1,null);}
case'npyr':return loft(reg(nd.x,nd.y,nd.s0/2,nd.n,nd.a),reg(nd.x,nd.y,nd.s1/2,nd.n,nd.a),nd.z0,nd.z1,null);
case'hcyl':{const n=NS(nd.r),P=loft(circ(0,0,nd.r,n),circ(0,0,nd.r,n),nd.u0,nd.u1,i=>{const a=i/n*2*Math.PI;return[Math.cos(a),Math.sin(a),0];});
return nd.ax==='x'?mapP(P,(p,t)=>[p[2],p[0],p[1]+(t?nd.cz:0)]):mapP(P,(p,t)=>[p[1]+(t?nd.cx:0),p[2],p[0]+(t?nd.cz:0)]);}
case'sph':{const c=[nd.x||0,nd.y||0,nd.z||0],r=nd.r,NL=48,NB=24,P=[];
const pt=(j,i)=>{const th=-Math.PI/2+j/NB*Math.PI,ph=i/NL*2*Math.PI,d=[Math.cos(th)*Math.cos(ph),Math.cos(th)*Math.sin(ph),Math.sin(th)];return{p:[c[0]+r*d[0],c[1]+r*d[1],c[2]+r*d[2]],n:d};};
for(let j=0;j<NB;j++)for(let i=0;i<NL;i++){const q=poly([pt(j,i),pt(j,i+1),pt(j+1,i+1),pt(j+1,i)]);if(q)P.push(q);}return P;}
case'hp':{const n=nd.n,t1=(()=>{const h=Math.abs(n[2])<0.9?[0,0,1]:[1,0,0],c=[n[1]*h[2]-n[2]*h[1],n[2]*h[0]-n[0]*h[2],n[0]*h[1]-n[1]*h[0]],l=Math.hypot(...c);return c.map(v=>v/l);})(),
t2=[n[1]*t1[2]-n[2]*t1[1],n[2]*t1[0]-n[0]*t1[2],n[0]*t1[1]-n[1]*t1[0]],B=600,R=[[-B,-B],[B,-B],[B,B],[-B,B]];
return mapP(loft(R,R,nd.c-2*B,nd.c,null),(p,t)=>t?[n[0]*p[2]+t1[0]*p[0]+t2[0]*p[1],n[1]*p[2]+t1[1]*p[0]+t2[1]*p[1],n[2]*p[2]+t1[2]*p[0]+t2[2]*p[1]]
:[n[0]*p[2]+t1[0]*p[0]+t2[0]*p[1],n[1]*p[2]+t1[1]*p[0]+t2[1]*p[1],n[2]*p[2]+t1[2]*p[0]+t2[2]*p[1]]);}
}
return[];}
function tree(nd){switch(nd.t){
case'u':return nd.k.map(tree).reduce(union);
case'i':return nd.k.map(tree).reduce(intersect);
case's':{const ks=nd.k.map(tree);return subtract(tree(nd.a),ks.length>1?ks.reduce(union):ks[0]);}
default:return prim(nd);}}
function mesh(t){const P=tree(t);let n=0;P.forEach(p=>{n+=p.v.length-2;});const pos=new Float32Array(n*9),nrm=new Float32Array(n*9);let o=0;
P.forEach(p=>{const V=p.v;for(let i=1;i<V.length-1;i++){[V[0],V[i],V[i+1]].forEach(v=>{pos[o]=v.p[0];pos[o+1]=v.p[1];pos[o+2]=v.p[2];nrm[o]=v.n[0];nrm[o+1]=v.n[1];nrm[o+2]=v.n[2];o+=3;});}});
return{pos,nrm,count:n*3};}
return{mesh};
})();
const sideJ=(J,q,n,d)=>(J(q[0]+n[0]*d,q[1]+n[1]*d,q[2]+n[2]*d)<0)!==(J(q[0]-n[0]*d,q[1]-n[1]*d,q[2]-n[2]*d)<0);
function featLines(model){if(model._fl)return model._fl;const E3=edges3(model),J=jc(model.tree),out=[];
const ok=(p,A,B)=>{if(Math.abs(J(p[0],p[1],p[2]))>0.01)return false;const na=grad(A,p),nb=grad(B,p),T=crs(na,nb),tl=Math.hypot(...T);if(tl<0.03)return false;
const t=T.map(v=>v/tl),ra=crs(t,na),rb=crs(t,nb),e=0.06,d=0.015,on=(r,n,s)=>sideJ(J,[p[0]+r[0]*e*s,p[1]+r[1]*e*s,p[2]+r[2]*e*s],n,d);
return(on(ra,na,1)||on(ra,na,-1))&&(on(rb,nb,1)||on(rb,nb,-1));};
E3.segs.forEach(g=>{if(!g.B)return;const a=ok(g.p,g.A,g.B),b=ok(g.q,g.A,g.B);if(a&&b)out.push(g.p,g.q);
else if(a!==b){let lo=0,hi=1;const at=t=>[g.p[0]+(g.q[0]-g.p[0])*t,g.p[1]+(g.q[1]-g.p[1])*t,g.p[2]+(g.q[2]-g.p[2])*t];
for(let k=0;k<8;k++){const m=(lo+hi)/2;if(ok(at(m),g.A,g.B)===a)lo=m;else hi=m;}const m=at((lo+hi)/2);if(a)out.push(g.p,m);else out.push(m,g.q);}});
Object.defineProperty(model,'_fl',{value:out});return out;}
function silLines(model,F){const E3=edges3(model),J=jc(model.tree),out=[],st=0.7;
const take=(P,N)=>{let prev=null;for(let i=0;i<P.length;i++){const p=P[i],ok=Math.abs(J(p[0],p[1],p[2]))<0.03&&sideJ(J,p,N[i],0.04);if(ok&&prev)out.push(prev,p);prev=ok?p:null;}};
E3.SS.forEach(A=>{if(A.t==='pl')return;const[lo,hi]=tRange(A,A.bb);
if(A.t==='sp'){const h=Math.abs(F[2])<0.9?[0,0,1]:[1,0,0],e1=crs(F,h),l1=Math.hypot(...e1),u=e1.map(v=>v/l1),w=crs(F,u),n=Math.max(64,Math.ceil(2*Math.PI*A.r/st)),P=[],N=[];
for(let i=0;i<=n;i++){const a=i/n*2*Math.PI,d=[u[0]*Math.cos(a)+w[0]*Math.sin(a),u[1]*Math.cos(a)+w[1]*Math.sin(a),u[2]*Math.cos(a)+w[2]*Math.sin(a)];P.push([A.c[0]+A.r*d[0],A.c[1]+A.r*d[1],A.c[2]+A.r*d[2]]);N.push(d);}take(P,N);return;}
if(hi-lo<1e-6)return;let us=[];
if(A.t==='zc'){const a=Math.hypot(F[0],F[1]);if(a<1e-6)return;const c=A.k*F[2]/a;if(Math.abs(c)>1)return;const ph=Math.atan2(F[1],F[0]),d=Math.acos(c);us=[ph+d,ph-d];}
else{const ph=A.ax==='x'?Math.atan2(F[2],F[1]):Math.atan2(F[2],F[0]);us=[ph+Math.PI/2,ph-Math.PI/2];}
const n=Math.max(2,Math.ceil((hi-lo)/st));us.forEach(u=>{const P=[],N=[];for(let i=0;i<=n;i++){const t=lo+(hi-lo)*i/n;P.push(SP(A,u,t));N.push(SN(A,u,t));}take(P,N);});});
return out;}
function capOf(f,O,U,V,u0,u1,v0,v1,st){const nu=Math.ceil((u1-u0)/st),nv=Math.ceil((v1-v0)/st),G=new Float32Array((nu+1)*(nv+1));
for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)G[j*(nu+1)+i]=f(u0+i*st,v0+j*st);
const P=(u,v)=>[O[0]+U[0]*u+V[0]*v,O[1]+U[1]*u+V[1]*v,O[2]+U[2]*u+V[2]*v],X=i=>u0+i*st,Y=j=>v0+j*st,at=(i,j)=>G[j*(nu+1)+i];
const tri=[],seg=[],quad=(a,b,c,d)=>tri.push(a,b,c,a,c,d);
const ip=(i0,j0,i1,j1)=>{const a=at(i0,j0),b=at(i1,j1),t=a/(a-b);return[X(i0)+(X(i1)-X(i0))*t,Y(j0)+(Y(j1)-Y(j0))*t];};
for(let j=0;j<nv;j++){let run=-1;
for(let i=0;i<=nu;i++){const full=i<nu&&at(i,j)<IN0&&at(i+1,j)<IN0&&at(i+1,j+1)<IN0&&at(i,j+1)<IN0;
if(full){if(run<0)run=i;continue;}if(run>=0){quad(P(X(run),Y(j)),P(X(i),Y(j)),P(X(i),Y(j+1)),P(X(run),Y(j+1)));run=-1;}if(i===nu)break;
const C=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],ins=C.map(c=>at(c[0],c[1])<IN0);if(!ins.some(Boolean))continue;
const pg=[];for(let k=0;k<4;k++){const c=C[k],d=C[(k+1)%4];if(ins[k])pg.push([X(c[0]),Y(c[1])]);if(ins[k]!==ins[(k+1)%4])pg.push(ip(c[0],c[1],d[0],d[1]));}
for(let k=1;k<pg.length-1;k++)tri.push(P(...pg[0]),P(...pg[k]),P(...pg[k+1]));
const cs=(ins[0]?1:0)|(ins[1]?2:0)|(ins[2]?4:0)|(ins[3]?8:0),e=[()=>ip(i,j,i+1,j),()=>ip(i+1,j,i+1,j+1),()=>ip(i,j+1,i+1,j+1),()=>ip(i,j,i,j+1)];
({1:[[0,3]],2:[[0,1]],3:[[1,3]],4:[[1,2]],5:[[0,1],[2,3]],6:[[0,2]],7:[[2,3]],8:[[2,3]],9:[[0,2]],10:[[0,3],[1,2]],11:[[1,2]],12:[[1,3]],13:[[0,1]],14:[[0,3]]})[cs].forEach(([a,b])=>seg.push(P(...e[a]()),P(...e[b]())));}}
return{tri,seg};}
const GLS={
mv:'attribute vec3 aP,aN;uniform mat4 uM;varying vec3 vP,vN;void main(){vP=aP;vN=aN;gl_Position=uM*vec4(aP,1.);}',
cut:'uniform vec4 uH1,uH2;uniform int uNH;bool gone(vec3 p){if(uNH==0)return false;bool r=dot(uH1.xyz,p)>uH1.w;if(uNH>1)r=r&&dot(uH2.xyz,p)>uH2.w;return r;}',
mf:`precision highp float;varying vec3 vP,vN;uniform vec3 uF;uniform float uDark,uFlat;CUT
void main(){ if(gone(vP)) discard; vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 rd=uF;
  vec3 L1=normalize(vec3(-.5,-.75,.9)), L2=normalize(vec3(.85,.25,.35)); float dif=max(dot(n,L1),0.), dif2=max(dot(n,L2),0.), hemi=.5+.5*n.z;
  vec3 base=mix(vec3(.74,.75,.77),vec3(.60,.61,.64),uDark), hv=normalize(L1-rd); float nh=max(dot(n,hv),0.);
  float spec=pow(nh,48.)*.38+pow(nh,7.)*.06, fres=pow(1.-abs(dot(n,-rd)),4.);
  vec3 col=base*(.30+.30*hemi+dif*.58+dif2*.18)+spec+fres*.08*vec3(.92,.95,1.);
  if(!gl_FrontFacing) col*=.55;
  if(uFlat>.5) col=vec3(.985)-vec3(.04)*(1.-abs(dot(n,-rd)));
  gl_FragColor=vec4(col,1.); }`,
cv:'attribute vec3 aP;uniform mat4 uM;varying vec3 vP;void main(){vP=aP;gl_Position=uM*vec4(aP,1.);}',
cf:`precision highp float;varying vec3 vP;uniform vec3 uU,uV;uniform float uHs,uPx,uDark;uniform vec4 uTint;
void main(){ float u=dot(vP,(uU+uV)*.70711), w=abs(fract(u/uHs)-.5)*uHs; vec3 paper=mix(vec3(.96,.96,.955),vec3(.80,.81,.82),uDark*.4), ink=mix(vec3(.2,.21,.23),vec3(.30,.31,.34),uDark); paper=mix(paper,uTint.rgb,uTint.a);
  gl_FragColor=vec4(mix(ink,paper,smoothstep(uPx*.35,uPx*1.1,w)),1.); }`,
lv:`attribute vec3 aA,aB;attribute vec2 aT;uniform mat4 uM;uniform vec2 uRes;uniform float uW;varying vec3 vP;
void main(){ vec4 a=uM*vec4(aA,1.), b=uM*vec4(aB,1.); vec2 d=(b.xy-a.xy)*uRes; float l=length(d); vec2 dir=l>1e-6?d/l:vec2(1.,0.), nr=vec2(-dir.y,dir.x);
  vec4 p=mix(a,b,aT.x); p.xy+=(nr*aT.y+dir*(aT.x*2.-1.))*uW/uRes; p.z-=.0012; vP=mix(aA,aB,aT.x); gl_Position=p; }`,
lf:'precision highp float;varying vec3 vP;uniform vec3 uCol;uniform float uClip;CUT void main(){ if(uClip>.5&&gone(vP)) discard; gl_FragColor=vec4(uCol,1.); }',
bv:'attribute vec2 a;varying float vY;void main(){vY=a.y*.5+.5;gl_Position=vec4(a,0.,1.);}',
bf:'precision highp float;varying float vY;uniform vec3 uB1,uB2;void main(){gl_FragColor=vec4(mix(uB2,uB1,clamp(vY,0.,1.)),1.);}'};
function lineBuf(L){const n=L.length/2,a=new Float32Array(n*6*8);let o=0;const T=[[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]];
for(let s=0;s<n;s++){const A=L[2*s],B=L[2*s+1];for(const t of T){a[o++]=A[0];a[o++]=A[1];a[o++]=A[2];a[o++]=B[0];a[o++]=B[1];a[o++]=B[2];a[o++]=t[0];a[o++]=t[1];}}return a;}
function viewer(canvas,opt){
const gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:!!(opt&&opt.keep)});if(!gl)return null;
const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;};
const prog=(v,f,names)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f.replace('CUT',GLS.cut)));gl.linkProgram(p);
if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const U={};names.forEach(k=>U[k]=gl.getUniformLocation(p,k));return{p,U};};
const PM=prog(GLS.mv,GLS.mf,['uM','uF','uDark','uFlat','uH1','uH2','uNH']),PC=prog(GLS.cv,GLS.cf,['uM','uU','uV','uHs','uPx','uDark','uTint']),
PL=prog(GLS.lv,GLS.lf,['uM','uRes','uW','uCol','uClip','uH1','uH2','uNH']),PB=prog(GLS.bv,GLS.bf,['uB1','uB2']);
const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b;};
const bgB=buf(new Float32Array([-1,-1,3,-1,-1,3]));
const S={yaw:-0.62,pit:0.42,zoom:1,cut:0,off:0,pl:[0,0,1,0],tx:0,ty:0,C:[0,0,60],R:80,res:1,bg:null};
let model=null,M=null,mB=null,nB=null,fB=null,fN=0,sKey='',sB=null,sN=0,cKey='',cap=null,cT=null,cS=null,cTN=0,cSN=0;
const attr=(p,name,b,size,stride,off)=>{const l=gl.getAttribLocation(p,name);if(l<0)return-1;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,stride||0,off||0);return l;};
const off=ls=>ls.forEach(l=>{if(l>=0)gl.disableVertexAttribArray(l);});
function compile(m){model=m;const b=m.box||[[-60,-60,0],[60,60,120]];
S.C=[(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2,(b[0][2]+b[1][2])/2];S.R=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1],b[1][2]-b[0][2])/2;
let me=m._mesh;if(!me){me=CSG.mesh(m.tree);Object.defineProperty(m,'_mesh',{value:me,configurable:true});}M=me;
[mB,nB,fB].forEach(x=>x&&gl.deleteBuffer(x));mB=buf(M.pos);nB=buf(M.nrm);
let fl=[];try{fl=featLines(m);}catch(e){console.error(e);}fB=buf(lineBuf(fl));fN=fl.length*3;sKey='';cKey='';}
function HS(){const o=S.off||0,p=S.pl||[0,0,1,0];
switch(S.cut){case 1:return[[1,0,0,p[3]],[0,-1,0,-o]];case 2:return[[0,-1,0,-o]];case 3:return[[-1,0,0,-o]];case 4:return[[p[0],p[1],p[2],p[3]]];
case 5:return[[-1,0,0,-o],[0,-1,0,-p[3]]];case 6:return[[0,0,1,o]];case 7:return[[p[0],p[1],p[2],p[3]]];}return[];}
function caps(H){const key=S.cut+'|'+H.map(h=>h.map(v=>v.toFixed(4)).join(',')).join(';');if(key===cKey)return;cKey=key;
const J=jc(model.tree),b=model.box,tri=[],seg=[],parts=[];
H.forEach((h,i)=>{const n=[h[0],h[1],h[2]],O=n.map(v=>v*h[3]),ax=n.map(Math.abs);
const U=ax[1]>0.9?[1,0,0]:ax[0]>0.9?[0,1,0]:ax[2]>0.9?[1,0,0]:(()=>{const c=[n[2],0,-n[0]],l=Math.hypot(...c)||1;return c.map(v=>v/l);})(),V=crs(n,U);
const oth=H.filter((_,j)=>j!==i),f=(u,v)=>{const x=O[0]+U[0]*u+V[0]*v,y=O[1]+U[1]*u+V[1]*v,z=O[2]+U[2]*u+V[2]*v;let d=J(x-n[0]*0.05,y-n[1]*0.05,z-n[2]*0.05);oth.forEach(g=>{d=Math.max(d,g[3]-(g[0]*x+g[1]*y+g[2]*z));});return d;};
let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let c=0;c<8;c++){const q=[b[c&1][0],b[(c>>1)&1][1],b[(c>>2)&1][2]].map((v,k)=>v-O[k]);const u=dot3(q,U),v=dot3(q,V);u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);}
const R=capOf(f,O,U,V,u0-1,u1+1,v0-1,v1+1,0.3);parts.push({s:tri.length,n:R.tri.length,U,V});R.tri.forEach(p=>tri.push(p));R.seg.forEach(p=>seg.push(p));});
[cT,cS].forEach(x=>x&&gl.deleteBuffer(x));const ta=new Float32Array(tri.length*3);tri.forEach((p,k)=>{ta[3*k]=p[0];ta[3*k+1]=p[1];ta[3*k+2]=p[2];});
cT=buf(ta);cTN=tri.length;cS=buf(lineBuf(seg));cSN=seg.length*3;cap=parts;}
function draw(){if(!M)return;const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.max(2,Math.round(canvas.clientWidth*dpr)),h=Math.max(2,Math.round(canvas.clientHeight*dpr));
if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);
const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cp=Math.cos(S.pit),sp=Math.sin(S.pit),F=[sy*cp,cy*cp,-sp],R=norm(cross(F,[0,0,1])),Up=cross(R,F);
const Cc=[S.C[0]+S.tx*R[0]+S.ty*Up[0],S.C[1]+S.tx*R[1]+S.ty*Up[1],S.C[2]+S.tx*R[2]+S.ty*Up[2]],us=S.R*2.25/S.zoom*Math.max(1,h/w),sx=2*h/(us*w),syy=2/us,D=S.R*2.5;
const row=(v,s)=>[v[0]*s,v[1]*s,v[2]*s,-(v[0]*Cc[0]+v[1]*Cc[1]+v[2]*Cc[2])*s],r0=row(R,sx),r1=row(Up,syy),r2=row(F,1/D);
const MM=new Float32Array([r0[0],r1[0],r2[0],0,r0[1],r1[1],r2[1],0,r0[2],r1[2],r2[2],0,r0[3],r1[3],r2[3],1]);
const dark=false,H=HS(),nh=Math.min(2,H.length),h1=H[0]||[0,0,1,1e9],h2=H[1]||[0,0,1,1e9],cutU=P=>{gl.uniform4fv(P.U.uH1,h1);gl.uniform4fv(P.U.uH2,h2);gl.uniform1i(P.U.uNH,S.cut===7?0:nh);};
gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
if(!S.clear){const bg=S.bg||(dark?[[.07,.09,.14],[.11,.14,.21]]:[[1,1,1],[.92,.925,.935]]);gl.useProgram(PB.p);gl.uniform3fv(PB.U.uB1,bg[0]);gl.uniform3fv(PB.U.uB2,bg[1]);const l=attr(PB.p,'a',bgB,2);gl.drawArrays(gl.TRIANGLES,0,3);off([l]);}
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
if(S.cut!==7){gl.useProgram(PM.p);gl.uniformMatrix4fv(PM.U.uM,false,MM);gl.uniform3fv(PM.U.uF,F);gl.uniform1f(PM.U.uDark,1);gl.uniform1f(PM.U.uFlat,S.flat?1:0);cutU(PM);
gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,2);const a=attr(PM.p,'aP',mB,3),b=attr(PM.p,'aN',nB,3);gl.drawArrays(gl.TRIANGLES,0,M.count);off([a,b]);gl.disable(gl.POLYGON_OFFSET_FILL);}
if(H.length){caps(H);if(cTN){gl.useProgram(PC.p);gl.uniformMatrix4fv(PC.U.uM,false,MM);gl.uniform1f(PC.U.uHs,S.hatch||3.2);gl.uniform1f(PC.U.uPx,us/h);gl.uniform1f(PC.U.uDark,1);gl.uniform4fv(PC.U.uTint,S.tint||[0,0,0,0]);
const a=attr(PC.p,'aP',cT,3);cap.forEach(c=>{if(!c.n)return;gl.uniform3fv(PC.U.uU,c.U);gl.uniform3fv(PC.U.uV,c.V);gl.drawArrays(gl.TRIANGLES,c.s,c.n);});off([a]);}}
const k=F.map(v=>v.toFixed(3)).join(',');if(k!==sKey){sKey=k;let L=[];try{L=silLines(model,F);}catch(e){}if(sB)gl.deleteBuffer(sB);sB=buf(lineBuf(L));sN=L.length*3;}
gl.useProgram(PL.p);gl.uniformMatrix4fv(PL.U.uM,false,MM);gl.uniform2fv(PL.U.uRes,[w,h]);gl.uniform3fv(PL.U.uCol,dark?[.05,.06,.08]:[.1,.105,.12]);cutU(PL);
const lines=(b,n,wd,clip)=>{if(!n)return;gl.uniform1f(PL.U.uW,wd*dpr);gl.uniform1f(PL.U.uClip,clip);const st=32,a=attr(PL.p,'aA',b,3,st,0),c=attr(PL.p,'aB',b,3,st,12),t=attr(PL.p,'aT',b,2,st,24);gl.drawArrays(gl.TRIANGLES,0,n);off([a,c,t]);};
if(S.cut!==7){lines(fB,fN,1.15,1);lines(sB,sN,1.15,1);}if(H.length)lines(cS,cSN,1.5,0);
}
return{gl,S,compile,draw,canvas};}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
function section(tree,O,u,v,box,step){step=step||0.4;const J=jc(tree),[u0,u1,v0,v1]=box,nu=Math.ceil((u1-u0)/step),nv=Math.ceil((v1-v0)/step),F=new Float32Array((nu+1)*(nv+1));
for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=u0+i*step,b=v0+j*step;F[j*(nu+1)+i]=J(O[0]+u[0]*a+v[0]*b,O[1]+u[1]*a+v[1]*b,O[2]+u[2]*a+v[2]*b);}
const segs=[],at=(i,j)=>F[j*(nu+1)+i],X=i=>u0+i*step,Y=j=>v0+j*step;
const ip=(i0,j0,i1,j1)=>{const a=at(i0,j0),b=at(i1,j1),t=a/(a-b);return[X(i0)+(X(i1)-X(i0))*t,Y(j0)+(Y(j1)-Y(j0))*t];};
for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const c=(at(i,j)<IN0?1:0)|(at(i+1,j)<IN0?2:0)|(at(i+1,j+1)<IN0?4:0)|(at(i,j+1)<IN0?8:0);if(c===0||c===15)continue;
const e=[()=>ip(i,j,i+1,j),()=>ip(i+1,j,i+1,j+1),()=>ip(i,j+1,i+1,j+1),()=>ip(i,j,i,j+1)];
const T={1:[[0,3]],2:[[0,1]],3:[[1,3]],4:[[1,2]],5:[[0,1],[2,3]],6:[[0,2]],7:[[2,3]],8:[[2,3]],9:[[0,2]],10:[[0,3],[1,2]],11:[[1,2]],12:[[1,3]],13:[[0,1]],14:[[0,3]]}[c];
T.forEach(([a,b])=>segs.push([e[a](),e[b]()]));}
return{segs,inside:(a,b)=>J(O[0]+u[0]*a+v[0]*b,O[1]+u[1]*a+v[1]*b,O[2]+u[2]*a+v[2]*b)<IN0};
}
const sq=v=>v*v;
const IN0=1e-6;
function capz(d2,z,z0,z1){const h=(z1-z0)/2,dz=Math.abs(z-(z0+z1)/2)-h;return Math.min(Math.max(d2,dz),0)+Math.sqrt(sq(Math.max(d2,0))+sq(Math.max(dz,0)));}
function ngT(n,a){const c=[],s=[];for(let i=0;i<n;i++){const t=a*Math.PI/180+(i+.5)*2*Math.PI/n;c.push(Math.cos(t));s.push(Math.sin(t));}return[c,s];}
function ngF(T,x,y){let m=-1e9;const c=T[0],s=T[1];for(let i=0;i<c.length;i++){const v=x*c[i]+y*s[i];if(v>m)m=v;}return m;}
function JC(nd){
switch(nd.t){
case'cyl':{const cx=nd.x,cy=nd.y,r=nd.r,z0=nd.z0,z1=nd.z1;return(x,y,z)=>capz(Math.sqrt(sq(x-cx)+sq(y-cy))-r,z,z0,z1);}
case'cone':{const cx=nd.x,cy=nd.y,r0=nd.r0,r1=nd.r1,z0=nd.z0,z1=nd.z1,k=Math.abs(Math.cos(Math.atan2(r1-r0,z1-z0)));
return(x,y,z)=>{const t=Math.min(1,Math.max(0,(z-z0)/(z1-z0)));return capz((Math.sqrt(sq(x-cx)+sq(y-cy))-(r0+(r1-r0)*t))*k,z,z0,z1);};}
case'box':{const c=Math.cos(-nd.a*Math.PI/180),s=Math.sin(-nd.a*Math.PI/180),cx=nd.x,cy=nd.y,hx=nd.sx/2,hy=nd.sy/2,z0=nd.z0,z1=nd.z1;
return(x,y,z)=>{const px=(x-cx)*c-(y-cy)*s,py=(x-cx)*s+(y-cy)*c,dx=Math.abs(px)-hx,dy=Math.abs(py)-hy;return capz(Math.min(Math.max(dx,dy),0)+Math.sqrt(sq(Math.max(dx,0))+sq(Math.max(dy,0))),z,z0,z1);};}
case'ngon':{const T=ngT(nd.n,nd.a),cx=nd.x,cy=nd.y,ap=nd.s/2,z0=nd.z0,z1=nd.z1;return(x,y,z)=>capz(ngF(T,x-cx,y-cy)-ap,z,z0,z1);}
case'npyr':{const T=ngT(nd.n,nd.a),cx=nd.x,cy=nd.y,s0=nd.s0,s1=nd.s1,z0=nd.z0,z1=nd.z1,k=Math.abs(Math.cos(Math.atan2((s1-s0)/2,z1-z0)));
return(x,y,z)=>{const t=Math.min(1,Math.max(0,(z-z0)/(z1-z0)));return capz((ngF(T,x-cx,y-cy)-(s0+(s1-s0)*t)/2)*k,z,z0,z1);};}
case'hcyl':{const X=nd.ax==='x',cv=X?0:nd.cx,cz=nd.cz,r=nd.r,m=(nd.u0+nd.u1)/2,h=(nd.u1-nd.u0)/2;
return(x,y,z)=>{const u=X?x:y,v=X?y:x,d2=Math.sqrt(sq(v-cv)+sq(z-cz))-r,du=Math.abs(u-m)-h;return Math.min(Math.max(d2,du),0)+Math.sqrt(sq(Math.max(d2,0))+sq(Math.max(du,0)));};}
case'hp':{const a=nd.n[0],b=nd.n[1],c=nd.n[2],d=nd.c;return(x,y,z)=>a*x+b*y+c*z-d;}
case'sph':{const cx=nd.x||0,cy=nd.y||0,cz=nd.z||0,r=nd.r;return(x,y,z)=>Math.sqrt(sq(x-cx)+sq(y-cy)+sq(z-cz))-r;}
case'u':{const f=nd.k.map(JC),n=f.length;return(x,y,z)=>{let m=f[0](x,y,z);for(let i=1;i<n;i++){const v=f[i](x,y,z);if(v<m)m=v;}return m;};}
case'i':{const f=nd.k.map(JC),n=f.length;return(x,y,z)=>{let m=f[0](x,y,z);for(let i=1;i<n;i++){const v=f[i](x,y,z);if(v>m)m=v;}return m;};}
case's':{const a=JC(nd.a),f=nd.k.map(JC),n=f.length;return(x,y,z)=>{let m=a(x,y,z);for(let i=0;i<n;i++){const v=-f[i](x,y,z);if(v>m)m=v;}return m;};}
}
return()=>1e9;
}
const jc=t=>t._jc||(Object.defineProperty(t,'_jc',{value:JC(t)}),t._jc);
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function primBox(nd,MB){
const R=(r,cx,cy,z0,z1)=>[[cx-r,cy-r,z0],[cx+r,cy+r,z1]];
switch(nd.t){
case'cyl':return R(nd.r,nd.x,nd.y,nd.z0,nd.z1);
case'cone':return R(Math.max(nd.r0,nd.r1),nd.x,nd.y,nd.z0,nd.z1);
case'box':return R(Math.hypot(nd.sx,nd.sy)/2,nd.x,nd.y,nd.z0,nd.z1);
case'ngon':return R(nd.s/2/Math.cos(Math.PI/nd.n),nd.x,nd.y,nd.z0,nd.z1);
case'npyr':return R(Math.max(nd.s0,nd.s1)/2/Math.cos(Math.PI/nd.n),nd.x,nd.y,nd.z0,nd.z1);
case'hcyl':return nd.ax==='x'?[[nd.u0,-nd.r,nd.cz-nd.r],[nd.u1,nd.r,nd.cz+nd.r]]:[[nd.cx-nd.r,nd.u0,nd.cz-nd.r],[nd.cx+nd.r,nd.u1,nd.cz+nd.r]];
case'sph':{const c=[nd.x||0,nd.y||0,nd.z||0];return[c.map(v=>v-nd.r),c.map(v=>v+nd.r)];}
}
return MB;
}
function surfsOf(nd){
const L=[],pl=(n,c)=>{const l=Math.hypot(n[0],n[1],n[2]);L.push({t:'pl',n:n.map(v=>v/l),c:c/l});},caps=()=>{pl([0,0,1],nd.z0);pl([0,0,1],nd.z1);};
switch(nd.t){
case'cyl':L.push({t:'zc',cx:nd.x,cy:nd.y,r0:nd.r,k:0,z0:nd.z0,t0:nd.z0,t1:nd.z1});caps();break;
case'cone':L.push({t:'zc',cx:nd.x,cy:nd.y,r0:nd.r0,k:(nd.r1-nd.r0)/(nd.z1-nd.z0),z0:nd.z0,t0:nd.z0,t1:nd.z1});caps();break;
case'box':{const A=-nd.a*Math.PI/180,c=Math.cos(A),s=Math.sin(A),o=[nd.x,nd.y,0],nx=[c,-s,0],ny=[s,c,0];
pl(nx,dot3(nx,o)+nd.sx/2);pl(nx,dot3(nx,o)-nd.sx/2);pl(ny,dot3(ny,o)+nd.sy/2);pl(ny,dot3(ny,o)-nd.sy/2);caps();break;}
case'ngon':{const T=ngT(nd.n,nd.a);for(let i=0;i<nd.n;i++){const n=[T[0][i],T[1][i],0];pl(n,n[0]*nd.x+n[1]*nd.y+nd.s/2);}caps();break;}
case'npyr':{const T=ngT(nd.n,nd.a),ds=(nd.s1-nd.s0)/(nd.z1-nd.z0)/2;for(let i=0;i<nd.n;i++){const c=T[0][i],s=T[1][i];pl([c,s,-ds],c*nd.x+s*nd.y+nd.s0/2-ds*nd.z0);}caps();break;}
case'hcyl':L.push({t:'hc',ax:nd.ax,cv:nd.ax==='x'?0:nd.cx,cz:nd.cz,r:nd.r,t0:nd.u0,t1:nd.u1});pl(nd.ax==='x'?[1,0,0]:[0,1,0],nd.u0);pl(nd.ax==='x'?[1,0,0]:[0,1,0],nd.u1);break;
case'hp':pl(nd.n,nd.c);break;
case'sph':L.push({t:'sp',c:[nd.x||0,nd.y||0,nd.z||0],r:nd.r,t0:-Math.PI/2,t1:Math.PI/2});break;
}
return L;
}
function SF(s,x,y,z){switch(s.t){
case'pl':return s.n[0]*x+s.n[1]*y+s.n[2]*z-s.c;
case'zc':return Math.sqrt(sq(x-s.cx)+sq(y-s.cy))-(s.r0+s.k*(z-s.z0));
case'hc':return s.ax==='x'?Math.sqrt(sq(y-s.cv)+sq(z-s.cz))-s.r:Math.sqrt(sq(x-s.cv)+sq(z-s.cz))-s.r;
case'sp':return Math.sqrt(sq(x-s.c[0])+sq(y-s.c[1])+sq(z-s.c[2]))-s.r;}}
function SP(s,u,t){const cu=Math.cos(u),su=Math.sin(u);switch(s.t){
case'zc':{const r=s.r0+s.k*(t-s.z0);return[s.cx+r*cu,s.cy+r*su,t];}
case'hc':return s.ax==='x'?[t,s.cv+s.r*cu,s.cz+s.r*su]:[s.cv+s.r*cu,t,s.cz+s.r*su];
case'sp':{const ct=Math.cos(t);return[s.c[0]+s.r*ct*cu,s.c[1]+s.r*ct*su,s.c[2]+s.r*Math.sin(t)];}}}
function SN(s,u,t){const cu=Math.cos(u),su=Math.sin(u);switch(s.t){
case'zc':{const l=Math.sqrt(1+s.k*s.k);return[cu/l,su/l,-s.k/l];}
case'hc':return s.ax==='x'?[0,cu,su]:[cu,0,su];
case'sp':{const ct=Math.cos(t);return[ct*cu,ct*su,Math.sin(t)];}}}
function grad(s,p){if(s.t==='pl')return s.n;const h=1e-5,g=[0,1,2].map(i=>{const a=p.slice(),b=p.slice();a[i]+=h;b[i]-=h;return(SF(s,...a)-SF(s,...b))/(2*h);}),l=Math.hypot(...g)||1;return g.map(v=>v/l);}
const rmax=s=>s.t==='zc'?Math.max(Math.abs(s.r0+s.k*(s.t0-s.z0)),Math.abs(s.r0+s.k*(s.t1-s.z0)),0.5):s.r;
function roots(f,a,b,n,per){const out=[],z=v=>Math.abs(v)<1e-9?0:v;let x0=a,f0=z(f(a)),all0=f0===0;
for(let i=1;i<=n;i++){const x1=a+(b-a)*i/n,f1=z(f(x1));if(f1!==0)all0=false;
if(f0===0)out.push(x0);
else if(f0*f1<0){let lo=x0,hi=x1,flo=f0;for(let k=0;k<52;k++){const m=(lo+hi)/2,fm=f(m);if(fm===0){lo=hi=m;break;}if((fm<0)===(flo<0)){lo=m;flo=fm;}else hi=m;}out.push((lo+hi)/2);}
x0=x1;f0=f1;}
if(!per&&f0===0)out.push(x0);
return all0?[]:out;}
const H=0.4;
function traceOn(A,g,tlo,thi,emit,chk){
if(thi-tlo<1e-6)return;const R=rmax(A),Nu=Math.min(2400,Math.max(90,Math.ceil(2*Math.PI*R/H))),sph=A.t==='sp',Nt=Math.max(1,Math.ceil((thi-tlo)*(sph?R:1)/H));
const ct=Math.max(2,Math.ceil((thi-tlo)/(sph?0.03:1))),cu=Math.min(720,Math.max(48,Math.ceil(2*Math.PI*R/1)));
const rowsU=[];for(let i=0;i<Nu;i++){const u=i*2*Math.PI/Nu;rowsU.push(roots(t=>g(u,t),tlo,thi,ct).map(t=>SP(A,u,t)));}
link(rowsU,true,emit,chk);
const rowsT=[];for(let j=0;j<=Nt;j++){const t=tlo+(thi-tlo)*j/Nt;rowsT.push(roots(u=>g(u,t),0,2*Math.PI,cu,true).map(u=>SP(A,u,t)));}
link(rowsT,false,emit,chk);}
function link(rows,cyc,emit,chk){const n=rows.length,LM=3;
for(let i=0;i<(cyc?n:n-1);i++){const a=rows[i],b=rows[(i+1)%n];if(!a.length||!b.length)continue;const pairs=new Set();
const near=(p,L)=>{let bi=-1,bd=LM;L.forEach((q,j)=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(d<bd){bd=d;bi=j;}});return bi;};
a.forEach((p,ia)=>{const j=near(p,b);if(j>=0)pairs.add(ia+','+j);});b.forEach((q,ib)=>{const j=near(q,a);if(j>=0)pairs.add(j+','+ib);});
pairs.forEach(k=>{const[ia,ib]=k.split(',').map(Number),p=a[ia],q=b[ib],m=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2];if(chk(m))emit(p,q);});}}
function lineOf(A,B,box,emit){const n1=A.n,n2=B.n,d=[n1[1]*n2[2]-n1[2]*n2[1],n1[2]*n2[0]-n1[0]*n2[2],n1[0]*n2[1]-n1[1]*n2[0]],dd=dot3(d,d);if(dd<1e-10)return;
const c1=A.c,c2=B.c,a=[n2[1]*d[2]-n2[2]*d[1],n2[2]*d[0]-n2[0]*d[2],n2[0]*d[1]-n2[1]*d[0]],b=[d[1]*n1[2]-d[2]*n1[1],d[2]*n1[0]-d[0]*n1[2],d[0]*n1[1]-d[1]*n1[0]];
const p0=[0,1,2].map(i=>(c1*a[i]+c2*b[i])/dd),l=Math.sqrt(dd),u=d.map(v=>v/l);let s0=-1e9,s1=1e9;
for(let i=0;i<3;i++){if(Math.abs(u[i])<1e-12){if(p0[i]<box[0][i]||p0[i]>box[1][i])return;continue;}let ta=(box[0][i]-p0[i])/u[i],tb=(box[1][i]-p0[i])/u[i];if(ta>tb)[ta,tb]=[tb,ta];s0=Math.max(s0,ta);s1=Math.min(s1,tb);}
if(s1-s0<1e-6)return;const N=Math.max(1,Math.ceil((s1-s0)/H));let prev=null;
for(let i=0;i<=N;i++){const s=s0+(s1-s0)*i/N,p=[p0[0]+u[0]*s,p0[1]+u[1]*s,p0[2]+u[2]*s];if(prev)emit(prev,p);prev=p;}}
const boxI=(a,b)=>[[0,1,2].map(i=>Math.max(a[0][i],b[0][i])),[0,1,2].map(i=>Math.min(a[1][i],b[1][i]))],boxOk=b=>b[0][0]<=b[1][0]&&b[0][1]<=b[1][1]&&b[0][2]<=b[1][2];
const grow=(b,e)=>[b[0].map(v=>v-e),b[1].map(v=>v+e)];
function tRange(A,bx){if(A.t==='zc')return[Math.max(A.t0,bx[0][2]),Math.min(A.t1,bx[1][2])];if(A.t==='hc'){const i=A.ax==='x'?0:1;return[Math.max(A.t0,bx[0][i]),Math.min(A.t1,bx[1][i])];}return[A.t0,A.t1];}
function pairCurves(A,B,bx,emit){
const tol=0.02,chk=m=>Math.abs(SF(A,...m))<tol&&Math.abs(SF(B,...m))<tol;
if(A.t==='pl'&&B.t==='pl')return lineOf(A,B,bx,emit);
const one=(P,Q)=>{const[lo,hi]=tRange(P,bx);traceOn(P,(u,t)=>{const p=SP(P,u,t);return SF(Q,p[0],p[1],p[2]);},lo,hi,(p,q)=>{if(inB(p,bx)&&inB(q,bx))emit(p,q);},chk);};
if(A.t!=='pl')one(A,B);if(B.t!=='pl')one(B,A);}
const inB=(p,b)=>p[0]>=b[0][0]-1e-6&&p[0]<=b[1][0]+1e-6&&p[1]>=b[0][1]-1e-6&&p[1]<=b[1][1]+1e-6&&p[2]>=b[0][2]-1e-6&&p[2]<=b[1][2]+1e-6;
function edges3(model){if(model._e3)return model._e3;
const MB=grow(model.box,1.5),PR=[];(function w(n){if(n.k){if(n.a)w(n.a);n.k.forEach(w);}else PR.push(n);})(model.tree);
const SS=[];PR.forEach(nd=>{const J=JC(nd),bb=boxI(grow(primBox(nd,MB),0.01),MB);surfsOf(nd).forEach(s=>{s.J=J;s.bb=bb;s.pr=nd;SS.push(s);});});
const segs=[];
const tang=(P,C)=>{if(P.t!=='pl')return false;const n=P.n;
if(C.t==='zc'&&Math.abs(C.k)<1e-9)return Math.abs(n[2])<1e-6&&Math.abs(Math.abs(n[0]*C.cx+n[1]*C.cy-P.c)-C.r0)<0.05;
if(C.t==='hc'){const a=C.ax==='x'?0:1;return Math.abs(n[a])<1e-6&&Math.abs(Math.abs(n[1-a]*C.cv+n[2]*C.cz-P.c)-C.r)<0.05;}
return false;};
for(let i=0;i<SS.length;i++)for(let j=i+1;j<SS.length;j++){const A=SS[i],B=SS[j],bx=boxI(A.bb,B.bb);if(!boxOk(bx)||tang(A,B)||tang(B,A))continue;
pairCurves(A,B,bx,(p,q)=>{if(Math.abs(A.J(...p))<2e-3&&Math.abs(B.J(...p))<2e-3||Math.abs(A.J(...q))<2e-3&&Math.abs(B.J(...q))<2e-3)segs.push({p,q,A,B});});}
return model._e3={segs,SS,MB};}
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function msLoops(f,u0,u1,v0,v1,st){const nu=Math.ceil((u1-u0)/st),nv=Math.ceil((v1-v0)/st),F=new Float64Array((nu+1)*(nv+1));
for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)F[j*(nu+1)+i]=f(u0+i*st,v0+j*st);
const at=(i,j)=>F[j*(nu+1)+i],segs=[],ip=(i0,j0,i1,j1)=>{const a=at(i0,j0),b=at(i1,j1),t=a/(a-b);return[u0+(i0+(i1-i0)*t)*st,v0+(j0+(j1-j0)*t)*st];};
for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const c=(at(i,j)<IN0?1:0)|(at(i+1,j)<IN0?2:0)|(at(i+1,j+1)<IN0?4:0)|(at(i,j+1)<IN0?8:0);if(c===0||c===15)continue;
const e=[()=>ip(i,j,i+1,j),()=>ip(i+1,j,i+1,j+1),()=>ip(i,j+1,i+1,j+1),()=>ip(i,j,i,j+1)];
({1:[[0,3]],2:[[0,1]],3:[[1,3]],4:[[1,2]],5:[[0,1],[2,3]],6:[[0,2]],7:[[2,3]],8:[[2,3]],9:[[0,2]],10:[[0,3],[1,2]],11:[[1,2]],12:[[1,3]],13:[[0,1]],14:[[0,3]]})[c].forEach(([a,b])=>segs.push([e[a](),e[b]()]));}
const key=p=>p[0].toFixed(5)+','+p[1].toFixed(5),adj=new Map();segs.forEach((g,i)=>g.forEach(p=>{const k=key(p);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(i);}));
const used=new Uint8Array(segs.length),loops=[];
for(let i=0;i<segs.length;i++){if(used[i])continue;used[i]=1;const pts=[segs[i][0],segs[i][1]];let cur=segs[i][1];
for(;;){const nx=(adj.get(key(cur))||[]).find(j=>!used[j]);if(nx==null)break;used[nx]=1;const g=segs[nx];cur=key(g[0])===key(cur)?g[1]:g[0];pts.push(cur);}
let ar=0;for(let q=1;q<pts.length;q++)ar+=pts[q-1][0]*pts[q][1]-pts[q][0]*pts[q-1][1];if(pts.length>4&&Math.abs(ar)>2*st*st*4)loops.push(pts);}
return loops;}
function chains(S,tol){const G=new Map(),cell=2,k=(x,y)=>Math.floor(x/cell)+','+Math.floor(y/cell);
S.forEach((s,i)=>[0,1].forEach(e=>{const p=e?s.b:s.a,kk=k(p[0],p[1]);if(!G.has(kk))G.set(kk,[]);G.get(kk).push([i,e]);}));
const used=new Uint8Array(S.length),out=[];
const next=(p,dir,excl)=>{let best=null,bs=-2;const cx=Math.floor(p[0]/cell),cy=Math.floor(p[1]/cell);
for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)(G.get((cx+dx)+','+(cy+dy))||[]).forEach(([i,e])=>{if(used[i]||i===excl)return;const s=S[i],q=e?s.b:s.a,o=e?s.a:s.b;
if(Math.hypot(q[0]-p[0],q[1]-p[1])>tol)return;const l0=Math.hypot(o[0]-q[0],o[1]-q[1]),l=l0||1,c=dir?((o[0]-q[0])*dir[0]+(o[1]-q[1])*dir[1])/l:0;if(c>bs){bs=c;best=[i,e];}});
return best&&(dir?bs>0.5:true)?best:null;};
for(let i=0;i<S.length;i++){if(used[i])continue;used[i]=1;let L=[S[i].a,S[i].b];
const dirOf=()=>{const p=L[L.length-1];for(let j=L.length-2;j>=0;j--){const d=Math.hypot(p[0]-L[j][0],p[1]-L[j][1]);if(d>=1.5)return[(p[0]-L[j][0])/d,(p[1]-L[j][1])/d];}return null;};
for(let side=0;side<2;side++){for(;;){const p=L[L.length-1],n=next(p,dirOf(),i);if(!n)break;used[n[0]]=1;const s=S[n[0]];L.push(n[1]?s.a:s.b);}L.reverse();}
const xs=L.map(p=>p[0]),ys=L.map(p=>p[1]);if(Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))<6)continue;
out.push(dp(L,0.06));}
return out;}
function dp(L,e){if(L.length<3)return L;const keep=new Uint8Array(L.length);keep[0]=keep[L.length-1]=1;const st=[[0,L.length-1]];
while(st.length){const[a,b]=st.pop();const A=L[a],B=L[b],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);let mi=-1,md=e;
for(let i=a+1;i<b;i++){const d=l<1e-6?Math.hypot(L[i][0]-A[0],L[i][1]-A[1]):Math.abs((L[i][0]-A[0])*dy-(L[i][1]-A[1])*dx)/l;if(d>md){md=d;mi=i;}}if(mi>=0){keep[mi]=1;st.push([a,mi],[mi,b]);}}
return L.filter((_,i)=>keep[i]);}
function dedupe(S){const G=new Map(),cell=3,acc=[],tol=0.35;
const add=s=>{const x0=Math.floor(Math.min(s.a[0],s.b[0])/cell),x1=Math.floor(Math.max(s.a[0],s.b[0])/cell),y0=Math.floor(Math.min(s.a[1],s.b[1])/cell),y1=Math.floor(Math.max(s.a[1],s.b[1])/cell);
for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x+','+y;if(!G.has(k))G.set(k,[]);G.get(k).push(s);}};
const cov=(p,dir,h)=>{const k=Math.floor(p[0]/cell)+','+Math.floor(p[1]/cell);return(G.get(k)||[]).some(s=>{if(!h&&s.h)return false;const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],l=Math.hypot(dx,dy)||1e-9;
if(Math.abs(dx*dir[1]-dy*dir[0])/l>0.25)return false;const t=((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dy)/(l*l);if(t<-0.02||t>1.02)return false;return Math.abs((p[0]-s.a[0])*dy-(p[1]-s.a[1])*dx)/l<tol;});};
const out=[];S.sort((a,b)=>a.h-b.h);S.forEach(s=>{const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],l=Math.hypot(dx,dy);if(l<1e-4)return;const dir=[dx/l,dy/l];
if([0.15,0.5,0.85].every(t=>cov([s.a[0]+dx*t,s.a[1]+dy*t],dir,s.h)))return;add(s);out.push(s);});
return out;}
function features(model){if(model._ft)return model._ft;let F=[];
const prims=nd=>{const o=[];(function w(n){if(n.k){if(n.a)w(n.a);n.k.forEach(w);}else o.push(n);})(nd);return o;};
(function walk(n,sub){if(n.t==='s'&&!sub){walk(n.a,false);n.k.forEach(c=>walk(c,true));return;}if(n.t==='u'&&!sub){n.k.forEach(c=>walk(c,false));return;}F.push({kind:sub?'sub':'add',nd:n,nds:[n],prims:prims(n),n:1});})(model.tree,false);
F=F.filter(f=>f.kind==='add').concat(F.filter(f=>f.kind==='sub'));
const b=model.box,d=v=>String(Math.round(v*10)/10).replace('.',','),cnt={3:'трёхгранн',4:'четырёхгранн',5:'пятигранн',6:'шестигранн'},up=t=>t[0].toUpperCase()+t.slice(1);
const nm=f=>{const p=f.nd;
if(f.kind==='add')switch(p.t){case'cyl':return'Цилиндр Ø'+d(2*p.r);case'cone':return Math.min(p.r0,p.r1)<1?'Конус':'Усечённый конус';case'box':return'Параллелепипед';
case'ngon':return up(cnt[p.n]+'ая призма');case'npyr':return up((Math.min(p.s0,p.s1)<1?'':'усечённая ')+(cnt[p.n]||'')+'ая пирамида');case'sph':return'Шар Ø'+d(2*p.r);case'hcyl':return'Цилиндр Ø'+d(2*p.r);
default:return nm({kind:'add',nd:f.prims[0]})+' со срезами';}
switch(p.t){case'cyl':return f.n>1?'Отверстия Ø'+d(2*p.r)+' ('+f.n+' шт.)':'Отверстие Ø'+d(2*p.r);case'cone':return Math.min(p.r0,p.r1)<0.1&&Math.max(p.r0,p.r1)<8?'Конец глухого отверстия (конус сверла 118°)':'Коническое отверстие';
case'ngon':return p.n===4?'Квадратное отверстие':up(cnt[p.n]+'ое отверстие');case'npyr':return'Пирамидальное отверстие';case'hcyl':return'Поперечное отверстие Ø'+d(2*p.r);case'sph':return'Сферическая полость';
case'box':{const t=p.a*Math.PI/180,hx=(Math.abs(Math.cos(t))*p.sx+Math.abs(Math.sin(t))*p.sy)/2,hy=(Math.abs(Math.sin(t))*p.sx+Math.abs(Math.cos(t))*p.sy)/2,B=[[p.x-hx,p.y-hy,p.z0],[p.x+hx,p.y+hy,p.z1]],out=i=>[B[0][i]<b[0][i]-0.3,B[1][i]>b[1][i]+0.3],X=out(0),Y=out(1),Z=out(2),thr=X[0]&&X[1]&&!Y[0]&&!Y[1]||Y[0]&&Y[1]&&!X[0]&&!X[1];
if(thr&&(Z[0]||Z[1]))return'Паз';if(thr)return'Сквозное прямоугольное отверстие';if(X[0]||X[1]||Y[0]||Y[1]||Z[0]||Z[1])return'Вырез';return Math.abs(p.sx-p.sy)<1e-6?'Квадратное отверстие':'Прямоугольное отверстие';}}
return f.prims.some(q=>q.t==='box'&&/Сквозное|Паз/.test(nm({kind:'sub',nd:q})))?'Сквозное отверстие':'Выемка';};
F.forEach(f=>f.name=nm(f));
const G=[];F.forEach(f=>{const q=G[G.length-1];if(q&&q.kind==='sub'&&f.kind==='sub'&&q.name0===f.name){q.prims.push(...f.prims);q.nds.push(f.nd);q.n++;q.name=f.nd.t==='cyl'?'Отверстия Ø'+d(2*f.nd.r)+' ('+q.n+' шт.)':f.name+' ('+q.n+' шт.)';}else{f.name0=f.name;G.push(f);}});
G.forEach((f,i)=>{f.i=i;});
Object.defineProperty(model,'_ft',{value:G});return G;}
function partial(model,i){const FT=features(model),A=[],Sb=[];FT.slice(0,i+1).forEach(f=>(f.kind==='add'?A:Sb).push(...f.nds));
const t=A.length>1?{t:'u',k:A}:A[0];return{tree:Sb.length?{t:'s',a:t,k:Sb}:t,box:model.box};}
function paths(L){const f2=v=>v.toFixed(2),path=Q=>Q.map((p,i)=>(i?'L':'M')+f2(p[0])+' '+f2(p[1])).join('');return{v:chains(L.filter(s=>!s.h),0.45).map(path).join(''),h:chains(L.filter(s=>s.h),0.45).map(path).join('')};}
const VIEW={front:{yaw:0,pit:1e-4,cut:1},front0:{yaw:0,pit:1e-4,cut:0,hid:2,full:1},left0:{yaw:Math.PI/2,pit:1e-4,cut:0,hid:3,full:1},frontF:{yaw:0,pit:1e-4,cut:2},frontSH:{yaw:0,pit:1e-4,cut:7},frontS:{yaw:0,pit:1e-4,cut:8},leftF:{yaw:Math.PI/2,pit:1e-4,cut:3},left:{yaw:Math.PI/2,pit:1e-4,cut:5},top:{yaw:0,pit:Math.PI/2-1e-4,cut:0,hid:1,full:1},topNH:{yaw:0,pit:Math.PI/2-1e-4,cut:0},topcut:{yaw:0,pit:Math.PI/2-1e-4,cut:6}};
function conv(model,ax){const key=ax==='y'?'_cvy':'_cvx';if(model[key])return model[key];let out=model;const T=model.tree;
if(T&&T.t==='s'){
const off=c=>(c.t==='cyl'&&c.r<12||c.t==='cone'&&Math.max(c.r0,c.r1)<12)&&Math.hypot(c.x||0,c.y||0)>1,hs=T.k.filter(off);
if(hs.length){const Jb=JC({t:'s',a:T.a,k:T.k.filter(c=>!off(c))}),b=model.box,tg=ax==='y'?[0,Math.PI]:[-Math.PI/2,Math.PI/2];
const probe=(c,x,y)=>{const r=c.t==='cyl'?c.r:Math.max(c.r0,c.r1),z0=Math.max(c.z0+0.7,b[0][2]+0.3),z1=Math.min(c.z1-0.7,b[1][2]-0.3),f=Math.atan2(y,x),s=[];
for(let i=0;i<=4;i++){const z=z0+(z1-z0)*i/4;for(let j=0;j<12;j++){const a=f+j*Math.PI/6;[0.6,1.6].forEach(m=>s.push(Jb(x+r*m*Math.cos(a),y+r*m*Math.sin(a),z)<0));}}return s.join();};
const seen=new Set(),K=[];let moved=false;
T.k.forEach(c=>{if(!off(c)){K.push(c);return;}const R=Math.hypot(c.x,c.y),a=Math.atan2(c.y,c.x);
let best=tg[0],bd=1e9;tg.forEach(t=>{const d=Math.abs(Math.atan2(Math.sin(a-t),Math.cos(a-t)));if(d<bd-1e-6){bd=d;best=t;}});
const endsOk=(x,y)=>[c.z0,c.z1].every(z=>(Jb(c.x,c.y,z)<0)===(Jb(x,y,z)<0));
let q=c;if(bd>1e-6){const x=R*Math.cos(best),y=R*Math.sin(best);if(probe(c,c.x,c.y)===probe(c,x,y)&&endsOk(x,y)){q=Object.assign({},c,{x,y});moved=true;
const rr=(c.t==='cyl'?c.r:Math.max(c.r0,c.r1))*0.8,any=(px,py,z)=>[[0,0]].concat(Array.from({length:8},(_,i)=>[rr*Math.cos(i*Math.PI/4),rr*Math.sin(i*Math.PI/4)])).some(d=>Jb(px+d[0],py+d[1],z)<0),io=z=>any(c.x,c.y,z),inn=z=>any(x,y,z);if(!io(c.z1)&&inn(c.z1)){let z=c.z1;while(z>c.z0&&!io(z))z-=0.05;q.z1=z+0.05;}if(!io(c.z0)&&inn(c.z0)){let z=c.z0;while(z<c.z1&&!io(z))z+=0.05;q.z0=z-0.05;}}}
const k2=JSON.stringify([q.t,q.r,q.r0,q.r1,q.z0,q.z1,q.x.toFixed(3),q.y.toFixed(3)]);if(!seen.has(k2)){seen.add(k2);K.push(q);}});
if(moved){out={};Object.keys(model).forEach(k=>{if(k[0]!=='_')out[k]=model[k];});out.tree={t:'s',a:T.a,k:K};}}}
Object.defineProperty(model,key,{value:out});return out;}
function drawing(model,view,W,off,bnd){
const ct=VIEW[view]&&VIEW[view].cut;if(ct===1||ct===2)model=conv(model,'y');else if(ct===3||ct===5)model=conv(model,'x');
W=W||1000;off=off||0;bnd=bnd||0;const key=[view,W,off,bnd].join('|'),memo=model._dw||(Object.defineProperty(model,'_dw',{value:new Map()}),model._dw);
if(!memo.has(key))memo.set(key,draw1(model,view,W,off,bnd));return memo.get(key);}
function draw1(model,view,W,off,bnd){const V=VIEW[view],E3=edges3(model),J=jc(model.tree),b=model.box;
const C=[(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2,(b[0][2]+b[1][2])/2],R=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1],b[1][2]-b[0][2])/2,
scale=Math.max(R*1.62,1.08*Math.max(b[1][0]-b[0][0],b[1][1]-b[0][1],b[1][2]-b[0][2]));
const cy=Math.cos(V.yaw),sy=Math.sin(V.yaw),cp=Math.cos(V.pit),sp=Math.sin(V.pit),F=[sy*cp,cy*cp,-sp],Rr=(()=>{const r=crs(F,[0,0,1]),l=Math.hypot(...r);return r.map(v=>v/l);})(),Up=crs(Rr,F);
const px=q=>{const d=[q[0]-C[0],q[1]-C[1],q[2]-C[2]];return[W/2+dot3(d,Rr)/scale*W,W/2-dot3(d,Up)/scale*W];};
const STP=model.step||[[-1e4,1e4,0]],yAt=x=>(STP.find(q=>x>=q[0]&&x<=q[1])||STP[x<STP[0][0]?0:STP.length-1])[2];
const cut=V.cut,CT={1:p=>Math.max(bnd-p[0],p[1]-off),2:p=>p[1]-off,3:p=>p[0]-off,5:p=>Math.max(p[0]-off,p[1]-bnd),6:p=>off-p[2],7:p=>Math.max(bnd-p[0],p[1]-yAt(p[0])),8:p=>p[1]-yAt(p[0])}[cut];
const Jv=CT?(x,y,z)=>Math.max(J(x,y,z),-CT([x,y,z])):J;
const pl=(n,c,face)=>({t:'pl',n,c,J:()=>0,bb:E3.MB,face});
const stepPl=()=>STP.map(q=>pl([0,1,0],q[2],1)).concat(STP.slice(1).map(q=>pl([1,0,0],q[0],0)));
const CP={1:[pl([1,0,0],bnd,0),pl([0,1,0],off,1)],2:[pl([0,1,0],off,1)],3:[pl([1,0,0],off,1)],5:[pl([1,0,0],off,1),pl([0,1,0],bnd,0)],6:[pl([0,0,1],off,1)],7:[pl([1,0,0],bnd,0)].concat(stepPl()),8:stepPl()}[cut]||[];
const SG=E3.segs.slice();
CP.filter(c=>c.face).forEach(c=>E3.SS.forEach(B=>{const bx=boxI(B.bb,E3.MB);if(!boxOk(bx))return;pairCurves(c,B,bx,(p,q)=>{if(Math.abs(B.J(...p))<2e-3||Math.abs(B.J(...q))<2e-3)SG.push({p,q,A:c,B});});}));
E3.SS.forEach(A=>{if(A.t==='pl')return;const[lo,hi]=tRange(A,A.bb);traceOn(A,(u,t)=>dot3(SN(A,u,t),F),lo,hi,(p,q)=>{if(Math.abs(A.J(...p))<2e-3||Math.abs(A.J(...q))<2e-3)SG.push({p,q,A,B:null});},m=>Math.abs(SF(A,...m))<0.02);});
const side=(q,n,d)=>(Jv(q[0]+n[0]*d,q[1]+n[1]*d,q[2]+n[2]*d)<0)!==(Jv(q[0]-n[0]*d,q[1]-n[1]*d,q[2]-n[2]*d)<0);
const valid=(p,A,B)=>{if(Math.abs(Jv(p[0],p[1],p[2]))>0.01)return false;
if(!B){const n=grad(A,p);return side(p,n,0.02);}
const na=grad(A,p),nb=grad(B,p),T=crs(na,nb),tl=Math.hypot(...T);if(tl<0.03)return false;const t=T.map(v=>v/tl),ra=crs(t,na),rb=crs(t,nb),e=0.06,d=0.015;
const on=(r,n,s)=>side([p[0]+r[0]*e*s,p[1]+r[1]*e*s,p[2]+r[2]*e*s],n,d);
return(on(ra,na,1)||on(ra,na,-1))&&(on(rb,nb,1)||on(rb,nb,-1));};
const MB=grow(E3.MB,2),O1=Rr.map(v=>v*0.01),O2=Up.map(v=>v*0.01),inMat=(q,v)=>{if(v<-0.004)return true;if(v>0.004)return false;
if(Jv(q[0]-F[0]*0.5,q[1]-F[1]*0.5,q[2]-F[2]*0.5)>0.004)return false;
return[O1,O2].some(o=>Jv(q[0]+o[0],q[1]+o[1],q[2]+o[2])<0&&Jv(q[0]-o[0],q[1]-o[1],q[2]-o[2])<0);};
const seen=p=>{let s=0.03;for(let i=0;i<6000;i++){const q=[p[0]-F[0]*s,p[1]-F[1]*s,p[2]-F[2]*s];if(!inB(q,MB))return true;const v=Jv(q[0],q[1],q[2]);if(inMat(q,v))return false;s+=Math.max(v,0.15);}return true;};
const px0=q=>W/2+dot3([q[0]-C[0],q[1]-C[1],q[2]-C[2]],Rr)/scale*W,bx=cut===1||cut===7?px0([bnd,0,C[2]]):cut===5?px0([0,bnd,C[2]]):-1e4,half=V.full?W*2:(bx>-1e3?bx:W/2);
const st=(p,A,B)=>{if(!valid(p,A,B))return 0;if(seen(p))return 1;return V.hid&&px(p)[0]<half-1.5?2:0;};
const S2=[],tok={};
SG.forEach(g=>{if(g.A.face===0||g.B&&g.B.face===0)return;const sp=g.p._v===tok?g.p._s:(g.p._v=tok,g.p._s=st(g.p,g.A,g.B)),sq_=g.q._v===tok?g.q._s:(g.q._v=tok,g.q._s=st(g.q,g.A,g.B));
const put=(a,c,s)=>{if(s)S2.push({a:px(a),b:px(c),h:s===2,a3:a,b3:c,e:g.B?1:0,c:(g.A.face!=null||g.B&&g.B.face!=null)?1:0});};
if(sp===sq_){put(g.p,g.q,sp);return;}
let lo=0,hi=1;const at=t=>[g.p[0]+(g.q[0]-g.p[0])*t,g.p[1]+(g.q[1]-g.p[1])*t,g.p[2]+(g.q[2]-g.p[2])*t];
for(let k=0;k<7;k++){const m=(lo+hi)/2;if(st(at(m),g.A,g.B)===sp)lo=m;else hi=m;}const m=at((lo+hi)/2);put(g.p,m,sp);put(m,g.q,sq_);});
const SD=dedupe(S2.slice()),f2=v=>v.toFixed(2),path=L=>L.map((p,i)=>(i?'L':'M')+f2(p[0])+' '+f2(p[1])).join('');
const bridge=CH=>{const mmL=W/scale,ends=[];CH.forEach((L,i)=>{if(L.length<2)return;const e=(p,q)=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1])||1;return[(p[0]-q[0])/d,(p[1]-q[1])/d];};
ends.push({i,p:L[0],u:e(L[0],L[1])},{i,p:L[L.length-1],u:e(L[L.length-1],L[L.length-2])});});
const add=[],used=new Set();
ends.forEach((a,ia)=>{if(used.has(ia))return;let best=-1,bd=2.5*mmL;ends.forEach((b,ib)=>{if(ib===ia||b.i===a.i||used.has(ib))return;const dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1],d=Math.hypot(dx,dy);if(d<0.3*mmL||d>=bd)return;
const g=[dx/d,dy/d];if(a.u[0]*g[0]+a.u[1]*g[1]>0.995&&-(b.u[0]*g[0]+b.u[1]*g[1])>0.995){bd=d;best=ib;}});
if(best>=0){used.add(ia);used.add(best);add.push([a.p,ends[best].p]);}});
return CH.concat(add);};
const CHV=bridge(chains(SD.filter(s=>!s.h),0.45)),CHH=chains(SD.filter(s=>s.h),0.45),vis=CHV.map(path).join(''),hid=CHH.map(path).join('');
let hat='';const HATP=[];
const FCL=cut===7||cut===8?CP.filter(c=>c.face).map((c,i)=>({c,x0:STP[i][0],x1:STP[i][1]})):[CP.find(c=>c.face)].filter(Boolean).map(c=>({c}));
const RIBS=[];(function w(nd){if(!nd)return;if(nd.rib!=null){RIBS.push(nd);return;}if(nd.t==='u')nd.k.forEach(w);else if(nd.t==='s')w(nd.a);})(model.tree);
let ribv='';const RIBCH=[];
FCL.forEach(({c:fc,x0:sx0,x1:sx1})=>{const n=fc.n,ax=n[0]?0:n[1]?1:2,ua=ax===2?0:ax===0?1:0,va=ax===2?1:2,lo=[b[0][0]-1,b[0][1]-1,b[0][2]-1],hi=[b[1][0]+1,b[1][1]+1,b[1][2]+1];
const RB=RIBS.filter(r=>r.rib===ax),JR=RB.length?jc(RB.length>1?{t:'u',k:RB}:RB[0]):null;
const lim=cut===1?q=>bnd-q[0]:cut===5?q=>q[1]-bnd:cut===7?q=>Math.max(bnd-q[0],q[0]-sx1,sx0-q[0]):cut===8?q=>Math.max(q[0]-sx1,sx0-q[0]):()=>-1e9;
const P3=(u,v)=>{const q=[0,0,0];q[ax]=fc.c;q[ua]=u;q[va]=v;return q;};
const e=n.map(v=>v*0.01),mat=q=>Math.max(J(q[0]+e[0],q[1]+e[1],q[2]+e[2]),J(q[0]-e[0],q[1]-e[1],q[2]-e[2]),lim(q));
const loops=msLoops((u,v)=>{const q=P3(u,v);return JR?Math.max(mat(q),-JR(...q)):mat(q);},lo[ua],hi[ua],lo[va],hi[va],0.2);
hat+=loops.map(L=>L.map((p,i)=>{const q=px(P3(p[0],p[1]));return(i?'L':'M')+f2(q[0])+' '+f2(q[1]);}).join('')+'Z').join('');
loops.forEach(L=>HATP.push(L.map(p=>px(P3(p[0],p[1])))));
if(JR)msLoops((u,v)=>{const q=P3(u,v);return Math.max(mat(q),JR(...q));},lo[ua],hi[ua],lo[va],hi[va],0.2).forEach(L=>{
const Q=L.map(p=>P3(p[0],p[1])),Pp=Q.map(px);ribv+=Pp.map((q,i)=>(i?'L':'M')+f2(q[0])+' '+f2(q[1])).join('')+'Z';RIBCH.push(Pp.concat([Pp[0]]));
for(let i=0;i<Q.length;i++){const j=(i+1)%Q.length;SD.push({a:Pp[i],b:Pp[j],h:false,a3:Q[i],b3:Q[j],e:1,c:1});}});});
const mm=W/scale,sw=0.7*mm,hs=7/3*mm;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}">`
+(hat?`<defs><pattern id="h" patternUnits="userSpaceOnUse" width="${f2(hs)}" height="${f2(hs)}" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="${f2(hs)}" stroke="#111" stroke-width="${f2(sw*0.34)}"/></pattern></defs><path d="${hat}" fill="url(#h)" fill-rule="evenodd"/>`:'')
+(hid?`<path d="${hid}" fill="none" stroke="#111" stroke-width="${f2(sw*0.45)}" stroke-dasharray="${f2(2.5*mm)} ${f2(1.1*mm)}" stroke-linecap="butt"/>`:'')
+`<path d="${vis}${ribv}" fill="none" stroke="#111" stroke-width="${f2(sw)}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
return{svg,W,px,box:b,url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),lines:SD,sw,mm,ch:CHV.concat(CHH,RIBCH),hat:HATP};}
function secShape(tree,O,U,V,box,step){
const n=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]],cands=[];
(function w(nd,sub){if(!nd)return;if(nd.t==='s'){w(nd.a,sub);nd.k.forEach(c=>w(c,true));return;}if(nd.k){nd.k.forEach(c=>w(c,sub));return;}if(sub&&nd.t==='cyl'&&Math.abs(n[2])>1e-6)cands.push(nd);})(tree,false);
const strip=(nd,rm)=>nd.t==='s'?{t:'s',a:strip(nd.a,rm),k:nd.k.filter(c=>!rm.has(c)).map(c=>strip(c,rm))}:nd.k?Object.assign({},nd,{k:nd.k.map(c=>strip(c,rm))}):nd;
const ell=h=>Array.from({length:97},(_,i)=>{const t=i/96*2*Math.PI,X=h.x+h.r*Math.cos(t),Y=h.y+h.r*Math.sin(t),z=O[2]+(n[0]*(O[0]-X)+n[1]*(O[1]-Y))/n[2],d=[X-O[0],Y-O[1],z-O[2]];
return{p:[X,Y,z],q:[d[0]*U[0]+d[1]*U[1]+d[2]*U[2],d[0]*V[0]+d[1]*V[1]+d[2]*V[2]]};});
const full=jc(tree),rm=new Set(),holes=[];
cands.forEach(h=>{const E=ell(h);if(!E.every(e=>e.p[2]>h.z0+1e-3&&e.p[2]<h.z1-1e-3))return;rm.add(h);holes.push(E);});
let T2=rm.size?strip(tree,rm):tree;const J2=jc(T2);
const keep=[];holes.forEach((E,i)=>{if(E.every(e=>J2(...e.p)<0.05))keep.push(E);else rm.delete([...rm][i]);});
if(keep.length!==holes.length)T2=rm.size?strip(tree,rm):tree;
const R=section(T2,O,U,V,box,step),segs=R.segs,key=p=>p[0].toFixed(3)+','+p[1].toFixed(3),adj=new Map();
segs.forEach((g,i)=>g.forEach(p=>{const k=key(p);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(i);}));
const used=new Uint8Array(segs.length),loops=[];
for(let i=0;i<segs.length;i++){if(used[i])continue;used[i]=1;const pts=[segs[i][0],segs[i][1]];let cur=segs[i][1];
for(;;){const nx=(adj.get(key(cur))||[]).find(j=>!used[j]);if(nx==null)break;used[nx]=1;const g=segs[nx];cur=key(g[0])===key(cur)?g[1]:g[0];pts.push(cur);}
let ar=0;for(let q=1;q<pts.length;q++)ar+=pts[q-1][0]*pts[q][1]-pts[q][0]*pts[q-1][1];
if(pts.length>4&&Math.abs(ar)>4)loops.push(pts);}
return{loops,holes:keep.map(E=>E.map(e=>e.q)),all:loops.concat(keep.map(E=>E.map(e=>e.q)))};}
function prep(m,k){if(k!=='lines'){if(!m._mesh)Object.defineProperty(m,'_mesh',{value:CSG.mesh(m.tree),configurable:true});}else{try{featLines(m);}catch(e){}}}
return{P,J,jc,viewer,section,secShape,drawing,features,partial,paths,prep,conv,edges3};
})();
window.IG_VARS=(function(){
const{P}=IG3,E=0.6;
const cyl=P.cyl,cone=P.cone,box=P.box,U=P.U,S=P.S,I=P.I;
const coneX=(d0,d1,z0,z1,o)=>{const k=(d1-d0)/2/(z1-z0);return cone(d0/2-k*E,d1/2+k*E,z0-E,z1+E,o);};
const cylX=(d,z0,z1,o)=>cyl(d/2,z0-E,z1+E,o);
const cylT=(d,z0,z1)=>cyl(d/2,z0,z1+E),cylB=(d,z0,z1)=>cyl(d/2,z0-E,z1);
const coneB=(d0,d1,z0,z1)=>{const k=(d1-d0)/2/(z1-z0);return cone(d0/2-k*E,d1/2,z0-E,z1);};
const tri=(D,z0,z1)=>P.ngon(3,D/2,z0,z1,{a:90});
const triP=(D0,D1,z0,z1)=>{const k=(D1-D0)/2/(z1-z0);return P.npyr(3,(D0-2*k*E)/2,(D1+2*k*E)/2,z0-E,z1+E,{a:90});};
const hexX=(D,z0,z1)=>P.ngon(6,D*Math.cos(Math.PI/6),z0,z1,{a:0});
const hexP=(D0,D1,z0,z1,ext)=>{const e=ext===false?0:E,k=(D1-D0)/(z1-z0);const c=Math.cos(Math.PI/6);return P.npyr(6,(D0-k*e)*c,(D1+k*e)*c,z0-e,z1+e,{a:0});};
const sq45=(D,z0,z1)=>box(D/Math.SQRT2,D/Math.SQRT2,z0,z1,{a:45});
const sq45P=(D0,D1,z0,z1)=>{const k=(D1-D0)/(z1-z0);return P.npyr(4,(D0-k*E)/Math.SQRT2,(D1+k*E)/Math.SQRT2,z0-E,z1+E,{a:0});};
const sqP=(a0,a1,z0,z1)=>{const k=(a1-a0)/(z1-z0);return P.npyr(4,a0-k*E,a1+k*E,z0-E,z1+E,{a:45});};
const holes=(n,d,D,z0,z1,a0,step)=>P.holes(n,d,D,z0-E,z1+E,a0,step);
const H4=(d,D,z0,z1)=>holes(4,d,D,z0,z1,45);
const blind=(n,d,D,zb,z1,a0,step)=>[...P.holes(n,d,D,zb,z1+E,a0,step),...Array.from({length:n},(_,i)=>{const a=((a0||0)+(step||360/n)*i)*Math.PI/180,r=d/2;return cone(0.05,r,zb-0.6*r,zb+0.01,{x:D/2*Math.cos(a),y:D/2*Math.sin(a)});})];
const flange=(D,h)=>cyl(D/2,0,h);
const V={};
V[1]={tree:S(U(flange(110,20),P.ngon(3,55,20,120,{a:30})),box(120,60,70,121,{y:-30}),coneX(20,45,0,120),
...holes(2,10,90,0,20,60,60),...holes(2,10,90,0,20,210,120)),box:[[-55,-55,0],[55,55,120]]};
V[2]={tree:S(U(I(flange(120,20),box(130,80,-1,21)),cone(35,20,20,120)),cylT(30,70,120),sq45(30,-E,70.01),...holes(2,10,90,0,20,-30,60),...holes(2,10,90,0,20,150,60)),box:[[-60,-40,0],[60,40,120]]};
(()=>{const yf=Math.sqrt(40*40-25*25),A=[0,0,65];
const wedge=s=>I(P.hp([.625,-s*.781,0],A),P.hp([-.625,-s*.781,0],A),P.hp([0,-s*.868,-.496],A),P.hp([0,-s*.868,.496],A),P.hp([0,s,0],[0,s*20,0]));
V[3]={tree:S(U(flange(120,20),cyl(40,20,120)),
box(60,40,30,100,{y:-(yf+20)}),box(60,40,30,100,{y:yf+20}),
box(50,yf-20+E+0.01,30,100,{y:-(yf+E+19.99)/2}),box(50,yf-20+E+0.01,30,100,{y:(yf+E+19.99)/2}),
wedge(-1),wedge(1),...H4(10,100,0,20)),box:[[-60,-60,0],[60,60,120]]};})();
V[4]={tree:S(U(cyl(25,0,25),cyl(55,25,50),I(cone(55,35,50,120),box(120,60,49,121,{y:30}))),sq45(40,-E,120+E),...holes(2,20,80,25,50,225,90)),box:[[-55,-55,0],[55,55,120]]};
V[5]={tree:S(U(flange(110,25),cone(40,30,25,120)),triP(25,50,0,120),...H4(10,95,0,25)),box:[[-55,-55,0],[55,55,120]]};
V[6]={tree:S(U(flange(110,25),cone(35,25,25,120)),P.ngon(6,40*Math.cos(Math.PI/6),-E,120+E,{a:0}),...H4(10,90,0,25)),box:[[-55,-55,0],[55,55,120]]};
V[7]={tree:S(U(flange(120,20),cyl(40,20,120)),tri(40,-E,80.01),triP(40,70,80,120),...H4(12,100,0,20)),box:[[-60,-60,0],[60,60,120]]};
V[8]={tree:S(U(flange(110,30),cone(55,35,30,120)),cyl(30,20,80),sq45P(35,35,80,90),sq45P(35,60,90,120),...H4(12,40,0,20)),box:[[-55,-55,0],[55,55,120]]};
V[9]={tree:S(U(flange(120,20),cone(40,30,20,120)),hexP(35,50,80,120),cyl(25,30,80.01),cylX(20,0,30.01),...H4(12,100,0,20)),box:[[-60,-60,0],[60,60,120]]};
V[10]={tree:S(U(flange(110,20),cone(35,30,20,120)),cylT(50,70,120),P.npyr(6,(30-20/70*E)*Math.cos(Math.PI/6),(50+20/70*0.01)*Math.cos(Math.PI/6),-E,70.01,{a:0}),...H4(10,90,0,20)),box:[[-55,-55,0],[55,55,120]]};
V[11]={tree:S(U(hexP(120,90,0,80,false),cyl(35,80,120)),coneB(25,40,0,70),cylT(40,69.99,120),...blind(4,10,55,100,120,45)),box:[[-60,-52,0],[60,52,120]]};
V[12]={tree:S(U(cone(55,40,0,70),cyl(40,70,120)),cylX(40,60,120),hexP(70,40,0,60.01),...blind(4,12,60,105,120,45)),box:[[-55,-55,0],[55,55,120]]};
V[13]={tree:S(U(flange(110,20),cyl(35,20,30),hexP(70,110,30,120,false)),cylT(50,70,120),cylX(30,0,70.01),...H4(10,85,0,20)),box:[[-55,-55,0],[55,55,120]]};
V[14]={tree:S(U(box(120,90,0,30),cyl(30,30,100),cyl(45,100,120)),box(70,100,-1,10),coneX(30,50,0,120),...H4(10,75,100,120)),box:[[-60,-45,0],[60,45,120]]};
V[15]={tree:S(U(flange(110,20),cone(35,55,20,120)),box(20,120,-1,10),cylX(40,0,70.01),P.npyr(4,40,60,70,120+E,{a:0}),...H4(10,90,0,20)),box:[[-55,-55,0],[55,55,120]]};
(()=>{const rt=45/2,k=(35-rt)/65,t=10*Math.sqrt(1+k*k);
V[16]={tree:S(U(flange(110,25),cone(35,rt,25,90),P.ngon(6,45*Math.cos(Math.PI/6),90,105,{a:30}),P.npyr(6,45*Math.cos(Math.PI/6),0.5,105,120,{a:30})),
cone(35-t+25*k,35-t-55*k,-E,80),box(18,12,79,121),...H4(12,90,0,25)),box:[[-55,-55,0],[55,55,120]]};})();
V[17]={tree:S(U(box(110,90,0,25),cyl(30,25,100),cyl(45,100,120)),box(20,100,110,121),sq45(40,-E,120+E),...holes(2,10,75,100,120,-30,60),...holes(2,10,75,100,120,150,60)),box:[[-55,-45,0],[55,45,120]]};
V[18]={tree:S(cyl(55,0,120),box(90,130,20,70),cylT(70,90,120),sq45(50,70-E,90+E),cylB(30,0,20.01),...blind(4,10,90,105,120,45)),box:[[-55,-55,0],[55,55,120]]};
V[19]={tree:S(U(flange(110,20),cone(35,30,20,120)),cylT(50,69.99,120),cone(17.5,25,40,70),tri(35,-E,40.01),...H4(12,90,0,20)),box:[[-55,-55,0],[55,55,120]]};
V[20]={tree:S(U(flange(110,25),cone(35,0.3,25,120)),P.npyr(6,60*Math.cos(Math.PI/6)+1,0.1,-1,80,{a:0}),...H4(12,90,0,25)),box:[[-55,-55,0],[55,55,120]]};
V[21]={tree:S(U(flange(110,20),hexP(60,90,20,120,false)),cylX(25,0,60.01),coneX(25,40,60,120),...H4(14,90,0,20)),box:[[-55,-55,0],[55,55,120]]};
V[22]={tree:S(U(flange(110,20),box(65,15,20,120,{y:32.5}),
I(U(box(65,40,100,120,{y:20}),cyl(32.5,100,120)),box(65,80,99,121,{y:0}))),
cylX(40,0,20.01),cylX(40,100,120),P.hcyl('y',25,[0,60],20,45),...holes(2,12,90,0,20,225,90)),box:[[-55,-55,0],[55,55,120]]};
V[23]={tree:S(U(flange(110,25),cone(35,25,25,120)),box(30,30,49.9,120+E),sqP(60,30,0,50.01),...holes(2,10,90,0,25,-30,60),...holes(2,10,90,0,25,150,60)),box:[[-55,-55,0],[55,55,120]]};
V[24]={tree:S(U(flange(110,20),cyl(35,20,60),tri(70,60,120)),cylB(20,0,50),triP(20,50,50,120),...H4(12,90,0,20)),box:[[-55,-55,0],[55,55,120]]};
V[25]={tree:S(U(flange(110,25),cone(35,20,25,120)),hexX(30,79.9,120+E),hexP(50,30,0,80),...H4(12,90,0,25)),box:[[-55,-55,0],[55,55,120]]};
V[26]={tree:S(U(flange(110,25),cone(35,25,25,120)),box(30,30,94.99,120+E),P.npyr(4,20,30,55,95,{a:45}),box(20,20,-E,55.1),...H4(12,90,0,25)),box:[[-55,-55,0],[55,55,120]]};
(()=>{const yf=Math.sqrt(35*35-25*25),yb=Math.sqrt(35*35-15*15),dx=10,dy=yf+yb;
V[27]={tree:S(U(flange(110,25),cyl(35,25,120)),box(30,80,95,121),
I(box(80,120,40,80),P.hp([dy,dx,0],[25,-yf,0]),P.hp([-dy,dx,0],[-25,-yf,0])),...H4(12,90,0,25)),box:[[-55,-55,0],[55,55,120]]};})();
V[28]={tree:S(U(flange(110,25),cyl(35,25,120)),tri(35,-E,70.01),triP(35,70,70,120),...H4(12,90,0,25)),box:[[-55,-55,0],[55,55,120]]};
V[29]={tree:S(cyl(55,0,120),box(90,130,20,70),coneX(50,70,90,120),sq45(50,70-E,90.01),cylB(30,0,20.01),...blind(4,10,90,105,120,45)),box:[[-55,-55,0],[55,55,120]]};
V[30]={tree:S(U(flange(110,20),box(65,15,20,120,{y:32.5}),box(65,60,100,120,{y:10})),
cyl(20,99,121),box(40,30,99,121,{y:-15}),P.hcyl('y',25,[0,60],20,45),...holes(2,12,90,0,20,225,90)),box:[[-55,-55,0],[55,55,120]]};
const SEC={1:[[-65.317,-26.893],[76.622,94.883]],2:[[-75.754,-13.876],[87.848,87.675]],3:[[-71.883,-13.623],[97.757,104.563]],4:[[-93.889,4.469],[87.559,100.263]],5:[[-65.372,-23.28],[83.898,106.459]],
6:[[-74.228,-15.735],[52.754,88.18]],7:[[-72.13,-19.883],[86.822,105.245]],8:[[-46.646,-19.558],[88.729,113.418]],9:[[-75.113,-17.723],[94.039,88.123]],10:[[-69.541,-21.542],[73.469,100.821]],
11:[[-67.575,-6.628],[47.17,93.774]],12:[[-91.692,3.282],[60.767,99.343]],13:[[-64.796,-19.229],[90.284,102.897]],14:[[-44.14,63.108],[51.943,124.431]],15:[[-60.424,-15.886],[58.667,111.294]],
16:[[-70.813,-17.184],[38.578,101.694]],17:[[-48.679,55.084],[53.647,125.992]],18:[[-68.995,62.332],[52.651,124.554]],19:[[-63.32,-26.971],[39.93,82.232]],20:[[-67.511,-23.564],[30.119,79.161]],
21:[[-61.329,-16.797],[56.784,102.249]],22:[[-68.851,-19.524],[90.949,81.019]],23:[[-72.66,-14.776],[42.466,81.552]],24:[[-67.251,-19.116],[71.889,88.543]],25:[[-62.468,-22.94],[34.936,82.422]],
26:[[-68.137,-19.894],[37.624,81.478]],27:[[-67.569,-14.829],[42.489,58.254]],28:[[-67.329,-17.519],[58.225,97.437]],29:[[-71.658,56.671],[58.708,121.854]],30:[[-71.346,-19.093],[44.427,58.758]]};
for(const n in SEC)V[n].sec={L:'А',p:SEC[n]};
V[3].hz={L:'Б',z:65};
return V;
})();
window.IG_DIMS=(function(){
const at=(R,a)=>[R*Math.cos(a*Math.PI/180),R*Math.sin(a*Math.PI/180)];
const hl=(n,d,Dc,a,dir,ext)=>{const c=at(Dc/2,a),u=at(1,dir),e=ext||16;return['T','lead',[c[0]+u[0]*d/2,c[1]+u[1]*d/2],[c[0]+u[0]*(d/2+e),c[1]+u[1]*(d/2+e)],(n>1?n+' отв. ':'')+'Ø'+d,u[0]>=0?1:-1];};
const dia=(Dm,ag,ext,axis)=>['T','dia',[0,0],Dm,ag,ext||10,'Ø'+Dm,Math.cos(ag*Math.PI/180)>0?-1:1,axis?{axis:1}:{}];
const ang=(r,a0,a1,tx,e0,e1)=>['T','ang',[0,0],r,a0,a1,tx,{e:[e0,e1]}];
const D={};
D[1]={d:[['F','v',[-55,0],[-55,20],-65,'20'],['F','v',[-31.75,70],[-47.63,120],-65,'50'],['F','h',[-55,0],[55,0],-12,'Ø110'],
['L','v',[55,0],[27.5,120],67,'120'],['L','h',[-10,0],[10,0],-12,'Ø20'],
dia(90,-20,16,1),dia(45,160,44),hl(4,10,90,210,200),ang(64,60,120,'60°',45,45),ang(64,210,330,'120°',45,45)]};
D[2]={d:[['F','v',[-60,0],[-60,20],-70,'20'],['F','h',[-35,20],[35,20],-12,'Ø70'],['F','h',[-60,0],[60,0],-24,'Ø120'],['F','h',[-20,120],[20,120],142,'Ø40'],['F','h1',[15,120],130,'Ø30'],
['L','v',[40,0],[20,120],52,'120'],['L','v',[-15,70],[-15,120],-52,'50'],
dia(90,-15,20,1),hl(4,10,90,210,200),ang(70,-30,30,'60°',45,60),['T','v',[44.72,-40],[44.72,40],98,'80']]};
D[3]={d:[['F','v',[-60,0],[-60,20],-70,'20'],['F','h',[-60,0],[60,0],-12,'Ø120'],['F','h',[-40,120],[40,120],142,'Ø80'],['F','h1',[-25,100],130,'50'],
['F','v',[-25,100],[-40,120],-52,'20'],['F','v',[-25,30],[-25,100],-52,'70'],
['L','v',[60,0],[40,120],72,'120'],
dia(100,20,24,1),hl(4,10,100,45,20),['T','v1',[25,-20],72,'40'],ang(68,225,315,'90°',50,50)]};
D[4]={d:[['F','v',[-25,0],[-25,25],-65,'25'],['F','v',[-55,25],[-55,50],-65,'25'],['F','h',[-25,0],[25,0],-12,'Ø50'],['F','h',[-55,25],[55,25],-24,'Ø110'],
['L','v',[25,0],[35,120],67,'120'],
dia(40,-30,45,1),['T','rad',[0,0],35,45,24,'R35',1],dia(80,20,30,1),hl(2,20,80,315,-20),ang(64,225,315,'90°',40,40)]};
D[5]={d:[['F','v',[-55,0],[-55,25],-65,'25'],['F','h',[-55,0],[55,0],-12,'Ø110'],['F','h',[-40,25],[40,25],37,'Ø80',{tx:-24}],['F','h',[-30,120],[30,120],132,'Ø60'],
['L','v',[55,0],[30,120],67,'120'],
dia(25,240,48,1),dia(50,140,36,1),dia(95,25,14,1),hl(4,10,95,135,160),ang(62,-90,-45,'45°',55,47.5)]};
D[6]={d:[['F','v',[-55,0],[-55,25],-65,'25'],['F','h',[-55,0],[55,0],-12,'Ø110'],['F','h',[-35,25],[35,25],37,'Ø70',{tx:-18}],['F','h',[-25,120],[25,120],132,'Ø50'],
['L','v',[55,0],[25,120],67,'120'],
hl(4,10,90,45,30),dia(40,60,45,1),dia(90,150,20,1),ang(64,135,225,'90°',45,45)]};
D[7]={d:[['F','v',[-60,0],[-60,20],-70,'20'],['F','h',[-60,0],[60,0],-12,'Ø120'],['F','h',[-40,120],[40,120],132,'Ø80'],
['L','v',[60,0],[40,120],72,'120'],['L','v',[-10,80],[-17.5,120],-72,'40'],
dia(100,230,18,1),dia(40,-20,48,1),dia(70,200,32,1),hl(4,12,100,315,-20),ang(68,225,270,'45°',50,60)]};
D[8]={d:[['F','v',[-55,0],[-55,30],-65,'30'],['F','h',[14,0],[26,0],-12,'4 отв. Ø12',{tl:1}],['F','h',[-55,0],[55,0],-24,'Ø110'],['F','h',[-35,120],[35,120],132,'Ø70'],
['L','v',[55,0],[35,120],67,'120'],['L','v',[-17.5,90],[-30,120],-67,'30'],['L','v',[-30,20],[-30,80],-67,'60'],['L','v',[-30,0],[-30,20],-67,'20'],['L','h1',[-30,50],50,'Ø60'],
dia(35,200,50,1),dia(40,-15,48,1),ang(64,-45,0,'45°',20,55)]};
D[9]={d:[['F','v',[-60,0],[-60,20],-70,'20'],['F','h1',[10,0],-12,'Ø20',{tx:18}],['F','h',[-60,0],[60,0],-24,'Ø120'],['F','h',[-30,120],[30,120],134,'Ø60'],['F','h1',[25,55],55,'Ø50'],
['L','v',[60,0],[30,120],72,'120'],['L','v',[-25,30],[-25,80],-72,'50'],['L','v',[-60,0],[-25,30],-72,'30'],
dia(80,-20,30),dia(100,15,14,1),dia(35,25,52,1),hl(4,12,100,45,30),ang(68,-45,0,'45°',50,60)]};
D[10]={d:[['F','v',[-55,0],[-55,20],-65,'20'],['F','h',[-35,20],[35,20],-12,'Ø70'],['F','h',[-55,0],[55,0],-24,'Ø110'],['F','h',[-30,120],[30,120],140,'Ø60'],['F','h1',[25,120],130,'Ø50'],
['L','v',[55,0],[30,120],67,'120'],['L','v',[-25,70],[-25,120],-67,'50'],
dia(90,205,20,1),hl(4,10,90,225,210),dia(30,155,50,1),ang(64,135,180,'45°',45,55)]};
D[11]={d:[['F','h',[-35,120],[35,120],132,'Ø70'],['F','v',[-45,80],[-35,120],-72,'40'],['F','v',[32.5,100],[32.5,120],50,'20'],['F','h1',[12.5,0],-12,'Ø25'],
['L','v',[51.96,0],[35,120],64,'120'],['L','v',[-20,70],[-20,120],-64,'50'],
dia(40,160,48),dia(55,-15,40,1),dia(90,-120,26),dia(120,-60,12),hl(4,10,55,225,200,46),ang(72,-90,-45,'45°',52,27.5)]};
D[12]={d:[['F','h',[-55,0],[55,0],-12,'Ø110'],['F','h',[-40,120],[40,120],140,'Ø80'],['F','h1',[20,120],130,'Ø40'],['F','v',[-40,70],[-40,120],-65,'50'],['F','v',[36,105],[36,120],50,'15'],
['L','v',[55,0],[40,120],67,'120'],['L','v',[-30.31,0],[-17.32,60],-67,'60'],
dia(70,-15,32,1),dia(60,20,40,1),hl(4,12,60,45,20,40),ang(64,-45,0,'45°',30,55)]};
D[13]={d:[['F','v',[-55,0],[-55,20],-65,'20'],['F','v',[-35,20],[-35,30],-65,'10'],['F','h1',[15,0],-12,'Ø30'],['F','h',[-35,20],[35,20],-24,'Ø70'],['F','h',[37.5,0],[47.5,0],-36,'4 отв. Ø10'],['F','h1',[25,120],130,'Ø50'],
['L','v',[55,0],[47.63,120],67,'120'],['L','v',[-25,70],[-25,120],-67,'50'],
dia(85,30,24,1),dia(110,120,12),ang(68,135,180,'45°',42.5,55)]};
D[14]={d:[['F','v',[-60,0],[-60,30],-70,'30'],['F','v',[-35,0],[-35,10],-82,'10'],['F','h',[-35,10],[35,10],-12,'70'],['F','h',[-15,0],[15,0],-26,'Ø30',{free:1}],['F','line',[-15,0],[-15.83,10]],['F','line',[15,0],[15.83,10]],
['F','v',[-45,100],[-45,120],-70,'20'],['F','h',[-30,30],[30,30],62,'Ø60',{tx:-17}],['F','h',[-45,120],[45,120],142,'Ø90'],['F','h1',[25,120],130,'Ø50'],
['L','v',[45,0],[45,120],57,'120'],
ang(72,135,180,'45°',37.5,60),dia(75,20,30,1),hl(4,10,75,45,60,30),['T','h',[-60,-45],[60,-45],-58,'120'],['T','v',[60,-45],[60,45],72,'90']]};
D[15]={d:[['F','v',[-55,0],[-55,20],-65,'20'],['F','v',[10,0],[10,10],65,'10'],['F','h',[-10,10],[10,10],-12,'20'],['F','h',[40,0],[50,0],-24,'4 отв. Ø10'],['F','h',[-35,20],[35,20],27,'Ø70',{tx:-20}],['F','h',[-55,120],[55,120],132,'Ø110'],['F','h1',[20,35],35,'Ø40'],
['L','v',[54.08,0],[55,120],67,'120'],['L','v',[-28.28,70],[-42.43,120],-67,'50'],
dia(90,205,20,1),['T','lin',[-42.43,0],[0,-42.43],16,'□60'],['T','lin',[0,-28.28],[28.28,0],40,'□40'],ang(66,135,180,'45°',45,55)]};
D[16]={d:[['F','v',[-55,0],[-55,25],-65,'25'],['F','h',[-55,0],[55,0],-12,'Ø110'],['F','h',[-35,25],[35,25],37,'Ø70',{tx:-20}],['F','h',[-22.5,90],[22.5,90],132,'Ø45'],
['F','v',[-19.49,105],[0,120],-45,'15',{free:1}],['F','v',[-22.5,90],[0,120],-57,'30',{free:1}],['F','lin',[18.45,58.11],[28.27,60],0,'10'],
['L','v',[55,0],[0,120],67,'120',{free:1}],['L','v',[-29.5,0],[-14.24,80],-67,'80'],
hl(4,12,90,135,150),['T','v',[-9,-6],[-9,6],-68,'12'],['T','h',[-9,-6],[9,-6],-68,'18'],dia(90,70,22,1),ang(64,-45,0,'45°',45,55)]};
D[17]={d:[['F','v',[-55,0],[-55,25],-65,'25'],['F','v',[-45,100],[-45,120],-65,'20'],['F','h',[-10,120],[10,120],132,'20'],['F','h',[-45,120],[45,120],144,'Ø90'],
['L','v',[45,0],[43.87,120],57,'120'],['L','v',[-43.87,110],[-43.87,120],-57,'10'],
dia(75,235,30,1),hl(4,10,75,30,10,40),dia(60,20,40),dia(40,-45,60,1),['T','ang',[0,0],50,150,180,'30°',{e:[37.5,45],tr:15}],['T','h',[-55,-45],[55,-45],-58,'110'],['T','v',[55,-45],[55,45],67,'90']]};
D[18]={d:[['F','v',[45,0],[45,20],67,'20'],['F','v',[45,20],[45,70],67,'50'],['F','h',[-45,45],[45,45],45,'90',{tx:-24}],['F','h',[-55,0],[55,0],-12,'Ø110'],['F','v',[50,105],[50,120],67,'15'],
['L','v',[55,0],[55,120],67,'120'],['L','v',[-35,90],[-35,120],-67,'30'],
ang(68,135,180,'45°',45,55),hl(4,10,90,45,30),dia(50,15,40,1),dia(70,35,32),dia(90,160,20,1),dia(30,140,52)]};
D[19]={d:[['F','v',[-55,0],[-55,20],-65,'20'],['F','h',[-35,20],[35,20],-12,'Ø70'],['F','h',[-55,0],[55,0],-24,'Ø110'],['F','h',[-30,120],[30,120],140,'Ø60'],['F','h1',[25,120],130,'Ø50'],
['L','v',[55,0],[30,120],67,'120'],['L','v',[-25,70],[-25,120],-67,'50'],['L','v',[-17.5,40],[-25,120],-79,'80'],
dia(90,-20,20,1),hl(4,12,90,45,20),dia(35,55,50,1),ang(64,-90,-45,'45°',55,45)]};
D[20]={d:[['F','v',[-55,0],[-55,25],-65,'25'],['F','h',[-55,0],[55,0],-12,'Ø110'],['F','h',[-35,25],[35,25],37,'Ø70',{tx:-18}],
['L','v',[55,0],[0,120],67,'120'],['L','v',[-40,0],[0,80],-67,'80'],
dia(60,-30,40,1),dia(90,210,20,1),hl(4,12,90,225,200),ang(64,-45,0,'45°',45,55)]};
D[21]={d:[['F','v',[-55,0],[-55,20],-65,'20'],['F','h1',[12.5,0],-12,'Ø25'],['F','h',[-55,0],[55,0],-24,'Ø110'],['F','h1',[20,120],132,'Ø40'],
['L','v',[55,0],[38.97,120],67,'120'],['L','v',[-12.5,60],[-20,120],-67,'60'],
hl(4,14,90,225,210),dia(90,30,14,1),dia(60,240,40,1),ang(64,-45,0,'45°',45,55)]};
D[22]={d:[['F','h',[-32.5,120],[32.5,120],132,'65'],['F','v',[-32.5,100],[-32.5,120],-65,'20'],['F','v',[-55,0],[-55,20],-65,'20'],['F','v',[-55,0],[0,60],-77,'60',{free:1}],
['F','h',[-55,0],[55,0],-12,'Ø110'],['F','dia',[0,60],50,-45,30,'Ø50',-1],
['L','v',[55,0],[40,120],67,'120'],
dia(40,300,48),dia(90,160,14,1),hl(2,12,90,315,-20),ang(64,225,315,'90°',45,45),['T','v',[32.5,25],[32.5,40],72,'15'],['T','v',[32.5,0],[32.5,40],84,'40']]};
D[23]={d:[['F','v',[-55,0],[-55,25],-65,'25'],['F','h',[-55,0],[55,0],-12,'Ø110'],['F','h',[-35,25],[35,25],37,'Ø70',{tx:-24}],['F','h',[-25,120],[25,120],132,'Ø50'],['F','v',[30,0],[15,50],67,'50'],
['L','v',[55,0],[25,120],67,'120'],
dia(90,210,14,1),hl(4,10,90,330,-60,30),ang(64,150,210,'60°',45,45),['T','v',[15,-15],[15,15],80,'□30'],['T','v',[30,-30],[30,30],92,'□60']]};
D[24]={d:[['F','v',[-55,0],[-55,20],-65,'20'],['F','h',[-10,0],[10,0],-12,'Ø20'],['F','h',[-55,0],[55,0],-24,'Ø110'],['F','h',[-35,20],[35,20],37,'Ø70',{tx:-24}],['F','v',[-35,60],[-30.31,120],-65,'60'],
['L','v',[55,0],[35,120],67,'120'],['L','v',[-10,0],[-10,50],-67,'50'],
hl(4,12,90,135,150),dia(90,30,14,1),dia(50,210,40),ang(64,-90,-45,'45°',55,45)]};
D[25]={d:[['F','v',[-55,0],[-55,25],-65,'25'],['F','h',[-55,0],[55,0],-12,'Ø110'],['F','h',[-35,25],[35,25],37,'Ø70',{tx:-24}],['F','h',[-20,120],[20,120],132,'Ø40'],
['L','v',[55,0],[20,120],67,'120'],['L','v',[-12.99,80],[-12.99,120],-67,'40'],
hl(4,12,90,135,150),dia(90,210,14,1),dia(30,60,54),dia(50,240,36,1),ang(64,-45,0,'45°',45,55)]};
D[26]={d:[['F','v',[-55,0],[-55,25],-65,'25'],['F','h',[-55,0],[55,0],-12,'Ø110'],['F','h',[-35,25],[35,25],37,'Ø70',{tx:-24}],['F','h',[-25,120],[25,120],132,'Ø50'],
['L','v',[55,0],[25,120],67,'120'],['L','v',[-15,95],[-15,120],-67,'25'],['L','v',[-10,55],[-15,120],-79,'65'],
hl(4,12,90,45,30),dia(90,210,14,1),['T','v',[-10,-10],[-10,10],-70,'□20'],['T','v',[15,-15],[15,15],72,'□30'],ang(64,-90,-45,'45°',55,45)]};
D[27]={d:[['F','h',[-35,120],[35,120],132,'Ø70'],['F','h',[-15,95],[15,95],107,'30',{tx:-8}],['F','v',[-15,95],[-35,120],-47,'25'],['F','v',[-55,0],[-25,40],-65,'40'],['F','v',[-25,40],[-25,80],-65,'40'],
['F','v',[55,0],[55,25],67,'25'],['F','h',[-55,0],[55,0],-12,'Ø110'],
['L','v',[55,0],[31.62,120],67,'120'],
dia(90,210,14,1),hl(4,12,90,135,150),['T','ang',[0,0],75,-90,-45,'45°',{e:[55,45]}],['T','h',[-25,-24.49],[25,-24.49],-86,'50']]};
D[28]={d:[['F','v',[-55,0],[-55,25],-65,'25'],['F','h',[-55,0],[55,0],-12,'Ø110'],['F','h',[-35,120],[35,120],132,'Ø70'],
['L','v',[55,0],[35,120],67,'120'],['L','v',[-8.75,0],[-8.75,70],-67,'70'],
dia(35,210,44,1),dia(90,150,22,1),hl(4,12,90,135,150),ang(64,-90,-45,'45°',55,45)]};
D[29]={d:[['F','h',[-55,120],[55,120],132,'Ø110'],['F','v',[50,105],[50,120],67,'15'],['F','v',[45,0],[45,20],67,'20'],['F','v',[45,20],[45,70],67,'50'],['F','h',[-45,45],[45,45],45,'90',{tx:-24}],
['L','v',[55,0],[55,120],67,'120'],['L','v',[-25,90],[-35,120],-67,'30'],
ang(68,135,180,'45°',45,55),hl(4,10,90,45,30),dia(50,15,40,1),dia(70,35,32),dia(90,160,20,1),dia(30,140,52)]};
D[30]={d:[['F','h',[-32.5,120],[32.5,120],132,'65'],['F','v',[-32.5,100],[-32.5,120],-65,'20'],['F','v',[-55,0],[-55,20],-65,'20'],['F','v',[-55,0],[0,60],-77,'60',{free:1}],
['F','h',[-55,0],[55,0],-12,'Ø110'],['F','dia',[0,60],50,-45,30,'Ø50',-1],
['L','v',[55,0],[40,120],67,'120'],
dia(40,30,40),dia(90,160,14,1),hl(2,12,90,315,-20),ang(64,225,315,'90°',45,45),['T','v',[32.5,25],[32.5,40],72,'15'],['T','v',[32.5,0],[32.5,40],84,'40']]};
return D;
})();
window.IG_WB=(function(){
const{P}=IG3,E=0.8,S=P.S,U=P.U;
const thru=(sx,z0,z1,o)=>P.box(sx,400,z0,z1,o||{});
const L=[
{n:1,fig:61,page:34,title:'Призма',q:'Достроить вид сверху, построить вид слева, выполнить горизонтальный и профильный разрезы призмы. K — сквозное отверстие.',
why:'Четырёхгранная призма стоит ребром к нам. Отверстие K — призматическое, идёт насквозь вдоль взгляда. Его грани пересекают боковые грани призмы по вертикальным и горизонтальным отрезкам.',
tree:S(P.box(84.85,84.85,0,128,{a:45}),thru(60,29,107)),box:[[-60,-60,0],[60,60,128]]},
{n:2,fig:62,page:35,title:'Цилиндр',q:'Достроить вид сверху, построить вид слева, выполнить горизонтальный и профильный разрезы цилиндра. K — сквозное отверстие.',
why:'Горизонтальные грани отверстия режут цилиндр по дугам окружностей, вертикальные — по образующим. На виде сверху отверстие видно как две вертикальные линии внутри окружности.',
tree:S(P.cyl(65,0,140),thru(65,42,118)),box:[[-65,-65,0],[65,65,140]]},
{n:3,fig:63,page:36,title:'Пирамида',q:'Достроить вид сверху, построить вид слева, выполнить горизонтальный и профильный разрезы пирамиды. K — сквозное отверстие.',
why:'Треугольная пирамида. Горизонтальные грани отверстия дают в сечении треугольники, подобные основанию; вертикальные режут грани по прямым. Точки находят на рёбрах и по вспомогательным горизонталям.',
tree:S(P.npyr(3,80,0.8,0,155,{a:30}),thru(41,27,88)),box:[[-69.3,-80,0],[69.3,40,155]]},
{n:4,fig:64,page:37,title:'Конус',q:'Достроить вид сверху, построить вид слева, выполнить горизонтальный и профильный разрезы конуса. K — сквозное отверстие.',
why:'Боковые стороны отверстия лежат на образующих: их продолжения проходят через вершину конуса (тонкие линии на рисунке тетради). Значит, боковые грани отверстия — плоскости через вершину, и режут конус по образующим — прямым; на виде сверху это отрезки радиусов окружности основания. Горизонтальные грани режут конус по окружностям-параллелям: радиус параллели снимают на виде спереди. На виде сверху дана только окружность основания — всё отверстие строится по виду спереди.',
tree:S(P.cone(60,0.3,0,134),P.I(P.box(80,400,22,67),P.hp([1,0,32.5/134],[32.5,0,0]),P.hp([-1,0,32.5/134],[-32.5,0,0]))),box:[[-60,-60,0],[60,60,134]]},
{n:5,fig:65,page:38,title:'Шар',q:'Достроить вид спереди и вид сверху, построить вид слева, выполнить фронтальный, горизонтальный и профильный разрезы шара. K — сквозные отверстия.',
why:'Любая плоскость режет шар по окружности. Горизонтальные грани призматического отверстия — по окружностям, видимым на виде сверху; вертикальные — по окружностям, видимым на виде слева. Вертикальное цилиндрическое отверстие соосно шару.',
tree:null,box:[[-71,-71,-71],[71,71,71]]},
{n:6,fig:66,page:39,title:'Цилиндр с окном',q:'Построить вид слева, выполнить горизонтальный, фронтальный и профильный разрезы (материал детали — сталь).',
why:'Сквозное прямоугольное окно, над ним — вертикальное цилиндрическое отверстие, под ним — шестигранное. Разрез A–A проходит через окно: на нём видна шестигранная полость и круглое отверстие.',
tree:S(P.cyl(58,0,136),thru(76,48,120),P.cyl(11,119,137),P.ngon(6,36,-1,49,{a:-30})),box:[[-58,-58,0],[58,58,136]]},
{n:7,fig:67,page:40,title:'Шар с призмой',q:'Достроить вид сверху, построить вид слева, выполнить разрезы. K — сквозное отверстие.',
why:'Шар срезан горизонтальной плоскостью, на срезе стоит четырёхгранная призма, повёрнутая ребром к нам: её вертикальные рёбра лежат на окружности среза. Отверстие K — пятиугольное, сквозное. Вертикальные грани отверстия режут шар по окружностям (на виде слева — дуги), нижняя грань — по окружности, видимой сверху, наклонные грани «крыши» режут призму по прямым.',
tree:S(U(P.I({t:'sph',r:60},P.hp([0,0,1],[0,0,36.5])),P.box(67.3,67.3,30,82,{a:45})),
P.I(thru(42,-25.6,65),P.hp([-27.9,0,21],[-21,0,36.5]),P.hp([27.9,0,21],[21,0,36.5]))),box:[[-60,-60,-60],[60,60,82]]},
{n:8,fig:68,page:41,title:'Пятигранная призма',q:'Достроить вид сверху, построить вид слева, выполнить фронтальный, горизонтальный и профильный разрезы. K — сквозное отверстие.',
why:'Правильная пятигранная призма стоит ребром к нам, по её оси — сквозное цилиндрическое отверстие. Штриховые линии на виде спереди — задние рёбра призмы и образующие отверстия. Прямоугольное отверстие K идёт насквозь: его грани режут призму по прямым, а цилиндрическое отверстие — по образующим (вертикальные грани) и дугам окружностей (горизонтальные).',
tree:S(P.ngon(5,97.08,0,134,{a:-90}),P.cyl(39.5,-1,135),thru(42.6,41.7,101.4)),box:[[-57.1,-60,0],[57.1,48.6,134]]},
{n:9,fig:69,page:42,title:'Полый шар',q:'Построить вид сверху и вид слева, выполнить фронтальный, горизонтальный и профильный разрезы. K — сквозное отверстие.',
why:'Шар с внутренней сферической полостью (штриховая окружность — её контур, он невидим). Призматическое отверстие K проходит насквозь через обе стенки; цилиндрическое отверстие Ø32 идёт вдоль оси x из полости наружу. Любая плоскость режет обе сферы по окружностям: на горизонтальном и профильном разрезах сечение — кольцо между двумя концентрическими окружностями (Ø120 и Ø85), а грани K и цилиндр отверстия вырезают из него прямые и дуги.',
tree:S({t:'sph',r:60},{t:'sph',r:42.5},P.box(24,400,-16.6,22.7,{x:-12}),P.hcyl('x',16,[0,0],0,70)),box:[[-60,-60,-60],[60,60,60]]},
{n:10,fig:70,page:43,title:'Конус с призмой',q:'Достроить вид сверху, построить вид слева, выполнить разрезы. K — сквозное отверстие.',
why:'Усечённый конус, на его верхнем срезе — четырёхгранная призма, повёрнутая ребром к нам (рёбра лежат на окружности среза). Нижние боковые грани отверстия K проходят через вершину конуса и поэтому режут его по прямым — образующим (тонкие линии на рисунке тетради). Нижняя грань режет конус по окружности, вертикальные грани верхней части — призму по прямым.',
tree:S(U(P.I(P.cone(60,0.3,0,127.6),P.hp([0,0,1],[0,0,49.4])),P.box(52,52,45,129.4,{a:45})),
thru(42,49,118.3),P.I(thru(80,21.4,49.6),P.hp([1,0,0.2685],[21,0,49.4]),P.hp([-1,0,0.2685],[-21,0,49.4]))),box:[[-60,-60,0],[60,60,129.4]]},
{n:11,fig:71,page:44,title:'Шаровой слой с призмой',q:'Достроить вид сверху, построить вид слева, выполнить разрезы. K — сквозное отверстие.',
why:'Низ — шаровой слой: шар Ø120 срезан по центру (основание) и горизонтальной плоскостью на высоте 44; на срезе стоит четырёхгранная призма, повёрнутая ребром к нам, — её вертикальные рёбра лежат на окружности среза. Снизу — глухое цилиндрическое отверстие Ø48 (штриховые на главном виде и штриховая окружность на виде сверху). Прямоугольное отверстие K идёт насквозь спереди назад и внизу выходит в цилиндрическое. Вертикальные грани K режут шар по дугам окружностей (на виде слева — дуги), а призму — по прямым; нижняя грань K — плоскость, она режет шар по окружности, видимой сверху.',
tree:S(U(P.I({t:'sph',r:60},P.hp([0,0,1],[0,0,44]),P.hp([0,0,-1],[0,0,0])),P.box(57.7,57.7,30,134,{a:45})),P.cyl(24,-1,30),thru(32,14,96)),box:[[-60,-60,0],[60,60,134]]}
];
L[4].tree=S({t:'sph',r:71},thru(65,-20,30.5),P.cyl(23.5,-80,80));
const HZ={1:68,2:80,3:57.5,4:44.5,5:5,6:84,7:20,8:71.5,9:3,10:35,11:70},FV={1:'view',2:'view',3:'view',4:'view'};
L.forEach(t=>{t.hz={L:'А',z:HZ[t.n]};t.spec={F:FV[t.n]||'half',L:'half'};if(/^Достроить вид сверху|^Достроить вид спереди и вид сверху/.test(t.q))t.givenTop=t.tree.a;if(/^Построить вид сверху/.test(t.q))t.noTop=true;});
L[4].givenTop=S({t:'sph',r:71},P.cyl(23.5,-80,80));
L[10].givenTop=S(L[10].tree.a,P.cyl(24,-1,30));
return L;
})();
window.IGBETA=()=>'';
window.IGUI=(function(){
const N=30,$=(r,s)=>r.querySelector(s);
const hasGL=(()=>{try{const c=document.createElement('canvas');return!!(c.getContext('webgl'));}catch(e){return false;}})();
function mountViewer(host,n,opt){
opt=opt||{};const cv=document.createElement('canvas');cv.className='ig3-cv';cv.setAttribute('role','img');cv.setAttribute('aria-label','Деталь в 3D');
host.appendChild(cv);const v=IG3.viewer(cv);if(!v)return null;const MD=typeof n==='object'?n:IG_VARS[n];v.compile(MD);
const S=v.S;Object.assign(S,{yaw:-0.62,pit:0.42,zoom:1},opt.state||{});
let raf=0,lowT=0,anim=0;
const draw=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;v.draw();});};
const pts=new Map();let g=null,vel=0;
cv.style.touchAction='none';cv.style.webkitUserSelect='none';cv.style.userSelect='none';
const noMove=e=>{if(e.cancelable)e.preventDefault();};
cv.addEventListener('touchstart',noMove,{passive:false});cv.addEventListener('touchmove',noMove,{passive:false});
['gesturestart','gesturechange','gestureend'].forEach(t=>cv.addEventListener(t,noMove,{passive:false}));
let tgOff=false;
const tgLock=on=>{try{const W=window.Telegram&&Telegram.WebApp;if(!W)return;
if(on&&!tgOff&&W.disableVerticalSwipes&&W.isVerticalSwipesEnabled!==false){W.disableVerticalSwipes();tgOff=true;}
else if(!on&&tgOff){W.enableVerticalSwipes();tgOff=false;}}catch(_){}};
cv.addEventListener('pointerdown',e=>{tgLock(true);cancelAnimationFrame(anim);try{cv.setPointerCapture(e.pointerId);}catch(_){}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
if(pts.size===1)g={m:'r',x:e.clientX,y:e.clientY,t:performance.now()};else if(pts.size===2){const a=[...pts.values()];g={m:'p',d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};}
host.classList.add('busy');opt.onTouch&&opt.onTouch();});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!g)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
if(g.m==='p'&&pts.size>=2){const a=[...pts.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(g.d>10)S.zoom=Math.max(.5,Math.min(5,S.zoom*d/g.d));g.d=d;draw(true);return;}
if(pts.size!==1)return;const dx=e.clientX-g.x,dy=e.clientY-g.y,now=performance.now();g.x=e.clientX;g.y=e.clientY;
S.yaw-=dx*0.009;S.pit=Math.max(-0.2,Math.min(Math.PI/2-1e-3,S.pit+dy*0.009));vel=0.7*vel+0.3*(-dx*0.009/Math.max(1,now-g.t));g.t=now;draw(true);opt.onMove&&opt.onMove();});
const up=e=>{if(!pts.delete(e.pointerId))return;if(pts.size===0){host.classList.remove('busy');tgLock(false);
if(g&&g.m==='r'&&performance.now()-g.t<70&&Math.abs(vel)>0.0004){let last=performance.now();const st=now=>{const dt=Math.min(40,now-last);last=now;S.yaw+=vel*dt;vel*=Math.pow(.93,dt/16);v.draw(.55);if(Math.abs(vel)>0.00006)anim=requestAnimationFrame(st);else v.draw(1);};anim=requestAnimationFrame(st);}
g=null;}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();S.zoom=Math.max(.5,Math.min(5,S.zoom*Math.exp(-e.deltaY*0.0015)));draw(true);},{passive:false});
cv.addEventListener('dblclick',()=>to(opt.home||{yaw:-0.62,pit:0.42,zoom:1}));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const to=(T,ms)=>{cancelAnimationFrame(anim);const A={yaw:S.yaw,pit:S.pit,zoom:S.zoom,off:S.off||0};let dy=T.yaw-A.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const t0=performance.now(),D=ms||1150;
const st=now=>{const u=Math.min(1,(now-t0)/D),e=ease(u);S.yaw=A.yaw+dy*e;S.pit=A.pit+((T.pit==null?A.pit:T.pit)-A.pit)*e;S.zoom=A.zoom+((T.zoom==null?A.zoom:T.zoom)-A.zoom)*e;if(T.off!=null)S.off=A.off+(T.off-A.off)*e;
v.draw(u<1?.6:1);if(u<1)anim=requestAnimationFrame(st);};anim=requestAnimationFrame(st);};
if(window.ResizeObserver){const ro=new ResizeObserver(()=>draw(false));ro.observe(cv);v.ro=ro;}
draw(false);
return{v,S,draw,to,cv};
}
const VIEWS=[
{k:'front',t:'Главный вид',d:'слева — вид, справа — фронтальный разрез',st:{yaw:0,pit:1e-4,cut:1}},
{k:'left',t:'Вид слева',d:'слева — вид, справа — профильный разрез',st:{yaw:Math.PI/2,pit:1e-4,cut:5}},
{k:'top',t:'Вид сверху',d:'без разреза',st:{yaw:0,pit:Math.PI/2-1e-4,cut:0}}];
function sheetImages(n,size){const VV=VIEWS.concat([{k:'iso',st:{yaw:-0.62,pit:0.42,cut:1}}]);const c=document.createElement('canvas');c.style.cssText='position:fixed;left:-9999px;top:0;width:'+size+'px;height:'+size+'px';document.body.appendChild(c);
const v=IG3.viewer(c,{keep:1});const out={};if(!v){c.remove();return out;}v.compile(typeof n==='object'?n:IG_VARS[n]);
VV.forEach(o=>{Object.assign(v.S,o.st,{zoom:1.02,off:0,bg:[[1,1,1],[1,1,1]],hatch:2.6,flat:o.k==='iso'?0:1});v.draw(1);out[o.k]=c.toDataURL('image/png');});
c.remove();try{v.gl.getExtension('WEBGL_lose_context').loseContext();}catch(e){}return out;}
function secFig(model,sec,K){
const[[x1,z1],[x2,z2]]=sec.p,th=Math.atan2(z2-z1,x2-x1),c=Math.cos(th),s=Math.sin(th),L=Math.hypot(x2-x1,z2-z1),b=model.box;
const loops=IG3.secShape(model.tree,[x1,0,z1],[c,0,s],[0,1,0],[0,L,b[0][1]-2,b[1][1]+2],0.12).all;
const M=p=>[(p[0]*c-p[1]*s)*K,(-p[0]*s-p[1]*c)*K];let x0=1e9,y0=1e9,x9=-1e9,y9=-1e9;
const d=loops.map(l=>l.map((p,i)=>{const q=M(p);x0=Math.min(x0,q[0]);x9=Math.max(x9,q[0]);y0=Math.min(y0,q[1]);y9=Math.max(y9,q[1]);return(i?'L':'M')+q[0].toFixed(1)+','+q[1].toFixed(1);}).join('')+'Z').join('');
return{d,box:[x0,y0,x9,y9],th};
}
function secMark(Q1,Q2,Km,L,col,which){col=col||'#111';const f=v=>Math.round(v*10)/10,l=Math.hypot(Q2[0]-Q1[0],Q2[1]-Q1[1]),ex=(Q2[0]-Q1[0])/l,ey=(Q2[1]-Q1[1])/l,dx=-ey,dy=ex;
const ln=(a,c,w)=>`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(c[0])}" y2="${f(c[1])}" stroke="${col}" stroke-width="${w}"/>`;
const arr=(q,ax,ay)=>`<path d="M${f(q[0])},${f(q[1])} l${f(ax*9-ay*2.6)},${f(ay*9+ax*2.6)} l${f(ay*5.2)},${f(-ax*5.2)}Z" fill="${col}"/>`;
const one=(Q,sx,sy)=>{const O=[Q[0]+sx*12*Km,Q[1]+sy*12*Km],T=[O[0]-sx*3*Km,O[1]-sy*3*Km],A=[T[0]-dx*10*Km,T[1]-dy*10*Km];
const M=[A[0]+(T[0]-A[0])*.35+sx*(4*Km+8),A[1]+(T[1]-A[1])*.35+sy*(4*Km+8)];
return ln(Q,O,3.1)+ln(A,T,.8)+arr(T,-dx,-dy)+`<text x="${f(M[0])}" y="${f(M[1]+7)}" class="igs-let" text-anchor="middle" fill="${col}">${L}</text>`;};
return which===1?one(Q1,-ex,-ey):which===2?one(Q2,ex,ey):one(Q1,-ex,-ey)+one(Q2,ex,ey);}
function sheetSVG(model,title,sub,task,mode){
const given=mode==='given',W=900,hz=!given&&model.hz;
const GT=model.givenTop,SP=igSpec(model),D=given?{front:IG3.drawing(model.givenF?{tree:model.givenF,box:model.box}:model,'front0',W),top:IG3.drawing(GT?{tree:GT,box:model.box}:model,'top',W),leftG:model.givenKL?IG3.drawing(model,'left0',W):undefined}:{front:IG3.drawing(model,SP.fk,W,0,SP.xb),left:IG3.drawing(model,SP.lk,W,0,SP.yb),top:IG3.drawing(model,'top',W)};if(!D.front)return'';
if(hz)D.cut=IG3.drawing(model,'topcut',W,hz.z);
const S=480,Y0=20,k=S/W,b=model.box,C3=model.sec?360:0,hid='igH'+Math.random().toString(36).slice(2,7);
let TOPY=Y0+S-30;
const X0=model.sec?(()=>{const[[x1,z1s],[x2,z2s]]=model.sec.p,a=D.front.px([x1,0,z1s]),c=D.front.px([x2,0,z2s]),m=D.front.px([10,0,0])[0]-D.front.px([0,0,0])[0],l=Math.hypot(c[0]-a[0],c[1]-a[1]);
const left=a[0]*k-(12*Math.abs(c[0]-a[0])/l+13*Math.abs(c[1]-a[1])/l)*m/10*k-22;return Math.max(30,30-left);})():30;
const z0=b[0][2],z1=b[1][2],r=Math.max(b[1][0],-b[0][0]),J=IG3.J;
const zw=(()=>{for(let i=0;i<=200;i++){const z=z0+(z1-z0)*i/200;if(J(model.tree,0.995*r,0,z)<0||J(model.tree,-0.995*r,0,z)<0)return z;}return z0;})(),zt=Math.min(zw+1,(zw+z1)/2);
const rad=(t,z)=>{let a=0.85*r,c=1.3*r;if(J(model.tree,a*Math.cos(t),a*Math.sin(t),z)>=0)return 0;if(J(model.tree,c*Math.cos(t),c*Math.sin(t),z)<0)return c;for(let k=0;k<40;k++){const m=(a+c)/2;if(J(model.tree,m*Math.cos(t),m*Math.sin(t),z)<0)a=m;else c=m;}return a;};
const roundAt=(z,c0)=>{const R=[0,8,16,-8,-16].map(a=>rad(c0+a*Math.PI/180,z));return Math.min(...R)>0.95*r&&Math.max(...R)/Math.min(...R)<1.01;};
const round=[zt,zw+(z1-zw)*0.05,zw+(z1-zw)*0.1].some(z=>roundAt(z,0)||roundAt(z,Math.PI));
const P=(d,q,ox,oy)=>{const v=d.px(q);return[ox+v[0]*k,oy+v[1]*k];};
const K=P(D.front,[10,0,0],X0,Y0)[0]-P(D.front,[0,0,0],X0,Y0)[0],Km=K/10;
if(given&&!model.noTop&&Array.isArray(model.dims)){const low=Math.min(z0,...model.dims.filter(d=>d[0]==='F'&&d[1]==='h').map(d=>d[4]));if(low<z0){
const fb=P(D.front,[0,0,low],X0,Y0)[1],tt=P(D.top,[0,b[1][1],z1],X0,TOPY)[1],need=16*Km;if(tt-fb<need)TOPY+=need-(tt-fb);}}
const AX='14 3 2 3';let o='';
const f=v=>Math.round(v*10)/10,ln=(a,c,col,dash,w)=>{if(dash===AX)dash=axDash(Math.hypot(c[0]-a[0],c[1]-a[1]),Km);
return`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(c[0])}" y2="${f(c[1])}" stroke="${col||'#111'}" stroke-width="${w||1}"${dash?` stroke-dasharray="${dash}"`:''}/>`;};
const tc=P(D.top,[0,0,z1],X0,TOPY),e=P(D.top,[r+7,0,z1],X0,TOPY)[0]-tc[0];
o+=`<image href="${D.front.url}" x="${X0}" y="${Y0}" width="${S}" height="${S}"/>`;
o+=hz&&D.cut&&SP.H==='full'?`<image href="${D.cut.url}" x="${X0}" y="${TOPY}" width="${S}" height="${S}"/>`
:hz&&D.cut&&SP.H==='halfD'?`<defs><clipPath id="${hid}a"><rect x="${X0}" y="${TOPY}" width="${S}" height="${f(tc[1]-TOPY)}"/></clipPath><clipPath id="${hid}b"><rect x="${X0}" y="${f(tc[1])}" width="${S}" height="${f(TOPY+S-tc[1])}"/></clipPath></defs>`
+`<image href="${IG3.drawing(model,'topNH',W).url}" x="${X0}" y="${TOPY}" width="${S}" height="${S}" clip-path="url(#${hid}a)"/><image href="${D.cut.url}" x="${X0}" y="${TOPY}" width="${S}" height="${S}" clip-path="url(#${hid}b)"/>`
:hz&&D.cut?(()=>{const xc=P(D.top,[SP.tb,0,z1],X0,TOPY)[0];return`<defs><clipPath id="${hid}a"><rect x="${X0}" y="${TOPY}" width="${f(xc-X0)}" height="${S}"/></clipPath><clipPath id="${hid}b"><rect x="${f(xc)}" y="${TOPY}" width="${f(X0+S-xc)}" height="${S}"/></clipPath></defs>`;})()
+`<image href="${IG3.drawing(model,'topNH',W).url}" x="${X0}" y="${TOPY}" width="${S}" height="${S}" clip-path="url(#${hid}a)"/><image href="${D.cut.url}" x="${X0}" y="${TOPY}" width="${S}" height="${S}" clip-path="url(#${hid}b)"/>`
:given&&model.noTop?'':`<image href="${D.top.url}" x="${X0}" y="${TOPY}" width="${S}" height="${S}"/>`;
if(D.left)o+=`<image href="${D.left.url}" x="${X0+S}" y="${Y0}" width="${S}" height="${S}"/>`;
if(D.leftG){const q=p=>P(D.leftG,[0,p[0],p[1]],X0+S,Y0),la=P(D.leftG,[0,0,z0-7],X0+S,Y0),lb=P(D.leftG,[0,0,z1+7],X0+S,Y0);
o+=`<polygon points="${model.givenKL.map(p=>q(p).map(f).join(',')).join(' ')}" fill="none" stroke="#111" stroke-width="1.7" stroke-linejoin="round"/>`+ln(la,lb,'#111',AX,.8);}
const fa=P(D.front,[0,0,z0-7],X0,Y0),fb=P(D.front,[0,0,z1+7],X0,Y0),FAC=given&&!model.noGivenDims&&Array.isArray(model.dims)?model.dims.filter(d=>d[0]==='F'&&d[1]==='dia'&&d[8]&&d[8].circ&&Math.abs(d[2][0])<0.01):[];
o+=FAC.length?axLine(fb,fa,FAC.map(d=>({t:(z1+7-d[2][1])*Km,pr:2})),Km,'#111',.8):ln(fa,fb,'#111',AX,.8);
if(D.left){const la=P(D.left,[0,0,z0-7],X0+S,Y0),lb=P(D.left,[0,0,z1+7],X0+S,Y0);o+=ln(la,lb,'#111',AX,.8);}
if(!given&&SP.xb)o+=wavyIn(model,'F',SP.xb,(u,v)=>P(D.front,[u,0,v],X0,Y0)).svg;
if(hz&&D.cut&&SP.H==='half'&&SP.tb)o+=wavyIn(model,'T',SP.tb,(u,v)=>P(D.top,[u,v,z1],X0,TOPY)).svg;
if(!given&&SP.yb&&D.left)o+=wavyIn(model,'L',SP.yb,(u,v)=>P(D.left,[0,u,v],X0+S,Y0)).svg;
if(!(given&&model.noTop))o+=ln([tc[0]-e,tc[1]],[tc[0]+e,tc[1]],'#111',AX,.8)+ln([tc[0],tc[1]-e],[tc[0],tc[1]+e],'#111',AX,.8);
const GAX={F:[],T:[]};
{const HL=given?holeAxes(GT?{tree:GT,box:model.box}:model):holeAxes(model),RC=!(given&&model.noPCD),done={c:{},x:{},y:{}};
if(!(given&&model.noTop))HL.forEach(h=>{const R=Math.hypot(h.x,h.y),q=P(D.top,[h.x,h.y,z1],X0,TOPY),a=h.r+3;
if(RC&&!done.c[R.toFixed(1)]){done.c[R.toFixed(1)]=1;const c0=P(D.top,[0,0,z1],X0,TOPY);o+=axCircle(c0,R*Km,HL.filter(q=>Math.abs(Math.hypot(q.x,q.y)-R)<0.05).map(q=>Math.atan2(q.y,q.x)*180/Math.PI),Km,'#111',.7);}
const ux=RC?h.x/R:1,uy=RC?h.y/R:0,dd=2*h.r<12-1e-6?null:AX;o+=ln(P(D.top,[h.x-ux*a,h.y-uy*a,z1],X0,TOPY),P(D.top,[h.x+ux*a,h.y+uy*a,z1],X0,TOPY),'#111',dd,.7)+ln(P(D.top,[h.x+uy*a,h.y-ux*a,z1],X0,TOPY),P(D.top,[h.x-uy*a,h.y+ux*a,z1],X0,TOPY),'#111',dd,.7);
GAX.T.push([h.x-ux*a,h.y-uy*a,h.x+ux*a,h.y+uy*a],[h.x+uy*a,h.y-ux*a,h.x-uy*a,h.y+ux*a]);
});
if(given&&!model.noTop)cylCenters(GT?{tree:GT,box:model.box}:model).forEach(c=>{const a=c.r+3,Pp=(x,y)=>P(D.top,[x,y,z1],X0,TOPY);
if(Math.abs(c.x)>0.5){o+=axLine(Pp(c.x,c.y-a),Pp(c.x,c.y+a),[{t:a*Km,pr:2}],Km,'#111',.7);GAX.T.push([c.x,c.y-a,c.x,c.y+a]);}
if(Math.abs(c.y)>0.5){o+=axLine(Pp(c.x-a,c.y),Pp(c.x+a,c.y),[{t:a*Km,pr:2}],Km,'#111',.7);GAX.T.push([c.x-a,c.y,c.x+a,c.y]);}});
if(given)hcylCenters(model.givenF?{tree:model.givenF,box:model.box}:model).filter(c=>c.V==='F').forEach(c=>{const a=c.r+3,Pf=(x,z)=>P(D.front,[x,0,z],X0,Y0);
o+=axLine(Pf(c.u-a,c.z),Pf(c.u+a,c.z),[{t:a*Km,pr:2}],Km,'#111',.7);GAX.F.push([c.u-a,c.z,c.u+a,c.z]);if(Math.abs(c.u)>0.5){o+=axLine(Pf(c.u,c.z-a),Pf(c.u,c.z+a),[{t:a*Km,pr:2}],Km,'#111',.7);GAX.F.push([c.u,c.z-a,c.u,c.z+a]);}});
if(given){const dF={};holeAxes(model.givenF?{tree:model.givenF,box:model.box}:model).forEach(h=>{const kx=h.x.toFixed(1);if(dF[kx])return;dF[kx]=1;
o+=ln(P(D.front,[h.x,0,h.z0-4],X0,Y0),P(D.front,[h.x,0,h.z1+4],X0,Y0),'#111',AX,.7);GAX.F.push([h.x,h.z0-4,h.x,h.z1+4]);});}
else{const FL=holeAxesFL(model);FL.F.forEach(h=>{o+=ln(P(D.front,[h.x,0,h.z0-4],X0,Y0),P(D.front,[h.x,0,h.z1+4],X0,Y0),'#111',AX,.7);});
if(D.left)FL.L.forEach(h=>{o+=ln(P(D.left,[0,h.y,h.z0-4],X0+S,Y0),P(D.left,[0,h.y,h.z1+4],X0+S,Y0),'#111',AX,.7);});}}
const arr=(q,dx,dy)=>`<path d="M${f(q[0])},${f(q[1])} l${f(dx*9-dy*2.6)},${f(dy*9+dx*2.6)} l${f(dy*5.2)},${f(-dx*5.2)}Z" fill="#111"/>`;
const hb=P(D.front,[r,0,z0],X0,Y0),ht=P(D.front,[r,0,z1],X0,Y0),hx=hb[0]+(hz?22*Km+16:26);
const condDims=given&&!model.noGivenDims&&Array.isArray(model.dims)&&model.dims.length&&window.IGS&&IGS.dimsSVG,CEXT=[0,0,0,0];
if(condDims){const Jt=IG3.jc(model.tree),edge=(z,sg)=>{for(let x=r+1;x>=0;x-=0.5){for(let y=-r-1;y<=r+1;y+=1.5)if(Jt(sg*x,y,z)<0)return sg*x;}return 0;};
const KD=!!(model.kd&&model.givenKL),FD=model.dims.filter(d=>d[0]==='F'||d[0]==='T'),side={1:Math.max(r+12,...FD.filter(d=>d[0]==='F'&&d[1]==='v'&&d[4]>0).map(d=>d[4]+12)),'-1':Math.min(-r-12,...FD.filter(d=>d[0]==='F'&&d[1]==='v'&&d[4]<0).map(d=>d[4]-12))};
const LD=model.dims.filter(d=>d[0]==='L'&&(KD||d[1]==='v')).map(d=>{if(KD)return d;const sg=d[4]>=0?1:-1,z0d=d[2][1],z1d=d[3][1],off=side[sg];side[sg]+=sg*12;
return['F','v',[edge(z0d+0.01,sg),z0d],[edge(z1d-0.01,sg),z1d],off,d[5]];});
const MM={F:q=>P(D.front,[q[0],0,q[1]],X0,Y0),T:q=>P(D.top,[q[0],q[1],z1],X0,TOPY),L:q=>P(D.leftG||D.front,[0,q[0],q[1]],X0+S,Y0)};
const SGg=(d,iu,iv)=>(d&&d.lines||[]).filter(L=>L.a3&&L.b3).map(L=>{const g=[L.a3[iu],L.a3[iv],L.b3[iu],L.b3[iv]];if(L.h)g.h=1;return g;});
const GSG={F:SGg(D.front,0,2),T:model.noTop?[]:SGg(D.top,0,1),L:KD?model.givenKL.map((p,i,a)=>{const n=a[(i+1)%a.length];return[p[0],p[1],n[0],n[1]];}).concat([[model.box[0][1],z0,model.box[1][1],z0]]):[]},GAXS={F:[[0,z0-7,0,z1+7]].concat(GAX.F),T:model.noTop?[]:[[-r-7,0,r+7,0],[0,-r-7,0,r+7]].concat(GAX.T),L:KD?[[0,z0-7,0,z1+7]]:[]},GCIR={F:[],T:[]};
FD.forEach(d=>{if(d[1]!=='dia')return;const R=d[3]/2,V=d[0];
if(V==='F'&&!(d[8]&&d[8].axis)&&(d[8]&&d[8].circ||!IGS.circOn(GSG.F,d[2],R))){const c0=MM.F(d[2]);o+=`<circle cx="${f(c0[0])}" cy="${f(c0[1])}" r="${f(R*Km)}" fill="none" stroke="#111" stroke-width=".7"/>`+axLine(MM.F([d[2][0]-R-3,d[2][1]]),MM.F([d[2][0]+R+3,d[2][1]]),[{t:(R+3)*Km,pr:2}],Km,'#111',.7);
GAXS.F.push([d[2][0]-R-3,d[2][1],d[2][0]+R+3,d[2][1]]);GCIR.F.push([d[2][0],d[2][1],R]);}
else if(V==='T'&&!model.noTop&&!IGS.circOn(GSG.T,d[2],R)){const c0=MM.T(d[2]);o+=`<circle cx="${f(c0[0])}" cy="${f(c0[1])}" r="${f(R*Km)}" fill="none" stroke="#111" stroke-width=".7"/>`;GCIR.T.push([d[2][0],d[2][1],R]);}});
const SRC=FD.concat(LD),GBAD0=[],ALL0=IGS.dimFix(SRC,GSG,GAXS,GBAD0);
const drop=new Set(GBAD0.map(b=>b.d)),ALL=ALL0.filter((q,i)=>!drop.has(SRC[i]));ALL.axes=ALL0.axes;
const GBAD=IGS.dimIssues(ALL,GSG,GAXS,GCIR);
try{Object.defineProperty(model,'_givenDimBad',{value:GBAD,configurable:true});}catch(e){}
const OBS=[];['F','T'].concat(KD?['L']:[]).forEach(V=>{(GSG[V]||[]).concat(GAXS[V]||[]).forEach(g=>{const a=MM[V]([g[0],g[1]]),b=MM[V]([g[2],g[3]]);OBS.push([a[0],a[1],b[0],b[1]]);});
(GCIR[V]||[]).forEach(q=>{for(let i=0;i<24;i++){const a=MM[V]([q[0]+q[2]*Math.cos(i*Math.PI/12),q[1]+q[2]*Math.sin(i*Math.PI/12)]),b=MM[V]([q[0]+q[2]*Math.cos((i+1)*Math.PI/12),q[1]+q[2]*Math.sin((i+1)*Math.PI/12)]);OBS.push([a[0],a[1],b[0],b[1]]);}});});
(ALL.axes||[]).forEach(q=>{const g=q.seg,a=MM[q.V]([g[0],g[1]]),b=MM[q.V]([g[2],g[3]]);o+=ln(a,b,'#111',q.cont?null:AX,.7);OBS.push([a[0],a[1],b[0],b[1]]);});
const DSV=IGS.dimsSVG(ALL,MM,{auto:true,obs:OBS});o+=DSV;
const extP=(x,y,px,py)=>{CEXT[0]=Math.min(CEXT[0],x-px);CEXT[1]=Math.min(CEXT[1],y-py);CEXT[2]=Math.max(CEXT[2],x+px);CEXT[3]=Math.max(CEXT[3],y+py);};
DSV.replace(/x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g,(m,a,b,c,d)=>{extP(+a,+b,4,4);extP(+c,+d,4,4);return m;});
DSV.replace(/<text x="([-\d.]+)" y="([-\d.]+)"([^>]*)>([^<]*)<\/text>/g,(m,x,y,a,t)=>{const w=t.length*13,rot=/rotate/.test(a),an=/middle/.test(a)?0.5:/end/.test(a)?1:0;
if(rot)extP(+x-12,+y-w*(1-an)+w/2-w/2,12,w);else extP(+x+w*(0.5-an),+y-8,w/2+4,16);return m;});
const ext=(q,px,py)=>{CEXT[0]=Math.min(CEXT[0],q[0]-px);CEXT[1]=Math.min(CEXT[1],q[1]-py);CEXT[2]=Math.max(CEXT[2],q[0]+px);CEXT[3]=Math.max(CEXT[3],q[1]+py);};
ALL.forEach(d=>{const m=MM[d[0]];if(!m)return;const t=d[1];
if(t==='h'){ext(m(d[2]),4,4);ext(m(d[3]),4,4);ext(m([d[2][0],d[4]]),20,26);ext(m([d[3][0],d[4]]),20,26);}
else if(t==='v'){ext(m(d[2]),4,4);ext(m(d[3]),4,4);ext(m([d[4],d[2][1]]),26,20);ext(m([d[4],d[3][1]]),26,20);}
else if(t==='lead'){const W=String(d[4]).length*13+30;ext(m(d[2]),4,4);ext(m(d[3]),W,30);}
else if(t==='dia'||t==='rad'){const W=String(d[6]).length*13+30,R=(t==='dia'?d[3]/2:d[3])+(d[5]||0)+4,c=d[2];[[R,0],[-R,0],[0,R],[0,-R]].forEach(u=>ext(m([c[0]+u[0],c[1]+u[1]]),W,30));}});}
const noDim=!!condDims||!!(window.IG_WB&&IG_WB.includes(model))||!!model.noGivenDims;
if(!noDim)o+=ln([hb[0]+3,hb[1]],[hx+4,hb[1]],'#111',null,.7)+ln([ht[0]+3,ht[1]],[hx+4,ht[1]],'#111',null,.7)+ln([hx,hb[1]],[hx,ht[1]],'#111',null,.7)+arr([hx,hb[1]],0,-1)+arr([hx,ht[1]],0,1)
+`<text x="${f(hx-5)}" y="${f((hb[1]+ht[1])/2)}" transform="rotate(-90 ${f(hx-5)} ${f((hb[1]+ht[1])/2)})" class="igs-dim" text-anchor="middle">${Math.round(z1-z0)}</text>`;
const sx=Math.abs(b[0][0]+b[1][0])<0.5,wl=P(D.front,[sx?-r:b[0][0],0,zw],X0,Y0),wr=P(D.front,[sx?r:b[1][0],0,zw],X0,Y0),wy=P(D.front,[0,0,z0],X0,Y0)[1]+24;
if(!noDim)o+=ln([wl[0],wl[1]+3],[wl[0],wy+4],'#111',null,.7)+ln([wr[0],wr[1]+3],[wr[0],wy+4],'#111',null,.7)+ln([wl[0],wy],[wr[0],wy],'#111',null,.7)+arr([wl[0],wy],1,0)+arr([wr[0],wy],-1,0)
+`<text x="${f((wl[0]+wr[0])/2+(wr[0]-wl[0])*.22)}" y="${f(wy-5)}" class="igs-dim" text-anchor="middle">${round&&sx?'Ø':''}${Math.round(sx?2*r:b[1][0]-b[0][0])}</text>`;
if(model.sec){const[[x1,z1s],[x2,z2s]]=model.sec.p;o+=secMark(P(D.front,[x1,0,z1s],X0,Y0),P(D.front,[x2,0,z2s],X0,Y0),Km,given?'А':secL(model));}
if(!given&&prL(model)&&D.left){const L=prL(model),lt=P(D.left,[0,0,z1],X0+S,Y0);o+=secMark(P(D.top,[0,-r-3,z1],X0,TOPY),P(D.top,[0,r+3,z1],X0,TOPY),Km,L)+`<text x="${f(lt[0])}" y="${f(lt[1]-16)}" class="igs-let" text-anchor="middle">${L}–${L}</text>`;}
if(!given&&frL(model)){const ta=P(D.front,[0,0,z1],X0,Y0),L=frL(model);o+=secMark(P(D.top,[r+3,0,z1],X0,TOPY),P(D.top,[-r-3,0,z1],X0,TOPY),Km,L)+`<text x="${f(ta[0])}" y="${f(ta[1]-16)}" class="igs-let" text-anchor="middle">${L}–${L}</text>`;}
if(hz&&hzL(model)){const y=P(D.front,[0,0,hz.z],X0,Y0)[1],xl=P(D.front,[-r-5,0,0],X0,Y0)[0],xr=P(D.front,[r+5,0,0],X0,Y0)[0];
o+=secMark([xl,y],[xr,y],Km,hzL(model))+`<text x="${f(tc[0]+(prL(model)?24*Km+10:0))}" y="${f(tc[1]-r*Km-30)}" class="igs-let" text-anchor="middle">${hzL(model)}–${hzL(model)}</text>`;}
let PW=given&&D.leftG?2*S+2*X0:S+2*X0,PH=TOPY+S+10;
if(!given){
PW=Math.max(2*S+2*X0,X0+S+185*Km+X0);PH=TOPY+S+20;
if(model.sec){const F=secFig(model,model.sec,Km),[bx0,by0,bx9,by9]=F.box,cx=X0+S+S/2-(bx0+bx9)/2,ty=TOPY+40,cy=ty+20-by0;
PH=Math.max(PH,cy+by9+30);
o+=`<defs><pattern id="${hid}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(${secRot(model)})"><line x1="0" y1="0" x2="0" y2="7" stroke="#111" stroke-width=".8"/></pattern></defs>`
+`<text x="${f(X0+S+S/2)}" y="${f(ty)}" class="igs-let" text-anchor="middle">${secL(model)}–${secL(model)}</text>`
+`<path transform="translate(${f(cx)} ${f(cy)})" d="${F.d}" fill="url(#${hid})" fill-rule="evenodd" stroke="#111" stroke-width="1.7" stroke-linejoin="round"/>`;}
const nv=parseInt(String(title).replace(/\D/g,''),10)||'',sh=55*Km;PH+=sh+10;
o+=window.IGL&&IGL.stampK?IGL.stampK(PW-X0,PH-10,Km,nv):'';}
if(condDims){const vx=Math.min(0,CEXT[0]-8),vy=Math.min(0,CEXT[1]-8);PW=Math.max(PW,CEXT[2]+8)-vx;PH=Math.max(PH,CEXT[3]+8)-vy;o=`<g transform="translate(${f(-vx)} ${f(-vy)})">${o}</g>`;}
return`<svg class="igs-sheet${given?' given':''}"${given?` data-k="${f(Km*1000)/1000}"`:''} viewBox="0 0 ${f(PW)} ${f(PH)}" role="img" aria-label="${given?'Данные изображения: главный вид и вид сверху':'Чертёж: главный вид, вид слева, вид сверху'+(model.sec?', сечение':'')}"><rect x="3" y="3" width="${f(PW-6)}" height="${f(PH-6)}" fill="#fff" stroke="#111" stroke-width="${given?1:2}"/>${o}</svg>`;
}
function crumbs(list){return list;}
function home(v){setTimeout(()=>redir('#/'),0);return SUBJ.ig.name;}
function hatchDeg(th){const a=((th*180/Math.PI)%180+180)%180,near=v=>Math.min(Math.abs(a-v),180-Math.abs(a-v));if(near(45)>=10)return 45;return near(60)>=near(30)?60:30;}
const secRot=model=>{const[[x1,z1],[x2,z2]]=model.sec.p;return 90-hatchDeg(Math.atan2(z2-z1,x2-x1));};
const myVar=()=>{try{return+localStorage.getItem('nch2_igvar')||0;}catch(e){return 0;}};
const IG_SPEC={7:{L:'full'},22:{L:'full'},24:{L:'full'},27:{L:'full'},28:{L:'full'},30:{L:'full'},4:{L:'full'},5:{L:'full'}};
function crease(model,ax){const J=IG3.J,T=model.tree,b=model.box,h=0.05,d=0.35,o=ax==='x'?1:0;
let inner=0,outer=0;const U=o?[b[0][1],b[1][1]]:[b[0][0],b[1][0]];
for(let z=b[0][2]+1;z<b[1][2]-0.5;z+=1.5){let prev=null;
for(let u=U[0]-1;u<=U[1]+1;u+=0.5){const P=o?[0,u,z]:[u,0,z],v=J(T,...P);
if(prev!=null&&(v<0)!==(prev<0)){const Q=o?[d,u,z]:[u,d,z],g=(k)=>{const a=Q.slice(),c=Q.slice();a[k]+=h;c[k]-=h;return(J(T,...a)-J(T,...c))/(2*h);};
const n=[g(0),g(1),g(2)],l=Math.hypot(...n)||1,nn=Math.abs(n[o?0:1])/l;
if(nn>0.3){const out=o?[0,u+Math.sign(u||1)*2.5,z]:[u+Math.sign(u||1)*2.5,0,z];if(J(T,...out)<0)inner++;else outer++;}}
prev=v;}}
return inner+outer<6?0:(inner>=outer?1:-1);}
function creaseTop(model){if(model._ct!=null)return model._ct;const J=IG3.J,T=model.tree,b=model.box,h=0.05,d=0.35,zc=model.hz.z;
const hit=(y,zs)=>{let prev=null;for(let z=zs;z>b[0][2]-1;z-=0.25){const v=J(T,0,y,z);if(prev!=null&&prev>=0&&v<0)return z;prev=v;}return null;};
const kink=(y,z)=>{const g=k=>{const a=[d,y,z],c=[d,y,z];a[k]+=h;c[k]-=h;return(J(T,...a)-J(T,...c))/(2*h);},n=[g(0),g(1),g(2)];return Math.abs(n[0])/(Math.hypot(...n)||1)>0.3;};
let nv=0,nc=0;for(let y=b[0][1]+0.25;y<b[1][1];y+=0.5){const zv=hit(y,b[1][2]+1);if(zv!=null&&kink(y,zv))nv++;const zcut=J(T,0,y,zc)<0?null:hit(y,zc);if(zcut!=null&&kink(y,zcut))nc++;}
Object.defineProperty(model,'_ctMix',{value:nv>=12&&nc>=12});
Object.defineProperty(model,'_ct',{value:nv>=12?1:nc>=12?-1:0});return model._ct;}
function creaseTopHid(model){if(model._cth!=null)return model._cth;const J=IG3.J,T=model.tree,b=model.box,h=0.05,d=0.35;
const kink=(y,z)=>{const g=k=>{const a=[d,y,z],c=[d,y,z];a[k]+=h;c[k]-=h;return(J(T,...a)-J(T,...c))/(2*h);},n=[g(0),g(1),g(2)];return Math.abs(n[0])/(Math.hypot(...n)||1)>0.3;};
let n=0;for(let y=b[0][1]+0.25;y<b[1][1];y+=0.5){let prev=null;
for(let z=b[1][2]+1;z>b[0][2]-1;z-=0.25){const v=J(T,0,y,z);if(prev!=null&&(v<0)!==(prev<0)&&kink(y,z)){n++;break;}prev=v;}}
Object.defineProperty(model,'_cth',{value:n>=12});return model._cth;}
function topSpan(model,x){const b=model.box,J=IG3.J,T=model.tree;let lo=null,hi=null;
for(let y=b[0][1];y<=b[1][1];y+=0.25)for(let z=b[0][2]+0.1;z<b[1][2];z+=0.5)if(J(T,x,y,z)<0){if(lo==null)lo=y;hi=y;break;}
return lo==null?[b[0][1],b[1][1]]:[lo+0.5,hi-0.5];}
function wavySpan(model,view,off){const key='_wv'+view+off;if(model[key])return model[key];
const b=model.box,J=IG3.J,T=model.tree,s=Math.sign(off)||1,a=Math.abs(off),iu=view==='L'?1:0,iv=view==='T'?1:2,id=3-iu-iv;
const D0=b[0][id],D1=b[1][id],V0=b[0][iv],V1=b[1][iv],Um=Math.max(Math.abs(b[0][iu]),Math.abs(b[1][iu]));
const cov1=(u,v)=>{const p=[0,0,0];p[iu]=u;p[iv]=v;for(let d=D0+0.1;d<D1;d+=0.5){p[id]=d;if(J(T,p[0],p[1],p[2])<0)return true;}return false;};
const cov=(u,v)=>cov1(u,v)||cov1(u,v+0.03)||cov1(u,v-0.03);
const edge=(v,lo,hi)=>{for(let i=0;i<12;i++){const m=(lo+hi)/2;if(cov(s*m,v))lo=m;else hi=m;}return lo;};
const at=v=>{if(cov(s*a,v)){if(cov(s*2*a,v))return[s*a,a];const w=edge(v,a,2*a);return[s*w/2,w/2];}
for(let u=a+1;u<=Um+0.5;u+=1)if(cov(s*u,v))return null;
if(!cov(s*0.05,v))return null;const w=edge(v,0.05,a);return[s*w/2,w/2];};
const out=[],st=0.5,ins=0.4;let run=null,pv=null;
const cut=(vg,vb)=>{for(let i=0;i<7;i++){const m=(vg+vb)/2;if(at(m))vg=m;else vb=m;}return vg;};
const close=v1=>{if(!run)return;const e=v1-ins,q=at(e);if(q&&e>run[0][1])run.push([q[0],e,q[1]]);if(run[run.length-1][1]-run[0][1]>=2)out.push(run);run=null;};
for(let v=V0;v<=V1+1e-9;v+=st){const vv=Math.min(v,V1),q=at(vv);
if(q&&!run){const v0=pv==null?vv:cut(vv,pv),e=v0+ins,q0=at(e)||q;run=[[q0[0],e,q0[1]]];if(vv>e)run.push([q[0],vv,q[1]]);}
else if(q)run.push([q[0],vv,q[1]]);
else if(run)close(cut(pv,vv));
pv=vv;}
if(run)close(V1);
Object.defineProperty(model,key,{value:out});return out;}
function wavyIn(model,view,off,M){const segs=[],parts=[],a=Math.abs(off);
wavySpan(model,view,off).forEach(R=>{const P=R.map(q=>M(q[0],q[1])),room=R.map(q=>{const r=Math.min(q[2],Math.abs(q[0])),A=M(q[0],q[1]),B=M(q[0]+r,q[1]);return Math.hypot(B[0]-A[0],B[1]-A[1]);});
const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=cum[cum.length-1];if(L<2)return;
const pos=t=>{let i=1;while(i<cum.length-1&&cum[i]<t)i++;const w=(t-cum[i-1])/((cum[i]-cum[i-1])||1);return{p:[P[i-1][0]+(P[i][0]-P[i-1][0])*w,P[i-1][1]+(P[i][1]-P[i-1][1])*w],r:room[i-1]+(room[i]-room[i-1])*w,full:Math.abs(Math.abs(R[i-1][0])-a)<0.05&&Math.abs(Math.abs(R[i][0])-a)<0.05};};
const n=Math.max(2,Math.round(L/16)),N=[];for(let i=0;i<=n;i++)N.push(pos(L*i/n).p);
let d='',poly=[],full=null;
const flush=()=>{if(d){parts.push({d,full,len:Math.hypot(poly[poly.length-1][0]-poly[0][0],poly[poly.length-1][1]-poly[0][1])});segs.push(poly);}d='';poly=[];};
for(let i=1;i<=n;i++){const m=pos(L*(i-.5)/n),A=N[i-1],B=N[i],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,amp=(i%2?1:-1)*Math.min(3.2,1.4*m.r);
if(full!==null&&m.full!==full)flush();full=m.full;
if(!d){d=`M${A[0].toFixed(1)},${A[1].toFixed(1)}`;poly.push(A);}
d+=` Q${(m.p[0]-dy/l*amp).toFixed(1)},${(m.p[1]+dx/l*amp).toFixed(1)} ${B[0].toFixed(1)},${B[1].toFixed(1)}`;poly.push(B);}
flush();full=null;});
parts.sort((p,q)=>(q.full-p.full)||(q.len-p.len));
return{svg:parts.length?`<path d="${parts.map(p=>p.d).join(' ')}" fill="none" stroke="#111" stroke-width="1"/>`:'',segs};}
function symAx(model,ax){const key=ax==='y'?'_sy':'_sx';if(model[key]!=null)return model[key];const b=model.box,T=model.tree;let asym=0,sd=ax==='y'?12345:777;const rnd=()=>(sd=(sd*1103515245+12345)%2147483648)/2147483648;
for(let i=0;i<8000&&asym<5;i++){const x=b[0][0]+rnd()*(b[1][0]-b[0][0]),y=b[0][1]+rnd()*(b[1][1]-b[0][1]),z=b[0][2]+rnd()*(b[1][2]-b[0][2]);
if((IG3.J(T,x,y,z)<0)!==(ax==='y'?IG3.J(T,x,-y,z)<0:IG3.J(T,-x,y,z)<0))asym++;}
Object.defineProperty(model,key,{value:asym<5});return model[key];}
function igSpec(model){if(model._spec)return model._spec;const n=Object.keys(window.IG_VARS||{}).find(k=>IG_VARS[k]===model),sp=Object.assign({F:'half',L:'half'},n?IG_SPEC[n]:{},model.spec||{});
if(sp.L==='half'&&!symAx(model,'y'))sp.L='full';
if(model.step&&(sp.F==='half'||sp.F==='full'))sp.F=sp.F==='half'?'stepH':'step';
if(sp.F==='half'&&!symAx(model,'x'))sp.F='full';if(sp.F==='stepH'&&!symAx(model,'x'))sp.F='step';
sp.H=!model.hz?'half':model.hzRight&&!(creaseTop(model),model._ctMix)?(symAx(model,'x')?'half':!model.hzFull&&symAx(model,'y')?'halfD':'full'):symAx(model,'x')&&!creaseTop(model)?'half':!model.hzFull&&symAx(model,'y')?'halfD':symAx(model,'x')?'half':'full';
if(model.hzForce)sp.H=model.hzForce;
sp.tb=model.hz&&sp.H==='half'?7*(creaseTop(model)||(creaseTopHid(model)?1:0)):0;sp.tbHid=!!sp.tb&&!creaseTop(model);
const DL=7;sp.xb=sp.F==='half'||sp.F==='stepH'?-DL*crease(model,'x'):0;sp.yb=sp.L==='half'?DL*crease(model,'y'):0;
sp.fk={half:'front',view:'front0',full:'frontF',stepH:'frontSH',step:'frontS'}[sp.F];sp.lk={half:'left',view:'left0',full:'leftF'}[sp.L];
return model._spec=sp;}
const fDes=model=>{const sp=igSpec(model);return sp.F!=='view'&&sp.L==='full'&&!model.hz;};
const pDes=model=>igSpec(model).L!=='view'&&!symAx(model,'x');
const ySym=model=>symAx(model,'y');
function letters(model){if(model._lt)return model._lt;const o={},AB=model.sec?['Б','В','Г','Д']:['А','Б','В','Г'],nx=()=>AB.shift(),sp=igSpec(model);
if(model.sec)o.s='А';else if(model.hz)o.h=nx();
if(sp.F!=='view'&&(model.step||!ySym(model)))o.f=nx();
if(sp.L!=='view'&&pDes(model))o.p=nx();
if(model.sec&&model.hz)o.h=nx();
Object.defineProperty(model,'_lt',{value:o});return o;}
const prL=model=>letters(model).p||'',hzL=model=>letters(model).h||'';
const secL=model=>letters(model).s||'';
function holeAxes(model){const b=model.box,out=[];(function w(n,sub){if(!n)return;if(n.t==='s'){w(n.a,sub);n.k.forEach(c=>w(c,true));return;}if(n.k){n.k.forEach(c=>w(c,sub));return;}
if(sub&&n.t==='cyl'&&Math.hypot(n.x,n.y)>1&&n.r<12)out.push({x:n.x,y:n.y,r:n.r,z0:Math.max(b[0][2],n.z0),z1:Math.min(b[1][2],n.z1)});})(model.tree,false);
(function w(n,sub){if(!n)return;if(n.t==='s'){w(n.a,sub);n.k.forEach(c=>w(c,true));return;}if(n.k){n.k.forEach(c=>w(c,sub));return;}
if(sub&&n.t==='cone')out.forEach(h=>{if(Math.hypot(h.x-n.x,h.y-n.y)>0.01)return;if(n.z0<h.z0&&n.z1>=h.z0-0.05)h.z0=Math.max(b[0][2],n.z0);if(n.z1>h.z1&&n.z0<=h.z1+0.05)h.z1=Math.min(b[1][2],n.z1);});})(model.tree,false);
return out;}
function cylCenters(model){const out=[];(function w(n,sub){if(!n)return;if(n.t==='s'){w(n.a,sub);n.k.forEach(c=>w(c,true));return;}if(n.k){n.k.forEach(c=>w(c,sub));return;}
if(n.t==='cyl'&&Math.hypot(n.x||0,n.y||0)>1&&!(sub&&n.r<12)){const q=out.find(o=>Math.hypot(o.x-n.x,o.y-n.y)<0.05);if(q)q.r=Math.max(q.r,n.r);else out.push({x:n.x,y:n.y,r:n.r});}})(model.tree,false);
const HA=holeAxes(model);return out.filter(c=>!HA.some(h=>Math.hypot(h.x-c.x,h.y-c.y)<0.05));}
function hcylCenters(model){const out=[];(function w(n,sub){if(!n)return;if(n.t==='s'){w(n.a,sub);n.k.forEach(c=>w(c,true));return;}if(n.k){n.k.forEach(c=>w(c,sub));return;}
if(n.t==='hcyl'&&sub){const V=n.ax==='y'?'F':'L',u=n.ax==='y'?n.cx:0;const q=out.find(o=>o.V===V&&Math.abs(o.u-u)<0.05&&Math.abs(o.z-n.cz)<0.05);if(q)q.r=Math.max(q.r,n.r);else out.push({V,u,z:n.cz,r:n.r});}})(model.tree,false);
return out;}
function holeAxesFL(model){const sp=igSpec(model),F=[],L=[],dF={},dL={};
const fh=sp.F==='view'?holeAxes(model):holeAxes(IG3.conv(model,'y')).filter(h=>Math.abs(h.y)<0.01&&(sp.F==='full'||h.x>(sp.xb||0)+0.5));
const lh=sp.L==='view'?holeAxes(model):holeAxes(IG3.conv(model,'x')).filter(h=>Math.abs(h.x)<0.01&&(sp.L==='full'||h.y<(sp.yb||0)-0.5));
fh.forEach(h=>{const k=h.x.toFixed(1);if(!dF[k]){dF[k]=1;F.push({x:h.x,z0:h.z0,z1:h.z1});}});
lh.forEach(h=>{const k=h.y.toFixed(1);if(!dL[k]){dL[k]=1;L.push({y:h.y,z0:h.z0,z1:h.z1});}});
return{F,L};}
function axDash(L,K){const g=3*K,t=0.5*K,d0=9*K,P=d0+2*g+t,D=n=>(L-n*(2*g+t))/(n+1);let n=Math.round((L-d0)/P/2)*2,best=0;
[n-2,n,n+2].forEach(m=>{if(m>0&&D(m)>=5*K&&D(m)<=30*K&&(best===0||Math.abs(D(m)-d0)<Math.abs(D(best)-d0)))best=m;});
if(!best)return'';const d=D(best),r=v=>Math.round(v*100)/100;return r(d)+' '+r(g)+' '+r(t)+' '+r(g);}
function axCircle(c,R,A,K,col,w){const a=[...new Set(A.map(v=>((Math.round(v*1000)/1000)%360+360)%360))].sort((x,y)=>x-y),g=3*K,t=0.5*K,d0=9*K;let o='';
const arc=(a0,a1)=>{const L=R*(a1-a0)*Math.PI/180,n=Math.max(1,Math.round(L/(d0+2*g+t))),d=L/n-(2*g+t),N=Math.max(8,Math.ceil((a1-a0)/2)),pts=[];
for(let i=0;i<=N;i++){const q=(a0+(a1-a0)*i/N)*Math.PI/180;pts.push((i?'L':'M')+(c[0]+R*Math.cos(q)).toFixed(1)+' '+(c[1]-R*Math.sin(q)).toFixed(1));}
return d<2*K?`<path d="${pts.join('')}" fill="none" stroke="${col}" stroke-width="${w}"/>`:`<path d="${pts.join('')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${d.toFixed(2)} ${g} ${t} ${g}" stroke-dashoffset="${(d/2).toFixed(2)}"/>`;};
if(!a.length)return arc(0,360);a.forEach((v,i)=>{const nx=i+1<a.length?a[i+1]:a[0]+360;o+=arc(v,nx);});return o;}
function axLine(a,b,ts,K,col,w,rec){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)return'';const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],g=3*K,t=0.5*K,d0=9*K,gt=2*g+t,P=v=>[a[0]+u[0]*v,a[1]+u[1]*v];
const fit=(l,e,dm)=>{let best=null;for(let n=0;n<80;n++){const d=e===0?(n?l/n-gt:-1):e===1?(l-n*gt)/(n+.5):(l-n*gt)/(n+1);if(d<Math.max(5*K,dm||0)-1e-9||d>30*K+1e-9)continue;if(best==null||Math.abs(d-d0)<Math.abs(best-d0))best=d;}return best;};
let A=[];(ts||[]).forEach(q=>{const v=typeof q==='number'?{t:q,pr:1}:q;if(v.t>1e-6&&v.t<L-1e-6&&!A.some(x=>Math.abs(x.t-v.t)<0.05*K))A.push(v);});A.sort((x,y)=>x.t-y.t);
for(let i=0;i+1<A.length;){const p=A[i],q=A[i+1],lo=p.t-(p.w||0)/2,hi=q.t+(q.w||0)/2;if(q.t-(q.w||0)/2-(p.t+(p.w||0)/2)<12*K&&hi-lo<=26*K){A.splice(i,2,{t:(lo+hi)/2,w:hi-lo,pr:Math.max(p.pr,q.pr)});}else i++;}
for(let it=0;it<40;it++){const S=[0,...A.map(x=>x.t),L],dmA=i=>Math.max(i>0?(A[i-1].w||0):0,i+2<S.length?(A[i].w||0):0)+((i>0&&A[i-1].w)||(i+2<S.length&&A[i].w)?1*K:0);let bad=-1;for(let i=0;i+1<S.length;i++){const e=(i===0?1:0)+(i+2===S.length?1:0);if(fit(S[i+1]-S[i],e,dmA(i))==null){bad=i;break;}}
if(bad<0)break;const c=[A[bad-1],A[bad]].filter(Boolean).sort((x,y)=>x.pr-y.pr)[0];A=A.filter(x=>x!==c);}
const r=v=>Math.round(v*100)/100,f=v=>Math.round(v*10)/10,S=[0,...A.map(x=>x.t),L],out=[];
const put=(p,q,d,off)=>{if(rec)rec(p,q);out.push(`<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${col}" stroke-width="${w}" stroke-dasharray="${r(d)} ${r(g)} ${r(t)} ${r(g)}"${off?` stroke-dashoffset="${r(off)}"`:''} stroke-linecap="butt"/>`);};
if(S.length===2){const d=fit(L,2);if(d==null){if(rec)rec(a,b);return`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;}put(a,b,d,0);return out.join('');}
for(let i=0;i+1<S.length;i++){const l=S[i+1]-S[i],first=i===0,last=i+2===S.length,dmi=Math.max(i>0?(A[i-1].w||0):0,!last?(A[i].w||0):0)+((i>0&&A[i-1].w)||(!last&&A[i].w)?1*K:0),d=fit(l,(first?1:0)+(last?1:0),dmi);
if(first)put(P(S[0]),P(S[1]),d,0);else if(last)put(P(S[i+1]),P(S[i]),d,0);else put(P(S[i]),P(S[i+1]),d,d/2);}
return out.join('');}
const frL=model=>letters(model).f||'';
function wavy(Pa,Pb){const dx=Pb[0]-Pa[0],dy=Pb[1]-Pa[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,n=Math.max(4,Math.round(L/16));let d=`M${Pa[0].toFixed(1)},${Pa[1].toFixed(1)}`;
for(let i=1;i<=n;i++){const t=i/n,m=(i-.5)/n,a=(i%2?3.2:-3.2);d+=` Q${(Pa[0]+dx*m-uy*a).toFixed(1)},${(Pa[1]+dy*m+ux*a).toFixed(1)} ${(Pa[0]+dx*t).toFixed(1)},${(Pa[1]+dy*t).toFixed(1)}`;}
return`<path d="${d}" fill="none" stroke="#111" stroke-width="1"/>`;}
function keyPts(model){
const b=model.box,J=IG3.J,T=model.tree,zs=new Set([b[0][2],b[1][2]]);
(function w(n){if(!n)return;if(n.z0!=null&&n.z1!=null){[n.z0,n.z1].forEach(z=>{if(z>b[0][2]+0.3&&z<b[1][2]-0.3)zs.add(Math.round(z*2)/2);});}(n.k||[]).forEach(w);if(n.a)w(n.a);})(T);
const Y=(z,sgn)=>{for(let t=0;t<=b[1][1]-b[0][1]+2;t+=0.25){const y=sgn<0?b[0][1]-1+t:b[1][1]+1-t;let best=null;
for(let x=b[0][0];x<=b[1][0];x+=0.5){if(J(T,x,y,z)<0&&(best==null||Math.abs(x)<Math.abs(best)))best=x;}if(best!=null)return{y:Math.round(y*4)/4,x:best};}return null;};
const lv=[...zs].sort((p,q)=>p-q),out=[];
lv.forEach(z=>{[z>b[0][2]+0.1?z-0.35:null,z<b[1][2]-0.1?z+0.35:null].forEach(zz=>{if(zz==null)return;[-1,1].forEach(sg=>{const q=Y(zz,sg);if(!q)return;
if(!out.some(p=>Math.abs(p.z-z)<0.6&&Math.abs(p.y-q.y)<0.8))out.push({z,y:q.y,x:q.x});});});});
return out;
}
function stepLines(model,i){const c=model._sl||(Object.defineProperty(model,'_sl',{value:{}}),model._sl);if(c[i])return c[i];
const pm=j=>c['m'+j]||(c['m'+j]=IG3.drawing(IG3.partial(model,j),'left0',900).lines),cur=pm(i),prev=i>0?pm(i-1):[];
const G=new Map(),K=(x,y)=>Math.floor(x/3)+','+Math.floor(y/3);prev.forEach(s=>[s.a,s.b,[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2]].forEach(p=>{const k=K(p[0],p[1]);if(!G.has(k))G.set(k,[]);G.get(k).push(s);}));
const was=s=>[0.25,0.5,0.75].every(t=>{const p=[s.a[0]+(s.b[0]-s.a[0])*t,s.a[1]+(s.b[1]-s.a[1])*t];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const q of G.get((Math.floor(p[0]/3)+dx)+','+(Math.floor(p[1]/3)+dy))||[]){
if(q.h!==s.h)continue;const ux=q.b[0]-q.a[0],uy=q.b[1]-q.a[1],l=Math.hypot(ux,uy)||1e-9,u=((p[0]-q.a[0])*ux+(p[1]-q.a[1])*uy)/(l*l);if(u>-0.02&&u<1.02&&Math.abs((p[0]-q.a[0])*uy-(p[1]-q.a[1])*ux)/l<0.5)return true;}return false;});
const nw=cur.filter(s=>!was(s)),old=cur.filter(s=>was(s));
return c[i]={old:IG3.paths(old),cur:IG3.paths(nw),segs:nw};}
function topLines(model,i){const c=model._tl||(Object.defineProperty(model,'_tl',{value:{}}),model._tl);if(c[i])return c[i];
const pm=j=>c['m'+j]||(c['m'+j]=j<0?[]:IG3.drawing(IG3.partial(model,j),'top',900).lines),G0=c.g||(c.g=IG3.drawing({tree:model.givenTop,box:model.box},'top',900).lines);
const idx=L=>{const G=new Map();L.forEach(s=>{const m=[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2];const k=Math.floor(m[0]/3)+','+Math.floor(m[1]/3);if(!G.has(k))G.set(k,[]);G.get(k).push(s);});return G;};
const inL=(G,s)=>{const m=[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const q of G.get((Math.floor(m[0]/3)+dx)+','+(Math.floor(m[1]/3)+dy))||[]){const qm=[(q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2];if(q.h===s.h&&Math.hypot(qm[0]-m[0],qm[1]-m[1])<1.2)return true;}return false;};
const gi=c.gi||(c.gi=idx(G0)),pv=idx(pm(i-1)),fin=c.fin||(c.fin=idx(IG3.drawing(model,'top',900).lines));
const nw=pm(i).filter(s=>!inL(gi,s)&&!inL(pv,s)&&inL(fin,s));
return c[i]={cur:IG3.paths(nw),segs:nw};}
function buildSteps(model){const FT=IG3.features(model),out=[['given','Дано',(model.noTop?'Главный вид — из задания; вид сверху строим под ним.':(model.givenKL?'Главный вид, вид сверху и профиль выреза K на виде слева — из задания. Вырез K идёт вдоль оси x: на главном виде и на виде сверху его линии достраиваем по профилю.':'Главный вид и вид сверху — из задания.')+(model.givenTop&&!model.givenKL?' Вид сверху дан не полностью: отверстие K на нём достраиваем по главному виду.':''))+' Вид слева строим справа от главного вида, на одной высоте с ним.'],
...(model.noTop?[['top','Вид сверху','Вида сверху в задании нет — строим его первым, под главным видом. Ширины переносим с главного вида вертикальными линиями связи; глубины берём из формы тела (у шара и цилиндра контур сверху — окружность того же диаметра). Отверстия, идущие вдоль взгляда (K), видны сверху как линии по их ширине на главном виде; невидимые контуры — штриховыми. Дальше глубины для вида слева берём с этого вида.']]:[]),
['axis','Ось симметрии вида слева','Сначала проводим ось симметрии вида слева — от неё будем откладывать глубины. Высоты общие с главным видом.']];
if(model.givenTop&&!model.givenKL&&!model.noTop){const TK=[];const GK=(model.givenTop&&model.givenTop.k)||[];FT.forEach((f,i)=>{if((f.nds||[]).length&&f.nds.every(n=>GK.includes(n)))return;
if(topLines(model,i).segs.length)TK.push(['topk','Вид сверху: '+f.name.charAt(0).toLowerCase()+f.name.slice(1),'Ширины — с главного вида вертикальными линиями связи.',i]);});
out.splice(out.length-1,0,...TK);}
let first=true;
FT.forEach((f,i)=>{const u=stepLines(model,i);if(!u.segs.length)return;
const hid=u.segs.every(q=>q.h),vis=u.segs.every(q=>!q.h);
const how=first?'Высоту каждой точки (1″, 2″, …) переносим с главного вида горизонтальной линией связи. Глубину — расстояние от оси до точки на виде сверху (1′, 2′, …) — откладываем от оси вида слева. Получаем 1‴, 2‴, … и соединяем.'
:'Точки — так же: высота с главного вида, глубина с вида сверху от оси.';
out.push(['feat',f.name,how+(hid?' Элемент внутри детали — его линии невидимы, проводим штриховой.':vis?'':' Видимые части — сплошной линией, невидимые — штриховой.'),i]);first=false;});
{const LT=letters(model),hl=holeAxes(model).length,sp=igSpec(model);
out.push([model.hz&&!model.sec?'cutF':'cut',model.hz&&!model.sec?'Фронтальный разрез':'Разрезы','Внутреннюю форму показываем разрезами. Симметричное изображение — половина вида и половина разреза, граница по оси (если на ось попадает ребро — волнистой линией: внутреннее ребро остаётся в разрезе, наружное — на виде). Несимметричное изображение — полный разрез. В секущей плоскости — штриховка 45°. На половине вида невидимый контур (штриховые) не проводят — внутреннее устройство уже показано разрезом.'
+(hl?' Отверстия на круглом фланце в секущую плоскость не попали, но по ГОСТ 2.305 их показывают в разрезе как попавшие в неё: мысленно поворачиваем отверстие вокруг оси детали до плоскости разреза — оно встаёт на свой радиус (не на проекцию).':'')
+(LT.f?' Фронтальная плоскость здесь — не плоскость симметрии детали (спереди и сзади деталь разная), поэтому разрез обозначают: на виде сверху — разомкнутая линия со стрелками и буквами '+LT.f+', над главным видом — «'+LT.f+'–'+LT.f+'».':'')
+(sp.F!=='view'&&!LT.f||sp.L!=='view'&&!LT.p?' Разрез, плоскость которого — плоскость симметрии детали и который стоит в проекционной связи, не обозначают.':'')]);}
if(model.hz&&!model.sec){const sp=igSpec(model);
out.push(['cutL','Профильный разрез',sp.L==='half'?'Вид слева — так же: половина вида и половина профильного разреза.':'Вид слева — полный профильный разрез.'],
['aa','Разрез '+(model.hz.L||'А')+'–'+(model.hz.L||'А'),'Горизонтальный разрез — на уровне, показанном на главном виде; строим его на месте вида сверху.']);}
if(model.sec)out.push(['sec','Сечение '+secL(model)+'–'+secL(model),'Наклонная плоскость задана следом на главном виде. Точки контура переносим перпендикулярно следу — фигура строится в натуральную величину, со штриховкой.']);
out.push(['sheet','Готовый лист','Все изображения на листе в проекционной связи, с осями'+(window.IG_WB&&IG_WB.includes(model)?'':', размерами')+' и основной надписью.']);
return out;}
function topPtsOf(segs){const P0=[];segs.forEach(q=>P0.push(q.a3,q.b3));if(!P0.length)return[];const xs=[...new Set(P0.map(p=>Math.round(p[0]*10)/10))].sort((a,c)=>a-c),X=[xs[0],xs[xs.length-1]].filter((v,i,a)=>a.indexOf(v)===i);
return X.map(x=>P0.filter(p=>Math.abs(p[0]-x)<0.06).sort((a,c)=>a[1]-c[1])[0]);}
function tutorSteps(model,nv){const hw=nv&&window.IGS,r1=v=>Math.round(v*10)/10;
const ST=hw?buildSteps(model).flatMap(s=>s[0]==='sec'?IGS.secSteps(nv).map(q=>['secp',q.t,q.d,q.st]):[s]):buildSteps(model);let n=0;
const txt=h=>String(h||'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').trim();
return ST.map((s,i)=>{let pts=[];try{if(s[0]==='feat')pts=featPts(stepLines(model,s[3]).segs);else if(s[0]==='topk')pts=topPtsOf(topLines(model,s[3]).segs);}catch(e){pts=[];}
return{k:i+1,id:s[0]+(typeof s[3]==='number'?'-'+s[3]:''),title:txt(s[1]),short:txt(s[2]),points:pts.map(p=>({n:++n,x:r1(p[0]),y:r1(p[1]),z:r1(p[2])}))};});}
function featPts(segs){const P=[];segs.forEach(q=>{P.push(q.a3,q.b3);});if(!P.length)return[];
const zs=P.map(p=>p[2]),lo=Math.min(...zs),hi=Math.max(...zs),lv=new Set([hi,lo].map(z=>Math.round(z*10)/10));
segs.forEach(q=>{if(Math.abs(q.a3[2]-q.b3[2])<1e-6)lv.add(Math.round(q.a3[2]*10)/10);});
let L=[...lv].sort((a,b)=>b-a);if(L.length>3)L=[L[0],L[Math.floor(L.length/2)],L[L.length-1]];
const out=[],put=p=>{if(!out.some(q=>Math.abs(q[1]-p[1])<0.5&&Math.abs(q[2]-p[2])<0.5))out.push(p);};
L.forEach(z=>{const c=P.filter(p=>Math.abs(p[2]-z)<0.06);if(!c.length)return;c.sort((a,b)=>a[1]-b[1]);const fr=c[0],bk=c[c.length-1];
if(fr[1]<-0.05)put(fr);if(bk[1]>0.05&&(fr[1]>-0.05||Math.abs(bk[1]+fr[1])>0.5))put(bk);});
return out.slice(0,4);}
function stepsSVG(model,st,steps){
const W=900,S=420,k0=S/W,X0=20,Y0=16,TOPY=Y0+S-20,PW=2*S+2*X0,PH=TOPY+S+6,kind=st[0],sp=igSpec(model);
const d={front0:IG3.drawing(model,'front0',W),top:IG3.drawing(model,'top',W),left0:IG3.drawing(model,'left0',W),front:IG3.drawing(model,sp.fk,W,0,sp.xb),left:IG3.drawing(model,sp.lk,W,0,sp.yb)};if(!d.front0)return'';
const P=(v,q,ox,oy)=>{const t=d[v].px(q);return[ox+t[0]*k0,oy+t[1]*k0];},f=v=>Math.round(v*10)/10;
const FR=q=>P('front0',q,X0,Y0),TP=q=>P('top',q,X0,TOPY),LF=q=>P('left0',q,X0+S,Y0);
const L=(a,c,cl,dash,w)=>`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(c[0])}" y2="${f(c[1])}" stroke="${cl}" stroke-width="${w||1}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
const dot=(q,cl)=>`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.6" fill="${cl}"/>`,LB=[],lab=(q,t,cl,dx,dy)=>{let x=q[0]+dx,y=q[1]+dy;while(LB.some(z=>Math.abs(z[0]-x)<24&&Math.abs(z[1]-y)<14))y+=14;LB.push([x,y]);return`<text x="${f(x)}" y="${f(y)}" class="igs-k" fill="${cl}">${t}</text>`;};
const AC='#4f86c6',HL='#8e1f32',AX='12 3 2 3',b=model.box,z0=b[0][2],z1=b[1][2],cut=['cut','sec','cutF','cutL','aa'].includes(kind);
let o='';
const img=(v,x,y)=>`<image href="${d[v].url}" x="${x}" y="${y}" width="${S}" height="${S}"/>`;
if((kind==='given'||kind==='topk')&&model.givenTop)d.topG=IG3.drawing({tree:model.givenTop,box:model.box},'top',W);
if(kind==='given'&&model.givenF)d.frG=IG3.drawing({tree:model.givenF,box:model.box},'front0',W);
const hzA=kind==='aa'&&model.hz,sp0=sp;
o+=img(cut?'front':kind==='given'&&d.frG?'frG':'front0',X0,Y0)+(kind==='given'&&model.noTop||hzA?'':img((kind==='given'||kind==='topk')&&d.topG?'topG':'top',X0,TOPY));
if(hzA){const cutD=IG3.drawing(model,'topcut',W,model.hz.z),nh=IG3.drawing(model,'topNH',W),tc0=P('top',[0,0,z1],X0,TOPY),id='igsA'+Math.random().toString(36).slice(2,7),im=(dd,cp)=>`<image href="${dd.url}" x="${X0}" y="${TOPY}" width="${S}" height="${S}"${cp?` clip-path="url(#${cp})"`:''}/>`;
o+=sp0.H==='full'?im(cutD):sp0.H==='halfD'?`<defs><clipPath id="${id}a"><rect x="${X0}" y="${TOPY}" width="${S}" height="${f(tc0[1]-TOPY)}"/></clipPath><clipPath id="${id}b"><rect x="${X0}" y="${f(tc0[1])}" width="${S}" height="${S}"/></clipPath></defs>${im(nh,id+'a')}${im(cutD,id+'b')}`
:(()=>{const xc=P('top',[sp0.tb||0,0,z1],X0,TOPY)[0];return`<defs><clipPath id="${id}a"><rect x="${X0}" y="${TOPY}" width="${f(xc-X0)}" height="${S}"/></clipPath><clipPath id="${id}b"><rect x="${f(xc)}" y="${TOPY}" width="${S}" height="${S}"/></clipPath></defs>${im(nh,id+'a')}${im(cutD,id+'b')}`;})();
if(sp0.H==='half'&&sp0.tb)o+=wavyIn(model,'T',sp0.tb,(u,v)=>P('top',[u,v,z1],X0,TOPY)).svg;}
if(kind==='given'&&model.givenKL){o+=`<polygon points="${model.givenKL.map(p=>LF([0,p[0],p[1]]).map(f).join(',')).join(' ')}" fill="none" stroke="#111" stroke-width="1.7" stroke-linejoin="round"/>`;const la=LF([0,0,z0-6]),lb=LF([0,0,z1+6]);o+=L(la,lb,'#111',AX,.7);}
if(cut){o+=img(kind==='cutF'?'left0':'left',X0+S,Y0);
if(sp.xb)o+=wavyIn(model,'F',sp.xb,(u,v)=>P('front',[u,0,v],X0,Y0)).svg;if(sp.yb)o+=wavyIn(model,'L',sp.yb,(u,v)=>P('left',[0,u,v],X0+S,Y0)).svg;
const FL=holeAxesFL(model),Km=(P('front',[10,0,0],X0,Y0)[0]-P('front',[0,0,0],X0,Y0)[0])/10,AXs='12 3 2 3',LT=letters(model),rr=Math.max(b[1][0],b[1][1])+4;
FL.F.forEach(h=>{o+=L(P('front',[h.x,0,h.z0-4],X0,Y0),P('front',[h.x,0,h.z1+4],X0,Y0),'#111',AXs,.7);});FL.L.forEach(h=>{o+=L(P('left',[0,h.y,h.z0-4],X0+S,Y0),P('left',[0,h.y,h.z1+4],X0+S,Y0),'#111',AXs,.7);});
const lbl=(q,t)=>`<text x="${f(q[0])}" y="${f(q[1])}" class="igs-let" text-anchor="middle">${t}–${t}</text>`;
if(LT.f)o+=secMark(P('top',[rr,0,z1],X0,TOPY),P('top',[-rr,0,z1],X0,TOPY),Km,LT.f)+lbl([P('front',[0,0,z1],X0,Y0)[0],P('front',[0,0,z1],X0,Y0)[1]-12],LT.f);
if(LT.p&&kind!=='cutF')o+=secMark(P('top',[0,-rr,z1],X0,TOPY),P('top',[0,rr,z1],X0,TOPY),Km,LT.p)+lbl([P('left',[0,0,z1],X0+S,Y0)[0],P('left',[0,0,z1],X0+S,Y0)[1]-12],LT.p);
if(hzA&&LT.h){const y=P('front',[0,0,model.hz.z],X0,Y0)[1],xl=P('front',[b[0][0]-5,0,0],X0,Y0)[0],xr=P('front',[b[1][0]+5,0,0],X0,Y0)[0],tc1=P('top',[0,0,z1],X0,TOPY),yTop=P('top',[0,b[1][1],z1],X0,TOPY)[1];
o+=secMark([xl,y],[xr,y],Km,LT.h,HL)+`<text x="${f(tc1[0]+(LT.p?24*Km+10:0))}" y="${f(yTop-14)}" class="igs-let" text-anchor="middle">${LT.h}–${LT.h}</text>`;}}
let view='';
if(kind==='feat'){const u=stepLines(model,st[3]),sw=d.left0.sw,g=(pp,cl)=>(pp.h?`<path d="${pp.h}" fill="none" stroke="${cl}" stroke-width="${f(sw*(cl==='#111'?0.45:0.65))}" stroke-dasharray="${f(2.5*d.left0.mm)} ${f(1.1*d.left0.mm)}"/>`:'')+(pp.v?`<path d="${pp.v}" fill="none" stroke="${cl}" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`:'');
view=`<g transform="translate(${X0+S} ${Y0}) scale(${k0})">${g(u.old,'#111')}${g(u.cur,HL)}</g>`;}
const fa=FR([0,0,z0-6]),fb=FR([0,0,z1+6]);o+=L(fa,fb,'#111',AX,.7);
const tc=TP([0,0,z1]),r=Math.max(b[1][0],b[1][1])+6,e=TP([r,0,z1])[0]-tc[0],noT=kind==='given'&&model.noTop;if(!noT)o+=L([tc[0]-e,tc[1]],[tc[0]+e,tc[1]],'#111',AX,.7)+L([tc[0],tc[1]-e],[tc[0],tc[1]+e],'#111',AX,.7);
if(kind==='top')[b[0][0],b[1][0]].forEach(x=>{o+=L(FR([x,0,z0]),TP([x,b[1][1],z1]),AC,null,1);});
if(kind!=='given'&&kind!=='top'&&kind!=='topk'){const la=LF([0,0,z0-6]),lb=LF([0,0,z1+6]);o+=L(la,lb,kind==='axis'?AC:'#111',AX,kind==='axis'?1.2:.7);}
{const Km=(FR([10,0,0])[0]-FR([0,0,0])[0])/10,dn={};
if(!noT)holeAxes(model).forEach(h=>{const R=Math.hypot(h.x,h.y),q=TP([h.x,h.y,z1]),a=h.r+3,ux=h.x/R,uy=h.y/R;
if(!dn[R.toFixed(1)]){dn[R.toFixed(1)]=1;o+=`<circle cx="${f(tc[0])}" cy="${f(tc[1])}" r="${f(R*Km)}" fill="none" stroke="#111" stroke-width=".7" stroke-dasharray="${AX}"/>`;}
o+=L(TP([h.x-ux*a,h.y-uy*a,z1]),TP([h.x+ux*a,h.y+uy*a,z1]),'#111',AX,.5)+L(TP([h.x+uy*a,h.y-ux*a,z1]),TP([h.x-uy*a,h.y+ux*a,z1]),'#111',AX,.5);});
if(model.sec&&kind!=='sec'){const[[x1,za],[x2,zb]]=model.sec.p;o+=secMark(FR([x1,0,za]),FR([x2,0,zb]),Km,secL(model));}}
const topPts=topPtsOf;
const nBefore=()=>{let n=0;steps.slice(0,steps.indexOf(st)).forEach(q=>{if(q[0]==='feat')n+=featPts(stepLines(model,q[3]).segs).length;if(q[0]==='topk')n+=topPts(topLines(model,q[3]).segs).length;});return n;};
if(kind==='topk'){const sw=d.top.sw,g=(pp,cl)=>(pp.h?`<path d="${pp.h}" fill="none" stroke="${cl}" stroke-width="${f(sw*(cl==='#111'?0.45:0.65))}" stroke-dasharray="${f(2.5*d.top.mm)} ${f(1.1*d.top.mm)}"/>`:'')+(pp.v?`<path d="${pp.v}" fill="none" stroke="${cl}" stroke-width="${f(sw)}" stroke-linecap="round"/>`:'');
let old='';steps.slice(0,steps.indexOf(st)).forEach(q=>{if(q[0]==='topk')old+=g(topLines(model,q[3]).cur,'#111');});
const u=topLines(model,st[3]),pts=topPts(u.segs),n0=nBefore();let gl='',t='';
pts.forEach((p,i)=>{const n=n0+i+1,A2=FR(p),A1=TP(p);gl+=L(A2,A1,AC,null,.8);t+=dot(A2,'#111')+dot(A1,HL)+lab(A2,n+'″','#111',5,-6)+lab(A1,n+'′',HL,6,14);});
o+=gl+`<g transform="translate(${X0} ${TOPY}) scale(${k0})">${old}${g(u.cur,HL)}</g>`+t;}
if(kind==='feat'){const pts=featPts(stepLines(model,st[3]).segs);const n0=nBefore();
const tick=(a,c)=>{const dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*4,ny=dx/l*4;return[a,c].map(q=>L([q[0]-nx,q[1]-ny],[q[0]+nx,q[1]+ny],AC,null,1.2)).join('');};
let g='',t='';
pts.forEach((p,i)=>{const n=n0+i+1,A2=FR(p),A1=TP(p),A3=LF(p),T0=TP([p[0],0,p[2]]),L0=LF([0,0,p[2]]);
g+=L(A2,A3,AC,null,.8);
if(Math.abs(p[1])>0.3)g+=L(T0,A1,AC,null,1.8)+L(L0,A3,AC,null,1.8)+tick(T0,A1)+tick(L0,A3);
t+=dot(A2,'#111')+dot(A1,'#111')+dot(A3,HL)+lab(A2,n+'″','#111',5,-6)+lab(A1,n+'′','#111',6,14)+lab(A3,n+'‴',HL,6,-6);});
o+=g+view+t;view='';}
o+=view;
if(kind==='sec'){const[[x1,za],[x2,zb]]=model.sec.p,Km=(FR([10,0,0])[0]-FR([0,0,0])[0])/10;o+=secMark(P('front',[x1,0,za],X0,Y0),P('front',[x2,0,zb],X0,Y0),Km,secL(model),HL);
const F=secFig(model,model.sec,Km*0.8),[bx0,by0,bx9,by9]=F.box,cx=X0+S+S*0.62-(bx0+bx9)/2,cy=TOPY+S*0.55-(by0+by9)/2;
o+=`<defs><pattern id="igStH" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(${secRot(model)})"><line x1="0" y1="0" x2="0" y2="6" stroke="#111" stroke-width=".7"/></pattern></defs>`
+`<text x="${f(cx+(bx0+bx9)/2)}" y="${f(cy+by0-12)}" class="igs-let" text-anchor="middle" style="font-size:24px">${secL(model)}–${secL(model)}</text><path transform="translate(${f(cx)} ${f(cy)})" d="${F.d}" fill="url(#igStH)" fill-rule="evenodd" stroke="#111" stroke-width="1.5"/>`;}
return`<svg class="igs-sheet igs-steps" viewBox="0 0 ${PW} ${f(PH)}" role="img" aria-label="Построение по шагам: ${st[1]}"><rect x="2" y="2" width="${PW-4}" height="${f(PH-4)}" fill="#fff" stroke="#111" stroke-width="1"/>${o}</svg>`;
}
function ig4Luka(host,o){const pic=host.querySelector('#igbPic');if(!pic||!window.LUKA)return;let T=null;
const P=()=>window.IG4S&&IG4S.player,st=()=>{try{if(!T&&P())T=P().steps();}catch(e){}return T&&T.steps||[];};
const api={ctx(){const k=P()?P().current():1,S=st(),x=S[k-1]||{},pts=x.points||[];
return{k,steps:S.length,st:{t:x.title||'',d:x.short||'',why:x.more||''},labels:pts.map(p=>p.front),nums:pts.map(p=>p.n),newCount:pts.length,nextT:(S[k]||{}).title||'',first:(S[0]||{}).title||'',intro:'',
mistakes:(()=>{try{const m=DZR.get('ig4').method||{};return[].concat(m.mistakes||[]).map(x=>typeof x==='string'?x:(x.t||x.d||'')).filter(Boolean);}catch(e){return[];}})(),
dz:o.luka.dz,v:o.luka.n,gstep:k,has3d:!!document.querySelector('.igx-tabs [data-t="3d"]'),src:o.luka.dz+':'+o.luka.n+':'+k};},
show(){const k=P()?P().current():1,x=st()[k-1]||{};try{P()&&P().highlight((x.points||[]).map(p=>p.n));}catch(e){}},
open3d(oo){const b=document.querySelector('.igx-tabs [data-t="3d"]');if(b)b.click();if(oo){let i=0;const w=()=>{if(window.IG3D&&IG3D.ready()){if(oo.view)IG3D.view(oo.view);if(oo.tour)IG3D.tour();}else if(i++<60)setTimeout(w,100);};setTimeout(w,120);}},
goGlobal(id,step){try{P()&&P().go(+step||1);}catch(e){}}};
const put=()=>{if(!pic.isConnected)return mo.disconnect();if(!pic.querySelector('.lk-b')&&pic.querySelector('svg')){pic.__lk=api;LUKA.attach(pic,api);}};
{const d=host.querySelector('#igbD'),m=host.querySelector('#ig4More');if(d)d.style.display='none';if(m)m.style.display='none';
if(d&&!host.querySelector('.igb-askw')){d.insertAdjacentHTML('afterend','<div class="igb-askw"><button class="pl-ask" type="button" aria-label="Мармелад: объясни этот шаг"><i aria-hidden="true">?</i>Объясни</button></div>');
host.querySelector('.igb-askw .pl-ask').addEventListener('click',e=>{e.stopPropagation();try{LUKA.explain(pic,api);}catch(err){console.error(err);}});}}
const mo=new MutationObserver(put);mo.observe(pic,{childList:true});put();}
function briefTxt(t){t=String(t||'').trim();if(t.length<=170)return t;const m=/^([\s\S]{60,260}?[.!?])\s+(?=[А-ЯЁA-Z0-9«(])/.exec(t);return m?m[1]:t.slice(0,240).replace(/\s+\S*$/,'')+'…';}
function buildBlock(host,model,o){
if(model&&model.outer&&model.kp&&window.IG4S){const r=IG4S.block(host,model,o);if(o.luka)try{ig4Luka(host,o);}catch(e){console.error(e);}return r;}
const nv=+(Object.keys(window.IG_VARS||{}).find(q=>IG_VARS[q]===model)||0),hw=nv&&window.IGS;
const ST=hw?buildSteps(model).flatMap(s=>s[0]==='sec'?IGS.secSteps(nv).map(q=>['secp',q.t,q.d,q.st]):[s]):buildSteps(model),N=ST.length;let k=1;
host.innerHTML=`
   <div class="igb-ctl"><button class="igb-b" id="igbPrev" aria-label="Назад">‹</button><div class="igb-t"><small id="igbN"></small><b id="igbTt"></b></div><button class="igb-b pri" id="igbNext" aria-label="Дальше">›</button></div>
   <div class="igb-nums" role="tablist">${Array.from({length:N},(_,i)=>`<button data-k="${i+1}" aria-label="Шаг ${i+1}"></button>`).join('')}</div>
   <div class="igb-pic" id="igbPic"></div>
   <p class="igb-d" id="igbD"${o.luka&&o.luka.dz?' hidden':''}></p>${o.luka&&o.luka.dz?'<div class="igb-askw"><button class="pl-ask" type="button" aria-label="Мармелад: объясни этот шаг"><i aria-hidden="true">?</i>Объясни</button></div>':''}`;
const pic=host.querySelector('#igbPic');
let busy=false;
const show=()=>{const kk=k,st=ST[kk-1];
host.querySelector('#igbN').textContent='Шаг '+kk+' из '+N;host.querySelector('#igbTt').textContent=st[1];host.querySelector('#igbD').textContent=o.luka?briefTxt(st[2]):st[2];
host.querySelectorAll('.igb-nums button').forEach(b=>{const n=+b.dataset.k;b.classList.toggle('on',n===kk);b.classList.toggle('done',n<kk);});
if(busy)return;busy=true;pic.classList.add('igx-ldh');
pic.insertAdjacentHTML('beforeend','<div class="igx-ld soft" role="status"><div class="igx-ld-c"><span class="igx-ld-sp" aria-hidden="true"></span><b>Строю шаг…</b></div></div>');
frame().then(()=>{busy=false;pic.classList.remove('igx-ldh');if(!pic.isConnected)return;paint(k);});};
const paint=kk=>{const st=ST[kk-1];
let svg='';try{svg=st[0]==='secp'?IGS.secFrame(nv,st[3]):st[0]==='sheet'&&hw?IGS.sheet(nv,'clean'):st[0]==='sheet'?sheetSVG(model,(o.tb||{}).name||o.title,(o.tb||{}).sub||'Построение изображений',(o.tb||{}).task||'Задание №2'):stepsSVG(model,st,ST);}catch(e){console.error(e);}
pic.innerHTML=svg||'<div class="igx-given-l">Не удалось построить на этом устройстве.</div>';
if(lukaApi){pic.__lk=lukaApi;if(window.LUKA)try{const O=LUKA._open(),was=!!(O&&O.paper===pic);LUKA.attach(pic,lukaApi);if(was)LUKA.explain(pic,lukaApi);}catch(e){console.error(e);}}};
let TS=null;const tsAt=kk=>{try{if(!TS)TS=tutorSteps(model,nv);}catch(e){TS=[];}return(TS[kk-1]||{}).points||[];};
const lukaApi=o.luka?{
ctx(){const st=ST[k-1]||[],pts=tsAt(k);let mistakes=[];
try{const L=o.luka;if(L.dz&&window.DZR){const d=DZR.get(L.dz),m=d&&d.method||{};mistakes=[].concat(m.mistakes||[]).map(x=>typeof x==='string'?x:(x.t||x.d||'')).filter(Boolean);}}catch(e){}
return{k,steps:N,st:{t:st[1]||'',d:st[2]||''},about:[model.why,model.note].filter(Boolean).join(' '),labels:pts.map(p=>p.n+'″'),nums:pts.map(p=>p.n),newCount:pts.length,nextT:k<N?((ST[k]||[])[1]||''):'',first:(ST[0]||[])[1]||'',intro:'',mistakes,
dz:o.luka.dz,v:o.luka.n,gstep:k,has3d:!!document.querySelector('.igx-tabs [data-t="3d"]'),src:o.luka.dz?(o.luka.dz+':'+o.luka.n+':'+k):('task:'+o.luka.task+':'+k)};},
show(){const nums=tsAt(k).map(p=>p.n);try{PLAYER_IG&&PLAYER_IG.highlight(nums);}catch(e){}const s=pic.querySelector('svg');if(s){s.classList.remove('lk-pulse');void s.getBoundingClientRect();s.classList.add('lk-pulse');setTimeout(()=>s.classList.remove('lk-pulse'),2600);}},
open3d(o){const b=document.querySelector('.igx-tabs [data-t="3d"]');if(b)b.click();
if(o){let i=0;const w=()=>{if(window.IG3D&&IG3D.ready()){if(o.view)IG3D.view(o.view);if(o.tour)IG3D.tour();}else if(i++<60)setTimeout(w,100);};setTimeout(w,120);}},
goGlobal(id,step){k=Math.max(1,Math.min(N,+step||1));show();}}:null;
host.querySelectorAll('.igb-nums button').forEach(b=>b.addEventListener('click',()=>{k=+b.dataset.k;show();}));
{const ab=host.querySelector('.igb-askw .pl-ask');if(ab)ab.addEventListener('click',e=>{e.stopPropagation();try{if(window.LUKA&&lukaApi)LUKA.explain(pic,lukaApi);}catch(err){console.error(err);}});}
host.querySelector('#igbPrev').addEventListener('click',()=>{k=Math.max(1,k-1);show();});
host.querySelector('#igbNext').addEventListener('click',()=>{k=Math.min(N,k+1);show();});
const hlNums=new Set(),hlPaint=()=>{const s=pic.querySelector('svg');if(!s)return;s.querySelectorAll('text').forEach(t=>{const m=/^(\d{1,3})[″′‴]$/.exec(String(t.textContent||'').trim());t.classList.toggle('tu-hl',!!m&&hlNums.has(+m[1]));});};
new MutationObserver(()=>{if(hlNums.size)hlPaint();}).observe(pic,{childList:true});
PLAYER_IG={model,host,go:kk=>{hlNums.clear();k=Math.max(1,Math.min(N,Math.round(+kk)||1));show();},current:()=>k,steps:()=>N,highlight:nums=>{hlNums.clear();(nums||[]).forEach(x=>hlNums.add(+x));hlPaint();}};
show();
}
let PLAYER_IG=null;
function mountUnfold(host,model,opt){opt=opt||{};
host.innerHTML=`<div class="igu-st" id="iguSt"><svg class="igu-back" id="iguB"></svg><svg class="igu-front" id="iguF"></svg></div>
   <div class="igu-ph" role="tablist">${['Деталь','Проекции','Без детали','Развернули','Чертёж'].map((t,i)=>`<button data-i="${i}" class="${i?'':'on'}">${t}</button>`).join('')}</div>
   <div class="igu-ctl"><button class="igu-play" id="iguPlay" aria-label="Показать">▶</button><input type="range" id="iguT" min="0" max="1000" value="0" aria-label="Ход развёртки"></div>
   <p class="igx-mcap" id="iguCap"></p>`;
const st=host.querySelector('#iguSt'),B=host.querySelector('#iguB'),Fr=host.querySelector('#iguF');
const M=mountViewer(st,model,{state:{res:1.25,cut:0,clear:1,yaw:0.68,pit:0.42,zoom:0.5},home:{yaw:0.68,pit:0.42,zoom:0.5}});if(!M){st.insertAdjacentHTML('afterbegin','<div class="igx-nogl">Не удалось запустить 3D на этом устройстве.</div>');return;}
st.appendChild(Fr);
const b=model.box,S=M.S,C=S.C,Rr=S.R,sc=Rr*1.62,g=Rr*0.32;
const X=b[1][0]+g,Y=b[1][1]+g,Z0=b[0][2]-g,xa=C[0]-sc/2,ya=C[1]-sc/2,zt=C[2]+sc/2;
const THK=2*Math.min(1.7,Math.max(1,630/(st.clientWidth||630))),thick=d=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(d.svg.replace(/stroke-width="([\d.]+)"/g,(m,v)=>'stroke-width="'+(+v*THK).toFixed(2)+'"'));
const IMG={};['front0','left0','top'].forEach(k=>{try{IMG[k]=thick(IG3.drawing(model,k,900));}catch(e){IMG[k]='';}});
const kp=opt.pt?[]:keyPts(model).filter(p=>p.y<0).sort((p,q)=>q.z-p.z||p.y-q.y);let A=opt.pt?opt.pt.p:kp.length?[kp[0].x,kp[0].y,kp[0].z]:[C[0],b[0][1],b[1][2]],NM=opt.pt?opt.pt.n:'A';
let T=0,axo=1,fi1=0,fi3=0,fade=0,cam0=null,proj=0,shown=0,ray=1,link=0,dr=0;
const m1=(p,f)=>{const d=Y-p[1];return[p[0],Y-d*Math.cos(f),Z0-d*Math.sin(f)];};
const m3=(p,f)=>{const d=Y-p[1];return[X+d*Math.sin(f),Y-d*Math.cos(f),p[2]];};
const cam=()=>{const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cp=Math.cos(S.pit),sp=Math.sin(S.pit),F=[sy*cp,cy*cp,-sp];
let R=[F[1]*1-F[2]*0,F[2]*0-F[0]*1,0];const l=Math.hypot(R[0],R[1])||1;R=[R[0]/l,R[1]/l,0];const U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];
const w=st.clientWidth,h=st.clientHeight,us=S.R*2.25/S.zoom*Math.max(1,h/w),Cc=[C[0]+(S.tx||0)*R[0]+(S.ty||0)*U[0],C[1]+(S.tx||0)*R[1]+(S.ty||0)*U[1],C[2]+(S.tx||0)*R[2]+(S.ty||0)*U[2]];
return{w,h,P:p=>{const d=[p[0]-Cc[0],p[1]-Cc[1],p[2]-Cc[2]];return[w/2+(d[0]*R[0]+d[1]*R[1]+d[2]*R[2])/us*h,h/2-(d[0]*U[0]+d[1]*U[1]+d[2]*U[2])/us*h];}};};
const f=v=>Math.round(v*10)/10;
function over(){if(!st.clientWidth||!st.clientHeight)return;const{w,h,P}=cam();[B,Fr].forEach(x=>x.setAttribute('viewBox',`0 0 ${w} ${h}`));
const poly=(ps,cl,op)=>`<polygon points="${ps.map(P).map(q=>f(q[0])+','+f(q[1])).join(' ')}" fill="${cl}" fill-opacity="${f(op*(.3+.7*axo))}" stroke="#8a7442" stroke-opacity="${f(.7*axo)}" stroke-width=".7"/>`;
const img=(url,O,Uv,Vv)=>{const o=P(O),u=P(Uv),v=P(Vv);return url&&shown>0.005?`<image href="${url}" opacity="${f(shown)}" width="1" height="1" preserveAspectRatio="none" style="mix-blend-mode:multiply" transform="matrix(${f(u[0]-o[0])} ${f(u[1]-o[1])} ${f(v[0]-o[0])} ${f(v[1]-o[1])} ${f(o[0])} ${f(o[1])})"/>`:'';};
const ln=(a,c,cl,wd,dash,op)=>{const p=P(a),q=P(c);return`<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${cl}" stroke-width="${wd}"${dash?` stroke-dasharray="${dash}"`:''}${op!=null?` stroke-opacity="${op}"`:''} stroke-linecap="round"/>`;};
const tx=(p,t,cl,dx,dy,cls)=>{const q=P(p);return`<text x="${f(q[0]+(dx||0))}" y="${f(q[1]+(dy||0))}" class="${cls||'igu-l'}" fill="${cl}">${t}</text>`;};
const dot=(p,cl)=>{const q=P(p);return`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#fff" stroke="${cl}" stroke-width="1.6"/>`;};
const P1=[[xa,ya,Z0],[X,ya,Z0],[X,Y,Z0],[xa,Y,Z0]].map(p=>m1(p,fi1)),P2=[[xa,Y,Z0],[X,Y,Z0],[X,Y,zt],[xa,Y,zt]],P3=[[X,ya,Z0],[X,Y,Z0],[X,Y,zt],[X,ya,zt]].map(p=>m3(p,fi3));
let o=poly(P1,'#cdb67f',.16)+poly(P2,'#cdb67f',.16)+poly(P3,'#cdb67f',.16);
o+=img(IMG.front0,[C[0]-sc/2,Y,C[2]+sc/2],[C[0]+sc/2,Y,C[2]+sc/2],[C[0]-sc/2,Y,C[2]-sc/2]);
o+=img(IMG.left0,m3([X,C[1]+sc/2,C[2]+sc/2],fi3),m3([X,C[1]-sc/2,C[2]+sc/2],fi3),m3([X,C[1]+sc/2,C[2]-sc/2],fi3));
o+=img(IMG.top,m1([C[0]-sc/2,C[1]+sc/2,Z0],fi1),m1([C[0]+sc/2,C[1]+sc/2,Z0],fi1),m1([C[0]-sc/2,C[1]-sc/2,Z0],fi1));
let ax='';const O=[X,Y,Z0],mv1=fi1>.01&&fi1<1.56,mv3=fi3>.01&&fi3<1.56;ax+=ln([xa,Y,Z0],O,mv1?'#9b2335':'#111',mv1?2.4:.7)+ln(O,[X,Y,zt],mv3?'#9b2335':'#111',mv3?2.4:.7)+ln(O,m1([X,ya,Z0],fi1),'#111',.7)+ln(O,m3([X,ya,Z0],fi3),'#111',.7);
ax+=tx([xa,Y,Z0],'x','#111',-12,4,'igu-ax')+tx([X,Y,zt],'z','#111',-4,-6,'igu-ax')+tx(m1([X,ya,Z0],fi1),'y','#111',6,10,'igu-ax')+tx(m3([X,ya,Z0],fi3),'y','#111',6,14,'igu-ax')+tx(O,'O','#111',5,15,'igu-ax');
if(axo>.01)o+=`<g opacity="${f(axo)}">${ax}</g>`;
if(axo>.01)o+=`<g opacity="${f(axo)}">`+tx(P2[0],'П₂','#7a6440',6,-8,'igu-pl')+tx(P3[0],'П₃','#7a6440',-26,-8,'igu-pl')+tx(P1[0],'П₁','#7a6440',6,-8,'igu-pl')+'</g>';
if(dr>.01){const z0=b[0][2],z1=b[1][2],r=Math.max(b[1][0],-b[0][0]),e=r+7,AX='10 3 2 3';
const cl=(a,c)=>ln(a,c,'#111',.7,AX),t1=(x,y)=>m1([x,y,Z0],fi1);
let a=cl([0,Y,z0-7],[0,Y,z1+7])+cl(m3([X,0,z0-7],fi3),m3([X,0,z1+7],fi3))+cl(t1(-e,0),t1(e,0))+cl(t1(0,-e),t1(0,e));
const done={c:{},x:{},y:{}};
holeAxes(model).forEach(h=>{const R=Math.hypot(h.x,h.y),ux=h.x/R,uy=h.y/R,d=h.r+3;
if(!done.c[R.toFixed(1)]){done.c[R.toFixed(1)]=1;const n=72,pts=[];for(let i=0;i<=n;i++){const t=i/n*2*Math.PI;pts.push(P(t1(R*Math.cos(t),R*Math.sin(t))));}
a+=`<polyline points="${pts.map(q=>f(q[0])+','+f(q[1])).join(' ')}" fill="none" stroke="#111" stroke-width=".7" stroke-dasharray="${AX}"/>`;}
a+=cl(t1(h.x-ux*d,h.y-uy*d),t1(h.x+ux*d,h.y+uy*d))+cl(t1(h.x+uy*d,h.y-ux*d),t1(h.x-uy*d,h.y+ux*d));
const kx=h.x.toFixed(1);if(!done.x[kx]){done.x[kx]=1;a+=cl([h.x,Y,h.z0-4],[h.x,Y,h.z1+4]);}
const ky=h.y.toFixed(1);if(!done.y[ky]){done.y[ky]=1;a+=cl(m3([X,h.y,h.z0-4],fi3),m3([X,h.y,h.z1+4],fi3));}});
o+=`<g opacity="${f(dr)}">${a}</g>`;}
B.innerHTML=o;
const A2=[A[0],Y,A[2]],A3=m3([X,A[1],A[2]],fi3),A1=m1([A[0],A[1],Z0],fi1);
let q='';
if(ray>0){const op=ray,L=(a,c)=>[a[0]+(c[0]-a[0])*proj,a[1]+(c[1]-a[1])*proj,a[2]+(c[2]-a[2])*proj];q+=`<g opacity="${f(op)}">`+ln(A,L(A,A2),'#4f86c6',1,'5 4')+ln(A,L(A,[X,A[1],A[2]]),'#4f86c6',1,'5 4')+ln(A,L(A,[A[0],A[1],Z0]),'#4f86c6',1,'5 4')+`<circle cx="${f(P(A)[0])}" cy="${f(P(A)[1])}" r="4" fill="#9b2335"/>`+tx(A,NM,'#9b2335',7,-6,'igu-pt')+'</g>';}
if(link>0&&dr<.99){const op=Math.min(1,link)*(1-dr),y1=[A[0],Y,Z0],y3=[X,Y,A[2]];
const tk=(a,c)=>{const p=P(a),r=P(c),dx=r[0]-p[0],dy=r[1]-p[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*5,ny=dx/l*5;return[p,r].map(z=>`<line x1="${f(z[0]-nx)}" y1="${f(z[1]-ny)}" x2="${f(z[0]+nx)}" y2="${f(z[1]+ny)}" stroke="#4f86c6" stroke-width="1.2"/>`).join('');};
q+=`<g opacity="${f(op)}">`+ln(A2,A1,'#9dbbe0',.7)+ln(A2,A3,'#9dbbe0',.7)+ln(y1,A1,'#4f86c6',1.8)+ln(y3,A3,'#4f86c6',1.8)+tk(y1,A1)+tk(y3,A3)+tx(m1([A[0],(Y+A[1])/2,Z0],fi1),'y','#2f5f9e',-14,4,'igu-pt')+tx([X+(Y-A[1])/2,Y,A[2]],'y','#2f5f9e',-4,-8,'igu-pt')+'</g>';}
const dop=Math.max(0,(proj-.8)/.2)*(1-dr);if(dop>0.01)q+=`<g opacity="${f(dop)}">`+dot(A2,'#9b2335')+dot(A1,'#9b2335')+dot(A3,'#9b2335')+tx(A2,NM+'″','#9b2335',6,-6,'igu-pt')+tx(A1,NM+'′','#9b2335',6,14,'igu-pt')+tx(A3,NM+'‴','#9b2335',6,-6,'igu-pt')+'</g>';
Fr.innerHTML=q;}
const od=M.v.draw;M.v.draw=sc2=>{if(fade<0.99)od(sc2);over();};
const CAPf=()=>{const a=NM;return['Деталь стоит в углу трёх плоскостей проекций: П₂ — сзади, П₁ — снизу, П₃ — справа. Берём точку '+a+'.',
'Проецируем: лучи из '+a+' перпендикулярны плоскостям. На П₂ получается главный вид, на П₃ — вид слева, на П₁ — вид сверху. Каждая проекция помнит две координаты из трёх: '+a+'″ — x и z, '+a+'′ — x и y, '+a+'‴ — y и z.','Убираем деталь — на плоскостях остались только её изображения.',
'Разворачиваем: П₁ — вниз вокруг оси x, П₃ — вправо вокруг оси z (оси поворота выделены красным). '+a+'″ и '+a+'′ встали на одну вертикаль (общая x), '+a+'″ и '+a+'‴ — на одну горизонталь (общая z); глубина y одинакова на виде сверху и на виде слева — её и отмеряют.',
'Чертёж, как на листе: вид сверху — под главным видом, вид слева — справа от него. Осей проекций, плоскостей и точки '+a+' на листе нет — только виды и осевые линии (штрихпунктир).'];};
const cap=host.querySelector('#iguCap'),rg=host.querySelector('#iguT'),pb=host.querySelector('#iguPlay');
const ease=x=>x<=0?0:x>=1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,win=(t,a,b)=>ease((t-a)/(b-a));
function setT(t){T=t;proj=win(t,.04,.2);shown=win(t,.1,.22);fade=win(t,.24,.38);ray=1-win(t,.3,.4);link=win(t,.7,.78);axo=1-win(t,.84,.95);dr=win(t,.86,.98);
fi1=win(t,.4,.68)*Math.PI/2;fi3=win(t,.48,.76)*Math.PI/2;M.cv.style.opacity=String(1-fade);
const k=win(t,.36,.9);
if(k>0){if(!cam0)cam0={yaw:S.yaw,pit:S.pit,zoom:S.zoom,tx:S.tx||0,ty:S.ty||0};
const wid=(X+(Y-ya))-xa,hgt=zt-(Z0-(Y-ya)),cw=st.clientWidth,ch=st.clientHeight;
const zf=S.R*2.25*Math.max(1,ch/cw)/(1.1*Math.max(hgt,wid*ch/cw)),cx=(xa+X+(Y-ya))/2,cz=(zt+Z0-(Y-ya))/2;
let dy=0-cam0.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
S.yaw=cam0.yaw+dy*k;S.pit=cam0.pit*(1-k)+1e-4*k;S.zoom=cam0.zoom+(zf-cam0.zoom)*k;S.tx=cam0.tx+(cx-C[0]-cam0.tx)*k;S.ty=cam0.ty+(cz-C[2]-cam0.ty)*k;}
else if(cam0){Object.assign(S,cam0);cam0=null;}
const ph=t<.04?0:t<.3?1:t<.42?2:t<.83?3:4;host.querySelectorAll('.igu-ph button').forEach(x=>x.classList.toggle('on',+x.dataset.i===ph));cap.textContent=CAPf()[ph];
rg.value=Math.round(t*1000);M.v.draw(fade>.5?0.6:1.25);}
let anim=0;const go=(to,ms)=>{cancelAnimationFrame(anim);const t0=T,s0=performance.now(),D=ms||Math.max(800,Math.abs(to-t0)*17000);
const stp=now=>{const u=Math.min(1,(now-s0)/D);setT(t0+(to-t0)*u);if(u<1)anim=requestAnimationFrame(stp);else pb.textContent=T>=1?'↺':'▶';};pb.textContent='❚❚';anim=requestAnimationFrame(stp);};
pb.addEventListener('click',()=>{if(pb.textContent==='❚❚'){cancelAnimationFrame(anim);pb.textContent='▶';return;}go(T>=1?0:1);});
host.querySelectorAll('.igu-ph button').forEach(x=>x.addEventListener('click',()=>go([0,.21,.4,.8,1][+x.dataset.i])));
rg.addEventListener('input',()=>{cancelAnimationFrame(anim);pb.textContent='▶';setT(rg.value/1000);});
if(window.ResizeObserver)new ResizeObserver(()=>over()).observe(st);
setTimeout(()=>setT(0),60);
return{setPt(p,n){A=p;NM=n;setT(T);},go};
}
function solQueue(v,n,o){const sp=igSpec(n),nv=parseInt(String(o.title).replace(/\D/g,''),10),hw=window.IG_VARS&&IG_VARS[nv]===n,D=(k,b)=>['dw',()=>IG3.drawing(n,k,900,0,b||0)];
const Q=[D('front0'),D('top'),D(sp.fk,sp.xb),D(sp.lk,sp.yb),D('left0'),['kp',()=>keyPts(n)]];
try{IG3.features(n).forEach((f,i)=>Q.push(['st',()=>stepLines(n,i)]));}catch(e){}
if(hw)Q.push(['sh',()=>nv===5&&window.IGL?IGL.sheet('clean'):IGS.sheet(nv,'clean')],['sh',()=>nv===5&&window.IGL?IGL.sheet('draft'):IGS.sheet(nv,'draft')]);
return{left:gs=>Q.filter(q=>gs.includes(q[0])).length,
async need(gs,step,alive){for(const q of Q.filter(q=>gs.includes(q[0]))){await frame();if(alive&&!alive())return;const k=Q.indexOf(q);if(k<0)continue;Q.splice(k,1);try{q[1]();}catch(e){}step&&step();}}};}
const frame=()=>new Promise(r=>{let done=false;const go=()=>{if(done)return;done=true;setTimeout(r,0);};requestAnimationFrame(go);setTimeout(go,100);});
function loading(host,title,sub){const el=document.createElement('div');el.className='igx-ld';el.setAttribute('role','status');
el.innerHTML=`<div class="igx-ld-c"><span class="igx-ld-sp" aria-hidden="true"></span><b>${title}</b><small>${sub||'Подожди пару секунд — откроется само'}</small><span class="igx-ld-bar" aria-hidden="true"><i></i></span></div>`;
host.classList.add('igx-ldh');host.appendChild(el);const bar=el.querySelector('i');
return{p(k,N){bar.style.transform='scaleX('+Math.max(.04,Math.min(1,k/N)).toFixed(3)+')';},
done(){host.classList.remove('igx-ldh');el.classList.add('out');setTimeout(()=>el.remove(),260);}};}
function partPage(v,o){
const n=o.model;
v.innerHTML=pageHTML({crumbs:o.crumbs,next:null,noBottom:true,cls:'igx',body:`
   ${o.head||`<a class="igx-back" href="${o.back[0]}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${o.back[1]}</a>
   <div class="igx-vh"><h1>${o.title}</h1>${o.star||''}</div>`}${o.beta!=null?o.beta:IGBETA()}
   ${o.direct?'':`<section class="igx-task"><div class="igx-task-t"><span class="igx-k">Задание${o.fig?' · '+o.fig:''}</span><p>${o.q||''}</p></div>
    <div class="igx-given" id="igGiven">${o.img?`<div class="igx-dwg igx-orig"><img src="${o.img}" alt="Чертёж задания" decoding="async"></div>`:'<div class="igx-given-l">Строю данные изображения…</div>'}</div></section>`}
   ${o.learn&&!o.direct?`<a class="igx-xl" href="${H('ig','learn')}"><b>Как это строится?</b> Разбор по шагам: вид слева, разрезы, сечение А–А →</a><a class="igx-xl igp-go" href="${H('ig','points')}"><b>Защита листа:</b> как найти две недостающие проекции точки →</a>`:''}
   ${o.direct?'':'<div class="igx-reveal"><button class="igx-sol-btn" id="igShow"><span>Показать разбор</span><small>по шагам, в 3D и готовый лист</small></button></div>'}
   <div id="igSol"${o.direct?' class="igx-steps-only"':' hidden'}>
    <div class="igx-tabs${o.luka?' lk-tabs':''}" role="tablist"><button role="tab" data-t="3d" class="on" aria-selected="true">3D</button><button role="tab" data-t="unf" aria-selected="false">Развёртка</button><button role="tab" data-t="steps" aria-selected="false">По шагам</button><button role="tab" data-t="sheet" aria-selected="false">Лист</button></div>
    <section class="igb" data-p="steps" id="igBuild" aria-label="Построение по шагам" hidden></section>
    <section data-p="unf" id="igUnf" hidden></section>
    <section data-p="3d">
     <div class="igx-modes" role="tablist" aria-label="Режим">${[['cut','Разрез'],['part','Деталь']].concat(n.sec?[['sec','Сечение '+secL(n)+'–'+secL(n)]]:[]).map((m,i)=>`<button role="tab" data-m="${m[0]}" class="${i===0?'on':''}" aria-selected="${i===0}">${m[1]}</button>`).join('')}</div>
     <div class="igx-stage" id="igStage">${hasGL?'':'<div class="igx-nogl">Браузер не поддерживает WebGL — 3D недоступно. Попробуй Chrome или Safari.</div>'}<button type="button" class="igx-spb on" id="igSpBtn" aria-pressed="true" title="Точка A в пространстве и её проекции">Точка A</button><div class="igx-hint">тяни — вращать · двумя пальцами — зум</div></div>
     <p class="igx-mcap" id="igMcap"></p>
    </section>
    <section data-p="sheet" hidden><div class="igx-dwg igx-sheetbox" id="igSheetBox"></div><p class="igx-mcap" id="igSheetCap"></p></section>
    ${o.direct?'':o.bottom||''}</div>`});
const st0=$(v,'#igStar');if(st0)st0.addEventListener('click',()=>{const on=!st0.classList.contains('on');try{if(on)localStorage.setItem('nch2_igvar',String(parseInt(o.title.replace(/\D/g,''),10)));else localStorage.removeItem('nch2_igvar');}catch(e){}
st0.classList.toggle('on',on);st0.setAttribute('aria-pressed',on);st0.textContent=on?'★ Мой вариант':'☆ Мой вариант';try{FX.buzz&&FX.buzz(6);}catch(e){}});
if(!o.img&&!o.direct)setTimeout(()=>{const g=$(v,'#igGiven');if(!g||!g.isConnected)return;let svg='';try{svg=hasGL?sheetSVG(n,'','','','given'):'';}catch(e){console.error(e);}
g.innerHTML=svg?`<div class="igx-dwg">${svg}</div>`:'<div class="igx-given-l">Изображения не построились на этом устройстве.</div>';},30);
const KEY='igsol:'+location.hash,show=()=>{$(v,'#igSol').hidden=false;const rv=$(v,'.igx-reveal');if(rv)rv.hidden=true;try{sessionStorage.setItem(KEY,'1');}catch(e){}startSol();};
if(!o.direct)$(v,'#igShow').addEventListener('click',()=>{show();setTimeout(()=>{const t=$(v,'.igx-tabs');t&&t.scrollIntoView({behavior:'smooth',block:'start'});},60);});
const CAP={cut:'Четверть детали вырезана — видно, что внутри. Штриховка — там, где прошла секущая плоскость.',part:'Деталь целиком.',
sec:'Наклонная секущая плоскость срезала деталь. Заштрихованная фигура — то самое сечение, которое строится на листе.'};
let started=false,M=null,sheetDone=false,unfDone=false,stepsDone=false;
function tab(t){v.querySelectorAll('.igx-tabs button').forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
v.querySelectorAll('#igSol [data-p]').forEach(x=>x.hidden=x.dataset.p!==t);
if(t==='3d')start3d();if(t==='sheet')startSheet();if(t==='unf'&&!unfDone){unfDone=true;later($(v,'#igUnf'),'Готовлю развёртку',['dw'],()=>mountUnfold($(v,'#igUnf'),n));}if(t==='steps'&&!stepsDone){stepsDone=true;later($(v,'#igBuild'),'Готовлю построение по шагам',['dw','st'],()=>buildBlock($(v,'#igBuild'),n,o));}try{sessionStorage.setItem(KEY+':t',t);}catch(e){}}
v.querySelectorAll('.igx-tabs button').forEach(b=>b.addEventListener('click',()=>{tab(b.dataset.t);try{FX.buzz&&FX.buzz(6);}catch(e){}}));
function later(host,title,gs,f){const L=loading(host,title,'Считаю чертежи видов — на телефоне это может занять до полминуты. Откроется само'),N=PW.left(gs)+1;let k=0;L.p(0,N);
const alive=()=>host.isConnected;
PW.need(gs,()=>L.p(++k,N),alive).then(frame).then(()=>{if(!alive())return;try{f();}catch(e){console.error(e);}L.p(N,N);return frame();}).then(()=>L.done());}
function startSheet(){if(sheetDone)return;sheetDone=true;later($(v,'#igSheetBox').parentNode,'Готовлю лист',['dw','sh'],sheetNow);}
function sheetNow(){
const nv=parseInt(String(o.title).replace(/\D/g,''),10),box=$(v,'#igSheetBox'),sp=igSpec(n),tt={half:'половина вида и половина разреза',view:'вид, невидимый контур — штриховыми',full:'полный разрез'};
const CAP={clean:'Чистовик. Главный вид — '+tt[sp.F]+'; вид слева — '+tt[sp.L]+'; вид сверху'+(n.hz?(sp.H==='full'?' — полный горизонтальный разрез':' — половина вида и половина горизонтального разреза'+(sp.H==='halfD'?' (разрез снизу: справа от вертикальной оси нельзя)':'')):'')+'. Размеры — из задания.',
draft:'Черновик. Те же изображения и сечение '+secL(n)+'–'+secL(n)+' в натуральную величину: оно стоит по направлению стрелок, точки переносятся перпендикулярно следу. Точка n″ на следе → n′ на виде сверху (линия связи) → n₁ в сечении (глубина та же, что на виде сверху).'};
const own=o.sheet,hw=!own&&window.IG_VARS&&IG_VARS[nv]===n,make=m=>{try{return own?own(m):hw&&nv===5&&window.IGL?IGL.sheet(m):hw&&window.IGS?IGS.sheet(nv,m):m==='clean'?sheetSVG(n,(o.tb||{}).name||o.title,(o.tb||{}).sub||'Построение изображений',(o.tb||{}).task||'Задание №2'):'';}catch(e){console.error(e);return'';}};
const rdw=document.createElement('div');rdw.className='rd-bar';rdw.innerHTML='<button class="rd-b" id="igRd" aria-pressed="false"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V5a2 2 0 0 1 4 0v5"/><path d="M13 10V8a2 2 0 0 1 4 0v4"/><path d="M17 12a2 2 0 0 1 4 0v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L4 15a2 2 0 0 1 3.4-2L9 15"/></svg>Читаю чертёж</button><span class="rd-hint">нажми на линию — увидишь её на всех видах</span><div class="rd-cap" id="igRdCap" aria-live="polite"></div>';
box.parentNode.insertBefore(rdw,box);const RD=window.IGREAD?IGREAD.attach(box,n,$(v,'#igRdCap')):null;
$(v,'#igRd').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.classList.toggle('on',on);RD&&RD.set(on);try{TRACK&&TRACK('ig_read',{on:on?1:0});}catch(e2){}});
const pick=m=>{const s2=make(m);box.innerHTML=s2||'<div class="igx-given-l">Лист не построился на этом устройстве.</div>';RD&&RD.refresh();
v.querySelectorAll('#igSheetSw button').forEach(x=>{const on=x.dataset.s===m;x.classList.toggle('on',on);x.setAttribute('aria-selected',on);});$(v,'#igSheetCap').textContent=CAP[m];};
if(!hw&&!own){pick('clean');$(v,'#igSheetCap').textContent=CAP.clean.replace(/ Размеры — из задания\./,'');return;}
box.insertAdjacentHTML('beforebegin','<div class="igx-modes" id="igSheetSw" role="tablist" aria-label="Лист"><button role="tab" data-s="clean">Чистовик</button><button role="tab" data-s="draft">Черновик</button></div>');
v.querySelectorAll('#igSheetSw button').forEach(x=>x.addEventListener('click',()=>{pick(x.dataset.s);try{FX.buzz&&FX.buzz(6);}catch(e){}}));
pick('clean');}
const PW=solQueue(v,n,o);
function spaceOverlay(st,M,model){
const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('class','igx-sp');svg.setAttribute('aria-hidden','true');st.appendChild(svg);
const b=model.box,S=M.S,C=S.C,g=S.R*0.22,X=b[1][0]+g,Y=b[1][1]+g,Z0=b[0][2]-g,xa=b[0][0]-g,ya=b[0][1]-g,zt=b[1][2]+g;
const kp=keyPts(model).filter(p=>p.y<0).sort((p,q)=>q.z-p.z||p.y-q.y),A=kp.length?[kp[0].x,kp[0].y,kp[0].z]:[C[0],b[0][1],b[1][2]];
const A2=[A[0],Y,A[2]],A1=[A[0],A[1],Z0],A3=[X,A[1],A[2]];
let on=true;const f=v=>Math.round(v*10)/10;
function cam(){const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cp=Math.cos(S.pit),sp=Math.sin(S.pit),F=[sy*cp,cy*cp,-sp];
let R=[F[1],-F[0],0];const l=Math.hypot(R[0],R[1])||1;R=[R[0]/l,R[1]/l,0];const U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];
const w=st.clientWidth,h=st.clientHeight,us=S.R*2.25/S.zoom*Math.max(1,h/w),tx=S.tx||0,ty=S.ty||0,Cc=[C[0]+tx*R[0]+ty*U[0],C[1]+tx*R[1]+ty*U[1],C[2]+tx*R[2]+ty*U[2]];
return{w,h,P:p=>{const d=[p[0]-Cc[0],p[1]-Cc[1],p[2]-Cc[2]];return[w/2+(d[0]*R[0]+d[1]*R[1]+d[2]*R[2])/us*h,h/2-(d[0]*U[0]+d[1]*U[1]+d[2]*U[2])/us*h];}};}
function paint(){if(!on||!st.clientWidth||!st.clientHeight){svg.innerHTML='';return;}const{w,h,P}=cam();svg.setAttribute('viewBox','0 0 '+w+' '+h);
const poly=ps=>`<polygon points="${ps.map(P).map(q=>f(q[0])+','+f(q[1])).join(' ')}" fill="#cdb67f" fill-opacity=".10" stroke="#8a7442" stroke-opacity=".28" stroke-width="1"/>`;
const ln=(a,c,cl,wd,dash)=>{const p=P(a),q=P(c);return`<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${cl}" stroke-width="${wd}"${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="round"/>`;};
const dot=(p,cl,hol)=>{const q=P(p);return`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${hol?3:4}" fill="${hol?'#fff':cl}" stroke="${cl}" stroke-width="1.6"/>`;};
const tx=(p,t,dx,dy)=>{const q=P(p);return`<text x="${f(q[0]+dx)}" y="${f(q[1]+dy)}" class="igu-pt" fill="#9b2335">${t}</text>`;};
let o=poly([[xa,Y,Z0],[X,Y,Z0],[X,Y,zt],[xa,Y,zt]])+poly([[xa,ya,Z0],[X,ya,Z0],[X,Y,Z0],[xa,Y,Z0]])+poly([[X,ya,Z0],[X,Y,Z0],[X,Y,zt],[X,ya,zt]]);
o+=ln(A,A2,'#4f86c6',1.2,'5 4')+ln(A,A1,'#4f86c6',1.2,'5 4')+ln(A,A3,'#4f86c6',1.2,'5 4');
o+=dot(A2,'#9b2335',1)+dot(A1,'#9b2335',1)+dot(A3,'#9b2335',1)+dot(A,'#9b2335')+tx(A,'A',7,-6)+tx(A2,'A″',6,-6)+tx(A1,'A′',6,14)+tx(A3,'A‴',6,-6);
svg.innerHTML=o;}
const od=M.v.draw;M.v.draw=sc=>{od(sc);paint();};
if(window.ResizeObserver)new ResizeObserver(paint).observe(st);
paint();
return{set(v){on=v;paint();},get on(){return on;}};
}
let m3=false;
function start3d(){if(m3||!hasGL)return;m3=true;const st=$(v,'#igStage'),L=loading(st,'Собираю 3D-модель');L.p(0,3);
const go=f=>()=>{if(!st.isConnected)return Promise.reject(0);try{f();}catch(e){console.error(e);}return frame();};
frame().then(go(()=>{IG3.prep(n);L.p(1,3);})).then(go(()=>{IG3.prep(n,'lines');L.p(2,3);}))
.then(go(()=>mount3d(st)))
.then(()=>{L.p(3,3);return frame();}).then(()=>L.done(),()=>{});}
function mount3d(st){
M=mountViewer(st,n,{state:{cut:1},onTouch:()=>{const h=$(v,'.igx-hint');if(h)h.style.opacity=0;}});
if(!M){st.insertAdjacentHTML('afterbegin','<div class="igx-nogl">Не удалось запустить 3D на этом устройстве.</div>');return;}
$(v,'#igMcap').textContent=CAP.cut;
{const VW={home:{yaw:-0.62,pit:0.42,zoom:1},front:{yaw:0,pit:1e-4,zoom:1},left:{yaw:Math.PI/2,pit:1e-4,zoom:1},top:{yaw:0,pit:Math.PI/2-1e-3,zoom:1}},MM=M;
window.IG3D={ready:()=>!!(MM&&MM.cv&&MM.cv.isConnected),
view(nm){const T=typeof nm==='object'?nm:VW[nm];if(!T||!MM.cv.isConnected)return false;MM.to(T,700);IG3D._v=typeof nm==='string'?nm:'custom';return true;},
tour(){const A={yaw:MM.S.yaw,pit:MM.S.pit,zoom:MM.S.zoom};MM.to({yaw:A.yaw+1.2,pit:A.pit},900);setTimeout(()=>{if(MM.cv.isConnected)MM.to(A,900);},950);IG3D._t=(IG3D._t||0)+1;return true;},
state:()=>MM.cv.isConnected?{open:true,yaw:MM.S.yaw,pit:MM.S.pit,zoom:MM.S.zoom,view:IG3D._v||'home',toured:IG3D._t||0}:{open:false},
objects(){const L=[{id:'sf:detail',type:'surface',name:'деталь',step:0,text:'Деталь задания в 3D: крути, чтобы увидеть форму.'}];
if(n.sec)L.push({id:'pl:cut',type:'plane',name:'секущая плоскость',step:0,kind:'fp',text:'Секущая плоскость разреза: она ⟂ π₂ — спереди видна линией, по ней деталь мысленно разрезают.'});return L;},
show(id){const o=IG3D.objects().find(x=>x.id===id||x.name===id);if(!o)return null;if(o.type==='plane'){const b=v.querySelector('.igx-modes [data-m="sec"]');if(b)b.click();}else IG3D.view('home');return o;}};}
try{const sp=spaceOverlay(st,M,n),tb=$(v,'#igSpBtn');if(tb)tb.addEventListener('click',()=>{const on=!sp.on;sp.set(on);tb.setAttribute('aria-pressed',on);tb.classList.toggle('on',on);});}catch(e){console.error(e);}
const SP=n.sec?(()=>{const[[x1,z1],[x2,z2]]=n.sec.p,t=Math.atan2(z2-z1,x2-x1),nx=-Math.sin(t),nz=Math.cos(t);return{pl:[nx,0,nz,nx*x1+nz*z1],t};})():null;
v.querySelectorAll('.igx-modes button').forEach(b=>b.addEventListener('click',()=>{const m=b.dataset.m;
v.querySelectorAll('.igx-modes button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b);});
M.S.res=1;M.S.cut={cut:1,part:0,sec:4}[m];M.S.pl=m==='sec'?SP.pl:[0,0,1,0];$(v,'#igMcap').textContent=CAP[m];
if(m==='sec')M.to({yaw:Math.PI/2-0.55,pit:Math.PI/2-SP.t-0.12,zoom:1});
else M.to({yaw:-0.62,pit:0.42,zoom:1});
try{FX.buzz&&FX.buzz(6);}catch(e){}}));}
function startSol(){if(started)return;started=true;if(o.direct){tab('steps');return;}let t0=o.luka?'steps':'3d';try{t0=sessionStorage.getItem(KEY+':t')||t0;}catch(e){}if(o.luka&&!/^(steps|3d)$/.test(t0))t0='steps';tab(t0);}
try{if(o.direct||sessionStorage.getItem(KEY))show();}catch(e){if(o.direct)show();}
NEXT=null;return o.docTitle;
}
let POPC=null;
function pop(o){popClose(true);
const w=document.createElement('div');w.className='igpop';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',o.title);
w.innerHTML=`<div class="igpop-bg"></div><div class="igpop-c"><button type="button" class="igpop-x" aria-label="Закрыть">×</button>
    <div class="igpop-st"></div>
    <div class="igpop-t"><b>${o.title}</b>${o.sub?`<span>${o.sub}</span>`:''}</div>
    <div class="igpop-a"><a class="btn pri lg igpop-go" href="${o.sol}">Посмотреть разбор</a>${o.prep?`<a class="btn lg igpop-prep" href="${o.prep}">Пройти подготовку</a>`:''}</div></div>`;
document.body.appendChild(w);requestAnimationFrame(()=>w.classList.add('on'));
const C={w,raf:0,M:null,dead:false};POPC=C;
w.querySelector('.igpop-bg').addEventListener('click',()=>popClose());
w.querySelector('.igpop-x').addEventListener('click',()=>popClose());
w.querySelectorAll('.igpop-a a').forEach(x=>x.addEventListener('click',()=>popClose(true)));
const st=w.querySelector('.igpop-st'),md=o.model;
if(!hasGL){st.innerHTML='<div class="igx-nogl">3D недоступно в этом браузере.</div>';return;}
const L=loading(st,'Собираю 3D-модель');L.p(0,3);
const go=f=>()=>{if(C.dead)return Promise.reject(0);try{f();}catch(e){console.error(e);}return frame();};
frame().then(go(()=>{IG3.prep(md);L.p(1,3);})).then(go(()=>{IG3.prep(md,'lines');L.p(2,3);}))
.then(go(()=>{let touched=false;C.M=mountViewer(st,md,{state:{cut:0},onTouch:()=>{touched=true;}});if(!C.M)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;let last=performance.now();
const spin=now=>{if(C.dead)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!touched&&!RM){C.M.S.yaw+=dt*.55;C.M.draw();}C.raf=requestAnimationFrame(spin);};
C.raf=requestAnimationFrame(spin);}))
.then(()=>{L.p(3,3);return frame();}).then(()=>L.done(),()=>{});
try{FX.buzz('light');}catch(e){}
}
function popClose(now){const C=POPC;if(!C)return;POPC=null;C.dead=true;cancelAnimationFrame(C.raf);
try{const cv=C.w.querySelector('canvas');const gl=cv&&(cv.getContext('webgl2')||cv.getContext('webgl'));const x=gl&&gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();}catch(e){}
if(now)C.w.remove();else{C.w.classList.remove('on');setTimeout(()=>C.w.remove(),220);}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&POPC)popClose();});
window.addEventListener('hashchange',()=>{if(POPC)popClose(true);});
document.addEventListener('click',e=>{if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey)return;
const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.closest('.igpop'))return;
const h=a.getAttribute('href')||'';
let m=/^#\/ig\/wb\/(\d+)$/.exec(h);
if(m){if(a.classList.contains('rg-c')&&!a.classList.contains('front'))return;const t=(window.IG_WB||[]).find(x=>x.n===+m[1]);if(!t)return;
e.preventDefault();pop({model:t,title:'Задание '+t.n,sub:t.title,sol:h});return;}
m=/^#\/(ig\d)\/(\d+)$/.exec(h);
if(m)return;
if(m&&a.hasAttribute('data-mklsol')){const d=window.DZR&&DZR.get(m[1]);let md=null;try{md=d&&d.part&&d.part(+m[2]);}catch(_){}if(!md)return;
e.preventDefault();pop({model:md,title:'Вариант '+m[2],sub:d.label+(md.title?' · '+md.title:''),sol:h});}
});
function wbList(v){
const COL='bacdfegih';
nbRing(v,{id:'ig',subj:'Инж. графика',open:'Задание',items:IG_WB.map((t,i)=>({n:t.n,href:H('ig','wb',t.n),col:COL[i%COL.length],sub:'рис. '+t.fig,sec:t.title,aria:'Задание '+t.n+'. '+t.title}))});
return'Тетрадь · '+SUBJ.ig.name;
}
function wbItem(v,n){
const i=IG_WB.findIndex(t=>t.n===n);if(i<0){setTimeout(()=>redir(H('ig','wb')),0);return'Тетрадь';}
const t=IG_WB[i],L=IG_WB.length;
return partPage(v,{model:t,direct:true,crumbs:null,title:'Задание '+t.n+'. '+t.title,
back:[H('ig','wb'),'Все задания'],docTitle:'Задание '+t.n+' · Тетрадь · '+SUBJ.ig.name,
tb:{name:'Задание '+t.n,sub:t.title,task:'Тетрадь, р. 5'},
q:t.q,fig:'рис. '+t.fig+', стр. '+t.page,luka:{task:'ig'+t.n},
bottom:`<div class="igx-why"><b>Как получается ответ.</b> ${t.why}</div>`,
note:''});
}
const TH=[
{id:'eskd',t:'ЕСКД',b:`<p><b>ЕСКД</b> — Единая система конструкторской документации: комплекс государственных стандартов с общими правилами разработки, оформления и обращения чертежей и других конструкторских документов. Стандарты разбиты на 10 классификационных групп (0–9).</p>
   <p>Обозначение стандарта читается так: <b>ГОСТ 2.303–68</b> — «2» — комплекс ЕСКД, «3» — группа (общие правила выполнения чертежей), «03» — номер стандарта в группе, «68» — год утверждения.</p>`},
{id:'format',t:'Форматы',b:`<p>Формат — размер листа по внешней рамке (ГОСТ 2.301). Основной ряд получают делением листа А0 площадью 1 м² пополам; стороны всех форматов относятся как 1 : √2.</p>
   <table class="igx-t"><tr><th>Формат</th><th>Размеры, мм</th></tr><tr><td>А0</td><td>841 × 1189</td></tr><tr><td>А1</td><td>594 × 841</td></tr><tr><td>А2</td><td>420 × 594</td></tr><tr><td>А3</td><td>297 × 420</td></tr><tr><td>А4</td><td>210 × 297</td></tr></table>
   <p>Рамка поля чертежа: слева 20 мм (для подшивки), с остальных сторон 5 мм. Основная надпись — в правом нижнем углу; на А4 — только вдоль короткой стороны.</p>`},
{id:'scale',t:'Масштабы',b:`<p>Масштаб — отношение линейного размера на чертеже к действительному (ГОСТ 2.302).</p>
   <p><b>Уменьшения:</b> 1:2; 1:2,5; 1:4; 1:5; 1:10; 1:15; 1:20 … <b>Натуральная величина:</b> 1:1. <b>Увеличения:</b> 2:1; 2,5:1; 4:1; 5:1; 10:1; 20:1 …</p>
   <p>Размеры на чертеже всегда проставляют <b>действительные</b>, в каком бы масштабе ни было изображение.</p>`},
{id:'lines',t:'Линии',b:`<p>Типы линий — ГОСТ 2.303. Толщина основной линии s = 0,5…1,4 мм; остальные выражаются через s.</p>
   <table class="igx-t"><tr><th>Линия</th><th>Толщина</th><th>Для чего</th></tr>
   <tr><td>Сплошная толстая основная</td><td>s</td><td>видимый контур</td></tr>
   <tr><td>Сплошная тонкая</td><td>s/3…s/2</td><td>размерные и выносные, штриховка, линии-выноски</td></tr>
   <tr><td>Сплошная волнистая</td><td>s/3…s/2</td><td>обрыв, граница вида и разреза</td></tr>
   <tr><td>Штриховая</td><td>s/3…s/2</td><td>невидимый контур (штрихи 2…8, промежутки 1…2 мм)</td></tr>
   <tr><td>Штрихпунктирная тонкая</td><td>s/3…s/2</td><td>осевые и центровые (штрихи 5…30, промежутки 3…5 мм)</td></tr>
   <tr><td>Штрихпунктирная утолщённая</td><td>s/2…2s/3</td><td>элементы перед секущей плоскостью</td></tr>
   <tr><td>Разомкнутая</td><td>s…1,5s</td><td>линии сечений (штрихи 8…20 мм)</td></tr>
   <tr><td>Сплошная тонкая с изломами</td><td>s/3…s/2</td><td>длинные линии обрыва</td></tr></table>
   <p>Осевые выходят за контур на 2…5 мм и пересекаются штрихами, а не точками. Если диаметр окружности (или размер другой фигуры) на изображении меньше 12 мм, центровые штрихпунктирные заменяют сплошными тонкими.</p>`},
{id:'font',t:'Шрифты',b:`<p>Шрифт — ГОСТ 2.304. Размер шрифта h — высота прописных букв в мм: 2,5; 3,5; 5; 7; 10; 14; 20; 28; 40. Строчные буквы — на шаг меньше (примерно 0,7h).</p>
   <p>Два типа: <b>А</b> (толщина линии h/14) и <b>Б</b> (h/10). Шрифт бывает с наклоном 75° к основанию строки и без наклона. На учебных чертежах — тип Б с наклоном; надписи над видами и разрезами (А–А) — шрифт 7.</p>`},
{id:'dims',t:'Размеры',b:`<p>Размеры — ГОСТ 2.307. Размерные числа — действительные размеры в миллиметрах, без единиц; углы — в градусах. Общее число размеров — минимальное, но достаточное для изготовления.</p>
   <ul><li>Размерная линия отстоит от контура не меньше чем на 10 мм, параллельные размерные линии — друг от друга на 7…10 мм.</li>
   <li>Выносные линии выходят за размерную на 1…5 мм.</li><li>Стрелки — 2,5…5 мм, одинаковые по всему чертежу.</li>
   <li>Знаки перед числом: Ø — диаметр, R — радиус, □ — квадрат; для шара пишут «Сфера Ø20»; ∠ — уклон, ▷ — конусность.</li>
   <li>Размерные числа не пересекают никакими линиями; осевые в месте числа прерывают.</li>
   <li>Одинаковые элементы (отверстия) образмеривают один раз с указанием количества: «4 отв. Ø10».</li></ul>`},
{id:'views',t:'Виды',b:`<p><b>Вид</b> — изображение обращённой к наблюдателю видимой части поверхности предмета (ГОСТ 2.305). Допускается показывать невидимые части штриховыми линиями, если это сокращает число изображений.</p>
   <p>Шесть <b>основных видов</b> получают проецированием на грани куба: спереди (главный), сверху, слева, справа, снизу, сзади. Вид сверху располагают под главным, вид слева — справа от главного, в проекционной связи; такие виды не подписывают.</p>
   <p><b>Главный вид</b> выбирают так, чтобы он давал наиболее полное представление о форме и размерах. Если вид не в проекционной связи, его обозначают стрелкой и буквой («А»). <b>Дополнительный вид</b> — на плоскость, не параллельную основным; <b>местный</b> — отдельный ограниченный участок.</p>`},
{id:'cuts',t:'Разрезы',b:`<p><b>Разрез</b> — изображение предмета, мысленно рассечённого плоскостью: показывают то, что в плоскости, и то, что за ней. <b>Сечение</b> — только то, что в самой плоскости.</p>
   <p>По положению секущей плоскости: <b>горизонтальные</b> (∥ π₁), <b>вертикальные</b> — фронтальные (∥ π₂) и профильные (∥ π₃), <b>наклонные</b>. По числу плоскостей: <b>простые</b> и <b>сложные</b> — ступенчатые (плоскости параллельны) и ломаные (пересекаются). <b>Местный</b> разрез отделяют волнистой линией.</p>
   <p>Если секущая плоскость совпадает с плоскостью симметрии и разрез стоит в проекционной связи, его <b>не обозначают</b>. Иначе положение плоскости показывают разомкнутой линией со стрелками и буквами, а над разрезом пишут «А–А».</p>
   <p>Для симметричной детали соединяют <b>половину вида и половину разреза</b>; граница — ось симметрии (разрез — справа от вертикальной оси или снизу от горизонтальной). Если на ось попадает ребро, границу проводят волнистой линией так, чтобы ребро было видно: внутреннее — в разрезе, наружное — на виде. На половине вида невидимый контур (штриховые) не проводят — внутреннее устройство уже показано разрезом. Тонкие стенки и рёбра, рассечённые вдоль, не штрихуют.</p>
   <p><b>Отверстия на круглом фланце</b>, не попавшие в секущую плоскость, показывают в разрезе как попавшие в неё: отверстие мысленно поворачивают вокруг оси детали до плоскости разреза — в разрезе оно стоит на своём радиусе (на окружности центров), а не на месте своей проекции. Ось отверстия — штрихпунктир.</p>`},
{id:'sect',t:'Сечения',b:`<p>Сечения бывают <b>вынесенные</b> (контур — основной линией, предпочтительны) и <b>наложенные</b> (контур — тонкой линией, прямо на виде). Обозначают так же, как разрезы. Симметричное сечение, наложенное или вынесенное на продолжение следа секущей плоскости, не обозначают: показывают только его ось симметрии штрихпунктирной линией.</p>
   <p>Если плоскость проходит через ось отверстия или углубления — тела вращения, его контур в сечении показывают полностью. Если сечение распадается на отдельные части, применяют разрез.</p>
   <p>В ДЗ сечение А–А строят наклонной плоскостью: фигуру сечения выносят и строят в <b>натуральную величину</b> — расстояния вдоль следа плоскости снимают с главного вида, поперечные — с вида сверху.</p>`},
{id:'hatch',t:'Штриховка',b:`<p>Материалы в сечениях — ГОСТ 2.306. Металлы — штриховка тонкими параллельными линиями под <b>45°</b> к рамке или к оси изображения; неметаллы — сеткой из двух направлений.</p>
   <p>Расстояние между линиями — 1…10 мм, одинаковое для всех сечений одной детали (на учебных чертежах 2…3 мм). Наклон и шаг на всех разрезах и сечениях одной детали — одни и те же. Если линии штриховки совпали бы с контуром или осью, берут 30° или 60°.</p>`}
];
function theory(v,id){
const cur=TH.find(x=>x.id===id)||null;
v.innerHTML=pageHTML({crumbs:cur?[[SUBJ.ig.name,H('ig')],['Теория',H('ig','theory')],[cur.t]]:[[SUBJ.ig.name,H('ig')],['Теория']],next:null,noBottom:true,cls:'igx',body:`
   <div class="intro"><h1>${cur?cur.t:'Теория'}</h1>${cur?'':'<p class="lead">Всё, что нужно для ДЗ и РК по оформлению и изображениям — коротко, по стандартам ЕСКД.</p>'}</div>
   <nav class="igx-th-nav" aria-label="Темы">${TH.map(x=>`<a href="${H('ig','theory',x.id)}" class="${cur&&cur.id===x.id?'on':''}">${x.t}</a>`).join('')}</nav>
   ${cur?`<article class="igx-th">${cur.b}</article>`:`<div class="igx-th-list">${TH.map(x=>`<section class="igx-th" id="th-${x.id}"><h2>${x.t}</h2>${x.b}</section>`).join('')}</div>`}
   ${cur?'':`<p class="igx-nk-l">Проверить себя на оформлении: <a href="${H('ig','nk')}">тренажёр «Нормоконтроль» — найди нарушение ГОСТ на готовом листе</a>.</p>`}`});
NEXT=null;return(cur?cur.t+' · ':'')+'Теория · '+SUBJ.ig.name;
}
function view(v,r){
if(r.tab==='wb')return r.item?wbItem(v,parseInt(r.item,10)):wbList(v);
if(r.tab==='theory')return theory(v,r.item);
if(r.tab==='learn'&&window.IGL)return IGL.view(v,r.item);
if(r.tab==='points'&&window.IGL)return IGL.points(v);
if(r.tab==='nk'&&window.IGNK)return IGNK.view(v,r.item);
if(r.tab==='rk3'&&window.RK3)return RK3.view(v,r);
return home(v);
}
return{get player(){return PLAYER_IG&&PLAYER_IG.host.isConnected?PLAYER_IG:null;},tutor:tutorSteps,view,pop,TH,mountViewer,sheetImages,keyPts,mountUnfold,buildBlock,igSpec,wavy,wavyIn,wavySpan,topSpan,secMark,hatchDeg,hasGL,stepLines,letters,fDes,pDes,holeAxes,holeAxesFL,cylCenters,hcylCenters,axDash,axCircle,axLine,secRot,loading,frame,sheetSVGgiven:n=>sheetSVG(IG_VARS[n],'','','','given'),partPage,sheetSVG};
})();
window.IGL=(function(){
const $=(r,s)=>r.querySelector(s),$$=(r,s)=>[...r.querySelectorAll(s)];
const VN=5,MD=()=>IG_VARS[VN],f=v=>Math.round(v*10)/10,k=3;
const buzz=()=>{try{FX.buzz&&FX.buzz(6);}catch(e){}};
const GL=()=>IGUI.hasGL;
const INK='#15161a',AUX='#3567b5',CONN='#9dbbe0',RES='#c9302c',SOFT='#9aa3b5';
function TR(){const[[x1,z1],[x2,z2]]=MD().sec.p,th=Math.atan2(z2-z1,x2-x1),c=Math.cos(th),s=Math.sin(th);
return{x1,z1,x2,z2,th,c,s,L:Math.hypot(x2-x1,z2-z1),X:u=>x1+c*u,Z:u=>z1+s*u,uX:x=>(x-x1)/c,uZ:z=>(z-z1)/s,
pl:off=>{const n=[-s,0,c];return[n[0],0,n[2],n[0]*x1+n[2]*z1+(off||0)];}};}
const rCone=z=>40-(z-25)*10/95,rHole=z=>12.5+12.5*z/120,HX=95/2*Math.SQRT1_2;
function SG(){if(SG.c)return SG.c;const T=TR(),X=T.X,Z=T.Z;
const w55=u=>Math.sqrt(Math.max(0,55*55-X(u)**2)),wC=u=>Math.sqrt(Math.max(0,rCone(Z(u))**2-X(u)**2));
const ua=T.uZ(0),u25=T.uZ(25);let lo=u25,hi=T.L+30;for(let i=0;i<70;i++){const m=(lo+hi)/2;if(X(m)<rCone(Z(m)))lo=m;else hi=m;}const ue=(lo+hi)/2;
const tri=[210,330,90].map(a=>{const ca=Math.cos(a*Math.PI/180),sa=Math.sin(a*Math.PI/180),g=z=>Z(T.uX(rHole(z)*ca))-z;let p=0,q=120;
for(let i=0;i<70;i++){const m=(p+q)/2;if(g(p)*g(m)<=0)q=m;else p=m;}const z=(p+q)/2;return{u:T.uX(rHole(z)*ca),x:rHole(z)*ca,y:rHole(z)*sa,z,a};});
const um=(ua+u25)/2,c3=[0.3,0.62,0.88].map(t=>u25+(ue-u25)*t),xa=X(ua),dh=Math.sqrt(Math.max(0,25-(xa+HX)**2)),t0=Math.acos(Math.max(-1,Math.min(1,(xa+HX)/5)));
const P=[
{n:1,g:2,u:ua,ys:[-w55(ua),w55(ua)]},{n:2,g:2,u:um,ys:[-w55(um),w55(um)]},{n:3,g:2,u:u25,ys:[-w55(u25),w55(u25)]},{n:4,g:2,u:u25,ys:[-wC(u25),wC(u25)]},
{n:5,g:3,u:ua,ys:[-HX-dh,-HX+dh,HX-dh,HX+dh]},{n:6,g:3,u:T.uX(-HX+5),ys:[-HX,HX]},{n:7,g:3,u:T.uX(-HX),ys:[-HX-5,-HX+5,HX-5,HX+5]},
{n:8,g:4,u:c3[0],ys:[-wC(c3[0]),wC(c3[0])],cone:1},{n:9,g:4,u:c3[1],ys:[-wC(c3[1]),wC(c3[1])],cone:1},{n:10,g:4,u:c3[2],ys:[-wC(c3[2]),wC(c3[2])],cone:1},{n:11,g:4,u:ue,ys:[0]},
{n:12,g:5,u:tri[0].u,ys:[tri[0].y]},{n:13,g:5,u:tri[1].u,ys:[tri[1].y]},{n:14,g:5,u:tri[2].u,ys:[tri[2].y]}];
const smp=(a,b,fn,n)=>Array.from({length:n+1},(_,i)=>{const u=a+(b-a)*i/n;return[u,fn(u)];}),neg=L=>L.map(p=>[p[0],-p[1]]);
const flTop=smp(ua,u25,w55,40),cone=smp(u25,ue,wC,60),ell=sy=>Array.from({length:41},(_,i)=>{const t=-t0+2*t0*i/40;return[T.uX(-HX+5*Math.cos(t)),sy*HX+5*Math.sin(t)];});
const wa=w55(ua),CV={2:[[[ua,-wa],[ua,-HX-dh]],[[ua,-HX+dh],[ua,HX-dh]],[[ua,HX+dh],[ua,wa]],flTop,neg(flTop),[[u25,wC(u25)],[u25,w55(u25)]],[[u25,-wC(u25)],[u25,-w55(u25)]]],3:[ell(1),ell(-1)],4:[cone,neg(cone)],5:[tri.map(t=>[t.u,t.y]).concat([[tri[0].u,tri[0].y]])]};
let nn=0;P.forEach(Q=>{Q.ys=Q.ys.slice().sort((a,b)=>a-b).filter((y,i,a)=>!i||Math.abs(y-a[i-1])>0.3);Q.ns=Q.ys.map(()=>++nn);Q.n=Q.ns[0];});
return SG.c={T,P,CV,ua,u25,ue,tri};}
function secLoops(){if(secLoops.c)return secLoops.c;const T=TR(),md=MD(),b=md.box;
return secLoops.c=IG3.secShape(md.tree,[T.x1,0,T.z1],[T.c,0,T.s],[0,1,0],[-4,T.L+20,b[0][1]-2,b[1][1]+2],0.15).all;}
const hatchPat=(id,deg,col,step)=>`<pattern id="${id}" patternUnits="userSpaceOnUse" width="${step||7}" height="${step||7}" patternTransform="rotate(${90-deg})"><line x1="0" y1="0" x2="0" y2="${step||7}" stroke="${col||INK}" stroke-width=".9"/></pattern>`;
const W=900;
const DR=(view,off,bnd)=>IG3.drawing(MD(),view,W,off||0,bnd||0);
function pxk(){const d=DR('front0');return(d.px([10,0,0])[0]-d.px([0,0,0])[0])/10;}
const place=(d,OX,OY)=>{const m=pxk(),o=d.px([0,0,0]),sc=k/m;return`translate(${f(OX-o[0]*sc)} ${f(OY-o[1]*sc)}) scale(${sc.toFixed(5)})`;};
const img=(d,OX,OY)=>{if(REC){const m=pxk(),o=d.px([0,0,0]),sc=k/m,tx=OX-o[0]*sc,ty=OY-o[1]*sc;(d.lines||[]).forEach(L=>{if(!L.h)REC.s.push([tx+L.a[0]*sc,ty+L.a[1]*sc,tx+L.b[0]*sc,ty+L.b[1]*sc]);});}
return`<image href="${d.url}" width="${W}" height="${W}" transform="${place(d,OX,OY)}"/>`;};
const circ=(c,r,col,w,dash)=>{if(REC)for(let i=0;i<36;i++){const a=i*Math.PI/18,b=(i+1)*Math.PI/18;REC.s.push([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a),c[0]+r*Math.cos(b),c[1]+r*Math.sin(b)]);}
return`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="none" stroke="${col}" stroke-width="${w||1}"${dash?` stroke-dasharray="${dash}"`:''}/>`;};
let REC=null;
const ln=(a,b,col,w,dash)=>{if(dash===AX)dash=IGUI.axDash(Math.hypot(b[0]-a[0],b[1]-a[1]),k);
return(REC&&REC.s.push([a[0],a[1],b[0],b[1]]),`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col||INK}" stroke-width="${w||1}"${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="${dash?'butt':'round'}"/>`);};
const LREC=(a,b)=>{if(REC)REC.s.push([a[0],a[1],b[0],b[1]]);};
const pl=(L,col,w)=>(REC&&L.forEach((p,i)=>{if(i)REC.s.push([L[i-1][0],L[i-1][1],p[0],p[1]]);}),`<path d="${L.map((p,i)=>(i?'L':'M')+f(p[0])+' '+f(p[1])).join('')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`);
const dot=(q,col,r)=>(REC&&REC.d.push([q[0],q[1]]),`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${r||3.4}" fill="${col}"/>`);
const AX='14 3 2 3';
function layout(){const T=TR(),TY=84,GX=168,FR=(x,z)=>[k*x,-k*z],TP=(x,y)=>[k*x,k*(TY-y)],LF=(y,z)=>[k*(GX-y),-k*z];
const boxes=[[-68,-134,68,12],[-70,TY-70,84,TY+70],[GX-68,-134,GX+68,12]],at=(D,u,y)=>{const p=FR(T.X(u),T.Z(u));return[p[0]+(D-y)*k*T.s,p[1]+(D-y)*k*T.c];};
const L=secLoops();let D=70;
for(;D<320;D+=4){if(!L.some(lp=>lp.some((q,i)=>{if(i%3)return false;const p=at(D,q[0],q[1]),x=p[0]/k,y=p[1]/k;return boxes.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);})))break;}
return{T,TY,GX,FR,TP,LF,SC:(u,y)=>at(D,u,y),D};}
const secPath=SC=>secLoops().map(lp=>lp.map((q,i)=>{const p=SC(q[0],q[1]);return(i?'L':'M')+f(p[0])+' '+f(p[1]);}).join('')+'Z').join('');
function bboxOf(pts,pad){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);});return[x0-pad,y0-pad,x1+pad,y1+pad];}
function labeler(){const Q=[];
const fn=(q,t,col,dx,dy)=>{Q.push({q,t,col,dx,dy});return'';};
fn.boxes=[];
fn.flush=(prev)=>{const OB=REC||{s:[],d:[]},put=[],out=[];
(prev||'').replace(/<text x="([-\d.]+)" y="([-\d.]+)"([^>]*)>([^<]*)<\/text>/g,(m,x,y,a,tx)=>{if(/transform/.test(a))return m;const w=tx.length*11,X=+x,Y=+y,an=/middle/.test(a)?w/2:/end/.test(a)?w:0;put.push([X-an-2,Y-20,X-an+w+2,Y+5]);return m;});
const wOf=t=>[...String(t)].reduce((a,c)=>a+(/[″′‴₁]/.test(c)?6:c==="≡"?13:/[0-9]/.test(c)?10.5:12),0)+2;
const hitSeg=(b,g)=>{const[x1,y1,x2,y2]=g;if(Math.max(x1,x2)<b[0]||Math.min(x1,x2)>b[2]||Math.max(y1,y2)<b[1]||Math.min(y1,y2)>b[3])return false;
const inB=(x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];if(inB(x1,y1)||inB(x2,y2))return true;
const cr=(ax,ay,bx,by)=>{const d=(x2-x1)*(by-ay)-(y2-y1)*(bx-ax);if(Math.abs(d)<1e-9)return false;const u=((ax-x1)*(by-ay)-(ay-y1)*(bx-ax))/d,v=((ax-x1)*(y2-y1)-(ay-y1)*(x2-x1))/d;return u>=0&&u<=1&&v>=0&&v<=1;};
return cr(b[0],b[1],b[2],b[1])||cr(b[2],b[1],b[2],b[3])||cr(b[2],b[3],b[0],b[3])||cr(b[0],b[3],b[0],b[1]);};
Q.forEach(L=>{const w=wOf(L.t),h=17;let best=null,bs=1e18;
const C=[[L.dx,L.dy]];for(const r of[9,15,24])for(let a=0;a<16;a++){const t=a*Math.PI/8,cx=Math.cos(t)*(r+w/2),cy=Math.sin(t)*(r+h/2);C.push([cx-w/2,cy+h/2-4]);}
C.forEach(([ox,oy],ci)=>{const x=L.q[0]+ox,y=L.q[1]+oy,b=[x-1,y-h+3,x+w,y+4];
let p=ci?6+Math.hypot(ox+w/2,oy-h/2+4)*0.35:0;
put.forEach(o=>{if(b[0]<o[2]+3&&b[2]>o[0]-3&&b[1]<o[3]+2&&b[3]>o[1]-2)p+=2000;});
OB.d.forEach(d=>{if(d[0]>b[0]-3&&d[0]<b[2]+3&&d[1]>b[1]-3&&d[1]<b[3]+3)p+=600;});
for(const g of OB.s){if(hitSeg(b,g))p+=40;if(p>=bs)break;}
if(p<bs){bs=p;best=[x,y,b];}});
put.push(best[2]);fn.boxes.push(best[2]);out.push(`<text x="${f(best[0])}" y="${f(best[1])}" class="igl-k" fill="${L.col}">${L.t}</text>`);});
return out.join('');};
return fn;}
function twin(list,P){const same=list.filter(Q=>Math.abs(Q.u-P.u)<1e-6);return same[0]===P?same.flatMap(Q=>Q.ns).map(n=>n+'″').join('≡'):'';}
const tick=(a,b,col)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*5,ny=dx/l*5;return[a,b].map(q=>ln([q[0]-nx,q[1]-ny],[q[0]+nx,q[1]+ny],col||AUX,1.3)).join('');};
function marks(Ly,o){const{FR,TP,LF}=Ly;let c='';
const tc=TP(0,0),cr=(r,dash,w)=>`<circle cx="${f(tc[0])}" cy="${f(tc[1])}" r="${f(r*k)}" fill="none" stroke="${INK}" stroke-width="${w||.8}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
c+=IGUI.axCircle(tc,47.5*k,[45,135,225,315,0,90,180,270],k,INK,.8);
[45,135,225,315].forEach(a=>{const q=a*Math.PI/180,cx=47.5*Math.cos(q),cy=47.5*Math.sin(q);c+=ln(TP(cx-8*Math.cos(q),cy-8*Math.sin(q)),TP(cx+8*Math.cos(q),cy+8*Math.sin(q)),INK,.7);});
(o.half?[47.5]:[-HX,HX]).forEach(x=>{c+=ln(FR(x,-4),FR(x,29),INK,.7,AX);});
if(o.prof)[-47.5,47.5].forEach(y=>{c+=ln(LF(y,-4),LF(y,29),INK,.7,AX);});
if(!o.dims)return c;
const ar=(q,dx,dy)=>`<path d="M${f(q[0])},${f(q[1])} l${f(dx*12-dy*2.6)},${f(dy*12+dx*2.6)} l${f(dy*5.2)},${f(-dx*5.2)}Z" fill="${INK}"/>`;
const dH=(xa,xb,za,zl,tx,xt)=>{const a=FR(xa,za),b=FR(xb,za),ya=FR(0,zl)[1],e=zl>za?-6:6;return ln(a,[a[0],ya+e],INK,.7)+ln(b,[b[0],ya+e],INK,.7)+ln([a[0],ya],[b[0],ya],INK,.7)+ar([a[0],ya],1,0)+ar([b[0],ya],-1,0)+`<text x="${f(xt!=null?FR(xt,0)[0]:(a[0]+b[0])/2)}" y="${f(ya-6)}" class="igs-dim" text-anchor="middle">${tx}</text>`;};
const dV=(pa,pb,xl,tx)=>{const a=FR(pa[0],pa[1]),b=FR(pb[0],pb[1]),xx=FR(xl,0)[0],s=xx<a[0]?-1:1;return ln(a,[xx+s*6,a[1]],INK,.7)+ln(b,[xx+s*6,b[1]],INK,.7)+ln([xx,a[1]],[xx,b[1]],INK,.7)+ar([xx,a[1]],0,-1)+ar([xx,b[1]],0,1)+`<text x="${f(xx-6)}" y="${f((a[1]+b[1])/2)}" transform="rotate(-90 ${f(xx-6)} ${f((a[1]+b[1])/2)})" class="igs-dim" text-anchor="middle">${tx}</text>`;};
c+=dH(-30,30,120,131,'Ø60')+dH(-40,40,25,36,'Ø80',-27)+dH(-55,55,0,-12,'Ø110')+dV([-55,0],[-55,25],-64,'25')+dV([-55,0],[-30,120],-76,'120');
c+=cr(12.5,null,.7)+cr(25,null,.7);
const ld=(p,q,tx,sd)=>{const e=[q[0]+sd*k*26,q[1]];return ln(p,q,INK,.7)+ln(q,e,INK,.7)+(()=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/l,uy=(q[1]-p[1])/l;return`<path d="M${f(p[0])},${f(p[1])} L${f(p[0]+ux*12-uy*2.6)},${f(p[1]+uy*12+ux*2.6)} L${f(p[0]+ux*12+uy*2.6)},${f(p[1]+uy*12-ux*2.6)}Z" fill="${INK}"/>`;})()+`<text x="${f((q[0]+e[0])/2)}" y="${f(q[1]-5)}" class="igs-dim" text-anchor="middle">${tx}</text>`;};
const pc=a=>TP(a[0],a[1]),at=(r,deg)=>[r*Math.cos(deg*Math.PI/180),r*Math.sin(deg*Math.PI/180)];
c+=ld(pc(at(12.5,100)),pc([-10,63]),'Ø25',-1)+ld(pc(at(25,60)),pc([30,63]),'Ø50',1)+ld(pc(at(47.5,290)),pc([30,-70]),'Ø95',1)+ld(pc(at(52.5,225)),pc([-60,-68]),'4 отв. Ø10',-1);
const R=62,a0=TP(R,0),a1=TP(...at(R,-45));c+=ln(TP(...at(52,-45)),TP(...at(R+5,-45)),INK,.7)+`<path d="M${f(a0[0])},${f(a0[1])} A${f(R*k)},${f(R*k)} 0 0 1 ${f(a1[0])},${f(a1[1])}" fill="none" stroke="${INK}" stroke-width=".7"/>`
+ar(a0,0,1)+(()=>{const q=at(R,-45),d=[Math.sin(-45*Math.PI/180),-Math.cos(-45*Math.PI/180)];return ar(a1,-d[0]*-1,d[1]*-1);})()+(()=>{const m=TP(...at(R+6,-22.5));return`<text x="${f(m[0]+4)}" y="${f(m[1]+6)}" class="igs-dim">45°</text>`;})();
return c;}
const markB=Ly=>{const{FR,TP}=Ly;return IGUI.secMark(TP(59,0),TP(-59,0),k,'Б')+`<text x="${f(FR(0,0)[0])}" y="${f(FR(0,131)[1]-34)}" class="igs-let" text-anchor="middle">Б–Б</text>`;};
const G=(t)=>`<span class="igl-gost">${t}</span>`;
const ST=[
{t:'Что дано',m:'part',act:['Смотрим на задание: даны два изображения — <b>главный вид</b> (это вид спереди, он вверху листа) и под ним <b>вид сверху</b>.','Читаем деталь по размерам: <b>фланец</b> — «шайба» Ø110 толщиной 25; на нём <b>усечённый конус</b>: внизу Ø80, вверху Ø60, вся деталь высотой 120.','Внутри насквозь идёт <b>отверстие-пирамида</b>: внизу треугольник вписан в окружность Ø25, вверху — в Ø50. Вершина треугольника смотрит <b>назад</b> (на виде сверху — вверх).','Во фланце <b>4 отверстия Ø10</b>, их центры — на штрихпунктирной окружности Ø95, под 45°.'],
why:'Штриховые линии на главном виде — это то, чего снаружи не видно: стенки отверстий. Крути 3D слева и сравнивай с чертежом — каждой линии чертежа соответствует ребро или край детали.',g:'ГОСТ 2.305, разд. 4–5'},
{t:'Вид слева: фланец и конус',m:'part',lv:1,pts:[[0,-55,0],[0,-55,25],[0,-40,25],[0,-30,120]],act:['Вид слева рисуем <b>справа от главного вида</b>, на той же высоте.','<b>Высоты</b> переносим с главного вида горизонтальными линиями (тонкие голубые): низ фланца, верх фланца, верх конуса.','<b>Глубину</b> (насколько точка впереди или сзади) берём с вида сверху: меряем расстояние от горизонтальной оси до точки (толстые синие отрезки с засечками) и откладываем тот же отрезок от оси вида слева.','Точки 1‴–4‴ соединяем — получаются фланец и конус.'],
why:'Вид слева — это деталь, как её видно, если встать слева. Высота у детали одна и та же на всех видах, поэтому её просто переносят по горизонтали. А «глубину» (насколько точка впереди или сзади) показывает только вид сверху — поэтому её берут оттуда.',g:'ГОСТ 2.305, разд. 5'},
{t:'Вид слева: отверстие-пирамида',m:'part',lv:2,pts:[[0,12.5,0],[0,25,120],[0,-6.25,0],[0,-12.5,120]],act:['Сзади у отверстия — <b>ребро</b> (вершина треугольника). Его глубина: 12,5 внизу и 25 вверху (точки 1′, 2′ на виде сверху) → на виде слева это наклонная линия <b>слева</b> от оси.','Спереди — <b>плоская грань</b>, она ближе к оси: 6,25 внизу и 12,5 вверху (точки 3′, 4′) → линия <b>справа</b> от оси.','Отверстие внутри детали, снаружи его не видно — проводим <b>штриховыми</b>.'],
why:'На виде слева зад детали всегда смотрит к главному виду — то есть влево, а перёд — вправо. Поэтому заднее ребро оказалось слева, а передняя грань — справа.',g:'ГОСТ 2.305, разд. 4'},
{t:'Вид слева: отверстия Ø10',m:'part',lv:3,pts:[[-HX,-HX-5,25],[-HX,-HX+5,25]],act:['Отверстия во фланце стоят под 45°: два передних (левое и правое) — на одной глубине, поэтому на виде слева они совпадают; два задних — тоже. Видно две пары штриховых линий: спереди и сзади.','Каждое отверстие — две штриховые линии на глубине 33,6 ± 5 от оси (точки 1′, 2′ → 1‴, 2‴).'],
why:'33,6 — это проекция центра отверстия: радиус 47,5 (половина Ø95), умноженный на cos 45°.',g:'ГОСТ 2.305, разд. 4'},
{t:'Главный вид: половина вида + половина разреза',m:'fa',act:['Деталь одинакова слева и справа от вертикальной оси — значит, можно показать <b>половину снаружи и половину внутри</b>.','Левая половина — <b>вид</b>, но уже <b>без штриховых линий</b>: внутреннее устройство показывает разрез, на половине вида невидимый контур не проводят. Правая — <b>разрез</b>: представь, что переднюю правую четверть отпилили (смотри 3D).','Там, где пила прошла по материалу, — <b>штриховка</b> под 45°. Где пусто (отверстие) — без штриховки.','Отверстия Ø10 стоят под 45° и в секущую плоскость не попали. Но отверстия на круглом фланце в разрезе показывают <b>как попавшие в секущую плоскость</b> (ГОСТ 2.305, условности): мысленно поворачиваем отверстие вокруг оси детали до плоскости разреза — оно встаёт на своём радиусе 47,5 (половина Ø95), а не на 33,6, как его проекция.','Границу вида и разреза проводим <b>волнистой линией</b>, чуть левее оси.','Плоскость разреза y = 0 — не плоскость симметрии детали, поэтому разрез обозначаем: <b>Б–Б</b> (подробнее — на шаге «Обозначения»).'],
why:'Обычно границей служит сама ось. Но здесь на ось попадает заднее ребро отверстия — по оси оно слилось бы со штрихпунктиром и пропало. Поэтому граница — волнистая линия, сдвинутая так, чтобы ребро осталось видно в разрезе.',g:'ГОСТ 2.305, разд. 6; ГОСТ 2.306'},
{t:'Вид слева: полный профильный разрез',m:'pr',act:['На виде слева деталь <b>несимметрична</b>: спереди грань отверстия, сзади ребро. Половина на половину здесь не получится.','Поэтому разрезаем целиком: <b>полный профильный разрез</b> — убираем всю левую половину детали (смотри 3D).','Штрихуем всё, что разрезано, с тем же наклоном и шагом, что на главном виде.','Отверстия Ø10 — как на главном виде: поворачиваем их в секущую плоскость, в разрезе они на расстоянии 47,5 от оси, по обе стороны.'],
why:'Плоскость этого разреза — плоскость симметрии детали (x = 0), и разрез стоит на своём месте, справа от главного вида. В таком случае разрез не подписывают.',g:'ГОСТ 2.305, разд. 6; ГОСТ 2.306'},
{t:'Обозначения: А–А и Б–Б',m:'pl',act:['Наклонную плоскость на главном виде обозначаем, как в задании: два коротких толстых штриха за контуром, у них стрелки — куда смотрим, у стрелок с внешней стороны — буква <b>А</b>.','Над изображением сечения пишем <b>«А–А»</b>.','Фронтальный разрез на главном виде обозначаем <b>Б–Б</b>: его плоскость (y = 0) — не плоскость симметрии детали (спереди у отверстия грань, сзади ребро). На виде сверху — разомкнутая линия со стрелками и буквами Б, над главным видом — «Б–Б».','Профильный разрез не обозначаем: его плоскость x = 0 — плоскость симметрии детали, и разрез стоит на своём месте, в проекционной связи.'],
why:'Буква и стрелки связывают след плоскости с изображением сечения: по ним видно, где прошла плоскость и откуда на неё смотрят. Буква одна и та же у обоих штрихов и над сечением; штрихи не пересекают контур детали.',g:'ГОСТ 2.305, разд. 6–7'},
{t:'Как увидеть сечение А–А',m:'sec',sec:1,act:['Посмотри на 3D: деталь разрезали плоскостью А–А. <b>Розовая фигура — это и есть сечение.</b> Только она, без того, что за ней.','На главном виде эта плоскость стоит ребром — вся фигура сжата в одну линию, <b>след</b> (красный пунктир).','Вдоль следа фигура тянется от нижней грани фланца до места, где след выходит из конуса. Её <b>ширину</b> по следу не видно — её дадут виды сверху.','Сечение будем рисовать сбоку, по стрелкам: проводим <b>ось сечения</b> параллельно следу (красная штрихпунктирная) — от неё будем откладывать ширину.'],
why:'Сечение строят в натуральную величину — так, как его видно по стрелкам, перпендикулярно плоскости. Поэтому ось сечения параллельна следу, а точки переносят на неё перпендикулярно следу. Это замена плоскостей проекций из начерта.',g:'ГОСТ 2.305, разд. 7'},
{t:'Одна точка сечения от начала до конца',m:'sec',g2:2,one:1,act:['① Берём точку на следе — здесь точка 1, где след пересёк низ фланца.','② Опускаем её вертикально на вид сверху — до края фланца (окружность Ø110). Получили 1′.','③ Меряем <b>глубину</b>: расстояние от горизонтальной оси вида сверху до 1′ (синий отрезок с засечками).','④ Из точки 1 на следе ведём линию <b>перпендикулярно следу</b> к оси сечения и откладываем от оси ту же глубину — получаем точку 1₁ сечения.','На той же линии связи сзади — <b>точка 2</b>, симметричная точке 1: на главном виде их проекции совпали (подпись <b>1″≡2″</b>), а на виде сверху и в сечении 2′ и 2₁ лежат зеркально, по другую сторону оси. У каждой точки — свой номер.'],
why:'Так строится каждая точка сечения: «где она на следе» — с главного вида, «насколько впереди или сзади» — с вида сверху. Дальше просто повторяем это для других точек.',g:'ГОСТ 2.305, разд. 7'},
{t:'Сечение: фланец, точки 1–8',m:'sec',g2:2,act:['Точно так же строим точки 3, 4 (посередине фланца) и точки 5–8 на верхней грани фланца (на высоте 25).','Точки 5, 6 — край фланца (Ø110), 7, 8 — основание конуса (Ø80). На главном виде все четыре в одном месте — подписываем <b>5″≡6″≡7″≡8″</b> (знак ≡ — «совпадают»), а на виде сверху и в сечении это разные точки.','Соединяем: края фланца — плавные кривые, на высоте 25 — <b>ступенька</b>.'],
why:'Ступенька появилась потому, что фланец шире конуса: на высоте 25 плоскость переходит с широкого фланца на узкий конус.',g:'ГОСТ 2.305, разд. 7'},
{t:'Сечение: отверстия Ø10, точки 9–16',m:'sec',g2:3,act:['Посмотри на главный вид: на нижней грани фланца след проходит <b>ровно по левой образующей</b> отверстий Ø10 (штриховая линия) — касается их, а выше идёт через отверстия.','9, 10 — точки касания на нижней кромке (у переднего и заднего отверстия), 11, 12 — дальний край отверстий (правая образующая), 13–16 — ширина отверстий (Ø10).','В сечении каждое левое отверстие — <b>эллипс, который касается нижней кромки</b> (в точках 9 и 10). Внутри — без штриховки.'],
why:'Плоскость режет круглое отверстие наискось — получается эллипс: поперёк следа он шириной Ø10, вдоль следа длиннее (10 / cos 41° ≈ 13). Нижняя кромка сечения — прямая, касательная к окружностям отверстий, поэтому она не разрывается, а эллипс стоит на ней в одной точке. Правые отверстия плоскость не задевает — там след уже выше фланца.',g:'ГОСТ 2.305, разд. 7'},
{t:'Сечение: конус, точки 17–23',m:'sec',g2:4,act:['Берём на следе точки 17–22 на конусе (по паре на каждой высоте: спереди и сзади).','Для каждой на главном виде меряем <b>радиус конуса на её высоте</b> (тонкая горизонталь до края конуса) и проводим на виде сверху окружность этого радиуса (синий пунктир).','Опускаем точку вертикально до этой окружности — это глубина. Переносим на сечение, как точку 1.','23 — где след выходит из конуса: ширина там 0, точка лежит на оси сечения.'],
why:'Конус на разной высоте разной толщины. На виде сверху конкретная высота — это окружность своего радиуса («параллель»), поэтому глубину ищем на ней.',g:'ГОСТ 2.305, разд. 7'},
{t:'Сечение: отверстие-пирамида, точки 24–26',m:'sec',g2:5,act:['След пересекает три ребра отверстия (на главном виде — штриховые линии).','24 и 25 — передние рёбра: опускаем точки на те же рёбра на виде сверху и меряем глубину.','26 — заднее ребро: на виде сверху оно лежит на вертикальной оси, и вертикальная линия связи с ним совпадает — точку пересечением не найти. Глубину берём так: точка делит ребро в том же отношении, что на главном виде (или переносим с вида слева).','Соединяем 24–25–26 — в сечении <b>треугольное окно</b>, без штриховки.'],
why:'Плоскость прошла сквозь отверстие, поэтому в фигуре сечения дыра той же формы, что и отверстие на этой высоте, — треугольник.',g:'ГОСТ 2.305, разд. 7'},
{t:'Сечение А–А: обводка и штриховка',m:'sec7',g2:6,act:['Соединяем все точки плавно и обводим контур <b>толстой</b> линией.','Внутри фигуры — <b>штриховка</b> тонкими линиями, шаг как на разрезах. В отверстиях — пусто.','Ось сечения — штрихпунктир. Над фигурой — надпись <b>«А–А»</b>.','Сравни с 3D: камера смотрит прямо по стрелкам — фигура та же.'],
why:'Обычно штрихуют под 45°. Но ось сечения наклонена примерно на 41° — штрихи под 45° шли бы почти вдоль неё. В таком случае ГОСТ велит брать 30° или 60°; здесь 60°.',g:'ГОСТ 2.305, разд. 7; ГОСТ 2.306'},
{t:'Черновик — лист предварительной проработки',m:'sec',fin:'draft',act:['Всё построенное — на одном листе. Построения <b>не стираем</b>: линии связи, след плоскости, точки с номерами — 1″ на главном виде, 1′ на виде сверху, 1₁ в сечении.','Цветом выделяем главное: <b>розовым</b> — то, что рассекли (разрезы и сечение А–А), <b>жёлтым</b> — фланец на виде сверху.','Справа внизу — табличка: задача, вариант, фамилия, группа. Размеры — как в задании.'],
why:'По линиям связи и номерам видно, откуда взялась каждая точка сечения: 1″ на следе → 1′ на виде сверху → 1₁ в сечении. Точки, проекции которых на главном виде совпали, подписывают через знак тождества: 1″≡2″≡9″≡10″.',g:''},
{t:'Чистовик',m:'fa',fin:'clean',act:['Чистовик — главный вид, вид слева и вид сверху: только итоговые линии, без построений и цвета. Сечение А–А построено на черновике.','Контур — толстая сплошная, оси — штрихпунктир (выходят за контур на 2–5 мм), штриховка, размерные и выносные линии — тонкие.','Размеры — из задания: наружные высоты — слева от главного вида, общая высота — у вида слева, диаметры тел вращения — на главном виде, окружность центров отверстий и угол — на виде сверху. Рамка и основная надпись по форме 1.'],
why:'Чистовик — готовый документ по ЕСКД: на нём остаётся только то, что нужно, чтобы прочитать деталь.',g:'ГОСТ 2.104, 2.303, 2.305, 2.306, 2.307'}];
function stepSVG(i){const st=ST[i];if(st.fin)return sheet(st.fin);const vb=s=>(/viewBox="([^"]+)"/.exec(s)[1]).split(' ').map(Number),grp=j=>ST[j].fin?-1:(j>=7?1:0),g=grp(i);
const fr=stepSVG.fr||(stepSVG.fr={});if(!fr[g]){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;ST.forEach((_,j)=>{if(grp(j)!==g)return;const[a,b,w,h]=vb(stepRaw(j));x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,a+w);y1=Math.max(y1,b+h);});fr[g]=[x0,y0,x1-x0,y1-y0].map(f);}
const B=fr[g],r=stepRaw(i),[a,b,w,h]=vb(r),V=B.join(' ');
return r.replace('viewBox="'+[a,b,w,h].join(' ')+'"','viewBox="'+V+'"').replace(`<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="#fff"/>`,`<rect x="${B[0]}" y="${B[1]}" width="${B[2]}" height="${B[3]}" fill="#fff"/>`);}
function stepRaw(i){REC={s:[],d:[]};try{return stepBody(i);}finally{REC=null;}}
const PTC=[['#2f6fd6','#a9c4f2'],['#0f9d8a','#98dccf'],['#8b4fd1','#cdb4f0'],['#d17a12','#f2c99a'],['#c2357a','#efb1cf']];
function stepBody(i){const st=ST[i];const md=MD(),sp=IGUI.igSpec(md),Ly=layout(),{T,FR,TP,LF,SC}=Ly,G=SG(),lab=labeler();
const iFR=4,iPR=5,iDES=6,iTR=7,iOUT=12;
let o='',g='',t='',pts=[];
const iSec=i>=7;
o+=img(i<iFR||iSec?DR('front0'):DR(sp.fk,0,sp.xb),0,0)+img(DR('top'),0,k*Ly.TY);
if(i>=iFR&&!iSec&&sp.xb)o+=IGUI.wavyIn(MD(),'F',sp.xb,FR).svg;
if(i>=iFR&&!iSec)o+=markB(Ly);
if(i>=1&&i<iPR){const lv=Math.min(st.lv||3,3),d0=DR('left0'),sw=d0.sw,tr=place(d0,k*Ly.GX,0),
g1=(pp,cl)=>(pp.h?`<path d="${pp.h}" fill="none" stroke="${cl}" stroke-width="${f(sw*(cl===INK?0.45:0.6))}" stroke-dasharray="${f(2.5*d0.mm)} ${f(1.1*d0.mm)}"/>`:'')+(pp.v?`<path d="${pp.v}" fill="none" stroke="${cl}" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`:'');
const SL=j=>IGUI.stepLines(md,j);let gg='';
if(i===1)gg=g1(SL(0).cur,RES)+g1(SL(1).cur,RES);
else if(st.lv)gg=g1(SL(lv).old,INK)+g1(SL(lv).cur,RES);
else gg=g1(SL(3).old,INK)+g1(SL(3).cur,INK);
o+=`<g transform="${tr}">${gg}</g>`;}
const secSt=i>=iTR;
if(i>=iPR&&!secSt)o+=img(DR(sp.lk,0,sp.yb),k*Ly.GX,0);
o+=ln(FR(0,-4),FR(0,124),INK,.8,AX)+IGUI.axLine(TP(-60,0),TP(60,0),[{t:60*k,pr:2},12.5*k,107.5*k],k,INK,.8,LREC)+IGUI.axLine(TP(0,-60),TP(0,60),[{t:60*k,pr:2},12.5*k,107.5*k],k,INK,.8,LREC);if(i>=1&&!secSt)o+=ln(LF(0,-4),LF(0,124),INK,.8,AX);
o+=marks(Ly,{half:i>=iFR&&!secSt,prof:i>=iPR&&!secSt});if(i===0){const tc=TP(0,0);o+=[12.5,25].map(r=>`<circle cx="${f(tc[0])}" cy="${f(tc[1])}" r="${f(r*k)}" fill="none" stroke="${INK}" stroke-width=".7"/>`).join('')
+IGS.dimsSVG(IG_DIMS[5].d.filter(d=>d[0]!=='L').concat([['F','v',[55,0],[30,120],67,'120']]),{F:q=>FR(q[0],q[1]),L:q=>LF(q[0],q[1]),T:q=>TP(q[0],q[1])});pts.push(FR(-95,150),TP(-100,-80),TP(100,80),TP(80,-80),FR(80,0));}
pts.push(FR(-75,150),FR(75,-5),TP(-75,-75),TP(78,75));if(i>=1&&!secSt)pts.push(LF(-75,0),LF(75,150));
(st.pts||[]).forEach((p,j)=>{const F=FR(p[0],p[2]),Tq=TP(p[0],p[1]),Lq=LF(p[1],p[2]);g+=ln(F,Lq,CONN,1);
if(Math.abs(p[1])>0.3)g+=ln(TP(p[0],0),Tq,AUX,2.2)+tick(TP(p[0],0),Tq)+ln(LF(0,p[2]),Lq,AUX,2.2)+tick(LF(0,p[2]),Lq);
const P0=st.pts,same=(a,b)=>P0.filter(q=>Math.abs(q[a]-p[a])<0.3&&Math.abs(q[b]-p[b])<0.3),sT=same(0,1),sL=same(1,2),nm=q=>P0.indexOf(q)+1;
t+=dot(Tq,RES)+dot(Lq,RES)+(sT[0]===p?lab(Tq,sT.map(q=>nm(q)+'′').join('≡'),RES,6,16):'')+(sL[0]===p?lab(Lq,sL.map(q=>nm(q)+'‴').join('≡'),RES,6,-6):'');});
const A1=FR(T.x1,T.z1),A2=FR(T.x2,T.z2);
if(i===0||(i>=iDES&&i<iTR))o+=IGUI.secMark(A1,A2,k,'А',i===iDES?RES:INK);
if(i>=iTR){o+=IGUI.secMark(A1,A2,k,'А',i===iTR?RES:INK);o+=i===iTR?ln(A1,A2,RES,1.2,'6 5'):ln(A1,A2,INK,.7,AX);
const a=SC(G.ua-10,0),b=SC(G.ue+10,0);o+=ln(a,b,i===iTR?RES:INK,i===iTR?1.4:.8,AX);if(i===iTR)[G.ua,G.ue].forEach(u=>{g+=ln(FR(T.X(u),T.Z(u)),SC(u,0),AUX,1,'5 4');});}
pts.push([A1[0]-16*k,A1[1]+16*k],[A2[0]+16*k,A2[1]-16*k]);
const top=bboxOf(secLoops()[0].map(q=>SC(q[0],q[1])),0);if(secSt){G.P.forEach(P=>P.ys.forEach(y=>pts.push(SC(P.u,y))));pts.push([(top[0]+top[2])/2,top[1]-44],[top[0],top[3]],[top[2],top[3]]);}
const cur=st.g2||0;
if(i>iTR)G.P.forEach(P=>{if(st.one&&P.n!==1)return;const F=FR(T.X(P.u),T.Z(P.u)),x=T.X(P.u);
if(P.g<cur||cur===6){P.ys.forEach(y=>{t+=dot(SC(P.u,y),SOFT,2.4);});return;}if(P.g!==cur)return;
const[hc,hl]=PTC[G.P.filter(Q=>Q.g===cur).indexOf(P)%PTC.length];
const ymin=Math.min(...P.ys);g+=ln(F,SC(P.u,Math.min(ymin,0)),hl,1.2)+ln(F,TP(x,Math.min(ymin,0)),hl,1.2);
if(P.cone){const z=T.Z(P.u),r=rCone(z);g+=ln(FR(0,z),FR(r,z),hc,1.2,'4 3')+circ(TP(0,0),r*k,hc,1.2,'4 3');}
const yr=P.ys.reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a,0)||P.ys[0];
if(Math.abs(yr)>0.5)g+=ln(TP(x,0),TP(x,yr),hc,2.2)+tick(TP(x,0),TP(x,yr),hc)+ln(SC(P.u,0),SC(P.u,yr),hc,2.2)+tick(SC(P.u,0),SC(P.u,yr),hc);
const tw=twin(G.P.filter(Q=>Q.g===cur),P);t+=dot(F,RES)+(tw?lab(F,tw,RES,-20-8*(tw.length-3),-6):'');P.ys.forEach(y=>{t+=dot(TP(x,y),RES)+dot(SC(P.u,y),RES);});
P.ys.forEach((y,j)=>{t+=lab(TP(x,y),P.ns[j]+'′',RES,6,16)+lab(SC(P.u,y),P.ns[j]+'₁',RES,7,14);});});
if(st.one){const P=G.P[0],x=T.X(P.u),F=FR(x,T.Z(P.u)),y=Math.min(...P.ys),cl=(q,n,dx,dy)=>`<text x="${f(q[0]+dx)}" y="${f(q[1]+dy)}" class="igl-call">${n}</text>`,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
t+=cl(F,'①',-58,-14)+cl(mid(F,TP(x,0)),'②',-30,0)+cl(mid(TP(x,0),TP(x,y)),'③',-30,6)+cl(mid(SC(P.u,0),SC(P.u,y)),'④',12,0);}
if(i>iTR&&cur<6&&!st.one)for(let gi=2;gi<=cur;gi++)(G.CV[gi]||[]).forEach(L=>{g+=pl(L.map(q=>SC(q[0],q[1])),gi===cur?RES:AUX,gi===cur?1.6:1.1);});
if(cur===6){o+=`<defs>${hatchPat('iglSecH',IGUI.hatchDeg(T.th))}</defs><path d="${secPath(SC)}" fill="url(#iglSecH)" fill-rule="evenodd" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>`;
t+=`<text x="${f((top[0]+top[2])/2)}" y="${f(top[1]-14)}" class="igs-let" text-anchor="middle">А–А</text>`;}
const cap=(q,tx,anc)=>`<text x="${f(q[0])}" y="${f(q[1])}" class="igl-cap"${anc?` text-anchor="${anc}"`:''}>${tx}</text>`;
t+=cap([-55*k,i===0?64:26],'главный вид')+cap([-55*k,k*(Ly.TY+62)+14],'вид сверху');if(i>=1&&!secSt)t+=cap([k*(Ly.GX-55),26],'вид слева');
if(i===1){const p=st.pts[1],F=FR(p[0],p[2]),Lq=LF(p[1],p[2]);t+=cap([(F[0]+Lq[0])/2,F[1]-12],'высота — по горизонтали','middle')+cap([TP(0,0)[0]+8,TP(0,-30)[1]],'глубина','start')+cap([LF(-30,0)[0],LF(0,8)[1]],'глубина','middle');}
if(i===iTR){const m=FR((T.x1+T.x2)/2,(T.z1+T.z2)/2),a=SC((G.ua+G.ue)/2,0);t+=(q=>cap([q[0]+10,q[1]+22],'след плоскости А–А'))(FR(66,T.Z(T.uX(66))))+cap([a[0]+16,a[1]+4],'ось сечения');}
if(secSt&&cur<6&&!st.fin)t+=cap([top[2]-10,top[3]+24],'здесь строим сечение','end');
t+=lab.flush(o+g+t);lab.boxes.forEach(b=>pts.push([b[0],b[1]],[b[2],b[3]]));
if(secSt&&cur<6&&!st.fin)pts.push([top[2]+12,top[3]+30]);
const B=bboxOf(pts,22);
return`<svg class="igs-sheet igl-sv" viewBox="${f(B[0])} ${f(B[1])} ${f(B[2]-B[0])} ${f(B[3]-B[1])}" role="img" aria-label="Шаг: ${st.t}"><rect x="${f(B[0])}" y="${f(B[1])}" width="${f(B[2]-B[0])}" height="${f(B[3]-B[1])}" fill="#fff"/>${o}${g}${t}</svg>`;}
function loopsOn(O,U,V,box,tree){const R=IG3.section(tree||MD().tree,O,U,V,box,0.25),segs=R.segs,key=p=>p[0].toFixed(3)+','+p[1].toFixed(3),adj=new Map();
segs.forEach((g,i)=>g.forEach(p=>{const kk=key(p);if(!adj.has(kk))adj.set(kk,[]);adj.get(kk).push(i);}));const used=new Uint8Array(segs.length),L=[];
for(let i=0;i<segs.length;i++){if(used[i])continue;used[i]=1;const pts=[segs[i][0],segs[i][1]];let cur=segs[i][1];
for(;;){const nx=(adj.get(key(cur))||[]).find(j=>!used[j]);if(nx==null)break;used[nx]=1;const g=segs[nx];cur=key(g[0])===key(cur)?g[1]:g[0];pts.push(cur);}if(pts.length>4)L.push(pts);}return L;}
const pathOf=(L,map)=>L.map(lp=>lp.map((q,i)=>{const p=map(q);return(i?'L':'M')+f(p[0])+' '+f(p[1]);}).join('')+'Z').join('');
function stamp(x1,y1){return stampK(x1,y1,k,VN);}
function stampK(x1,y1,k,nv,sc){const W=185*k,Hh=55*k,x0=x1-W,y0=y1-Hh,X=v=>x0+v*k,Y=v=>y0+v*k,L=(a,b,c,d,w)=>ln([X(a),Y(b)],[X(c),Y(d)],INK,w||.8),T=(x,y,t,cls,anc)=>`<text x="${f(X(x))}" y="${f(Y(y))}" class="${cls||'igl-tbs'}"${anc?` text-anchor="${anc}"`:''}>${t}</text>`;
let o=`<rect x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(Hh)}" fill="#fff" stroke="${INK}" stroke-width="2.1"/>`;
o+=L(7,0,7,30,.8);[17,40,55].forEach(x=>o+=L(x,0,x,55,x===55?2.1:.8));o+=L(65,0,65,55,2.1);
for(let r=1;r<11;r++)o+=L(0,r*5,65,r*5,r===5||r===6?2.1:.8);
o+=L(65,15,185,15,2.1)+L(65,40,185,40,2.1)+L(135,15,135,55,2.1)+L(135,20,185,20,2.1)+L(135,35,185,35,2.1)+L(150,15,150,35,2.1)+L(167,15,167,35,2.1)+L(140,20,140,35,.8)+L(145,20,145,35,.8)+L(155,35,155,40,.8);
[['Подпись',40.6],['Дата',55.6]].forEach(([t,x])=>o+=T(x,29,t));
[['Разраб.',34],['Пров.',39],['Утв.',54]].forEach(([t,y])=>{o+=T(.6,y,t);});o+=T(17.6,34,'Фамилия И. О.')+T(136.5,19,'Лит.')+T(151.5,19,'Масса')+T(167.5,19,'Масштаб')+T(137,39,'Лист')+T(156,39,'Листов');
o+=T(125,10,'Инженерная графика','igl-tbt','middle')+T(100,25,'Построение','igl-tbt','middle')+T(100,31.5,'изображений','igl-tbt','middle')+T(100,50,'Вариант № '+nv,'igl-tbt','middle')+T(160,46,'МГТУ им. Н. Э. Баумана','igl-tbs','middle')+T(160,51.5,'Группа ______','igl-tbs','middle');
if(sc)o+=T(176,30,sc,'igl-tbt','middle')+T(173,39,'1');
return o;}
function sheet(mode){const M=sheet.m||(sheet.m={});if(M[mode])return M[mode];REC={s:[],d:[]};try{return M[mode]=sheetBody(mode);}finally{REC=null;}}
function sheetBody(mode){const draft=mode==='draft',md=MD(),sp=IGUI.igSpec(md),Ly=layout(),{T,FR,TP,LF,SC}=Ly,G=SG();
let col='',o=img(DR(sp.fk,0,sp.xb),0,0)+img(DR(sp.lk,0,sp.yb),k*Ly.GX,0)+img(DR('top'),0,k*Ly.TY),c='',t='',pts=[];
if(draft){
const PK='#f2a7ab',YL='#f3e27a',fz=loopsOn([0,0,0],[1,0,0],[0,0,1],[sp.xb,60,-2,122],IG3.conv(md,'y').tree),lz=loopsOn([0,0,0],[0,1,0],[0,0,1],[-60,60,-2,122],IG3.conv(md,'x').tree);
col+=`<path d="${pathOf(fz,q=>FR(q[0],q[1]))}" fill="${PK}" fill-opacity=".55" fill-rule="evenodd"/><path d="${pathOf(lz,q=>LF(q[0],q[1]))}" fill="${PK}" fill-opacity=".55" fill-rule="evenodd"/>`
+`<path d="${secPath(SC)}" fill="${PK}" fill-opacity=".55" fill-rule="evenodd"/>`;
const tc=TP(0,0),ring=`M${f(tc[0]-55*k)},${f(tc[1])}a${f(55*k)},${f(55*k)} 0 1,0 ${f(110*k)},0a${f(55*k)},${f(55*k)} 0 1,0 ${f(-110*k)},0Z M${f(tc[0]-40*k)},${f(tc[1])}a${f(40*k)},${f(40*k)} 0 1,1 ${f(80*k)},0a${f(40*k)},${f(40*k)} 0 1,1 ${f(-80*k)},0Z`
+[45,135,225,315].map(a=>{const q=TP(HX*Math.sign(Math.cos(a*Math.PI/180)),HX*Math.sign(Math.sin(a*Math.PI/180)));return`M${f(q[0]-5*k)},${f(q[1])}a${f(5*k)},${f(5*k)} 0 1,1 ${f(10*k)},0a${f(5*k)},${f(5*k)} 0 1,1 ${f(-10*k)},0Z`;}).join('');
col+=`<path d="${ring}" fill="${YL}" fill-opacity=".6" fill-rule="evenodd"/>`;}
if(sp.xb)o+=IGUI.wavyIn(MD(),'F',sp.xb,FR).svg;
o+=markB(Ly);
o+=ln(FR(0,-4),FR(0,124),INK,.8,AX)+ln(LF(0,-4),LF(0,124),INK,.8,AX)+IGUI.axLine(TP(-60,0),TP(60,0),[{t:60*k,pr:2},12.5*k,107.5*k],k,INK,.8,LREC)+IGUI.axLine(TP(0,-60),TP(0,60),[{t:60*k,pr:2},12.5*k,107.5*k],k,INK,.8,LREC);
const sb=bboxOf(secLoops()[0].map(q=>SC(q[0],q[1])),0);
if(draft){o+=IGUI.secMark(FR(T.x1,T.z1),FR(T.x2,T.z2),k,'А')+`<defs>${hatchPat('iglShH'+mode,IGUI.hatchDeg(T.th))}</defs><path d="${secPath(SC)}" fill="url(#iglShH${mode})" fill-rule="evenodd" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>`
+ln(SC(G.ua-8,0),SC(G.ue+8,0),INK,.8,AX)+`<text x="${f((sb[0]+sb[2])/2)}" y="${f(sb[1]-12)}" class="igs-let" text-anchor="middle">А–А</text>`;
pts.push([sb[0],sb[1]-40],[sb[2],sb[3]],FR(T.x1-14,T.z1-14),FR(T.x2+14,T.z2+14));}
pts.push(FR(-90,152),FR(80,-6),LF(-80,0),LF(80,150),TP(-100,-75),TP(100,80));
{const tc=TP(0,0);c+=marks(Ly,{half:1,prof:1})+[12.5,25].map(r=>`<circle cx="${f(tc[0])}" cy="${f(tc[1])}" r="${f(r*k)}" fill="none" stroke="${INK}" stroke-width=".7"/>`).join('')
+IGS.dimsSVG(IG_DIMS[5].d,{F:q=>FR(q[0],q[1]),L:q=>LF(q[0],q[1]),T:q=>TP(q[0],q[1])});}
pts.push(TP(-100,-80),TP(100,82),TP(84,-80),LF(80,0),FR(-80,0));
if(draft){
const lab=labeler();
c+=ln(FR(T.x1,T.z1),FR(T.x2,T.z2),INK,.7,AX);
[0,25,120].forEach(z=>c+=ln(FR(55,z),LF(-60,z),CONN,.9));[[0,-55,0],[0,-40,25],[0,-30,120],[0,25,120],[0,12.5,0],[0,-12.5,120],[0,-6.25,0]].forEach(p=>{c+=ln(FR(p[0],p[2]),LF(p[1],p[2]),CONN,.7)+dot(LF(p[1],p[2]),AUX,2.2);});
G.P.forEach(P=>{const F=FR(T.X(P.u),T.Z(P.u)),x=T.X(P.u),ym=Math.min(...P.ys,0);c+=ln(F,SC(P.u,ym),CONN,.8)+ln(F,TP(x,Math.min(...P.ys)),CONN,.6)+dot(F,AUX,2.2);
const tw=twin(G.P,P);if(tw)t+=lab(F,tw,AUX,-18-8*(tw.length-3),-5);P.ys.forEach(y=>{c+=dot(SC(P.u,y),AUX,2.2)+dot(TP(x,y),AUX,2);});P.ys.forEach((y,j)=>{t+=lab(SC(P.u,y),P.ns[j]+'₁',AUX,6,13)+lab(TP(x,y),P.ns[j]+'′',AUX,6,13);});});t+=lab.flush(o+c+t);lab.boxes.forEach(b=>pts.push([b[0],b[1]],[b[2],b[3]]));}
let B=bboxOf(pts,18),fr='';
if(draft){const bw=k*70,bh=k*34;B[3]+=bh+12;const bx=B[2]-bw-10,by=B[3]-bh-10;
fr=`<rect x="${f(B[0])}" y="${f(B[1])}" width="${f(B[2]-B[0])}" height="${f(B[3]-B[1])}" fill="#fff" stroke="${INK}" stroke-width=".8"/><rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" fill="#fff" stroke="${INK}" stroke-width=".8"/>`
+['Задача № 2','Вариант № 5','Фамилия И. О.','Группа ______'].map((x,i)=>`<text x="${f(bx+12)}" y="${f(by+bh*(i+.82)/4)}" class="igl-tbt">${x}</text>`).join('');}
else{REC.s.forEach(g=>pts.push([g[0],g[1]],[g[2],g[3]]));pts.push(...IGS.textPts(o+c+t));const S=IGS.fmtSheet(pts,VN);B=S.B;fr=S.fr;o=S.pre+o;t+=S.post;}
return`<svg class="igs-sheet igl-sv" viewBox="${f(B[0])} ${f(B[1])} ${f(B[2]-B[0])} ${f(B[3]-B[1])}" role="img" aria-label="${draft?'Черновик':'Чистовик'}, вариант 5">${fr}${col}${o}${c}${t}</svg>`;}
function camP(st,S){const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cp=Math.cos(S.pit),sp=Math.sin(S.pit),F=[sy*cp,cy*cp,-sp];
let R=[F[1],-F[0],0];const l=Math.hypot(R[0],R[1])||1;R=[R[0]/l,R[1]/l,0];const U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];
const w=st.clientWidth,h=st.clientHeight,us=S.R*2.25/S.zoom*Math.max(1,h/w),C=S.C,tx=S.tx||0,ty=S.ty||0,Cc=[C[0]+tx*R[0]+ty*U[0],C[1]+tx*R[1]+ty*U[1],C[2]+tx*R[2]+ty*U[2]];
return{w,h,P:p=>{const d=[p[0]-Cc[0],p[1]-Cc[1],p[2]-Cc[2]];return[w/2+(d[0]*R[0]+d[1]*R[1]+d[2]*R[2])/us*h,h/2-(d[0]*U[0]+d[1]*U[1]+d[2]*U[2])/us*h];}};}
function planeOverlay(st,M,get){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','igx-sp');svg.setAttribute('aria-hidden','true');st.appendChild(svg);
const paint=()=>{const o=get();if(!o||!st.clientWidth){svg.innerHTML='';return;}const{w,h,P}=camP(st,M.S),T=TR();svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
const Q=(u,y)=>[T.x1+T.c*u,y,T.z1+T.s*u],u0=-8,u1=T.L+8,Y=68,pp=[Q(u0,-Y),Q(u1,-Y),Q(u1,Y),Q(u0,Y)].map(P);
let s=o.fill==null?'':`<polygon points="${pp.map(q=>f(q[0])+','+f(q[1])).join(' ')}" fill="#3a63e6" fill-opacity="${o.fill}" stroke="#1f47b8" stroke-opacity=".7" stroke-width="1.3"/>`;
const d=[T.s,0,-T.c];
(o.pts||[]).forEach(q=>{const a=P(q.p);s+=`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${q.cur?4:2.6}" fill="${q.cur?'#c9302c':'#7d8596'}" stroke="#fff" stroke-width="1.2"/>`+(q.t?`<text x="${f(a[0]+6)}" y="${f(a[1]-5)}" class="igu-pt" fill="#c9302c">${q.t}</text>`:'');});
if(o.fill!=null)[u0,u1].forEach(u=>{const a=Q(u,-Y),b=[a[0]-d[0]*30,a[1],a[2]-d[2]*30],A=P(a),B=P(b),dx=A[0]-B[0],dy=A[1]-B[1],l=Math.hypot(dx,dy);if(l<6)return;const ux=dx/l,uy=dy/l;
s+=`<line x1="${f(B[0])}" y1="${f(B[1])}" x2="${f(A[0]-ux*8)}" y2="${f(A[1]-uy*8)}" stroke="#c9302c" stroke-width="2.4"/><path d="M${f(A[0])},${f(A[1])} L${f(A[0]-ux*12-uy*5)},${f(A[1]-uy*12+ux*5)} L${f(A[0]-ux*12+uy*5)},${f(A[1]-uy*12-ux*5)}Z" fill="#c9302c"/><text x="${f(B[0]-ux*10)}" y="${f(B[1]-uy*10+5)}" class="igu-pt" fill="#c9302c" text-anchor="middle">А</text>`;});
svg.innerHTML=s;};
const od=M.v.draw;M.v.draw=sc=>{od(sc);paint();};if(window.ResizeObserver)new ResizeObserver(paint).observe(st);return{paint};}
const MODES=[['part','Деталь'],['fa','Фронтальный разрез'],['pr','Профильный разрез'],['pl','Плоскость А–А'],['sec','Сечение А–А']];
const CAP={part:'Деталь целиком.',
fa:'Фронтальный разрез на главном виде: убрана передняя правая четверть. Слева — вид, справа — разрез; штриховка — там, где прошла плоскость.',
pr:'Профильный разрез: убрана левая половина по плоскости симметрии x = 0. Так выглядит вид слева.',
pl:'Наклонная плоскость А–А. Красные стрелки — направление взгляда: сверху-слева, перпендикулярно плоскости.',
sec:'Плоскость А–А срезала деталь. Заштрихованная фигура — сечение; на чертеже его строят в натуральную величину.',
sec7:'Сечение А–А: осталась только фигура в самой плоскости — так её видно по стрелкам, в натуральную величину.'};
function mount3d(v){const st=$(v,'#iglSt'),md=MD(),T=TR(),xb=IGUI.igSpec(md).xb||0;let M=null,mode='part',ov=null,grp=0,only1=false;
const PINK=[.95,.62,.64,.5];
const ptsOf=()=>{if(!grp||(mode!=='sec'&&mode!=='sec7'))return[];const o=[];SG().P.forEach(P=>{if(P.g>grp&&grp<6)return;if(only1&&P.n!==1)return;const cur=P.g===grp;
P.ys.forEach((y,j)=>o.push({p:[T.X(P.u),y,T.Z(P.u)],cur,t:cur?String(P.ns[j]):''}));});return o;};
const VIEW={part:{yaw:-0.62,pit:0.42,zoom:1},fa:{yaw:-0.62,pit:0.36,zoom:1},pr:{yaw:0.95,pit:0.36,zoom:1},pl:{yaw:1.0,pit:0.5,zoom:1},sec:{yaw:1.0,pit:0.55,zoom:1},sec7:{yaw:Math.PI/2,pit:Math.PI/2-T.th,zoom:1.05}};
const set=(m,move,g,one)=>{mode=m;grp=g||0;only1=!!one;$$(v,'#iglModes button').forEach(b=>{const on=b.dataset.m===m||(m==='sec7'&&b.dataset.m==='sec');b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
$(v,'#iglCap').textContent=CAP[m];if(!M)return;
Object.assign(M.S,{part:{cut:0},fa:{cut:1,off:0,pl:[0,0,0,xb]},pr:{cut:3,off:0},pl:{cut:0},sec:{cut:4,pl:T.pl(0)},sec7:{cut:7,pl:T.pl(0)}}[m]);M.S.tint=m==='sec'||m==='sec7'?PINK:null;
if(move!==false)M.to(VIEW[m]);else M.draw();ov&&ov.paint();};
if(GL())lazy(st,()=>{M=IGUI.mountViewer(st,md,{state:Object.assign({cut:0},VIEW.part),home:VIEW.part,onTouch:()=>{const h=$(st,'.igx-hint');if(h)h.style.opacity=0;}});
if(!M){st.insertAdjacentHTML('afterbegin','<div class="igx-nogl">Не удалось запустить 3D на этом устройстве.</div>');return;}
ov=planeOverlay(st,M,()=>mode==='pl'?{fill:.16}:mode==='sec'?{fill:0,pts:ptsOf()}:mode==='sec7'?{fill:null,pts:ptsOf()}:null);set(mode,true,grp);});
$$(v,'#iglModes button').forEach(b=>b.addEventListener('click',()=>{set(b.dataset.m);buzz();}));
set(mode,false);return{set};}
function lazy(el,fn){if(!el)return;if(!('IntersectionObserver'in window)){fn();return;}const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();if(el.isConnected)fn();}},{rootMargin:'200px'});io.observe(el);}
const PTY=84,PGX=168;
const PFR=(x,z)=>[k*x,-k*z],PTP=(x,y)=>[k*x,k*(PTY-y)],PLF=(y,z)=>[k*(PGX-y),-k*z];
const PRJ={F:p=>PFR(p[0],p[2]),T:p=>PTP(p[0],p[1]),L:p=>PLF(p[1],p[2])},PMK={F:'″',T:'′',L:'‴'};
const PVN={F:'главный вид',T:'вид сверху',L:'вид слева'},PVI={F:'на главном виде',T:'на виде сверху',L:'на виде слева'};
const PVD={F:[0,-1,0],T:[0,0,1],L:[-1,0,0]};
const HL='#d17a12',OKC='#1f8a4c';
const PXB=()=>PXB.c!=null?PXB.c:(PXB.c=IGUI.igSpec(MD()).xb||0);
const KEEP={F:p=>Math.max(PXB()-p[0],p[1]),T:()=>1,L:p=>p[0]};
const PJ=()=>PJ.c||(PJ.c=IG3.jc(MD().tree)),imJ=(v,q)=>Math.max(PJ()(q[0],q[1],q[2]),-KEEP[v](q));
function stOn(p,n,v){if(KEEP[v](p)<-1e-6)return'r';const d=PVD[v],q=[p[0]+n[0]*.06,p[1]+n[1]*.06,p[2]+n[2]*.06];
for(let s=0.02;s<180;){const j=imJ(v,[q[0]+d[0]*s,q[1]+d[1]*s,q[2]+d[2]*s]);if(j<-0.002)return'h';s+=Math.min(1,Math.max(0.02,j*0.5));}return'v';}
const vis=E=>E.vis||(E.vis={F:stOn(E.p,E.nr,'F'),T:stOn(E.p,E.nr,'T'),L:stOn(E.p,E.nr,'L')});
const pn=(E,v)=>E.n+PMK[v];
const VSW={v:'выколотая — видна',h:'крестик — закрыта материалом',r:'крестик — убрана разрезом'};
const f1=v=>String(Math.round(Math.abs(v)*10)/10).replace('.',',');
const zCone=r=>25+(40-r)*9.5;
const MKS=s=>`<svg class="igp-mk" viewBox="-8 -8 16 16" aria-hidden="true">${s==='v'?'<circle r="4.6" fill="#fff" stroke="currentColor" stroke-width="2"/>':'<path d="M-5,-5L5,5M-5,5L5,-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'}</svg>`;
const chk=E=>({t:'Проверь',im:'all',act:['Связи сходятся: ″ и ′ — на одной вертикали, ″ и ‴ — на одной горизонтали, глубина на виде сверху и слева одна.',
['F','T','L'].map(v=>`<b>${pn(E,v)}</b> ${MKS(vis(E)[v])} ${VSW[vis(E)[v]].split(' — ')[1]}`).join(' · ')]});
function pex(){if(pex.c)return pex.c;const L=[],c30=Math.cos(Math.PI/6);
{const x=-30,z=12,y=-Math.sqrt(55*55-x*x),E={n:'A',k:'фланец',p:[x,y,z],nr:[x/55,y/55,0],exp:'vvr',
c:[{t:'pt',v:'F',st:0,giv:1},{t:'hi',cir:55,st:0},{t:'vl',st:1},{t:'alt',v:'T',q:[x,-y,z],st:1},{t:'pt',v:'T',st:1},{t:'hl',st:2},{t:'dp',st:2},{t:'pt',v:'L',st:2}]};
E.s=[{t:'На чём точка',im:'F',act:['<b>A″</b> — на фланце, в половине вида. Видна → A спереди, на цилиндре Ø110.']},
{t:'Вид сверху: цилиндр — окружность',im:'T',act:['Вертикаль из A″ до окружности Ø110. Точка спереди — берём нижнее пересечение: <b>A′</b>.']},
{t:'Вид слева: высота и глубина',im:'L',act:[`Высота — горизонталью из A″. Глубину ${f1(y)} мм — циркулем от оси вида сверху, переносим от оси вида слева вправо (перёд): <b>A‴</b>.`,'Левую половину разрез убрал → крестик.']},
chk(E)];L.push(E);}
{const x=20,y=-45,z=25,E={n:'B',k:'грань фланца',p:[x,y,z],nr:[0,0,1],exp:'rvv',
c:[{t:'pt',v:'T',st:0,giv:1},{t:'hi',cir:40,st:0},{t:'hi',cir:55,st:0},{t:'hi',v:'F',a:[-55,0,25],b:[55,0,25],st:1},{t:'vl',st:1},{t:'pt',v:'F',st:1},{t:'hi',v:'L',a:[0,-55,25],b:[0,55,25],st:2},{t:'hl',st:2},{t:'dp',st:2},{t:'pt',v:'L',st:2}]};
E.s=[{t:'На чём точка',im:'T',act:['<b>B′</b> — между Ø80 и Ø110 и видна → верхняя грань фланца, высота 25.']},
{t:'Главный вид: грань — прямая',im:'F',act:['Вертикаль из B′ до линии высоты 25 — <b>B″</b>.','Передняя правая четверть вырезана → крестик.']},
{t:'Вид слева',im:'L',act:[`Горизонталь из B″, глубина ${f1(y)} — циркулем вправо: <b>B‴</b>. Грань видна ребром → выколотая.`]},
chk(E)];L.push(E);}
{const x=-15,z=80,r=rCone(z),y=-Math.sqrt(r*r-x*x),E={n:'C',k:'конус',p:[x,y,z],nr:[x/r,y/r,0.1],exp:'vvr',
c:[{t:'pt',v:'F',st:0,giv:1},{t:'par',r,st:1},{t:'vl',st:2},{t:'alt',v:'T',q:[x,-y,z],st:2},{t:'pt',v:'T',st:2},{t:'hl',st:3},{t:'dp',st:3},{t:'pt',v:'L',st:3}]};
E.s=[{t:'На чём точка',im:'F',act:['<b>C″</b> — на конусе, видна → спереди. Конус ни на одном виде не линия — нужна параллель.']},
{t:'Параллель через точку',im:'T',act:[`Горизонталь через C″ до очерка — параллель радиуса ${f1(r)}. Сверху это окружность того же радиуса.`]},
{t:'Вид сверху',im:'T',act:['Вертикаль из C″ до параллели, нижнее пересечение — <b>C′</b>.']},
{t:'Вид слева',im:'L',act:[`Горизонталь из C″, глубина ${f1(y)} — циркулем вправо: <b>C‴</b>. Левая половина убрана → крестик.`]},
chk(E)];L.push(E);}
{const x=22,y=25,r=Math.hypot(x,y),z=zCone(r),E={n:'D',k:'конус сзади',p:[x,y,z],nr:[x/r,y/r,0.1],exp:'hvh',
c:[{t:'pt',v:'T',st:0,giv:1},{t:'parT',r,st:1},{t:'parF',r,st:2},{t:'vl',st:3},{t:'pt',v:'F',st:3},{t:'hl',st:4},{t:'dp',st:4},{t:'pt',v:'L',st:4}]};
E.s=[{t:'На чём точка',im:'T',act:['<b>D′</b> — на конусе, выше и правее осей: точка сзади справа.']},
{t:'Параллель через D′',im:'T',act:[`Окружность через D′ с центром на оси: r = √(22² + 25²) ≈ ${f1(r)} мм.`]},
{t:'Высота параллели',im:'F',act:[`Циркуль раствором r — от оси до очерка конуса: там высота ≈ ${f1(z)}. Проводим параллель.`]},
{t:'Главный вид',im:'F',act:['Вертикаль из D′ до параллели — <b>D″</b>. D сзади, за сечением → крестик.']},
{t:'Вид слева',im:'L',act:['Горизонталь из D″, глубина 25 — циркулем <b>влево</b> (зад): <b>D‴</b>. Это дальняя стенка → крестик.']},
chk(E)];L.push(E);}
{const z=60,r=rHole(z),t=0.4,x=t*r*c30,y=r-t*1.5*r,E={n:'E',k:'стенка полости',p:[x,y,z],nr:[-c30,-0.5,0],exp:'vvv',
c:[{t:'pt',v:'F',st:0,giv:1},{t:'hi',v:'T',a:[0,12.5,0],b:[12.5*c30,-6.25,0],st:0},{t:'hi',v:'T',a:[0,25,120],b:[25*c30,-12.5,120],st:0},
{t:'ln',v:'F',a:[-r*c30,0,z],b:[r*c30,0,z],st:1,dash:'6 4'},{t:'tri',r,st:1},{t:'triR',r,st:1},{t:'vl',st:2},{t:'pt',v:'T',st:2},{t:'hl',st:3},{t:'dp',st:3},{t:'pt',v:'L',st:3}]};
E.s=[{t:'На чём точка',im:'F',act:['<b>E″</b> — в разрезе, внутри полости. Спереди всё вырезано, видна задняя правая грань пирамиды.']},
{t:'Срез на высоте точки',im:'T',act:[`Горизонталь через E″ режет полость по треугольнику, вписанному в окружность r = ${f1(r)}. Радиус — циркулем: от оси до заднего ребра на виде слева.`]},
{t:'Вид сверху',im:'T',act:['Вертикаль из E″ до задней правой стороны треугольника — <b>E′</b>.']},
{t:'Вид слева',im:'L',act:[`Горизонталь из E″, глубина ${f1(y)} — циркулем влево (зад): <b>E‴</b>. Стенка за разрезом смотрит на нас → выколотая.`]},
chk(E)];L.push(E);}
{const z=48,y=rHole(z),E={n:'F',k:'ребро полости',p:[0,y,z],nr:[0,-1,0],exp:'vvv',
c:[{t:'pt',v:'L',st:0,giv:1},{t:'hi',v:'L',a:[0,12.5,0],b:[0,25,120],st:0},{t:'hi',v:'F',a:[0,12.5,0],b:[0,25,120],st:1},{t:'hi',v:'T',a:[0,12.5,0],b:[0,25,120],st:1},
{t:'hl',st:2},{t:'pt',v:'F',st:2},{t:'dp',st:3},{t:'vl',st:3},{t:'pt',v:'T',st:3}]};
E.s=[{t:'На чём точка',im:'L',act:['<b>F‴</b> — на контуре полости в профильном разрезе: это заднее ребро пирамиды.']},
{t:'Ребро на всех видах',im:'all',act:['Точка на ребре → её проекции на проекциях ребра: спереди — на оси, сверху — отрезок на оси позади центра.']},
{t:'Главный вид',im:'F',act:['Горизонталь из F‴ до оси — <b>F″</b>. В разрезе ребро открыто → выколотая.']},
{t:'Вид сверху',im:'T',act:[`Глубина ${f1(y)} — циркулем вверх от оси (зад): <b>F′</b>.`]},
chk(E)];L.push(E);}
{const y=28,z=60,E={n:'G',k:'в штриховке',p:[0,y,z],nr:[-1,0,0],cutp:'L',exp:'hhv',
c:[{t:'pt',v:'L',st:0,giv:1},{t:'hi',v:'F',a:[0,0,-4],b:[0,0,124],st:1},{t:'hi',v:'T',a:[0,-58,0],b:[0,58,0],st:1},{t:'hl',st:1},{t:'pt',v:'F',st:1},{t:'dp',st:2},{t:'vl',st:2},{t:'pt',v:'T',st:2}]};
E.s=[{t:'На чём точка',im:'L',act:['<b>G‴</b> — в штриховке: точка в самой секущей плоскости x = 0, сзади, в стенке конуса.']},
{t:'Главный вид — на оси',im:'F',act:['x = 0 → на оси. Горизонталь из G‴ — <b>G″</b>. Внутри стенки → крестик.']},
{t:'Вид сверху',im:'T',act:[`Глубина ${y} — циркулем вверх по оси: <b>G′</b>. Сверху закрыта конусом → крестик.`]},
chk(E)];L.push(E);}
return pex.c=L;}
const PBOX=()=>bboxOf([PFR(-72,132),PFR(72,-8),PTP(-72,-64),PTP(72,62),PLF(72,132),PLF(-72,-8)],16);
function ptBase(){const Ly={FR:PFR,TP:PTP,LF:PLF},sp=IGUI.igSpec(MD());
return img(DR(sp.fk,0,sp.xb),0,0)+(sp.xb?IGUI.wavyIn(MD(),'F',sp.xb,PFR).svg:'')+img(DR('top'),0,k*PTY)+img(DR(sp.lk,0,sp.yb),k*PGX,0)
+ln(PFR(0,-4),PFR(0,124),INK,.8,AX)+IGUI.axLine(PTP(-60,0),PTP(60,0),[{t:60*k,pr:2},12.5*k,107.5*k],k,INK,.8,LREC)+IGUI.axLine(PTP(0,-60),PTP(0,60),[{t:60*k,pr:2},12.5*k,107.5*k],k,INK,.8,LREC)+ln(PLF(0,-4),PLF(0,124),INK,.8,AX)
+marks(Ly,{half:1,prof:1});}
function pmark(q,s,col){if(REC)REC.d.push([q[0],q[1]]);if(s==='v')return`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4.6" fill="#fff" stroke="${col}" stroke-width="2.2"/>`;
const a=5;return`<path d="M${f(q[0]-a)},${f(q[1]-a)}L${f(q[0]+a)},${f(q[1]+a)}M${f(q[0]-a)},${f(q[1]+a)}L${f(q[0]+a)},${f(q[1]-a)}" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>`;}
function compass(a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<8)return'';let nx=-dy/L,ny=dx/L;if(ny>0.01||(Math.abs(ny)<=0.01&&nx<0)){nx=-nx;ny=-ny;}
const h=Math.max(22,L*0.6),H=[(a[0]+b[0])/2+nx*h,(a[1]+b[1])/2+ny*h],T=[H[0]+nx*13,H[1]+ny*13],C='#3b4256';
return`<g class="igp-cmp">${[a,b].map(q=>`<line x1="${f(H[0])}" y1="${f(H[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${C}" stroke-width="2.6" stroke-linecap="round"/>`).join('')}<line x1="${f(H[0])}" y1="${f(H[1])}" x2="${f(T[0])}" y2="${f(T[1])}" stroke="${C}" stroke-width="3.6" stroke-linecap="round"/><circle cx="${f(H[0])}" cy="${f(H[1])}" r="4.2" fill="#fff" stroke="${C}" stroke-width="2"/><circle cx="${f(a[0])}" cy="${f(a[1])}" r="2.4" fill="${C}"/></g>`;}
function ptSVG(E,cur,o){REC={s:[],d:[]};try{return ptBody(E,cur,o||{});}finally{REC=null;}}
function ptBody(E,cur,o){const p=E.p,V=vis(E),lab=labeler();let b=ptBase(),h='',g='',t='',cm='';
const C=E.c.filter(c=>c.st<=cur),now=c=>c.st===cur,lc=c=>now(c)?RES:CONN;
C.forEach(c=>{
if(c.t==='hi')h+=c.cir!=null?circ(PTP(0,0),c.cir*k,HL,2.2):ln(PRJ[c.v](c.a),PRJ[c.v](c.b),HL,2.6);
else if(c.t==='par'||c.t==='parT'||c.t==='parF'){const col=now(c)?RES:AUX,z=p[2],r=c.r;
if(c.t!=='parT')g+=ln(PFR(-r,z),PFR(r,z),col,1.3,'6 4');
if(c.t!=='parF')g+=circ(PTP(0,0),r*k,col,1.3,'6 4');
if(c.t==='parT')g+=ln(PTP(0,0),PRJ.T(p),col,1.3);
if(c.t==='parF'){g+=ln(PFR(0,z),PFR(r,z),col,2.2)+tick(PFR(0,z),PFR(r,z),col);if(now(c))cm+=compass(PFR(0,z),PFR(r,z));}}
else if(c.t==='tri'){const col=now(c)?RES:AUX,r=c.r,V3=[90,210,330].map(a=>PTP(r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)));
g+=circ(PTP(0,0),r*k,col,1.1,'5 4')+pl(V3.concat([V3[0]]),col,1.2)+ln(V3[0],V3[2],col,2.4);}
else if(c.t==='triR'){const r=c.r;g+=ln(PLF(0,p[2]),PLF(r,p[2]),AUX,2.2)+tick(PLF(0,p[2]),PLF(r,p[2]))+ln(PTP(0,0),PTP(0,r),AUX,2.2)+tick(PTP(0,0),PTP(0,r));if(now(c))cm+=compass(PLF(0,p[2]),PLF(r,p[2]))+compass(PTP(0,0),PTP(0,r));}
else if(c.t==='vl')g+=ln(PRJ.F(p),PRJ.T(p),lc(c),1.1);
else if(c.t==='hl')g+=ln(PRJ.F(p),PRJ.L(p),lc(c),1.1);
else if(c.t==='dp'&&Math.abs(p[1])>0.3){const Tq=PRJ.T(p),Lq=PRJ.L(p),T0=PTP(p[0],0),L0=PLF(0,p[2]);
g+=ln(T0,Tq,AUX,2.2)+tick(T0,Tq)+ln(L0,Lq,AUX,2.2)+tick(L0,Lq);
if(now(c)){cm+=compass(T0,Tq)+compass(L0,Lq);t+=lab([(T0[0]+Tq[0])/2,(T0[1]+Tq[1])/2],f1(p[1]),AUX,8,6)+lab([(L0[0]+Lq[0])/2,(L0[1]+Lq[1])/2],f1(p[1]),AUX,-10,18);}}
else if(c.t==='ln')g+=ln(PRJ[c.v](c.a),PRJ[c.v](c.b),lc(c),1.1,c.dash);
else if(c.t==='alt'&&now(c)){const q=PRJ[c.v](c.q);t+=`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4.5" fill="none" stroke="${SOFT}" stroke-width="1.6" stroke-dasharray="3 2"/>`+lab(q,'?',SOFT,8,16);}});
C.filter(c=>c.t==='pt').forEach(c=>{const q=PRJ[c.v](p),col=c.giv?INK:now(c)||cur>=E.s.length-1?RES:AUX;t+=pmark(q,V[c.v],col)+lab(q,pn(E,c.v),col,8,-8);});
(o.marks||[]).forEach(m=>{const cl=m.ok==null?'#0f9d8a':m.ok?OKC:RES;t+=m.s?pmark(m.q,m.s,cl):`<circle cx="${f(m.q[0])}" cy="${f(m.q[1])}" r="7" fill="none" stroke="${cl}" stroke-width="2.2"/>`+ln([m.q[0]-11,m.q[1]],[m.q[0]+11,m.q[1]],cl,1.3)+ln([m.q[0],m.q[1]-11],[m.q[0],m.q[1]+11],cl,1.3);});
const cap=(q,tx)=>`<text x="${f(q[0])}" y="${f(q[1])}" class="igl-cap">${tx}</text>`;
t+=cap([-56*k,-128*k],'главный вид')+cap([-56*k,k*(PTY+60)+14],'вид сверху')+cap([k*(PGX-56),-128*k],'вид слева (разрез)');
t+=lab.flush(b+h+g+t);
const B=PBOX();
return`<svg class="igs-sheet igl-sv igp-sv" viewBox="${f(B[0])} ${f(B[1])} ${f(B[2]-B[0])} ${f(B[3]-B[1])}" role="img" aria-label="Точка ${E.n}: ${E.k}"><rect x="${f(B[0])}" y="${f(B[1])}" width="${f(B[2]-B[0])}" height="${f(B[3]-B[1])}" fill="#fff"/>${b}${h}${g}${cm}${t}</svg>`;}
const P3CUT={F:()=>({cut:1,off:0,pl:[0,0,0,PXB()]}),L:()=>({cut:3,off:0}),T:()=>({cut:0}),all:()=>({cut:0})};
const P3CAM={F:{yaw:-0.55,pit:0.3,zoom:0.62},L:{yaw:0.95,pit:0.3,zoom:0.62},T:{yaw:-0.45,pit:0.62,zoom:0.62},all:{yaw:0.68,pit:0.42,zoom:0.5}};
const PIMG={F:()=>{const sp=IGUI.igSpec(MD());return DR(sp.fk,0,sp.xb);},T:()=>DR('top'),L:()=>{const sp=IGUI.igSpec(MD());return DR(sp.lk,0,sp.yb);}};
function ptOverlay(st,M,get){const NS='http://www.w3.org/2000/svg',mk=c=>{const s=document.createElementNS(NS,'svg');s.setAttribute('class',c);s.setAttribute('aria-hidden','true');return s;};
const bk=mk('igp-back'),svg=mk('igx-sp');st.insertBefore(bk,st.firstChild);st.appendChild(svg);
const md=MD(),bb=md.box,Cm=[(bb[0][0]+bb[1][0])/2,(bb[0][1]+bb[1][1])/2,(bb[0][2]+bb[1][2])/2],R=Math.hypot(bb[1][0]-bb[0][0],bb[1][1]-bb[0][1],bb[1][2]-bb[0][2])/2,sc=R*1.62,gp=R*0.32;
const X=bb[1][0]+gp,Y=bb[1][1]+gp,Z0=bb[0][2]-gp,xa=Cm[0]-sc/2,ya=Cm[1]-sc/2,zt=Cm[2]+sc/2;
const PL={F:{q:[[xa,Y,Z0],[X,Y,Z0],[X,Y,zt],[xa,Y,zt]],at:p=>[p[0],Y,p[2]],im:[[Cm[0]-sc/2,Y,Cm[2]+sc/2],[Cm[0]+sc/2,Y,Cm[2]+sc/2],[Cm[0]-sc/2,Y,Cm[2]-sc/2]],n:'П₂'},
T:{q:[[xa,ya,Z0],[X,ya,Z0],[X,Y,Z0],[xa,Y,Z0]],at:p=>[p[0],p[1],Z0],im:[[Cm[0]-sc/2,Cm[1]+sc/2,Z0],[Cm[0]+sc/2,Cm[1]+sc/2,Z0],[Cm[0]-sc/2,Cm[1]-sc/2,Z0]],n:'П₁'},
L:{q:[[X,ya,Z0],[X,Y,Z0],[X,Y,zt],[X,ya,zt]],at:p=>[X,p[1],p[2]],im:[[X,Cm[1]+sc/2,Cm[2]+sc/2],[X,Cm[1]-sc/2,Cm[2]+sc/2],[X,Cm[1]+sc/2,Cm[2]-sc/2]],n:'П₃'}};
const URL={};const url=v=>URL[v]||(URL[v]=(()=>{try{return PIMG[v]().url;}catch(e){return'';}})());
const paint=()=>{const G=get();if(!G||!st.clientWidth){svg.innerHTML=bk.innerHTML='';return;}const{E,im}=G,{w,h,P}=camP(st,M.S),V=vis(E),vs=im==='all'?['F','T','L']:[im];
[bk,svg].forEach(x=>x.setAttribute('viewBox',`0 0 ${w} ${h}`));
const pt2=q=>{const a=P(q);return f(a[0])+','+f(a[1]);},L2=(a,c,cl,wd,da)=>{const A=P(a),B=P(c);return`<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${cl}" stroke-width="${wd}" stroke-linecap="round"${da?` stroke-dasharray="${da}"`:''}/>`;};
let b='',s='';
vs.forEach(v=>{const Q=PL[v],o=P(Q.im[0]),u=P(Q.im[1]),z=P(Q.im[2]),A=Q.at(E.p),a=P(A);
b+=`<polygon points="${Q.q.map(pt2).join(' ')}" fill="#e9dcb8" fill-opacity=".55" stroke="#8a7442" stroke-opacity=".7" stroke-width="1"/>`;
const U=url(v);if(U)b+=`<image href="${U}" width="1" height="1" preserveAspectRatio="none" opacity=".9" style="mix-blend-mode:multiply" transform="matrix(${f(u[0]-o[0])} ${f(u[1]-o[1])} ${f(z[0]-o[0])} ${f(z[1]-o[1])} ${f(o[0])} ${f(o[1])})"/>`;
const c=P(Q.q[3]);b+=`<text x="${f(c[0]+8)}" y="${f(c[1]+20)}" class="igu-pl" fill="#7a6440">${Q.n}</text>`;
b+=V[v]==='v'?`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="5" fill="#fff" stroke="#c9302c" stroke-width="2.2"/>`:`<path d="M${f(a[0]-5)},${f(a[1]-5)}L${f(a[0]+5)},${f(a[1]+5)}M${f(a[0]-5)},${f(a[1]+5)}L${f(a[0]+5)},${f(a[1]-5)}" stroke="#c9302c" stroke-width="2.6" stroke-linecap="round"/>`;
b+=`<text x="${f(a[0]+8)}" y="${f(a[1]-7)}" class="igu-pt" fill="#c9302c">${pn(E,v)}</text>`;
s+=L2(E.p,A,'#3567b5',2,'6 5');
if(im==='all')return;const d=PVD[v],q0=E.p.map((c,i)=>c+E.nr[i]*.06),seg=[];let cur=null;
for(let k2=0;k2<=60;k2+=1){const x=[q0[0]+d[0]*k2,q0[1]+d[1]*k2,q0[2]+d[2]*k2],m=V[v]==='r'?'r':seg.some(S=>S.m==='h')?'x':imJ(v,x)<-0.002?'h':'v';if(!cur||cur.m!==m){if(cur)cur.b=x;cur={m,a:x,b:x};seg.push(cur);}cur.b=x;}
seg.forEach(S=>{s+=L2(S.a,S.b,S.m==='v'?OKC:S.m==='h'?'#c9302c':'#7d8596',S.m==='h'?4:S.m==='x'?1.6:3,S.m==='v'||S.m==='x'?'':'7 5');});
const e=P([q0[0]+d[0]*64,q0[1]+d[1]*64,q0[2]+d[2]*64]);s+=`<text x="${f(e[0]+5)}" y="${f(e[1]+4)}" class="igu-pt" fill="#3b4256">глаз</text>`;});
const a=P(E.p);s+=`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="6" fill="#c9302c" stroke="#fff" stroke-width="2"/><text x="${f(a[0]+9)}" y="${f(a[1]-8)}" class="igu-pt" fill="#c9302c">${E.n}</text>`;
bk.innerHTML=b;svg.innerHTML=s;};
const od=M.v.draw;M.v.draw=sc2=>{od(sc2);paint();};if(window.ResizeObserver)new ResizeObserver(paint).observe(st);return{paint};}
const P3CAP=(E,im)=>{const V=vis(E);if(im==='all')return'Три плоскости — три проекции '+E.n;
return`${{F:'П₂ — главный вид',T:'П₁ — вид сверху',L:'П₃ — вид слева'}[im]} · ${V[im]==='v'?'к глазу по воздуху → видна':V[im]==='h'?'к глазу через материал → крестик':'часть убрана разрезом → крестик'}`;};
const PSF=[
{t:'на боковой поверхности фланца (цилиндр Ø110)',gv:['F','L'],g:R=>{const a=R()*2*Math.PI;return{p:[55*Math.cos(a),55*Math.sin(a),4+R()*17],n:[Math.cos(a),Math.sin(a),0]};}},
{t:'на верхней грани фланца',gv:['T'],g:R=>{const a=R()*2*Math.PI,r=43+R()*10;return{p:[r*Math.cos(a),r*Math.sin(a),25],n:[0,0,1]};},
ok:p=>[[1,1],[1,-1],[-1,1],[-1,-1]].every(([sx,sy])=>Math.hypot(p[0]-sx*HX,p[1]-sy*HX)>8)&&!(Math.abs(p[1])<9&&Math.abs(p[0])>38)&&!(Math.abs(p[0])<9&&Math.abs(p[1])>38)},
{t:'на конусе',gv:['F','T','L'],cone:1,g:R=>{const z=32+R()*80,a=R()*2*Math.PI,r=rCone(z);return{p:[r*Math.cos(a),r*Math.sin(a),z],n:[Math.cos(a),Math.sin(a),0.1]};}},
{t:'на передней грани полости-пирамиды',gv:['T'],g:R=>{const z=10+R()*100,r=rHole(z);return{p:[(R()*1.6-0.8)*r*Math.cos(Math.PI/6),-r/2,z],n:[0,1,0.05]};}},
{t:'на задней грани полости-пирамиды',gv:['F','T','L'],tri:1,g:R=>{const z=10+R()*100,r=rHole(z),sd=R()<.5?-1:1,t=0.12+R()*0.76;return{p:[sd*t*r*Math.cos(Math.PI/6),r-t*1.5*r,z],n:[-sd*Math.cos(Math.PI/6),-0.5,0.05]};}},
{t:'на заднем ребре полости-пирамиды',gv:['F','T','L'],g:R=>{const z=10+R()*100;return{p:[0,rHole(z),z],n:[0,-1,0.05]};}},
{t:'в штриховке профильного разреза',gv:['L'],g:R=>{const z=28+R()*88,y=(R()*2-1)*40;return{p:[0,y,z],n:[-1,0,0]};},ok:p=>PJ()(...p)<-0.6},
{t:'в штриховке фронтального разреза',gv:['F'],g:R=>{const z=28+R()*88,x=-2+R()*42;return{p:[x,0,z],n:[0,-1,0]};},ok:p=>PJ()(...p)<-0.6}];
const PNM=['K','M','N','P','S','T','R','L'];
function ptTask(){for(let i=0;i<200;i++){const s=PSF[Math.floor(Math.random()*PSF.length)],G=s.g(Math.random),p=G.p;if(s.ok&&!s.ok(p))continue;
const v=s.gv[Math.floor(Math.random()*s.gv.length)],E={n:PNM[Math.floor(Math.random()*PNM.length)],p,nr:G.n,sf:s,v};
if(vis(E)[v]!=='v')continue;
const c=[{t:'pt',v,st:0,giv:1},{t:'pt',v:'F',st:1},{t:'pt',v:'T',st:1},{t:'pt',v:'L',st:1},{t:'vl',st:1},{t:'hl',st:1},{t:'dp',st:1}].filter((c,j)=>j===0||c.t!=='pt'||c.v!==v);
if(s.cone)c.push({t:'par',r:rCone(p[2]),st:1});if(s.tri)c.push({t:'tri',r:rHole(p[2]),st:1});
E.c=c;E.s=[{},{}];return E;}return null;}
function trainer(v){const box=$(v,'#igpTr');if(!box)return;let E=null,marks=[],done=false,sc={ok:0,n:0,row:0};
try{Object.assign(sc,JSON.parse(sessionStorage.getItem('igp_sc')||'{}'));}catch(e){}
const need=()=>['F','T','L'].filter(w=>w!==E.v),region=(x,y)=>x<k*84?(y<k*12?'F':'T'):(y<k*12?'L':null);
const draw=()=>{$(v,'#igpTrPic').innerHTML=ptSVG(E,done?1:0,{marks});const left=need().filter(w=>!marks.some(m=>m.v===w)),noS=marks.filter(m=>!m.s);
$(v,'#igpTrVis').innerHTML=done?'':need().map(w=>{const m=marks.find(m=>m.v===w);return`<div class="igp-vrow"><b>${E.n+PMK[w]}</b><button class="btn${m&&m.s==='v'?' on':''}" data-vw="${w}" data-s="v"${m?'':' disabled'}>○ видна</button><button class="btn${m&&m.s==='h'?' on':''}" data-vw="${w}" data-s="h"${m?'':' disabled'}>× не видна</button></div>`;}).join('');
$(v,'#igpTrGo').disabled=done||left.length>0||noS.length>0;$(v,'#igpTrScore').textContent=sc.n?`Верно ${sc.ok} из ${sc.n}`+(sc.row>1?` · подряд ${sc.row}`:''):'';
if(!done)$(v,'#igpTrRes').innerHTML=left.length?`Нажми, где ${left.map(w=>`<b>${E.n+PMK[w]}</b>`).join(' и ')}.`:noS.length?'Отметь видимость.':'Нажимай «Проверить».';};
const next=()=>{E=ptTask();marks=[];done=false;$(v,'#igpTrQ').innerHTML=`<b>${pn(E,E.v)}</b> ${PVI[E.v]}, точка ${E.sf.t}. Найди две другие проекции.`;draw();};
$(v,'#igpTrPic').addEventListener('click',e=>{if(done)return;const sv=$(v,'#igpTrPic svg');if(!sv||!sv.getScreenCTM)return;const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(sv.getScreenCTM().inverse()),w=region(q.x,q.y);
if(!w||w===E.v){$(v,'#igpTrRes').innerHTML=w?`${E.n+PMK[w]} уже дана.`:'Здесь нет вида.';return;}
const old=marks.find(m=>m.v===w);marks=marks.filter(m=>m.v!==w).concat([{v:w,q:[q.x,q.y],s:old&&old.s}]);buzz();draw();});
$(v,'#igpTrVis').addEventListener('click',e=>{const b=e.target.closest('button[data-vw]');if(!b||done)return;const m=marks.find(m=>m.v===b.dataset.vw);if(m){m.s=b.dataset.s;buzz();draw();}});
$(v,'#igpTrGo').addEventListener('click',()=>{const sv=$(v,'#igpTrPic svg'),px=sv&&sv.getScreenCTM?sv.getScreenCTM().a:1,tol=Math.max(4.5,14/(px*k)),msg=[],V=vis(E);
marks.forEach(m=>{const P=PRJ[m.v](E.p),d=Math.hypot(m.q[0]-P[0],m.q[1]-P[1])/k;
const mir=m.v==='T'?PRJ.T([E.p[0],-E.p[1],E.p[2]]):m.v==='L'?PRJ.L([E.p[0],-E.p[1],E.p[2]]):null,dm=mir?Math.hypot(m.q[0]-mir[0],m.q[1]-mir[1])/k:1e9,nm=pn(E,m.v);
const at=d<=tol&&(d<dm||Math.abs(E.p[1])<1),sOk=(m.s==='v')===(V[m.v]==='v');
m.ok=at&&sOk;
const where=at?'на месте':dm<=Math.max(tol,d)&&Math.abs(E.p[1])>=1?(m.v==='T'?'не та половина — перёд на виде сверху внизу':'перёд и зад перепутаны — перёд на виде слева справа от оси'):`мимо на ${f1(d)} мм`;
msg.push(`<b>${nm}</b> ${where}${sOk?'':`, а отметка — ${VSW[V[m.v]]}`}.`);});
const all=marks.every(m=>m.ok);done=true;sc.n++;if(all){sc.ok++;sc.row++;}else sc.row=0;try{sessionStorage.setItem('igp_sc',JSON.stringify(sc));}catch(e){}
$(v,'#igpTrRes').innerHTML=`<b class="${all?'igp-ok':'igp-bad'}">${all?'Защищено!':'Пока нет.'}</b> ${msg.join(' ')}`;draw();buzz();});
$(v,'#igpTrNext').addEventListener('click',()=>{next();buzz();});
box.igpTask=()=>E;
next();}
function pointsPage(v){
const tabs=pex().map((E,j)=>`<button role="tab" data-e="${j}"><b>${E.n}</b> · ${E.k}</button>`).join('');
v.innerHTML=pageHTML({crumbs:[[SUBJ.ig.name,H('ig')],['Учиться',H('ig','learn')],['Защита: проекции точки']],next:null,noBottom:true,cls:'igx igl igp',body:`
   <div class="igl-head"><span class="igx-k">Защита ДЗ 2 · вариант 5</span><h1>Научись защищать точки <span class="igp-beta">бета</span></h1>
    <p class="lead">Преподаватель ставит точку на одном изображении — находишь две другие и отмечаешь видимость.</p><p class="igp-bnote">Раздел в бете: видимость и построения проверяются автоматически, но если что-то не сходится с твоим листом — напиши.</p></div>
   <div class="igp-key">
    <span>${MKS('v')} видна</span><span>${MKS('h')} не видна: закрыта или убрана разрезом</span>
    <span><b>x</b> вертикаль ″↔′</span><span><b>z</b> горизонталь ″↔‴</span><span><b>y</b> циркулем от осей ′↔‴</span>
   </div>
   <div class="igl-modes igp-tabs" id="igpEx" role="tablist" aria-label="Точка">${tabs}</div>
   <section class="igl-main">
    <div class="igl-3d">
     <div class="igx-stage igl-stage" id="igpSt">${GL()?'':'<div class="igx-nogl">Браузер не поддерживает WebGL — 3D недоступно.</div>'}<div class="igp-cap" id="igpCap"></div></div>
    </div>
    <div class="igl-steps" id="igpSteps">
     <div class="igl-nav"><button class="btn" data-a="-1">← Назад</button><div class="igl-nt"><small id="igpN"></small></div><button class="btn pri" data-a="1">Дальше →</button></div>
     <b class="igl-ttl igp-ttl" id="igpT"></b>
     <div class="igb-nums" id="igpNums"></div>
     <div class="igx-dwg igl-pic" id="igpPic"></div>
     <div class="igp-txt" id="igpD"></div>
    </div>
   </section>
   <h2 class="igx-h2">Проверь себя</h2>
   <div class="igl-steps igp-tr" id="igpTr">
    <p class="igp-q" id="igpTrQ"></p>
    <div class="igx-dwg igl-pic igp-tap" id="igpTrPic"></div>
    <div class="igp-vis" id="igpTrVis"></div>
    <p class="igp-res" id="igpTrRes" aria-live="polite"></p>
    <div class="igp-acts"><button class="btn pri" id="igpTrGo">Проверить</button><button class="btn" id="igpTrNext">Другая точка</button><small id="igpTrScore"></small></div>
   </div>
   <a class="igx-xl igx-xl-go" href="${H('ig','learn')}"><b>Весь лист по шагам</b> — вариант 5 →</a>`});
const X=pex();let e=0,i=0;
try{const s=JSON.parse(sessionStorage.getItem('igp_at')||'[0,0]');e=Math.max(0,Math.min(X.length-1,+s[0]||0));i=Math.max(0,Math.min(X[e].s.length-1,+s[1]||0));}catch(_){}
const st=$(v,'#igpSt');let M=null,ov=null;
const im=()=>X[e].s[i].im||X[e].c[0].v;
const cam=move=>{const E=X[e],w=im();$(v,'#igpCap').textContent=P3CAP(E,w);
if(!M)return;Object.assign(M.S,P3CUT[w](),{clear:1});M.S.tint=null;if(move!==false)M.to(P3CAM[w]);else M.draw();ov&&ov.paint();};
if(GL())lazy(st,()=>{M=IGUI.mountViewer(st,MD(),{state:Object.assign({cut:0,clear:1},P3CAM[im()]),home:P3CAM[im()]});
if(!M){st.insertAdjacentHTML('afterbegin','<div class="igx-nogl">Не удалось запустить 3D на этом устройстве.</div>');return;}
ov=ptOverlay(st,M,()=>({E:X[e],im:im()}));cam();});
const show=()=>{const E=X[e],s=E.s[i];let svg='';try{svg=ptSVG(E,i);}catch(err){console.error(err);}
$(v,'#igpPic').innerHTML=svg||'<div class="igx-given-l">Не удалось построить на этом устройстве.</div>';
$(v,'#igpN').textContent=`Точка ${E.n} · шаг ${i+1} из ${E.s.length}`;$(v,'#igpT').textContent=s.t;
$(v,'#igpD').innerHTML=s.act.map(x=>`<p>${x}</p>`).join('');
$(v,'#igpNums').innerHTML=E.s.map((x,j)=>`<button data-k="${j}" title="${x.t}" aria-label="Шаг ${j+1}. ${x.t}" class="${j===i?'on':j<i?'done':''}"></button>`).join('');
$$(v,'.igp-tabs button[data-e]').forEach(b=>{const on=+b.dataset.e===e;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
const last=i===E.s.length-1;$(v,'#igpSteps [data-a="-1"]').disabled=e===0&&i===0;const nb=$(v,'#igpSteps [data-a="1"]');nb.disabled=last&&e===X.length-1;nb.textContent=last&&e<X.length-1?'Точка '+X[e+1].n+' →':'Дальше →';
try{sessionStorage.setItem('igp_at',JSON.stringify([e,i]));}catch(_){}};
$$(v,'#igpSteps [data-a]').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.a,E=X[e];
if(d>0&&i===E.s.length-1&&e<X.length-1){e++;i=0;}else if(d<0&&i===0&&e>0){e--;i=X[e].s.length-1;}else i=Math.max(0,Math.min(E.s.length-1,i+d));show();cam();buzz();}));
$(v,'#igpNums').addEventListener('click',ev=>{const b=ev.target.closest('button[data-k]');if(!b)return;i=+b.dataset.k;show();cam();});
$$(v,'.igp-tabs button[data-e]').forEach(b=>b.addEventListener('click',()=>{e=+b.dataset.e;i=0;show();cam();buzz();}));
cam(false);show();trainer(v);
NEXT=null;return'Научись защищать точки · '+SUBJ.ig.name;}
const RULES=[
['Виды',`<p>Вид — изображение обращённой к наблюдателю видимой части поверхности; невидимые части допускается показывать штриховыми, если это сокращает число изображений ${G('ГОСТ 2.305, разд. 4')}. Главный вид — на фронтальной плоскости; вид сверху — под ним, вид слева — справа. В проекционной связи виды не подписывают ${G('разд. 5')}.</p>`],
['Разрезы',`<p>Разрез — изображение предмета, мысленно рассечённого плоскостью: показывают то, что в плоскости, и то, что за ней ${G('разд. 6')}. Симметричное изображение — половина вида и половина разреза, граница — ось; если на ось попадает ребро — волнистая линия. Разрез не обозначают, только если плоскость — плоскость симметрии предмета в целом и разрез стоит в проекционной связи. Обозначение — разомкнутая линия: штрихи не пересекают контур, стрелки — направление взгляда, у стрелок — одна и та же буква; над изображением — та же буква через тире, например «А–А».</p>`],
['Сечения',`<p>Сечение — только то, что получается в самой секущей плоскости ${G('разд. 7')}. Вынесенное сечение — контур сплошной основной линией, оно предпочтительнее наложенного. Обозначают как разрез; по построению и расположению сечение соответствует направлению стрелок; допускается переносить в любое место поля, а повёрнутое — со знаком «повёрнуто». Если плоскость проходит через ось отверстия-тела вращения, его контур показывают полностью.</p>`],
['Штриховка',`<p>Металл — тонкие параллельные линии под 45° к рамке, к оси или к контуру изображения; если под 45° к рамке штрихи совпадают с контуром или осью — 30° или 60° ${G('ГОСТ 2.306')}. Наклон в одну сторону и одинаковый шаг (1–10 мм) на всех разрезах и сечениях одной детали.</p>`]];
function page(v){
v.innerHTML=pageHTML({crumbs:[[SUBJ.ig.name,H('ig')],['Обучение']],next:null,noBottom:true,cls:'igx igl',body:`
   <div class="igl-head"><span class="igx-k">ДЗ 2 «Построение изображений» · вариант 5</span><h1>Виды, разрезы и сечения</h1>
    <p class="lead">Деталь в 3D и её чертёж по шагам — по ГОСТ 2.305 и 2.306.</p>${IGBETA()}</div>
   <section class="igl-main">
    <div class="igl-3d">
     <div class="igl-modes" id="iglModes" role="tablist" aria-label="Что показать в 3D">${MODES.map(m=>`<button role="tab" data-m="${m[0]}">${m[1]}</button>`).join('')}</div>
     <div class="igx-stage igl-stage" id="iglSt">${GL()?'':'<div class="igx-nogl">Браузер не поддерживает WebGL — 3D недоступно.</div>'}<div class="igx-hint">тяни — вращать · двумя пальцами — зум</div></div>
     <p class="igx-mcap" id="iglCap"></p>
    </div>
    <div class="igl-steps" id="iglSteps">
     <div class="igl-nav"><button class="btn" data-a="-1">← Назад</button><div class="igl-nt"><small id="iglN"></small></div><button class="btn pri" data-a="1">Дальше →</button></div>
     <b class="igl-ttl" id="iglT"></b>
     <div class="igb-nums">${ST.map((s,j)=>`<button data-k="${j}" title="${s.t}" aria-label="Шаг ${j+1}. ${s.t}"></button>`).join('')}</div>
     <div class="igx-dwg igl-pic" id="iglPic"></div>
     <div class="igl-leg"><span><i class="r"></i>строим сейчас</span><span><i class="c"></i>линия связи</span><span><i class="b"></i>глубина — равные отрезки</span><span><i class="g"></i>уже построено</span></div>
     <div class="igl-why"><div id="iglD"></div><span class="igl-gost" id="iglG"></span></div>
    </div>
   </section>
   <a class="igx-xl igp-go" href="${H('ig','points')}"><b>Скоро защита?</b> Научись защищать точки: как по одной проекции найти две другие →</a>
   <h2 class="igx-h2">Как из 3D получаются виды</h2>
   <div id="iglUnf"></div>
   <h2 class="igx-h2">Правила ГОСТ 2.305 и 2.306 — коротко</h2>
   <div class="igl-rules">${RULES.map(r=>`<details class="igx-th"><summary><b>${r[0]}</b></summary>${r[1]}</details>`).join('')}</div>
   <a class="igx-xl igx-xl-go" href="${HDZ('ig2')}"><b>Понял метод?</b> Теперь свой вариант ДЗ № 2 →</a>`});
const D3=mount3d(v);let i=0;try{i=Math.max(0,Math.min(ST.length-1,+sessionStorage.getItem('igl_step')||0));}catch(e){}
const show=(move)=>{const s=ST[i];let svg='';try{svg=stepSVG(i);}catch(e){console.error(e);}
$(v,'#iglPic').innerHTML=svg||'<div class="igx-given-l">Не удалось построить на этом устройстве.</div>';
$(v,'#iglN').textContent='Шаг '+(i+1)+' из '+ST.length;$(v,'#iglT').textContent=s.t;$(v,'#iglD').innerHTML=`<b class="igl-h">Делаем</b><ol>${s.act.map(x=>`<li>${x}</li>`).join('')}</ol><b class="igl-h">Почему так</b><p>${s.why}</p>`;$(v,'#iglG').textContent=s.g||'';$(v,'#iglG').hidden=!s.g;
$$(v,'.igb-nums button').forEach(b=>{const j=+b.dataset.k;b.classList.toggle('on',j===i);b.classList.toggle('done',j<i);});
$(v,'#iglSteps [data-a="-1"]').disabled=i===0;$(v,'#iglSteps [data-a="1"]').disabled=i===ST.length-1;
D3.set(s.m,move,s.g2||0,s.one);try{sessionStorage.setItem('igl_step',String(i));}catch(e){}};
$$(v,'#iglSteps [data-a]').forEach(b=>b.addEventListener('click',()=>{i=Math.max(0,Math.min(ST.length-1,i+ +b.dataset.a));show();buzz();}));
$$(v,'.igb-nums button').forEach(b=>b.addEventListener('click',()=>{i=+b.dataset.k;show();}));
show(false);
lazy($(v,'#iglUnf'),()=>{try{IGUI.mountUnfold($(v,'#iglUnf'),MD());}catch(e){console.error(e);}});
NEXT=null;return'Виды, разрезы и сечения · '+SUBJ.ig.name;}
return{view:v=>page(v),points:v=>pointsPage(v),PEX:()=>pex(),ptSVG,ptVis:{stOn,imJ,PSF,PVD},ST,stepSVG,sheet,stampK};
})();
window.IGS=(function(){
const f=v=>Math.round(v*10)/10,k=3,W=900;
const INK='#15161a',AUX='#3567b5',CONN='#9dbbe0',PK='#f2a7ab',YL='#f3e27a',AX='14 3 2 3';
let REC=null;
const ln=(a,b,col,w,dash)=>{if(dash===AX)dash=IGUI.axDash(Math.hypot(b[0]-a[0],b[1]-a[1]),k);
return(REC&&REC.s.push([a[0],a[1],b[0],b[1]]),`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col||INK}" stroke-width="${w||1}"${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="${dash?'butt':'round'}"/>`);};
const dot=(q,col,r)=>(REC&&REC.d.push([q[0],q[1]]),`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${r||2.4}" fill="${col}"/>`);
const txt=(q,t,cls,anc,extra)=>`<text x="${f(q[0])}" y="${f(q[1])}" class="${cls}"${anc?` text-anchor="${anc}"`:''}${extra||''}>${t}</text>`;
function bbox(pts,pad){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);});return[x0-pad,y0-pad,x1+pad,y1+pad];}
function loopsOn(md,O,U,V,box){return IG3.secShape(md.tree,O,U,V,box,0.3).all;}
const pathOf=(L,map)=>L.map(lp=>lp.map((q,i)=>{const p=map(q);return(i?'L':'M')+f(p[0])+' '+f(p[1]);}).join('')+'Z').join('');
const hatch=(id,deg)=>`<pattern id="${id}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(${90-deg})"><line x1="0" y1="0" x2="0" y2="7" stroke="${INK}" stroke-width=".9"/></pattern>`;
function labeler(){const Q=[];const fn=(q,t,col,dx,dy)=>{Q.push({q,t,col,dx,dy});return'';};fn.boxes=[];
fn.flush=(prev)=>{const OB=REC||{s:[],d:[]},put=[],out=[];
(prev||'').replace(/<text x="([-\d.]+)" y="([-\d.]+)"([^>]*)>([^<]*)<\/text>/g,(m,x,y,a,tx)=>{if(/transform/.test(a))return m;const w=tx.length*11,X=+x,Y=+y,an=/middle/.test(a)?w/2:/end/.test(a)?w:0;put.push([X-an-2,Y-20,X-an+w+2,Y+5]);return m;});
const wOf=t=>[...String(t)].reduce((a,c)=>a+(/[″′‴₁]/.test(c)?6:c==="≡"?13:/[0-9]/.test(c)?10.5:12),0)+2;
const hitSeg=(b,g)=>{const[x1,y1,x2,y2]=g;if(Math.max(x1,x2)<b[0]||Math.min(x1,x2)>b[2]||Math.max(y1,y2)<b[1]||Math.min(y1,y2)>b[3])return false;
const inB=(x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];if(inB(x1,y1)||inB(x2,y2))return true;
const cr=(ax,ay,bx,by)=>{const d=(x2-x1)*(by-ay)-(y2-y1)*(bx-ax);if(Math.abs(d)<1e-9)return false;const u=((ax-x1)*(by-ay)-(ay-y1)*(bx-ax))/d,v=((ax-x1)*(y2-y1)-(ay-y1)*(x2-x1))/d;return u>=0&&u<=1&&v>=0&&v<=1;};
return cr(b[0],b[1],b[2],b[1])||cr(b[2],b[1],b[2],b[3])||cr(b[2],b[3],b[0],b[3])||cr(b[0],b[3],b[0],b[1]);};
Q.forEach(L=>{const w=wOf(L.t),h=17;let best=null,bs=1e18;
const C=[[L.dx,L.dy]];for(const r of[9,15,24,34])for(let a=0;a<16;a++){const t=a*Math.PI/8,cx=Math.cos(t)*(r+w/2),cy=Math.sin(t)*(r+h/2);C.push([cx-w/2,cy+h/2-4]);}
C.forEach(([ox,oy],ci)=>{const x=L.q[0]+ox,y=L.q[1]+oy,b=[x-1,y-h+3,x+w,y+4];
let p=ci?6+Math.hypot(ox+w/2,oy-h/2+4)*0.35:0;
put.forEach(o=>{if(b[0]<o[2]+3&&b[2]>o[0]-3&&b[1]<o[3]+2&&b[3]>o[1]-2)p+=2000;});
OB.d.forEach(d=>{if(d[0]>b[0]-3&&d[0]<b[2]+3&&d[1]>b[1]-3&&d[1]<b[3]+3)p+=600;});
for(const g of OB.s){if(hitSeg(b,g))p+=40;if(p>=bs)break;}
if(p<bs){bs=p;best=[x,y,b];}});
put.push(best[2]);fn.boxes.push(best[2]);out.push(`<text x="${f(best[0])}" y="${f(best[1])}" class="igl-k" fill="${L.col}">${L.t}</text>`);});
return out.join('');};
return fn;}
function snapDims(list,SG,AXS,bad,away){return dimFix(list,SG,AXS,bad,away);}
const DIM_E=0.4;
function dimPrep(raw,ax){const key=p=>Math.round(p[0]*50)+','+Math.round(p[1]*50),out={s:[],c:[],t:[]};
[0,1].forEach(hf=>{let S=raw.filter(g=>!!g.h===!!hf&&key([g[0],g[1]])!==key([g[2],g[3]]));const N=new Map();
{const par=new Map(),fd=x=>{while(par.get(x)!==x){par.set(x,par.get(par.get(x)));x=par.get(x);}return x;},un=(a,b)=>{if(!par.has(a))par.set(a,a);if(!par.has(b))par.set(b,b);const A=fd(a),B=fd(b);if(A!==B)par.set(A,B);};
const K=g=>[key([g[0],g[1]]),key([g[2],g[3]])];S.forEach(g=>{const[a,b]=K(g);un(a,b);});const len=new Map();S.forEach(g=>{const r=fd(K(g)[0]);len.set(r,(len.get(r)||0)+Math.hypot(g[2]-g[0],g[3]-g[1]));});
S=S.filter(g=>len.get(fd(K(g)[0]))>=0.3);}
S.forEach((g,i)=>{[key([g[0],g[1]]),key([g[2],g[3]])].forEach(k=>{if(!N.has(k))N.set(k,[]);N.get(k).push(i);});});
const used=new Uint8Array(S.length),pt=(g,e)=>e?[g[2],g[3]]:[g[0],g[1]];
const walk=(i0,e0)=>{const P=[pt(S[i0],e0),pt(S[i0],1-e0)];used[i0]=1;let i=i0,e=1-e0;
for(;;){const k=key(pt(S[i],e)),nb=N.get(k);if(nb.length!==2)break;const j=nb[0]===i?nb[1]:nb[0];if(used[j])break;used[j]=1;const ej=key(pt(S[j],0))===k?1:0;P.push(pt(S[j],ej));i=j;e=ej;}
return P;};
const chains=[];S.forEach((g,i)=>{if(used[i])return;const ka=key(pt(g,0)),kb=key(pt(g,1));if(N.get(ka).length===2&&N.get(kb).length===2)return;chains.push(walk(i,N.get(ka).length===2?1:0));});
S.forEach((g,i)=>{if(!used[i]){const P=walk(i,0);P.closed=true;chains.push(P);}});
const dp=(P,a,b,keep)=>{let m=-1,d=0;const A=P[a],B=P[b],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1e-9;
for(let i=a+1;i<b;i++){const q=l<1e-6?Math.hypot(P[i][0]-A[0],P[i][1]-A[1]):Math.abs((P[i][0]-A[0])*dy-(P[i][1]-A[1])*dx)/l;if(q>d){d=q;m=i;}}if(d>0.03){keep[m]=1;dp(P,a,m,keep);dp(P,m,b,keep);}};
chains.forEach(P=>{const n=P.length,closed=!!P.closed;if(n<3)return;
[0,1].forEach(c=>{for(let i=0;i<n;i++){if(!closed&&i===0)continue;const pv=P[(i-1+n)%n],q=P[i];if(Math.abs(pv[c]-q[c])<=0.02)continue;
let j=i;while((closed||j<n-1)&&Math.abs(P[(j+1)%n][c]-q[c])<=0.02&&(j-i)<n)j++;if(!closed&&j>=n-1)continue;const nx=P[(j+1)%n],r=P[j%n];
if((pv[c]-q[c])*(nx[c]-q[c])<=1e-9)continue;if(Math.abs(r[1-c]-q[1-c])>3)continue;
const t=[(q[0]+r[0])/2,(q[1]+r[1])/2];t.ax=1-c;if(hf)t.h=1;out.t.push(t);}});});
chains.forEach(P=>{if(P.length<2)return;const keep=new Uint8Array(P.length);keep[0]=keep[P.length-1]=1;dp(P,0,P.length-1,keep);const Q=P.filter((p,i)=>keep[i]);
for(let i=1;i<Q.length;i++){const g=[Q[i-1][0],Q[i-1][1],Q[i][0],Q[i][1]];if(hf)g.h=1;out.s.push(g);}
});
const ND=[],HG=new Map(),hk=(x,y)=>Math.floor(x/0.2)+','+Math.floor(y/0.2);
N.forEach((ids,k)=>{const D=[];let P=null;
ids.forEach(i=>{const g=S[i],e=key([g[0],g[1]])===k?0:1,a=e?[g[2],g[3]]:[g[0],g[1]],b=e?[g[0],g[1]]:[g[2],g[3]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);P=a;D.push([(b[0]-a[0])/l,(b[1]-a[1])/l]);});
const n={P,D};ND.push(n);const h=hk(P[0],P[1]);if(!HG.has(h))HG.set(h,[]);HG.get(h).push(n);});
ND.forEach(n=>{const cx=Math.floor(n.P[0]/0.2),cy=Math.floor(n.P[1]/0.2);let D=[];
for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)(HG.get((cx+dx)+','+(cy+dy))||[]).forEach(m=>{if(Math.hypot(m.P[0]-n.P[0],m.P[1]-n.P[1])<0.1)D=D.concat(m.D);});
if(n.D.some(d=>!D.some(q=>q!==d&&d[0]*q[0]+d[1]*q[1]<-0.985))){const c=[n.P[0],n.P[1]];if(hf)c.h=1;out.c.push(c);}});});
{const PT=[],GR=new Map(),gk=(x,y)=>Math.floor(x/1.5)+','+Math.floor(y/1.5);
raw.forEach(g=>{[[g[0],g[1]],[g[2],g[3]]].forEach(p=>{p.h=g.h;PT.push(p);const k=gk(p[0],p[1]);if(!GR.has(k))GR.set(k,[]);GR.get(k).push(p);});});
PT.forEach(p=>{const cx=Math.floor(p[0]/1.5),cy=Math.floor(p[1]/1.5),N=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)(GR.get((cx+dx)+','+(cy+dy))||[]).forEach(q=>{if(q!==p&&Math.hypot(q[0]-p[0],q[1]-p[1])<1.5)N.push(q);});
if(N.length<4)return;
[0,1].forEach(c=>{const o2=1-c;for(const sg of[1,-1]){if(N.some(q=>(q[c]-p[c])*sg>0.005))continue;if(!N.some(q=>q[o2]-p[o2]>0.3)||!N.some(q=>p[o2]-q[o2]>0.3))continue;
if(out.t.some(t=>t.ax===o2&&Math.hypot(t[0]-p[0],t[1]-p[1])<0.5))continue;const t=[p[0],p[1]];t.ax=o2;if(p.h)t.h=1;out.t.push(t);}});});}
(ax||[]).forEach(g=>{const q=g.slice();q.axis=1;out.s.push(q);});
return out;}
function dimOn(G,A,ax){const o=1-ax;
for(const c of G.c)if(Math.hypot(c[0]-A[0],c[1]-A[1])<DIM_E)return c;
for(const c of G.t)if(c.ax===ax&&Math.hypot(c[0]-A[0],c[1]-A[1])<DIM_E)return c;
for(const g of G.s){const a=[g[0],g[1]],b=[g[2],g[3]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<1e-6)continue;
const t=Math.max(0,Math.min(1,((A[0]-a[0])*dx+(A[1]-a[1])*dy)/(l*l)));if(Math.hypot(a[0]+dx*t-A[0],a[1]+dy*t-A[1])>DIM_E)continue;
if(Math.abs((o?dy:dx))/l<0.1)return g;}
return null;}
function dimBases(G,A,ax){const o=1-ax,u=A[o],out=[];
const E9=DIM_E*0.9;
G.c.forEach(c=>{if(Math.abs(c[o]-u)<=E9)out.push({t:c[ax],h:!!c.h});});
G.t.forEach(c=>{if(c.ax===ax&&Math.abs(c[o]-u)<=E9)out.push({t:c[ax],h:!!c.h});});
for(const g of G.s){const a=[g[0],g[1]],b=[g[2],g[3]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<0.5||Math.abs(b[o]-a[o])>0.02)continue;
if(Math.abs((a[o]+b[o])/2-u)>E9-0.02)continue;
[a,b].forEach(e=>out.push({t:e[ax],h:!!g.h}));}
return out;}
function dimAxis(G,A,ax){const o=1-ax,u=A[o],par=G.s.filter(g=>!g.axis&&Math.abs(g[2+o]-g[o])<0.02&&Math.abs(g[2+ax]-g[ax])>0.5);let best=null;
par.forEach(g=>{const d=g[o]-u;if(d<0.5||d>60)return;par.forEach(h=>{if(Math.abs(h[o]-u+d)>0.05)return;
const lo=Math.max(Math.min(g[ax],g[2+ax]),Math.min(h[ax],h[2+ax])),hi=Math.min(Math.max(g[ax],g[2+ax]),Math.max(h[ax],h[2+ax]));if(hi-lo<0.5)return;
if(!best||d<best.d)best={d,lo:Math.min(g[ax],g[2+ax],h[ax],h[2+ax]),hi:Math.max(g[ax],g[2+ax],h[ax],h[2+ax])};});});
if(!best)return null;const seg=[0,0,0,0];seg[o]=u;seg[2+o]=u;seg[ax]=best.lo-3;seg[2+ax]=best.hi+3;seg.small=2*best.d<12-1e-6;return seg;}
const DIMG=new WeakMap();
const dimG=(SG,AXS,V)=>{const raw=SG[V]||[];let m=DIMG.get(raw);if(!m)DIMG.set(raw,m={});const k=V;return m[k]||(m[k]=dimPrep(raw,(AXS||{})[V]));};
function dimFix(list,SG,AXS,bad,away){AXS=AXS||{};const NEWAX=[],RELOC=[];
const fix=(V,A,ax,at,d,bad,noAx)=>{if(!(SG[V]||[]).length)return A;const G=dimG(SG,AXS,V);
const on=dimOn(G,A,ax);
if(on&&on.axis&&Math.abs(on[2+1-ax]-on[1-ax])<0.02){const tE=(on[ax]-at)*(A[ax]-at)>0&&Math.abs(on[ax]-at)<Math.abs(on[2+ax]-at)?on[ax]:on[2+ax];
if((tE-at)*(A[ax]-at)>0&&Math.abs(tE-at)<Math.abs(A[ax]-at)){const q=A.slice();q[ax]=tE;return q;}return A;}
if(on)return axCont(G,A,ax,at);
const side=Math.sign(A[ax]-at)||1,C=dimBases(G,A,ax).filter(c=>(c.t-at)*side>0.5);
if(!C.length){const isC=(x,y)=>G.c.some(c=>Math.hypot(c[0]-x,c[1]-y)<0.05),edge=g=>isC(g[0],g[1])&&isC(g[2],g[3]);
let cb=null;G.s.forEach(g=>{if(g.axis||g.cont)return;const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy);if(l<5||!edge(g))return;
if(Math.abs((A[0]-g[0])*dy-(A[1]-g[1])*dx)/l>DIM_E)return;const t=((A[0]-g[0])*dx+(A[1]-g[1])*dy)/(l*l);if(t>=-0.01&&t<=1.01)return;
const e=t<0?[g[0],g[1]]:[g[2],g[3]],dd=Math.hypot(A[0]-e[0],A[1]-e[1]);if(dd>60)return;if(!cb||dd<cb.dd)cb={dd,e};});
const sa=noAx?null:dimAxis(G,A,ax);
const far=sa&&cb&&(A[ax]<Math.min(sa[ax],sa[2+ax])-1||A[ax]>Math.max(sa[ax],sa[2+ax])+1);
if(sa&&!far&&!G.s.some(q=>q.auto&&q.every((v,i)=>Math.abs(v-sa[i])<0.05))){sa.auto=1;sa.axis=1;G.s.push(sa);NEWAX.push({V,seg:sa,small:sa.small});return fix(V,A,ax,at,d,bad);}
if(noAx===true){if(bad)bad.push({d,V,A,why:'на прямой выносной нет элемента'});return A;}
if(cb){const E2=[cb],isC2=(x,y)=>G.c.some(c=>Math.hypot(c[0]-x,c[1]-y)<0.15);G.s.forEach(g=>{if(g.axis||g.cont)return;const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy);if(l<5||!isC2(g[0],g[1])||!isC2(g[2],g[3]))return;
if(Math.abs((A[0]-g[0])*dy-(A[1]-g[1])*dx)/l>DIM_E)return;const t=((A[0]-g[0])*dx+(A[1]-g[1])*dy)/(l*l);if(t>=-0.01&&t<=1.01)return;
const e=t<0?[g[0],g[1]]:[g[2],g[3]],dd=Math.hypot(A[0]-e[0],A[1]-e[1]);if(dd>60||E2.some(x=>Math.hypot(x.e[0]-e[0],x.e[1]-e[1])<0.05))return;E2.push({dd,e});});
E2.forEach(x=>{const sc=[x.e[0],x.e[1],A[0],A[1]];sc.cont=1;G.s.push(sc);NEWAX.push({V,seg:sc,cont:1});});const c=[A[0],A[1]];G.c.push(c);return A;}
const o=1-ax,X=[];G.s.forEach(g=>{if(g.axis||g.cont)return;const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy);if(l<5||!edge(g))return;const ca=Math.abs(ax?dy:dx)/l;if(ca<0.17||ca>0.98)return;
const den=g[2+o]-g[o];if(Math.abs(den)<1e-6)return;const sp=(A[o]-g[o])/den;if(sp>-0.01&&sp<1.01)return;const t=g[ax]+sp*(g[2+ax]-g[ax]);
const e=sp<0?[g[0],g[1]]:[g[2],g[3]],P=[0,0];P[o]=A[o];P[ax]=t;if(Math.hypot(P[0]-e[0],P[1]-e[1])>80||(t-at)*side<=0.5)return;X.push({t,e,P,h:!!g.h});});
X.forEach(x=>{x.n=X.filter(y=>Math.abs(y.t-x.t)<0.3).length;});const XX=X.filter(x=>x.n>1);
if(XX.length){XX.sort((p,q)=>(p.h-q.h)||Math.abs(p.t-A[ax])-Math.abs(q.t-A[ax]));
const best=XX[0],grp=XX.filter(y=>Math.abs(y.t-best.t)<0.3);
grp.forEach(x=>{const sc=[x.e[0],x.e[1],best.P[0],best.P[1]];sc.cont=1;G.s.push(sc);NEWAX.push({V,seg:sc,cont:1});});const c=best.P.slice();G.c.push(c);return best.P.slice();}
if(bad)bad.push({d,V,A,why:'на прямой выносной нет элемента'});return A;}
C.sort((p,q)=>(p.h-q.h)*1e6+Math.abs(p.t-A[ax])-Math.abs(q.t-A[ax]));
const q=A.slice();q[ax]=C[0].t;return axCont(G,q,ax,at);};
const axCont=(G,A,ax,at)=>{const o=1-ax,sd=Math.sign(A[ax]-at)||1;let best=null;
G.s.forEach(g=>{if(!g.axis||Math.abs(g[2+o]-g[o])>0.02||Math.abs(g[o]-A[o])>DIM_E)return;[g[ax],g[2+ax]].forEach(t=>{const dd=(t-A[ax])*sd;if(dd>0.05&&dd<=6&&(best==null||dd<best.dd))best={t,dd};});});
if(!best)return A;const q=A.slice();q[ax]=best.t;return q;};
const R=(list||[]).map(d=>{const t=d[1];
if(t==='h'||t==='v'){if(d[6]&&d[6].free){const ax=t==='v'?0:1,q=d.slice();q[2]=fix(d[0],d[2],ax,d[4],d,[],'free');q[3]=fix(d[0],d[3],ax,d[4],d,[],'free');return q;}
const ax=t==='v'?0:1,q=d.slice(),b1=[],b2=[];q[2]=fix(d[0],d[2],ax,d[4],d,b1,true);q[3]=fix(d[0],d[3],ax,d[4],d,b2,true);
const o=1-ax,sym=Math.abs(d[2][o]+d[3][o])<0.05&&Math.abs(d[2][ax]-d[3][ax])<0.05&&Math.abs(d[2][o])>0.5;
if(sym&&(b1.length!==b2.length)){const B=b1.length?q[3]:q[2];return[d[0],t+'1',B,d[4],d[5]].concat(d[6]?[d[6]]:[]);}
if(b1.length&&b2.length&&/^Ø/.test(String(d[5]))){const D=Math.abs(d[3][1-ax]-d[2][1-ax]),u0=(d[2][1-ax]+d[3][1-ax])/2;
const AXN={'T|h':'x','T|v':'y','F|h':'x','F|v':'z','L|h':'y','L|v':'z'}[d[0]+'|'+t],WH={x:[['F',0],['T',0]],y:[['T',1],['L',0]],z:[['F',1],['L',1]]}[AXN];
const ys=[0];for(let v=0.5;v<=200;v+=0.5)ys.push(v,-v);
for(const[V2,ci]of WH){if(V2===d[0]||!(SG[V2]||[]).length)continue;const G2=dimG(SG,AXS,V2),c=v=>ci?[v,u0]:[u0,v],hit=ys.find(v=>circOn(G2,c(v),D/2));
if(hit!=null)return[V2,'dia',c(hit),D,45,12,d[5],1];}}
if(b1.length||b2.length){const r=[d,q,b1,b2];RELOC.push(r);return r;}
return q;}
if(t==='h1'||t==='v1'){const ax=t==='v1'?0:1,q=d.slice();q[2]=fix(d[0],d[2],ax,d[3],d,bad);return q;}
return d;});
const MAP={'F|v':['L','v',0],'L|v':['F','v',0],'F|h':['T','h',0],'T|h':['F','h',0],'T|v':['L','h',1],'L|h':['T','v',1]};
const box=V=>{const G=(SG[V]||[]);let b=[1e9,1e9,-1e9,-1e9];G.forEach(g=>{b=[Math.min(b[0],g[0],g[2]),Math.min(b[1],g[1],g[3]),Math.max(b[2],g[0],g[2]),Math.max(b[3],g[1],g[3])];});return b;};
const SIDE={F:{v:-1,h:1},L:{v:-1,h:1},T:{v:-1,h:-1}};
for(const[d,q,b1,b2]of RELOC){const i=R.indexOf(RELOC.find(r=>r[0]===d));const mp=MAP[d[0]+'|'+d[1]];let done=false;
if(mp&&(SG[mp[0]]||[]).length&&!/^Ø/.test(String(d[5]))){const[V2,t2,swap]=mp,ax2=t2==='v'?0:1,o2=1-ax2,G2=dimG(SG,AXS,V2),B=box(V2);
const co=p=>swap?(d[0]==='T'?p[1]:p[0]):p[d[1]==='v'?1:0];
const FREE2={'T|v':1,'L|h':1},opts=(FREE2[V2+'|'+t2]?[SIDE[V2][t2],-SIDE[V2][t2]]:[SIDE[V2][t2]]).map(sd=>{const cont=sd<0?B[ax2]:B[2+ax2];let at=cont+sd*(10+(sd===SIDE[V2][t2]?((((away||{})[V2]||{})[t2])||0):0));
R.forEach(e=>{if(Array.isArray(e)&&e[0]===V2&&e[1]===t2&&(e[4]-cont)*sd>0)at=sd<0?Math.min(at,e[4]-10):Math.max(at,e[4]+10);});
const pts=[d[2],d[3]].map(p=>{const u=co(p),A=[0,0];A[o2]=u;A[ax2]=at;const C=dimBases(G2,A,ax2).filter(c=>(c.t-at)*-sd>0.5);if(!C.length)return null;
C.sort((x,y)=>(x.h-y.h)*1e6+Math.abs(x.t-at)-Math.abs(y.t-at));const P=[0,0];P[o2]=u;P[ax2]=C[0].t;return P;});
return{at,pts,len:pts[0]&&pts[1]?Math.abs(pts[0][ax2]-at)+Math.abs(pts[1][ax2]-at)+(sd===SIDE[V2][t2]?0:20):1e9};}).sort((a,b)=>a.len-b.len);
const op=opts[0];if(op.len<1e9){R[i]=[V2,t2,op.pts[0],op.pts[1],op.at,d[5]];done=true;}}
if(!done){const ax=d[1]==='v'?0:1,q2=d.slice(),c1=[],c2=[];q2[2]=fix(d[0],d[2],ax,d[4],d,c1);q2[3]=fix(d[0],d[3],ax,d[4],d,c2);
R[i]=q2;if(bad)bad.push(...c1,...c2);}}
R.axes=NEWAX;return R;}
function circOn(G,c,R){return circHits(G,c,R)>=8;}
function circHits(G,c,R){let hit=0;for(let i=0;i<24;i++){const a=i*Math.PI/12,p=[c[0]+R*Math.cos(a),c[1]+R*Math.sin(a)],tg=[-Math.sin(a),Math.cos(a)];
if(G.s.some(g=>{const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy);if(l<1e-6)return false;const t=Math.max(0,Math.min(1,((p[0]-g[0])*dx+(p[1]-g[1])*dy)/(l*l)));
return Math.hypot(g[0]+dx*t-p[0],g[1]+dy*t-p[1])<0.5&&Math.abs((dx*tg[1]-dy*tg[0])/l)<0.3;}))hit++;}return hit;}
function dimIssues(list,SG,AXS,CIR){const out=[];AXS=AXS||{};CIR=CIR||{};
(list||[]).forEach(d=>{const t=d[1],V=d[0];if(!(SG[V]||[]).length)return;const G=dimG(SG,AXS,V);
if(t==='dia'&&!(d[8]&&d[8].axis)){const R=d[3]/2;if(!(CIR[V]||[]).some(q=>Math.hypot(q[0]-d[2][0],q[1]-d[2][1])<0.05&&Math.abs(q[2]-R)<0.05)&&!circOn(G,d[2],R))out.push({d,V,A:d[2],why:'стрелка диаметра — на окружности, которой на изображении нет'});return;}
if(t==='lead'&&!(d[6]&&d[6].free)){const A=d[6]&&d[6].c?[d[6].c[0]+d[6].r,d[6].c[1]]:d[2];if(d[6]&&d[6].c?!circOn(G,d[6].c,d[6].r):!G.s.some(g=>{const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy)||1e-9,u=Math.max(0,Math.min(1,((A[0]-g[0])*dx+(A[1]-g[1])*dy)/(l*l)));return Math.hypot(g[0]+dx*u-A[0],g[1]+dy*u-A[1])<0.3;}))out.push({d,V,A,why:'стрелка выноски не на линии изображения'});return;}
const one=(A,ax,at)=>{if(Math.abs(A[ax]-at)<0.05)return;if(!dimOn(G,A,ax))out.push({d,V,A,why:'выносная не начинается на элементе'});};
if((t==='h'||t==='v')&&!(d[6]&&d[6].free)){const ax=t==='v'?0:1;one(d[2],ax,d[4]);one(d[3],ax,d[4]);}
else if(t==='h1'||t==='v1')one(d[2],t==='v1'?0:1,d[3]);});
(list||[]).forEach(d=>{if(d[1]!=='h'&&d[1]!=='v')return;const ax=d[1]==='v'?0:1,V=d[0];if(!(SG[V]||[]).length)return;if(Math.abs(d[2][ax]-d[4])>0.05||Math.abs(d[3][ax]-d[4])>0.05)return;
const G=dimG(SG,AXS,V),M=[(d[2][0]+d[3][0])/2,(d[2][1]+d[3][1])/2];if(G.s.some(g=>!g.axis&&!g.h&&(()=>{const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy);if(l<0.5||Math.abs(ax?dx:dy)/l<0.95)return false;const t=Math.max(0,Math.min(1,((M[0]-g[0])*dx+(M[1]-g[1])*dy)/(l*l)));return Math.hypot(g[0]+dx*t-M[0],g[1]+dy*t-M[1])<0.3;})()))out.push({d,V,A:M,why:'размерная линия по контурной линии'});});
const L=(list||[]).filter(d=>d[1]==='h'||d[1]==='v');
for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a[0]!==b[0]||a[1]!==b[1])continue;const ax=a[1]==='v'?1:0;
const ov=Math.min(Math.max(a[2][ax],a[3][ax]),Math.max(b[2][ax],b[3][ax]))-Math.max(Math.min(a[2][ax],a[3][ax]),Math.min(b[2][ax],b[3][ax]));
if(ov>0.5&&Math.abs(a[4]-b[4])<7-0.05)out.push({d:b,V:b[0],A:b[2],why:'параллельные размерные линии ближе 7 мм ('+String(a[5])+' и '+String(b[5])+')'});}
return out;}
function dimsSVG(list,M,opt){let o='';const W1=.8;opt=opt||{};
const ar=(q,dx,dy)=>`<path d="M${f(q[0])},${f(q[1])} l${f(dx*12-dy*2.6)},${f(dy*12+dx*2.6)} l${f(dy*5.2)},${f(-dx*5.2)}Z" fill="${INK}"/>`;
const tw=t=>[...String(t)].reduce((a,c)=>a+(/[0-9.,]/.test(c)?11:/[ ]/.test(c)?6:13),0);
const AUTO=!!(opt.auto&&(REC||opt.obs)),OB=AUTO?(opt.obs?opt.obs.slice():REC.s.concat(REC.h||[])):[],TB=AUTO?(opt.obs?(opt.tb||[]).slice():(REC.t||[]).slice()):[],own=(g,i)=>(g.own=i,g);
const LG=(d,m,ag,sd0,ex)=>{const t=d[1];let p,q,tx,sd,a0=null;
if(t==='rad'){const g=ag!=null?ag:d[4],u=[Math.cos(g*Math.PI/180),Math.sin(g*Math.PI/180)],E=ex!=null?ex:d[5];p=m([d[2][0]+u[0]*d[3],d[2][1]+u[1]*d[3]]);q=m([d[2][0]+u[0]*(d[3]+E),d[2][1]+u[1]*(d[3]+E)]);a0=m([d[2][0]+u[0]*(d[3]+1),d[2][1]+u[1]*(d[3]+1)]);tx=d[6];sd=sd0!=null?sd0:d[7];}
else if(t==='lead'){const A=d[6];if(A&&ag!=null){const u=[Math.cos(ag*Math.PI/180),Math.sin(ag*Math.PI/180)],E=ex!=null?ex:A.e;p=m([A.c[0]+u[0]*A.r,A.c[1]+u[1]*A.r]);q=m([A.c[0]+u[0]*(A.r+E),A.c[1]+u[1]*(A.r+E)]);a0=m([A.c[0]+u[0]*(A.r+1),A.c[1]+u[1]*(A.r+1)]);}
else{p=m(d[2]);q=m(d[3]);}tx=d[4];sd=sd0!=null?sd0:d[5];if(!a0){const L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;a0=[p[0]+(q[0]-p[0])*3/L,p[1]+(q[1]-p[1])*3/L];}}
else{const g=ag!=null?ag:d[4],u=[Math.cos(g*Math.PI/180),Math.sin(g*Math.PI/180)],E=ex!=null?ex:d[5];p=m([d[2][0]+u[0]*d[3]/2,d[2][1]+u[1]*d[3]/2]);q=m([d[2][0]-u[0]*(d[3]/2+E),d[2][1]-u[1]*(d[3]/2+E)]);a0=m([d[2][0]-u[0]*(d[3]/2+1),d[2][1]-u[1]*(d[3]/2+1)]);tx=d[6];sd=sd0!=null?sd0:d[7];}
if(AUTO&&Math.abs(q[0]-p[0])>4)sd=q[0]>p[0]?1:-1;
const e=[q[0]+(sd||1)*(tw(tx)+10),q[1]];
return{p,q,e,tx,sd,seg:[[a0[0],a0[1],q[0],q[1]],[q[0],q[1],e[0],e[1]]],box:[Math.min(q[0],e[0]),q[1]-23,Math.max(q[0],e[0]),q[1]-3]};};
if(AUTO)(list||[]).forEach((d,i)=>{const m=M[d[0]],t=d[1];
if(t==='h'){const a=m(d[2]),b=m(d[3]),y=m([d[2][0],d[4]])[1],x1=Math.min(a[0],b[0]),x2=Math.max(a[0],b[0]),ex=x2-x1<tw(d[5])+30?24:0;OB.push(own([a[0],a[1],a[0],y],i),own([b[0],b[1],b[0],y],i),own([x1-ex,y,x2+ex,y],i));}
else if(t==='h1'){const a=m(d[2]),y=m([d[2][0],d[3]])[1],ax=m([0,d[3]])[0],e=ax+(a[0]>ax?-1:1)*9;OB.push(own([a[0],a[1],a[0],y],i),own([a[0],y,e,y],i));}
else if(t==='ang'){const c=d[2],r=d[3],e=(d[7]&&d[7].e)||[0,0],P=(rr,a)=>m([c[0]+rr*Math.cos(a*Math.PI/180),c[1]+rr*Math.sin(a*Math.PI/180)]);
[d[4],d[5]].forEach((a,j)=>{const p=P(e[j],a),q=P(r+3,a);OB.push(own([p[0],p[1],q[0],q[1]],i));});for(let s2=0;s2<12;s2++){const a0=d[4]+(d[5]-d[4])*s2/12,a1=d[4]+(d[5]-d[4])*(s2+1)/12,p=P(r,a0),q=P(r,a1);OB.push(own([p[0],p[1],q[0],q[1]],i));}
const tp=P(r+7,(d[4]+d[5])/2);TB.push(own([tp[0]-18,tp[1]-16,tp[0]+18,tp[1]+8],i));}
else if(t==='v'){const a=m(d[2]),b=m(d[3]),x=m([d[4],d[2][1]])[0],y1=Math.min(a[1],b[1]),y2=Math.max(a[1],b[1]),ex=y2-y1<tw(d[5])+24?24:0;OB.push(own([a[0],a[1],x,a[1]],i),own([b[0],b[1],x,b[1]],i),own([x,y1-ex,x,y2+ex],i));}
else if(t==='lead'||t==='dia'||t==='rad'){const G=LG(d,m);G.seg.forEach(g=>OB.push(own(g,i)));TB.push(own(G.box,i));}});
const cross=(g,B)=>{let t0=0,t1=1;const dx=g[2]-g[0],dy=g[3]-g[1];
for(const[pp,qq]of[[-dx,g[0]-B[0]],[dx,B[2]-g[0]],[-dy,g[1]-B[1]],[dy,B[3]-g[1]]]){if(Math.abs(pp)<1e-9){if(qq<0)return false;continue;}const r=qq/pp;if(pp<0){if(r>t1)return false;if(r>t0)t0=r;}else{if(r<t0)return false;if(r<t1)t1=r;}}return true;};
const PADB=B=>[B[0]-3,B[1]-3,B[2]+3,B[3]+3];
const HZ=AUTO&&!opt.obs&&REC&&REC.hz||[],inHat=B=>HZ.length&&[[(B[0]+B[2])/2,(B[1]+B[3])/2],[B[0],B[1]],[B[2],B[1]],[B[0],B[3]],[B[2],B[3]]].some(([x,y])=>{let c=0;HZ.forEach(P=>{for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))c^=1;}});return c;});
const amb=(me,c)=>{const d=list[me],t=d[1];if(t!=='h'&&t!=='v')return false;const m=M[d[0]],ax=t==='v'?1:0,own=[m(d[2])[ax],m(d[3])[ax]].sort((p,q)=>p-q),at=t==='v'?m([d[4],d[2][1]])[0]:m([d[2][0],d[4]])[1];
const dist=r=>Math.max(0,r[0]-c,c-r[1]),dOwn=dist(own);
return list.some((e,j)=>{if(j===me||e[0]!==d[0]||e[1]!==t)return false;const at2=t==='v'?m([e[4],e[2][1]])[0]:m([e[2][0],e[4]])[1],r=[m(e[2])[ax],m(e[3])[ax]].sort((p,q)=>p-q);
if(Math.abs(at2-at)<=1)return dist(r)<dOwn;
return at2<at&&at-at2<40&&dist(r)===0&&dOwn>0;});};
const nhit=(B0,me)=>{const B=PADB(B0);return OB.filter(g=>g.own!==me&&cross(g,B)).length+3*TB.filter(T=>T.own!==me&&T[0]<B[2]&&T[2]>B[0]&&T[1]<B[3]&&T[3]>B[1]).length;};
const free=(B0,me)=>{const B=PADB(B0);return!OB.some(g=>g.own!==me&&cross(g,B))&&!TB.some(T=>T.own!==me&&T[0]<B[2]&&T[2]>B[0]&&T[1]<B[3]&&T[3]>B[1]);};
const lfree=(G,me)=>free(G.box,me)&&G.seg.every((g,j)=>!OB.some(h=>h.own!==me&&(j||h.own!=null)&&segX(g,h))&&!TB.some(T=>T.own!==me&&cross(g,T)));
const lhits=(G,me)=>{const B=PADB(G.box);return OB.filter(g=>g.own!==me&&cross(g,B)).length*3+TB.filter(T=>T.own!==me&&T[0]<B[2]&&T[2]>B[0]&&T[1]<B[3]&&T[3]>B[1]).length*3
+G.seg.reduce((a,g,j)=>a+OB.filter(h=>h.own!==me&&(j||h.own!=null)&&segX(g,h)).length+TB.filter(T=>T.own!==me&&cross(g,T)).length,0)
+lpos(G,me);};
const lpos=(G,me)=>{const dx=G.q[0]-G.p[0],dy=G.q[1]-G.p[1],L=Math.hypot(dx,dy)||1,u=[dx/L,dy/L],ang=Math.abs(Math.atan2(Math.abs(dy),Math.abs(dx))*180/Math.PI);let n=ang<15||ang>75?2:0;
OB.forEach(h=>{if(h.own===me)return;const hx=h[2]-h[0],hy=h[3]-h[1],hl=Math.hypot(hx,hy)||1e-9,t=Math.max(0,Math.min(1,((G.p[0]-h[0])*hx+(G.p[1]-h[1])*hy)/(hl*hl)));
if(Math.hypot(h[0]+hx*t-G.p[0],h[1]+hy*t-G.p[1])<8&&Math.abs((hx*u[0]+hy*u[1])/hl)>0.3)n+=2;
});
return n+4*lov(G,me);};
const lov=(G,me)=>{const dx=G.q[0]-G.p[0],dy=G.q[1]-G.p[1],L=Math.hypot(dx,dy)||1,u=[dx/L,dy/L];let n=0;
OB.forEach(h=>{if(h.own===me)return;const hx=h[2]-h[0],hy=h[3]-h[1],hl=Math.hypot(hx,hy)||1e-9;if(Math.abs((hx*u[1]-hy*u[0])/hl)>=0.05)return;
const d0=Math.abs((G.p[0]-h[0])*hy-(G.p[1]-h[1])*hx)/hl;if(d0>=3)return;const pr=v=>((v[0]-h[0])*hx+(v[1]-h[1])*hy)/hl,a1=Math.min(pr(G.p),pr(G.q)),a2=Math.max(pr(G.p),pr(G.q));if(Math.min(a2,hl)-Math.max(a1,0)>2)n++;});
return n;};
const segX=(a,b)=>{const d=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]),A=[a[0],a[1]],B2=[a[2],a[3]],C=[b[0],b[1]],D=[b[2],b[3]];
const d1=d(C,D,A),d2=d(C,D,B2),d3=d(A,B2,C),d4=d(A,B2,D);return(d1*d2<-1e-6)&&(d3*d4<-1e-6);};
(list||[]).map((d,i)=>i).sort((a,b)=>{const W=t=>t==='rad'?1:t==='dia'||t==='lead'?2:0;return W(list[a][1])-W(list[b][1])||a-b;}).forEach(i=>{const d=list[i],V=d[0],m=M[V],t=d[1];
if(t==='h'){const[,,A,B,at,tx,op]=d,a=m(A),b=m(B),y=m([A[0],at])[1],s=y<a[1]?-1:1,x1=Math.min(a[0],b[0]),x2=Math.max(a[0],b[0]);
if(Math.abs(a[1]-y)>1)o+=ln(a,[a[0],y+s*6],INK,W1);if(Math.abs(b[1]-y)>1)o+=ln(b,[b[0],y+s*6],INK,W1);
const short=x2-x1<tw(tx)+30;let cx=op&&op.tx!=null?m([op.tx,at])[0]:(x1+x2)/2;
if(AUTO&&!short&&!(op&&op.fix)){const w=tw(tx),bx=c=>[c-w/2-2,y-23,c+w/2+2,y-3],L=x2-x1,lo=x1+w/2+5,hi=x2-w/2-5;
const C=[cx,(x1+x2)/2,...[0.18,-0.18,0.3,-0.3,0.4,-0.4].map(r=>(x1+x2)/2+r*L)].filter(c=>c>=lo&&c<=hi),ok=C.find(c=>free(bx(c),i));
if(ok!=null)cx=ok;else{
let O=[];[14,30,46].forEach(g=>{O.push({sd:1,g,B:[x2+g,y-23,x2+g+w+4,y-3],c:x2+g+w/2+2},{sd:-1,g,B:[x1-g-w-4,y-23,x1-g,y-3],c:x1-g-w/2-2});});
if(!O.some(q=>free(q.B,i)&&!amb(i,q.c))){const xm=(x1+x2)/2,OWNL=[x1,y,x2,y];
for(const[dx,dy]of[[1,-1],[-1,-1],[1,1],[-1,1]])for(const L of[24,36,48,64,80,100]){const q=[xm+dx*L*0.7,y+dy*L*0.7],e=[q[0]+dx*(w+10),q[1]],B=[Math.min(q[0],e[0]),q[1]-23,Math.max(q[0],e[0]),q[1]-3],sg=[xm,y,q[0],q[1]];
if(free(B,i)&&!cross(sg,PADB(B))&&!cross(OWNL,PADB(B))&&!OB.some(h=>h.own!==i&&segX(sg,h))&&!TB.some(T=>T.own!==i&&cross(sg,T))){o+=ln([x1,y],[x2,y],INK,W1)+ar([x1,y],1,0)+ar([x2,y],-1,0)+ln([xm,y],q,INK,W1)+ln(q,e,INK,W1)+txt([(q[0]+e[0])/2,q[1]-6],tx,'igs-dim','middle');TB.push(own(B,i));OB.push(own(sg,i),own([q[0],q[1],e[0],e[1]],i));return;}}}
{const O2=O.filter(q=>!amb(i,q.c));if(O2.length)O=O2;}
let pk=O.find(q=>free(q.B,i));if(!pk){pk=O.slice().sort((a,b)=>nhit(a.B,i)-nhit(b.B,i))[0];if(nhit(bx(cx),i)<nhit(pk.B,i))pk=null;}
if(pk)OB.push(own([x1-pk.g-4-w,y,x2+pk.g+4+w,y],i));if(pk&&pk.sd>0){o+=ln([x1,y],[x2+pk.g+2+w,y],INK,W1)+ar([x1,y],1,0)+ar([x2,y],-1,0)+txt([x2+pk.g+2,y-6],tx,'igs-dim','start');TB.push(own(pk.B,i));return;}
if(pk){o+=ln([x1-pk.g-2-w,y],[x2,y],INK,W1)+ar([x1,y],1,0)+ar([x2,y],-1,0)+txt([x1-pk.g-2,y-6],tx,'igs-dim','end');TB.push(own(pk.B,i));return;}}
TB.push(own(bx(cx),i));}
if(!short){o+=ln([x1,y],[x2,y],INK,W1)+ar([x1,y],1,0)+ar([x2,y],-1,0)+txt([cx,y-6],tx,'igs-dim','middle');}
else{let tl=op&&op.tl,g=0,inH=false;if(AUTO&&!(op&&op.fix)){const w=tw(tx);let O=[];
if(x2-x1>=w+8&&free([(x1+x2)/2-w/2-2,y-23,(x1+x2)/2+w/2+2,y-3],i)&&!inHat([(x1+x2)/2-w/2-2,y-23,(x1+x2)/2+w/2+2,y-3])){inH=true;TB.push(own([(x1+x2)/2-w/2-2,y-23,(x1+x2)/2+w/2+2,y-3],i));}
if(!inH){[0,14,28,42,56].forEach(e=>{const r={tl:false,e,B:[x2+24+e,y-23,x2+28+e+w,y-3],c:x2+26+e+w/2},l={tl:true,e,B:[x1-28-e-w,y-23,x1-24-e,y-3],c:x1-26-e-w/2};O.push(...(tl?[l,r]:[r,l]));});const O2=O.filter(q=>!amb(i,q.c));if(O2.length)O=O2;
let pk=O.find(q=>free(q.B,i));
if(!pk){const xm=(x1+x2)/2,OWNL=[x1-22,y,x2+22,y];for(const[dx,dy]of[[1,-1],[-1,-1],[1,1],[-1,1]])for(const L of[24,36,48,64,80,100]){const q=[xm+dx*L*0.7,y+dy*L*0.7],e=[q[0]+dx*(w+10),q[1]],B=[Math.min(q[0],e[0]),q[1]-23,Math.max(q[0],e[0]),q[1]-3],sg=[xm,y,q[0],q[1]];
if(free(B,i)&&!cross(sg,PADB(B))&&!cross(OWNL,PADB(B))&&!OB.some(h=>h.own!==i&&segX(sg,h))&&!TB.some(T=>T.own!==i&&cross(sg,T))){o+=ln([x1-22,y],[x2+22,y],INK,W1)+ar([x1,y],-1,0)+ar([x2,y],1,0)+ln([xm,y],q,INK,W1)+ln(q,e,INK,W1)+txt([(q[0]+e[0])/2,q[1]-6],tx,'igs-dim','middle');TB.push(own(B,i));OB.push(own(sg,i),own([q[0],q[1],e[0],e[1]],i));return;}}}
pk=pk||O.slice().sort((a,b)=>nhit(a.B,i)-nhit(b.B,i))[0];tl=pk.tl;g=pk.e;TB.push(own(pk.B,i));OB.push(own([x1-22-(tl?g:0)-6,y,x2+22+(tl?0:g)+6,y],i));}}
if(inH){o+=ln([x1-22,y],[x2+22,y],INK,W1)+ar([x1,y],-1,0)+ar([x2,y],1,0)+txt([(x1+x2)/2,y-6],tx,'igs-dim','middle');return;}
o+=ln([x1-22-(tl?g:0),y],[x2+22+(tl?0:g),y],INK,W1)+ar([x1,y],-1,0)+ar([x2,y],1,0)+(tl?txt([x1-26-g,y-6],tx,'igs-dim','end'):txt([x2+26+g,y-6],tx,'igs-dim','start'));}}
else if(t==='h1'){
const[,,A,at,tx,op]=d,a=m(A),y=m([A[0],at])[1],s=y<a[1]?-1:1,ax=m([0,at])[0],dirx=a[0]>ax?-1:1,e=ax+dirx*3*k;
if(Math.abs(a[1]-y)>1)o+=ln(a,[a[0],y+s*6],INK,W1);
let cx=op&&op.tx!=null?m([op.tx,at])[0]:(a[0]+ax)/2,x0=a[0],e2=e;
if(AUTO&&!(op&&op.fix)){const w=tw(tx),bx=c=>[c-w/2-2,y-23,c+w/2+2,y-3],lo=Math.min(a[0],e),hi=Math.max(a[0],e);
const ownExt=Math.abs(a[1]-y)>1?[a[0],a[1],a[0],y]:null,fr=c=>free(bx(c),i)&&!(ownExt&&cross(ownExt,PADB(bx(c))));
const C=[cx,...[0.25,0.75,0.15,0.85].map(r=>a[0]+(e-a[0])*r)].filter(c=>c-w/2-4>=lo&&c+w/2+4<=hi),ok=C.find(fr);
if(ok!=null)cx=ok;else{const O=[14,30,46].map(g=>a[0]-dirx*(g+w/2+2)),Ob=[4,14,24].map(g=>e+dirx*(g+w/2+2));
const all=[...O,...Ob],pk=all.find(fr)??[cx,...all].sort((p,q)=>nhit(bx(p),i)+(fr(p)?0:1)-nhit(bx(q),i)-(fr(q)?0:1))[0];if(O.includes(pk))x0=pk-dirx*(w/2+4);if(Ob.includes(pk))e2=pk+dirx*(w/2+4);cx=pk;}
TB.push(own(bx(cx),i));}
o+=ln([x0,y],[e2,y],INK,W1)+ar([a[0],y],dirx,0)+txt([cx,y-6],tx,'igs-dim','middle');}
else if(t==='v1'){
const[,,A,at,tx]=d,a=m(A),x=m([at,A[1]])[0],s=x<a[0]?-1:1,ay=m([at,0])[1],diry=a[1]>ay?-1:1,e=ay+diry*3*k;
if(Math.abs(a[0]-x)>1)o+=ln(a,[x+s*6,a[1]],INK,W1);o+=ln([x,a[1]],[x,e],INK,W1)+ar([x,a[1]],0,diry);
const cy=(a[1]+ay)/2;o+=`<text x="${f(x-6)}" y="${f(cy)}" transform="rotate(-90 ${f(x-6)} ${f(cy)})" class="igs-dim" text-anchor="middle">${tx}</text>`;}
else if(t==='v'){const[,,A,B,at,tx,op]=d,a=m(A),b=m(B),x=m([at,A[1]])[0],s=x<a[0]?-1:1,y1=Math.min(a[1],b[1]),y2=Math.max(a[1],b[1]);
if(Math.abs(a[0]-x)>1)o+=ln(a,[x+s*6,a[1]],INK,W1);if(Math.abs(b[0]-x)>1)o+=ln(b,[x+s*6,b[1]],INK,W1);
const short=y2-y1<tw(tx)+24;let cy=op&&op.tz!=null?m([at,op.tz])[1]:(y1+y2)/2;
if(AUTO&&!short&&!(op&&op.fix)){const w=tw(tx),bx=c=>[x-25,c-w/2-2,x-5,c+w/2+2],L=y2-y1,lo=y1+w/2+5,hi=y2-w/2-5;
const C=[cy,(y1+y2)/2,...[0.18,-0.18,0.3,-0.3,0.4,-0.4].map(r=>(y1+y2)/2+r*L)].filter(c=>c>=lo&&c<=hi),ok=C.find(c=>free(bx(c),i));
if(ok!=null)cy=ok;else{
let O=[];[14,30,46].forEach(g=>{O.push({sd:-1,g,B:[x-25,y1-g-2-w-4,x-5,y1-g],c:y1-g-w/2-3},{sd:1,g,B:[x-25,y2+g,x-5,y2+g+2+w+4],c:y2+g+w/2+3});});{const O2=O.filter(q=>!amb(i,q.c));if(O2.length)O=O2;}
let pk=O.find(q=>free(q.B,i));if(!pk){pk=O.slice().sort((a,b)=>nhit(a.B,i)-nhit(b.B,i))[0];if(nhit(bx(cy),i)<nhit(pk.B,i))pk=null;}
if(pk)OB.push(own([x,y1-pk.g-4-w,x,y2+pk.g+4+w],i));if(pk&&pk.sd<0){o+=ln([x,y1-pk.g-2-w],[x,y2],INK,W1)+ar([x,y1],0,1)+ar([x,y2],0,-1)+`<text x="${f(x-6)}" y="${f(y1-pk.g-2)}" transform="rotate(-90 ${f(x-6)} ${f(y1-pk.g-2)})" class="igs-dim" text-anchor="start">${tx}</text>`;TB.push(own(pk.B,i));return;}
if(pk){o+=ln([x,y1],[x,y2+pk.g+2+w],INK,W1)+ar([x,y1],0,1)+ar([x,y2],0,-1)+`<text x="${f(x-6)}" y="${f(y2+pk.g+2)}" transform="rotate(-90 ${f(x-6)} ${f(y2+pk.g+2)})" class="igs-dim" text-anchor="end">${tx}</text>`;TB.push(own(pk.B,i));return;}}
TB.push(own(bx(cy),i));}
if(!short)o+=ln([x,y1],[x,y2],INK,W1)+ar([x,y1],0,1)+ar([x,y2],0,-1)+`<text x="${f(x-6)}" y="${f(cy)}" transform="rotate(-90 ${f(x-6)} ${f(cy)})" class="igs-dim" text-anchor="middle">${tx}</text>`;
else{let dn=false,g=0,inV=false;if(AUTO&&!(op&&op.fix)){const w=tw(tx);let O=[];
if(y2-y1>=w+8&&free([x-25,(y1+y2)/2-w/2-2,x-5,(y1+y2)/2+w/2+2],i)&&!inHat([x-25,(y1+y2)/2-w/2-2,x-5,(y1+y2)/2+w/2+2])){inV=true;TB.push(own([x-25,(y1+y2)/2-w/2-2,x-5,(y1+y2)/2+w/2+2],i));}
if(!inV){[0,14,28,42,56].forEach(e=>{O.push({dn:false,e,B:[x-25,y1-28-e-w,x-5,y1-24-e],c:y1-26-e-w/2},{dn:true,e,B:[x-25,y2+24+e,x-5,y2+28+e+w],c:y2+26+e+w/2});});const O2=O.filter(q=>!amb(i,q.c));if(O2.length)O=O2;
let pk=O.find(q=>free(q.B,i));
if(!pk){const ym=(y1+y2)/2,OWNL=[x,y1-22,x,y2+22];for(const[dx,dy]of[[-1,-1],[-1,1],[1,-1],[1,1]])for(const L of[24,36,48,64,80,100]){const q=[x+dx*L*0.7,ym+dy*L*0.7],e=[q[0]+dx*(w+10),q[1]],B=[Math.min(q[0],e[0]),q[1]-23,Math.max(q[0],e[0]),q[1]-3],sg=[x,ym,q[0],q[1]];
if(free(B,i)&&!cross(sg,PADB(B))&&!cross(OWNL,PADB(B))&&!OB.some(h=>h.own!==i&&segX(sg,h))&&!TB.some(T=>T.own!==i&&cross(sg,T))){o+=ln([x,y1-22],[x,y2+22],INK,W1)+ar([x,y1],0,-1)+ar([x,y2],0,1)+ln([x,ym],q,INK,W1)+ln(q,e,INK,W1)+txt([(q[0]+e[0])/2,q[1]-6],tx,'igs-dim','middle');TB.push(own(B,i));OB.push(own(sg,i),own([q[0],q[1],e[0],e[1]],i));return;}}}
pk=pk||O.slice().sort((a,b)=>nhit(a.B,i)-nhit(b.B,i))[0];dn=pk.dn;g=pk.e;TB.push(own(pk.B,i));OB.push(own([x,y1-22-(dn?0:g)-6,x,y2+22+(dn?g:0)+6],i));}}
if(inV){const cy=(y1+y2)/2;o+=ln([x,y1-22],[x,y2+22],INK,W1)+ar([x,y1],0,-1)+ar([x,y2],0,1)+`<text x="${f(x-6)}" y="${f(cy)}" transform="rotate(-90 ${f(x-6)} ${f(cy)})" class="igs-dim" text-anchor="middle">${tx}</text>`;return;}
o+=ln([x,y1-22-(dn?0:g)],[x,y2+22+(dn?g:0)],INK,W1)+ar([x,y1],0,-1)+ar([x,y2],0,1)+(dn?`<text x="${f(x-6)}" y="${f(y2+26+g)}" transform="rotate(-90 ${f(x-6)} ${f(y2+26+g)})" class="igs-dim" text-anchor="end">${tx}</text>`
:`<text x="${f(x-6)}" y="${f(y1-26-g)}" transform="rotate(-90 ${f(x-6)} ${f(y1-26-g)})" class="igs-dim" text-anchor="start">${tx}</text>`);}}
else if(t==='lead'||t==='dia'){let G=LG(d,m);
const fix=t==='dia'?d[8]&&d[8].fix:!d[6];
if(AUTO&&!fix&&(!lfree(G,i)||lov(G,i))){const a0=t==='dia'?d[4]:d[6].a,A=[0,15,-15,30,-30,45,-45,60,-60,75,-75,90,-90,120,-120,150,-150,180].map(x=>a0+x);
let best=null,bn=lhits(G,i);for(const ag of A){for(const ex of t==='dia'?[d[5],d[5]+12,d[5]+24,d[5]+36,d[5]+48]:d[6]&&d[6].e!=null?[d[6].e,d[6].e+12,d[6].e+24,d[6].e+36]:[null]){for(const sd of[null,1,-1]){const H=LG(d,m,ag,sd,ex),n=lhits(H,i);if(n<bn){best=H;bn=n;}if(!n)break;}if(!bn)break;}if(!bn)break;}
if(best){for(let j=OB.length-1;j>=0;j--)if(OB[j].own===i)OB.splice(j,1);for(let j=TB.length-1;j>=0;j--)if(TB[j].own===i)TB.splice(j,1);best.seg.forEach(g=>OB.push(own(g,i)));TB.push(own(best.box,i));G=best;}}
const{p,q,tx,sd}=G,L=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/L,uy=(q[1]-p[1])/L,e=G.e;
o+=ln(p,q,INK,W1)+ln(q,e,INK,W1)+`<path d="M${f(p[0])},${f(p[1])} L${f(p[0]+ux*12-uy*2.6)},${f(p[1]+uy*12+ux*2.6)} L${f(p[0]+ux*12+uy*2.6)},${f(p[1]+uy*12-ux*2.6)}Z" fill="${INK}"/>`
+txt([(q[0]+e[0])/2,q[1]-6],tx,'igs-dim','middle');}
else if(t==='lin'){
const[,,A,B,off,tx]=d,a0=m(A),b0=m(B),dx=b0[0]-a0[0],dy=b0[1]-a0[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux,sh=off*k,a=[a0[0]+nx*sh,a0[1]+ny*sh],b=[b0[0]+nx*sh,b0[1]+ny*sh],sg=Math.sign(sh)||1;
if(Math.abs(sh)>1)o+=ln(a0,[a[0]+nx*6*sg,a[1]+ny*6*sg],INK,W1)+ln(b0,[b[0]+nx*6*sg,b[1]+ny*6*sg],INK,W1);
const ang=Math.atan2(dy,dx)*180/Math.PI,rot=ang>90||ang<-90?ang+180:ang,mx=(a[0]+b[0])/2+nx*7*sg,my=(a[1]+b[1])/2+ny*7*sg;
if(L<tw(tx)+24){o+=ln([a[0]-ux*20,a[1]-uy*20],[b[0]+ux*20,b[1]+uy*20],INK,W1)+ar(a,-ux,-uy)+ar(b,ux,uy);const e=[b[0]+ux*30,b[1]+uy*30];o+=`<text x="${f(e[0])}" y="${f(e[1])}" transform="rotate(${f(rot)} ${f(e[0])} ${f(e[1])})" class="igs-dim" text-anchor="start">${tx}</text>`;}
else o+=ln(a,b,INK,W1)+ar(a,ux,uy)+ar(b,-ux,-uy)+`<text x="${f(mx)}" y="${f(my+4)}" transform="rotate(${f(rot)} ${f(mx)} ${f(my+4)})" class="igs-dim" text-anchor="middle">${tx}</text>`;}
else if(t==='line'){const[,,A,B]=d;o+=ln(m(A),m(B),INK,.7);}
else if(t==='rad'){
let G=LG(d,m),ag=d[4];
if(AUTO&&!(d[8]&&d[8].fix)&&lhits(G,i)){let bn=lhits(G,i),best=null;
for(const da of[0,15,-15,30,-30,45,-45]){for(const ex of[d[5],d[5]+10,d[5]+20,d[5]+30,d[5]+40]){for(const sd of[null,1,-1]){const H=LG(d,m,d[4]+da,sd,ex),nn=lhits(H,i);if(nn<bn){bn=nn;best=H;ag=d[4]+da;}if(!nn)break;}if(!bn)break;}if(!bn)break;}
if(best){for(let j=OB.length-1;j>=0;j--)if(OB[j].own===i)OB.splice(j,1);for(let j=TB.length-1;j>=0;j--)if(TB[j].own===i)TB.splice(j,1);best.seg.forEach(g=>OB.push(own(g,i)));TB.push(own(best.box,i));G=best;}}
const c=d[2],tx=d[6],c0=m(c),p=G.p,q=G.q,sd=G.sd;
const L=Math.hypot(p[0]-c0[0],p[1]-c0[1]),ux=(p[0]-c0[0])/L,uy=(p[1]-c0[1])/L,e=G.e;
o+=ln(c0,q,INK,W1)+ln(q,e,INK,W1)+`<path d="M${f(p[0])},${f(p[1])} L${f(p[0]-ux*12-uy*2.6)},${f(p[1]-uy*12+ux*2.6)} L${f(p[0]-ux*12+uy*2.6)},${f(p[1]-uy*12-ux*2.6)}Z" fill="${INK}"/>`+txt([(q[0]+e[0])/2,q[1]-6],tx,'igs-dim','middle');}
else if(t==='ang'){const[,,c,r,a0,a1,tx,op]=d,P=(rr,a)=>m([c[0]+rr*Math.cos(a*Math.PI/180),c[1]+rr*Math.sin(a*Math.PI/180)]),e=(op&&op.e)||[0,0];
[a0,a1].forEach((a,i)=>{o+=ln(P(e[i],a),P(r+3,a),INK,W1);});
const p0=P(r,a0),p1=P(r,a1),R=Math.hypot(p0[0]-m(c)[0],p0[1]-m(c)[1]),big=Math.abs(a1-a0)>180?1:0,sw=(a1>a0)?0:1;
o+=`<path d="M${f(p0[0])},${f(p0[1])} A${f(R)},${f(R)} 0 ${big} ${sw} ${f(p1[0])},${f(p1[1])}" fill="none" stroke="${INK}" stroke-width="${W1}"/>`;
const tg=(a,sg)=>{const q=P(r,a),q2=P(r,a+sg*2);const dx=q2[0]-q[0],dy=q2[1]-q[1],l=Math.hypot(dx,dy);return ar(q,dx/l,dy/l);};
o+=tg(a0,a1>a0?1:-1)+tg(a1,a1>a0?-1:1);const mid=(a0+a1)/2,tp=P(r+(op&&op.tr!=null?op.tr:7),mid);o+=txt([tp[0],tp[1]+7],tx,'igs-dim','middle');}});
return o;}
function ctx(n){const RQ=typeof n==='object'?n:null,md=RQ?RQ.md:IG_VARS[n],sp=IGUI.igSpec(md),b=md.box,x0=b[0][0],x1=b[1][0],y0=b[0][1],y1=b[1][1],z0=b[0][2],z1=b[1][2];
const G=RQ?{d:RQ.dims||[]}:(window.IG_DIMS&&IG_DIMS[n])||{};
if(RQ&&md.step){const LT=IGUI.letters(md),S=14;G.d=G.d.map(d=>{if(d[0]!=='T')return d;const q=d.slice();
if(d[1]==='v'&&LT.f&&(d[4]>x1+1||d[4]<x0-1))q[4]=d[4]+(d[4]>x1?S:-S);
else if(d[1]==='h'&&LT.p&&(d[4]>y1+1||d[4]<y0-1))q[4]=d[4]+(d[4]>y1?S:-S);return q;});}
let fB=Math.min(0,z0),tA=0,fR=0,lL=0;const ex=(d)=>{const V=d[0],t=d[1],P=[];
if(t==='h')P.push([d[2][0],d[4]],[d[3][0],d[4]],d[2],d[3]);else if(t==='v')P.push([d[4],d[2][1]],[d[4],d[3][1]]);else if(t==='h1')P.push([d[2][0],d[3]]);else if(t==='v1')P.push([d[3],d[2][1]],[d[3],0]);
else if(t==='lead')P.push(d[3]);else if(t==='dia'){const u=[Math.cos(d[4]*Math.PI/180),Math.sin(d[4]*Math.PI/180)],r=d[3]/2+d[5];P.push([-u[0]*r,-u[1]*r]);if(V==='T')P.push([d[2][0],d[2][1]+d[3]/2]);}
else if(t==='ang'){for(let a=d[4];a<=d[5];a+=5)P.push([(d[3]+9)*Math.cos(a*Math.PI/180),(d[3]+9)*Math.sin(a*Math.PI/180)]);}
else if(t==='rad'){const u=[Math.cos(d[4]*Math.PI/180),Math.sin(d[4]*Math.PI/180)];P.push([u[0]*(d[3]+d[5]),u[1]*(d[3]+d[5])]);}
P.forEach(q=>{if(V==='F'){fB=Math.min(fB,q[1]);fR=Math.max(fR,q[0]-x1);}if(V==='T')tA=Math.max(tA,q[1]-y1);if(V==='L')lL=Math.max(lL,q[0]-y1);});};
(G.d||[]).forEach(ex);
if(md.sec){const[[xa,za],[xb,zb]]=md.sec.p,th=Math.atan2(zb-za,xb-xa);fR=Math.max(fR,xb+14*Math.cos(th)+10*Math.abs(Math.sin(th))+8-x1);}
if(md.step&&IGUI.letters(md).p)tA=Math.max(tA,22);
let HO=md.hzOff||6;if(!md.hzOff&&md.hz){const zh=md.hz.z;(G.d||[]).forEach(d=>{if(d[0]!=='F'||d[1]!=='v')return;const za=Math.min(d[2][1],d[3][1])-0.5,zb=Math.max(d[2][1],d[3][1])+0.5;if(zh<za||zh>zb)return;
if(d[4]>x1+0.5)HO=Math.max(HO,d[4]-x1+12);else if(d[4]<x0-0.5)HO=Math.max(HO,x0-d[4]+12);});}
if(HO>6)fR=Math.max(fR,HO+28);
const gapF=G.gapF||Math.max(24,-fB+Math.max(0,tA)+12+(md.hz?10:0)),gapL=G.gapL||Math.max(46,Math.max(0,fR)+Math.max(0,lL)+20);
const TY=y1+z0*0+gapF+(G.below||0),GX=x1+y1+gapL;
const FR=(x,z)=>[k*x,-k*z],TP=(x,y)=>[k*x,k*(TY-y)],LF=(y,z)=>[k*(GX-y),-k*z];
const DR=(view,off,bnd)=>IG3.drawing(md,view,W,off||0,bnd||0);
return{n,md,sp,b,x0,x1,y0,y1,z0,z1,G,TY,GX,FR,TP,LF,DR,HO};}
function img(C,d,OX,OY){const m=(()=>{const q=C.DR('front0');return(q.px([10,0,0])[0]-q.px([0,0,0])[0])/10;})(),o=d.px([0,0,0]),sc=k/m,tx=OX-o[0]*sc,ty=OY-o[1]*sc;
if(REC)(d.lines||[]).forEach(L=>{const g=[tx+L.a[0]*sc,ty+L.a[1]*sc,tx+L.b[0]*sc,ty+L.b[1]*sc];if(!L.h)REC.s.push(g);else(REC.h=REC.h||[]).push(g);});
if(REC&&d.hat)(REC.hz=REC.hz||[]).push(...d.hat.map(P=>P.map(q=>[tx+q[0]*sc,ty+q[1]*sc])));
return`<image href="${d.url}" width="${W}" height="${W}" transform="translate(${f(tx)} ${f(ty)}) scale(${sc.toFixed(5)})"/>`;}
function secGeo(C){const md=C.md;if(!md.sec)return null;const[[xa,za],[xb,zb]]=md.sec.p,th=Math.atan2(zb-za,xb-xa),c=Math.cos(th),s=Math.sin(th),L=Math.hypot(xb-xa,zb-za);
const S=IG3.secShape(md.tree,[xa,0,za],[c,0,s],[0,1,0],[-4,L+20,C.y0-2,C.y1+2],0.15);
const X=u=>xa+c*u,Z=u=>za+s*u;
const bx=[[C.x0-14,-C.z1-16,C.x1+14,16],[C.x0-14,C.TY-C.y1-14,C.x1+14,C.TY-C.y0+14],[C.GX-C.y1-14,-C.z1-16,C.GX-C.y0+14,16]];
const at=(D,u,y)=>{const p=C.FR(X(u),Z(u));return[p[0]+(D-y)*k*s,p[1]+(D-y)*k*c];};
let D=C.y1+30;for(;D<400;D+=3){if(!S.all.some(lp=>lp.some((q,i)=>{if(i%3)return false;const p=at(D,q[0],q[1]),x=p[0]/k,y=p[1]/k;return bx.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);})))break;}
return{xa,za,xb,zb,th,c,s,L,S,X,Z,SC:(u,y)=>at(D,u,y),D};}
function secPoints(C,SGm){const S=SGm.S,out=[];
const dp=(L,e)=>{if(L.length<3)return L.map((p,i)=>i);const keep=new Uint8Array(L.length);keep[0]=keep[L.length-1]=1;const st=[[0,L.length-1]];
while(st.length){const[a,b]=st.pop();let mx=-1,mi=-1;const A=L[a],B=L[b],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1e-9;
for(let i=a+1;i<b;i++){const d=Math.abs((L[i][0]-A[0])*dy-(L[i][1]-A[1])*dx)/l;if(d>mx){mx=d;mi=i;}}if(mx>e){keep[mi]=1;st.push([a,mi],[mi,b]);}}
return[...keep].map((v,i)=>v?i:-1).filter(i=>i>=0);};
const add=(u,y)=>{if(!out.some(p=>Math.abs(p.u-u)<0.8&&Math.abs(p.y-y)<0.8))out.push({u,y});};
const dpC=L=>{const N=L.length;let m=0,mx=-1;L.forEach((p,i)=>{const d=Math.hypot(p[0]-L[0][0],p[1]-L[0][1]);if(d>mx){mx=d;m=i;}});
const I=[...new Set(dp(L.slice(0,m+1),0.35).concat(dp(L.slice(m),0.35).map(i=>i+m)))].sort((x,y)=>x-y);
return Math.hypot(L[N-1][0]-L[0][0],L[N-1][1]-L[0][1])<0.5?I.filter(i=>i<N-1):I;};
S.loops.forEach(lp=>{const idx=dpC(lp),V=idx.map(i=>lp[i]);const n=V.length;
const ang=i=>{const a=V[(i-1+n)%n],b=V[i],c=V[(i+1)%n];const t1=Math.atan2(b[1]-a[1],b[0]-a[0]),t2=Math.atan2(c[1]-b[1],c[0]-b[0]);let d=Math.abs(t2-t1);if(d>Math.PI)d=2*Math.PI-d;return d;};
const corner=V.map((_,i)=>ang(i)>0.42);
V.forEach((p,i)=>{if(corner[i])add(p[0],p[1]);});
const ci=corner.map((c,i)=>c?i:-1).filter(i=>i>=0);if(!ci.length)ci.push(0);
ci.forEach((a,j)=>{const b=ci[(j+1)%ci.length];const seg=[];for(let i=a;;i=(i+1)%n){seg.push(V[i]);if(i===b&&seg.length>1)break;if(seg.length>n+1)break;}
let len=0;for(let i=1;i<seg.length;i++)len+=Math.hypot(seg[i][0]-seg[i-1][0],seg[i][1]-seg[i-1][1]);
const straight=Math.hypot(seg[seg.length-1][0]-seg[0][0],seg[seg.length-1][1]-seg[0][1]);if(len-straight<0.6||len<18)return;
const m=Math.min(3,Math.floor(len/22));for(let q=1;q<=m;q++){let need=len*q/(m+1),acc=0;for(let i=1;i<seg.length;i++){const l=Math.hypot(seg[i][0]-seg[i-1][0],seg[i][1]-seg[i-1][1]);if(acc+l>=need){const t=(need-acc)/l;add(seg[i-1][0]+(seg[i][0]-seg[i-1][0])*t,seg[i-1][1]+(seg[i][1]-seg[i-1][1])*t);break;}acc+=l;}}});});
S.holes.forEach(E=>{let a=E[0],b=E[0],c=E[0],d=E[0];E.forEach(p=>{if(p[0]<a[0])a=p;if(p[0]>b[0])b=p;if(p[1]<c[1])c=p;if(p[1]>d[1])d=p;});[a,b,c,d].forEach(p=>add(p[0],p[1]));});
const G=[];out.sort((p,q)=>p.u-q.u||p.y-q.y).forEach(p=>{const g=G.find(g=>Math.abs(g.u-p.u)<0.8&&g.ys.some(y=>Math.abs(y+p.y)<0.8)&&Math.abs(p.y)>0.4);if(g)g.ys.push(p.y);else G.push({u:p.u,ys:[p.y]});});
G.sort((p,q)=>p.u-q.u||Math.min(...p.ys)-Math.min(...q.ys));
const Jt=(u,y)=>IG3.J(C.md.tree,SGm.X(u),y,SGm.Z(u)),fix=(u,y)=>{for(let i=0;i<12;i++){const v=Jt(u,y);if(Math.abs(v)<1e-6)break;const h=1e-4,gu=(Jt(u+h,y)-Jt(u-h,y))/(2*h),gy=(Jt(u,y+h)-Jt(u,y-h))/(2*h),g2=gu*gu+gy*gy;if(g2<1e-12)break;
const nu=u-v*gu/g2,ny=y-v*gy/g2;if(Math.abs(Jt(nu,ny))>=Math.abs(v))break;u=nu;y=ny;}return[u,y];};
const O=[];G.forEach(g=>{const ys=g.ys.slice().sort((a,b)=>a-b);let[u,y0]=fix(g.u,ys[0]);
ys.forEach((y,i)=>{if(i===0){O.push({u,ys:[y0]});return;}const m=-y0;O.push({u,ys:[Math.abs(y+y0)<0.8&&Math.abs(Jt(u,m))<0.02?m:fix(u,y)[1]]});});});
O.forEach((p,i)=>{p.n=i+1;p.cone=coneAt(C.md,SGm.X(p.u),p.ys[0],SGm.Z(p.u));});return O;}
function coneAt(md,x,y,z){let hit=null;(function w(nd){if(!nd||hit)return;if(nd.t==='s'){w(nd.a);nd.k.forEach(w);return;}if(nd.k){nd.k.forEach(w);return;}
if(nd.t!=='cone'||Math.abs(nd.r1-nd.r0)<0.5||z<nd.z0-0.01||z>nd.z1+0.01)return;const r=nd.r0+(nd.r1-nd.r0)*(z-nd.z0)/(nd.z1-nd.z0),cx=nd.x||0,cy=nd.y||0;
if(r>0.5&&Math.abs(Math.hypot(x-cx,y-cy)-r)<0.08)hit={cx,cy,r,z,nd};})(md.tree);return hit;}
function flangeTop(md){let hf=0;const R=Math.max(md.box[1][0],md.box[1][1]);
(function w(nd){if(!nd)return;if(nd.t==='s'){w(nd.a);return;}if(nd.t==='u'||nd.t==='i'){nd.k.forEach(w);return;}
if((nd.t==='cyl'&&nd.r>=R-0.6&&Math.abs(nd.z0)<0.01)||(nd.t==='box'&&Math.abs(nd.z0)<1.1&&Math.max(nd.sx,nd.sy)>=2*R-1.2))if(nd.z1<md.box[1][2]-1)hf=Math.max(hf,Math.min(nd.z1,hf||nd.z1));})(md.tree);
return hf;}
function yellow(C){const md=C.md,hf=flangeTop(md);if(!hf)return'';const J=IG3.J,T=md.tree,st=0.8,b=C.b,nx=Math.ceil((b[1][0]-b[0][0]+2)/st),ny=Math.ceil((b[1][1]-b[0][1]+2)/st),X=i=>b[0][0]-1+i*st,Y=j=>b[0][1]-1+j*st;
const G=new Uint8Array((nx+1)*(ny+1));
for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=X(i),y=Y(j);if(J(T,x,y,hf-0.4)>=0)continue;if(J(T,x,y,hf+0.6)>=0)G[j*(nx+1)+i]=1;}
const at=(i,j)=>G[j*(nx+1)+i],segs=[];
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const c=at(i,j)|(at(i+1,j)<<1)|(at(i+1,j+1)<<2)|(at(i,j+1)<<3);if(c===0||c===15)continue;
const e=[[X(i)+st/2,Y(j)],[X(i+1),Y(j)+st/2],[X(i)+st/2,Y(j+1)],[X(i),Y(j)+st/2]];
const T2={1:[[0,3]],2:[[0,1]],3:[[1,3]],4:[[1,2]],5:[[0,1],[2,3]],6:[[0,2]],7:[[2,3]],8:[[2,3]],9:[[0,2]],10:[[0,3],[1,2]],11:[[1,2]],12:[[1,3]],13:[[0,1]],14:[[0,3]]}[c];
T2.forEach(([a,bb])=>segs.push([e[a],e[bb]]));}
const key=p=>p[0].toFixed(3)+','+p[1].toFixed(3),adj=new Map();segs.forEach((g,i)=>g.forEach(p=>{const kk=key(p);if(!adj.has(kk))adj.set(kk,[]);adj.get(kk).push(i);}));
const used=new Uint8Array(segs.length),L=[];
for(let i=0;i<segs.length;i++){if(used[i])continue;used[i]=1;const pts=[segs[i][0],segs[i][1]];let cur=segs[i][1];
for(;;){const nx2=(adj.get(key(cur))||[]).find(q=>!used[q]);if(nx2==null)break;used[nx2]=1;const g=segs[nx2];cur=key(g[0])===key(cur)?g[1]:g[0];pts.push(cur);}if(pts.length>6)L.push(pts);}
return`<path d="${pathOf(L,q=>C.TP(q[0],q[1]))}" fill="${YL}" fill-opacity=".6" fill-rule="evenodd"/>`;}
function textPts(svg){const P=[];String(svg).replace(/<text x="([-\d.]+)" y="([-\d.]+)"([^>]*)>([^<]*)<\/text>/g,(m,x,y,a,tx)=>{const X=+x,Y=+y,big=/igs-let/.test(a),w=[...tx].length*(big?15:11.5),h=big?24:18,an=/middle/.test(a)?w/2:/end/.test(a)?w:0;
if(/rotate\(-90/.test(a))P.push([X-h,Y+an-w],[X+4,Y+an]);else P.push([X-an,Y-h],[X-an+w,Y+5]);return m;});return P;}
function fmtSheet(pts,n){const C0=bbox(pts,0);const FM=[['А3',420,297],['А2',594,420],['А1',841,594]];let fm=FM[FM.length-1],dx=0,dy=0;
for(const F of FM){const W3=F[1]*k,H3=F[2]*k,ix0=20*k,iy0=5*k,ix1=W3-5*k,iy1=H3-5*k,tx=ix1-185*k,ty=iy1-55*k;
const w=C0[2]-C0[0],h=C0[3]-C0[1],mx=(ix1-ix0-w)/2,my=Math.min(8*k,(iy1-iy0-h)/2);if(mx<4*k||my<3*k)continue;
const ddx=ix0+Math.min(mx,14*k)-C0[0],ddy=iy0+my-C0[1];
if(pts.some(q=>q[0]+ddx>tx-3*k&&q[1]+ddy>ty-3*k))continue;
fm=F;dx=ddx;dy=ddy;break;}
const W3=fm[1]*k,H3=fm[2]*k;
return{B:[0,0,W3,H3],fm:fm[0],pre:`<g transform="translate(${f(dx)} ${f(dy)})">`,post:'</g>',
fr:`<rect x="0" y="0" width="${f(W3)}" height="${f(H3)}" fill="#fff" stroke="${INK}" stroke-width=".7"/><rect x="${f(20*k)}" y="${f(5*k)}" width="${f(W3-25*k)}" height="${f(H3-10*k)}" fill="none" stroke="${INK}" stroke-width="2.1"/>`
+IGL.stampK(W3-5*k,H3-5*k,k,n,'1:1')+`<text x="${f(W3-5*k)}" y="${f(H3-1.4*k)}" class="igl-tbs" text-anchor="end">Формат ${fm[0]}</text>`};}
const MEMO={};
function sheet(n,mode){const key=(typeof n==='object'?n.key:n)+'|'+mode;if(MEMO[key])return MEMO[key];REC={s:[],d:[]};try{return MEMO[key]=body(n,mode);}finally{DIMREP[key]=REC.dimBad||[];REC=null;}}
const DIMREP={};
function dimReport(n,mode){sheet(n,mode);return DIMREP[(typeof n==='object'?n.key:n)+'|'+mode]||[];}
function stepMark(ST,X,L,TP){const S1=ST[0],S2=ST[ST.length-1],th=2.1,sl=10*k,f1=v=>Math.round(v*10)/10;
const seg=(a,b)=>ln(a,b,INK,th);
let o=IGUI.secMark(TP(X[1]+4,S2[2]),TP(X[0]-4,S2[2]),k,L,null,1)+IGUI.secMark(TP(X[1]+4,S1[2]),TP(X[0]-4,S1[2]),k,L,null,2);
for(let i=1;i<ST.length;i++){const x=ST[i][0],ya=ST[i-1][2],yb=ST[i][2],P=TP(x,ya),Q=TP(x,yb);
o+=seg([P[0]-sl*0.5,P[1]],P)+seg(P,Q)+seg(Q,[Q[0]+sl*0.5,Q[1]]);}
return o;}
function body(n,mode){const draft=mode==='draft',C=ctx(n),{md,sp,FR,TP,LF,DR}=C,LT=IGUI.letters(md),hz=md.hz;
let o='',col='',c='',t='',pts=[];
o+=img(C,DR(sp.fk,0,sp.xb),0,0)+img(C,DR(sp.lk,0,sp.yb),k*C.GX,0);
if(hz&&sp.H==='full')o+=img(C,IG3.drawing(md,'topcut',W,hz.z),0,k*C.TY);
else if(hz){const top=DR('topNH'),cut=IG3.drawing(md,'topcut',W,hz.z),id='igsHz'+(typeof n==='object'?n.key:n)+mode,xc=TP(sp.tb||0,0)[0],yc=k*C.TY;
o+=(sp.H==='half'?`<defs><clipPath id="${id}a"><rect x="-2000" y="-2000" width="${f(xc+2000)}" height="8000"/></clipPath><clipPath id="${id}b"><rect x="${f(xc)}" y="-2000" width="4000" height="8000"/></clipPath></defs>`
:`<defs><clipPath id="${id}a"><rect x="-2000" y="-2000" width="4000" height="${f(yc+2000)}"/></clipPath><clipPath id="${id}b"><rect x="-2000" y="${f(yc)}" width="4000" height="2000"/></clipPath></defs>`)
+`<g clip-path="url(#${id}a)">${img(C,top,0,k*C.TY)}</g><g clip-path="url(#${id}b)">${img(C,cut,0,k*C.TY)}</g>`;}
else o+=img(C,DR('top'),0,k*C.TY);
[[sp.xb,'F',FR],[sp.yb,'L',LF],[hz&&sp.H==='half'?sp.tb:0,'T',TP]].forEach(([v,vw,T])=>{if(!v)return;const W2=IGUI.wavyIn(md,vw,v,T);o+=W2.svg;
if(REC&&vw!=='T')W2.segs.forEach(P=>{for(let i=1;i<P.length;i++)[-4,0,4].forEach(d=>REC.s.push([P[i-1][0]+d,P[i-1][1],P[i][0]+d,P[i][1]]));});});
const R=Math.max(C.x1,-C.x0,C.y1,-C.y0);
const HA=IGUI.holeAxes(md),RH=[...new Set(HA.map(h=>Math.round(Math.hypot(h.x,h.y)*100)/100))],rec=(a,b)=>{if(REC)REC.s.push([a[0],a[1],b[0],b[1]]);};
const anc=v0=>[{t:(0-v0)*k,pr:2}].concat(...RH.map(r=>[{t:(r-v0)*k,pr:1},{t:(-r-v0)*k,pr:1}]));
const EX=d=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];(d.lines||[]).forEach(L=>[L.a3,L.b3].forEach(p=>{if(p)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);}}));return lo[0]<1e8?[lo,hi]:[[C.x0,C.y0,C.z0],[C.x1,C.y1,C.z1]];};
const SPN=(d,i,j,dflt)=>{const P=[],G=dimPrep((d.lines||[]).filter(L=>L.a3&&L.b3).map(L=>[L.a3[i],L.a3[j],L.b3[i],L.b3[j]]));G.s.forEach(g=>{const a=[],b=[],m=[];a[i]=g[0];a[j]=g[1];b[i]=g[2];b[j]=g[3];m[i]=(g[0]+g[2])/2;m[j]=(g[1]+g[3])/2;P.push(a,b,m);});
if(!P.length)return dflt;let r=[Math.min(...P.map(p=>p[i])),Math.max(...P.map(p=>p[i]))];
for(let it=0;it<4;it++){const band=0.5*(r[1]-r[0]+10)-0.3,Q=P.filter(p=>Math.abs(p[j])<=band);if(!Q.length)break;
const r2=[Math.min(...Q.map(p=>p[i])),Math.max(...Q.map(p=>p[i]))];if(Math.abs(r2[0]-r[0])<0.01&&Math.abs(r2[1]-r[1])<0.01)break;r=r2;}
return r;};
const DF=DR(sp.fk,0,sp.xb),DL=DR(sp.lk,0,sp.yb),DTv=hz?DR('topNH'):DR('top'),DTc=hz?IG3.drawing(md,'topcut',W,hz.z):DTv,DTx=hz&&sp.H==='full'?DTc:DTv;
const EF=EX(DF),ETv=EX(DTv),ETc=hz?EX(DTc):ETv,ETx=hz&&sp.H==='full'?ETc:ETv;
const sF=SPN(DF,2,0,[EF[0][2],EF[1][2]]),sL=SPN(DL,2,1,[EF[0][2],EF[1][2]]),sX=[SPN(DTx,0,1,[ETx[0][0],ETx[1][0]]),SPN(DTc,0,1,[ETc[0][0],ETc[1][0]])],sYc=SPN(DTc,1,0,[ETc[0][1],ETc[1][1]]),sYx=SPN(DTx,1,0,[ETx[0][1],ETx[1][1]]);
const za=sF[0]-5,zb=sF[1]+5,zaL=sL[0]-5,zbL=sL[1]+5,D2=sp.H==='halfD'||!hz,xa=(D2?Math.min(sX[0][0],sX[1][0]):sX[0][0])-5,xb=(D2?Math.max(sX[0][1],sX[1][1]):sX[1][1])+5,ya=(D2?sYc[0]:Math.min(sYc[0],sYx[0]))-5,yb=(D2?sYx[1]:Math.max(sYc[1],sYx[1]))+5;
{let GF=null;(C.G.d||[]).forEach(d=>{if(d[0]!=='F'||d[1]!=='dia'||(d[8]&&(d[8].circ||d[8].axis)))return;
GF=GF||dimPrep((DF.lines||[]).filter(L=>L.a3&&L.b3).map(L=>{const g=[L.a3[0],L.a3[2],L.b3[0],L.b3[2]];if(L.h)g.h=1;return g;}));
if(!circOn(GF,d[2],d[3]/2))d[8]=Object.assign({},d[8]||{},{circ:true});});}
const AC=(C.G.d||[]).filter(d=>d[0]==='F'&&d[1]==='dia'&&d[8]&&d[8].circ&&Math.abs(d[2][0])<0.01);
const SPH=Math.abs(C.z0+C.z1)<1&&C.z1>1,sXh=SPH?SPN(DF,0,2,[C.x0,C.x1]):[0,0],sYh=SPH?SPN(DL,1,2,[C.y0,C.y1]):[0,0],xh0=sXh[0]-5,xh1=sXh[1]+5,yh0=sYh[0]-5,yh1=sYh[1]+5;
const rayEnd=(P0,c,u,r)=>{const n=[-u[1],u[0]],P=P0.slice();
(P0.segs||[]).forEach(g=>{const q=[g[2]-g[0],g[3]-g[1]],den=u[0]*q[1]-u[1]*q[0];if(Math.abs(den)<1e-9)return;const tt=((g[0]-c[0])*q[1]-(g[1]-c[1])*q[0])/den,w=((g[0]-c[0])*u[1]-(g[1]-c[1])*u[0])/den;if(w<0||w>1)return;P.push([c[0]+u[0]*tt,c[1]+u[1]*tt]);});
const pr=P.map(p=>{const v=[p[0]-c[0],p[1]-c[1]];return[v[0]*u[0]+v[1]*u[1],Math.abs(v[0]*n[0]+v[1]*n[1])];});
const ok=(E,other,sg)=>{const band=0.5*(E+other)+0.3;let m=r,near=false;pr.forEach(([s0,w])=>{const s1=s0*sg;if(w>band||s1<0)return;if(s1<=E+0.15&&s1>m)m=s1;if(s1>E&&s1<=E+0.6)near=true;});const ex=E-m;return!near&&ex>=2.4&&ex<=4.6;};
let lo=r+3,hi=r+3;
for(let it=0;it<3;it++){for(let E=r+2.5;E<=r+40;E+=0.25)if(ok(E,lo,1)){hi=E;break;}for(let E=r+2.5;E<=r+40;E+=0.25)if(ok(E,hi,-1)){lo=E;break;}}
return[lo,hi];};
const PTS=(d,iu,iv)=>{const P=[],segs=[];if(!d||!d.ch)return Object.assign(P,{segs});
const q3=(a,b)=>{const v=[0,0,0];v[iu]=a;v[iv]=b;if(iu!==2&&iv!==2)v[2]=C.z1;return v;},O=d.px(q3(0,0)),eU=d.px(q3(1,0)),eV=d.px(q3(0,1)),A=[eU[0]-O[0],eU[1]-O[1]],B=[eV[0]-O[0],eV[1]-O[1]],det=A[0]*B[1]-A[1]*B[0];
const inv=p=>{const x=p[0]-O[0],y=p[1]-O[1];return[(x*B[1]-y*B[0])/det,(A[0]*y-A[1]*x)/det];};
d.ch.forEach(L=>{const Q=L.map(inv);for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i];P.push(a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2]);segs.push([a[0],a[1],b[0],b[1]]);}});return Object.assign(P,{segs});};
const PF=PTS(DF,0,2),PL=PTS(DL,1,2),PT=PTS(DTv,0,1);
const GTv=dimPrep((DTv.lines||[]).filter(L=>L.a3&&L.b3&&!L.h).map(L=>[L.a3[0],L.a3[1],L.b3[0],L.b3[1]]));
const GFv=dimPrep((DF.lines||[]).filter(L=>L.a3&&L.b3&&!L.h).map(L=>[L.a3[0],L.a3[2],L.b3[0],L.b3[2]]));
const CYC=IGUI.cylCenters(md).filter(c=>circHits(GTv,[c.x,c.y],c.r)>=20).map(c=>Object.assign({ax:rayEnd(PT,[c.x,c.y],[1,0],c.r),ay:rayEnd(PT,[c.x,c.y],[0,1],c.r)},c));
const HCC=(()=>{const GV={F:dimPrep((DF.lines||[]).filter(L=>L.a3&&L.b3&&!L.h).map(L=>[L.a3[0],L.a3[2],L.b3[0],L.b3[2]])),L:dimPrep((DL.lines||[]).filter(L=>L.a3&&L.b3&&!L.h).map(L=>[L.a3[1],L.a3[2],L.b3[1],L.b3[2]]))};
return IGUI.hcylCenters(md).filter(c=>circHits(GV[c.V],[c.u,c.z],c.r)>=20).map(c=>{const P=c.V==='F'?PF:PL;return Object.assign({a:rayEnd(P,[c.u,c.z],[1,0],c.r),av:rayEnd(P,[c.u,c.z],[0,1],c.r)},c);});})();
const SG=(()=>{const seg=(d,iu,iv,keep)=>(d&&d.lines||[]).filter(L=>L.a3&&L.b3).map(L=>{const g=[L.a3[iu],L.a3[iv],L.b3[iu],L.b3[iv]];if(L.h)g.h=1;return g;}).filter(g=>!keep||keep(g));
let T=seg(DTv,0,1);if(hz&&sp.H==='full')T=seg(DTc,0,1);else if(hz){const tb=sp.tb||0,D2=sp.H==='halfD',side=g=>D2?(g[1]+g[3])/2:(g[0]+g[2])/2;
T=seg(DTv,0,1,g=>D2?side(g)>=-0.05:side(g)<=tb+0.05).concat(seg(DTc,0,1,g=>D2?side(g)<=0.05:side(g)>=tb-0.05));}
return{F:seg(DF,0,2),L:seg(DL,1,2),T};})();
const AXS=(()=>{const T=[[xa,0,xb,0],[0,ya,0,yb]],F=[[0,za,0,zb]].concat(SPH?[[xh0,0,xh1,0]]:[]),L=[[0,zaL,0,zbL]].concat(SPH?[[yh0,0,yh1,0]]:[]),FL=IGUI.holeAxesFL(md),RC=!md.noPCD;
HA.forEach(h=>{const Rh=Math.hypot(h.x,h.y),a=h.r+3,ux=RC?h.x/Rh:1,uy=RC?h.y/Rh:0;T.push([h.x-ux*a,h.y-uy*a,h.x+ux*a,h.y+uy*a],[h.x+uy*a,h.y-ux*a,h.x-uy*a,h.y+ux*a]);});
FL.F.forEach(h=>F.push([h.x,h.z0-4,h.x,h.z1+4]));FL.L.forEach(h=>L.push([h.y,h.z0-4,h.y,h.z1+4]));
HCC.forEach(c=>{const A=c.V==='F'?F:L;A.push([c.u-c.a[0],c.z,c.u+c.a[1],c.z]);if(Math.abs(c.u)>0.5)A.push([c.u,c.z-c.av[0],c.u,c.z+c.av[1]]);});
CYC.forEach(c=>{if(Math.abs(c.x)>0.5)T.push([c.x,c.y-c.ay[0],c.x,c.y+c.ay[1]]);if(Math.abs(c.y)>0.5)T.push([c.x-c.ax[0],c.y,c.x+c.ax[1],c.y]);});
(C.G.d||[]).forEach(d=>{if(d[0]==='F'&&d[1]==='dia'&&d[8]&&d[8].circ){const a=rayEnd(PF,d[2],[1,0],d[3]/2);F.push([d[2][0]-a[0],d[2][1],d[2][0]+a[1],d[2][1]]);}});
return{F,L,T};})();
const CIR={F:(C.G.d||[]).filter(d=>d[0]==='F'&&d[1]==='dia'&&d[8]&&d[8].circ).map(d=>[d[2][0],d[2][1],d[3]/2]),T:(C.G.d||[]).filter(d=>d[0]==='T'&&d[1]==='dia').map(d=>[d[2][0],d[2][1],d[3]/2])};
const DBAD=[],DFIX=snapDims(C.G.d,SG,AXS,DBAD,{T:{h:LT.p?18:0,v:LT.f?18:0},F:{v:hz&&LT.h?18:0}});DBAD.push(...dimIssues(DFIX,SG,AXS,CIR).filter(b=>!DBAD.some(q=>q.d===b.d)));
REC.dimBad=DBAD;
const AXALL={F:AXS.F.slice(),L:AXS.L.slice(),T:AXS.T.slice()};(DFIX.axes||[]).forEach(q=>{if(!q.cont)AXALL[q.V].push(q.seg);});
const XA=(V,g)=>{const out=[],L=Math.hypot(g[2]-g[0],g[3]-g[1]);if(L<1e-6)return out;
AXALL[V].forEach(h=>{if(h===g)return;const r=[g[2]-g[0],g[3]-g[1]],q=[h[2]-h[0],h[3]-h[1]],den=r[0]*q[1]-r[1]*q[0];if(Math.abs(den)<1e-9)return;
const t=((h[0]-g[0])*q[1]-(h[1]-g[1])*q[0])/den,u=((h[0]-g[0])*r[1]-(h[1]-g[1])*r[0])/den;if(t<=0.001||t>=0.999||u<-0.001||u>1.001)return;out.push({t:t*L*k,pr:2});});
return out;};
const onBase=(V,g)=>{const on=i=>Math.abs(g[i])<0.05&&Math.abs(g[i+2])<0.05;return on(0)||(V==='T'&&on(1))||(SPH&&V!=='T'&&on(1));};
const AXL=(V,g,col,w,more)=>{if(more!=='base'&&onBase(V,g))return'';const m={F:FR,L:LF,T:TP}[V];return IGUI.axLine(m(g[0],g[1]),m(g[2],g[3]),(more==='base'?[]:more||[]).concat(XA(V,g)),k,col||INK,w||.7,rec);};
const AXB=(V,g,w,more)=>{const m={F:FR,L:LF,T:TP}[V];return IGUI.axLine(m(g[0],g[1]),m(g[2],g[3]),(more||[]).concat(XA(V,g)),k,INK,w,rec);};
if(SPH)o+=AXB('F',[xh0,0,xh1,0],.8)+AXB('L',[yh0,0,yh1,0],.8);
o+=AXB('F',[0,za,0,zb],.8)+AXB('L',[0,zaL,0,zbL],.8)+AXB('T',[xa,0,xb,0],.8,anc(xa))+AXB('T',[0,ya,0,yb],.8,anc(ya));
{const done={c:{},x:{},y:{}},RC=!md.noPCD;HA.forEach(h=>{const Rh=Math.hypot(h.x,h.y),a=h.r+3,ux=RC?h.x/Rh:1,uy=RC?h.y/Rh:0,dd=2*h.r<12-1e-6?null:AX;
if(RC&&!done.c[Rh.toFixed(1)]){done.c[Rh.toFixed(1)]=1;o+=IGUI.axCircle(TP(0,0),Rh*k,HA.filter(q=>Math.abs(Math.hypot(q.x,q.y)-Rh)<0.05).map(q=>Math.atan2(q.y,q.x)*180/Math.PI).concat([0,90,180,270]),k,INK,.7);}
[[h.x-ux*a,h.y-uy*a,h.x+ux*a,h.y+uy*a],[h.x+uy*a,h.y-ux*a,h.x-uy*a,h.y+ux*a]].forEach(g=>{if(onBase('T',g))return;const X=dd?XA('T',g).filter(q=>Math.abs(q.t-a*k)>0.1*k):[];
o+=X.length?AXL('T',g,INK,.7,[{t:a*k,pr:2}]):ln(TP(g[0],g[1]),TP(g[2],g[3]),INK,.7,dd);});
});
const FL=IGUI.holeAxesFL(md),FLX=(V,g,m)=>XA(V,g).length?AXL(V,g):ln(m(g[0],g[1]),m(g[2],g[3]),INK,.7,AX);FL.F.forEach(h=>{o+=FLX('F',[h.x,h.z0-4,h.x,h.z1+4],FR);});FL.L.forEach(h=>{o+=FLX('L',[h.y,h.z0-4,h.y,h.z1+4],LF);});
const CL=(V,g,t)=>onBase(V,g)?'':2*t.r<12-1e-6?(()=>{const m={F:FR,L:LF,T:TP}[V];return ln(m(g[0],g[1]),m(g[2],g[3]),INK,.7,null);})():AXL(V,g,INK,.7,[{t:t.a*k,pr:2}]);
HCC.forEach(c=>{o+=CL(c.V,[c.u-c.a[0],c.z,c.u+c.a[1],c.z],{r:c.r,a:c.a[0]});if(Math.abs(c.u)>0.5)o+=CL(c.V,[c.u,c.z-c.av[0],c.u,c.z+c.av[1]],{r:c.r,a:c.av[0]});});
CYC.forEach(c=>{if(Math.abs(c.x)>0.5)o+=CL('T',[c.x,c.y-c.ay[0],c.x,c.y+c.ay[1]],{r:c.r,a:c.ay[0]});if(Math.abs(c.y)>0.5)o+=CL('T',[c.x-c.ax[0],c.y,c.x+c.ax[1],c.y],{r:c.r,a:c.ax[0]});});}
const lb=(q,L)=>txt(q,L+'–'+L,'igs-let','middle');
const zTopF=Math.max(C.z1,...(C.G.d||[]).filter(d=>d[0]==='F'&&(d[1]==='h'||d[1]==='h1')).map(d=>d[1]==='h'?d[4]:d[3]).filter(z=>z>C.z1)),yLb=FR(0,zTopF)[1]-(zTopF>C.z1?34:16);
if(LT.f&&md.step){o+=stepMark(md.step,[C.x0,C.x1],LT.f,TP)+lb([FR(0,0)[0],yLb],LT.f);pts.push([FR(0,0)[0],yLb-26]);}
else if(LT.f){o+=IGUI.secMark(TP(C.x1+4,0),TP(C.x0-4,0),k,LT.f)+lb([FR(0,0)[0],yLb],LT.f);pts.push([FR(0,0)[0],yLb-26]);}
if(LT.p){o+=IGUI.secMark(TP(0,C.y0-4),TP(0,C.y1+4),k,LT.p)+lb([LF(0,0)[0],yLb],LT.p);}
if(hz&&LT.h){const y=FR(0,hz.z)[1];const ho=C.HO||md.hzOff||6;o+=IGUI.secMark([FR(C.x0-ho,0)[0],y],[FR(C.x1+ho,0)[0],y],k,LT.h)+lb([TP(0,0)[0]+(LT.p?24*k+10:0),TP(0,Math.max(C.y1,...(C.G.d||[]).filter(d=>d[0]==='T'&&d[1]==='dia').map(d=>d[2][1]+d[3]/2)))[1]-24],LT.h);}
pts.push(FR(C.x0-8,C.z1+8),FR(C.x1,C.z0-6),LF(C.y1+6,C.z1+8),LF(C.y0-8,C.z0-6),TP(C.x0-8,C.y0-6),TP(C.x1+8,C.y1+6));
REC.t=[...o.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*class="igs-let"[^>]*>([^<]*)<\/text>/g)].map(m=>{const x=+m[1],y=+m[2],w=String(m[3]).length*13;return[x-w/2-4,y-24,x+w/2+4,y+4];});
[...o.matchAll(/<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"[^>]*stroke-width="([\d.]+)"/g)].forEach(m=>{if(+m[5]>=2)REC.s.push([+m[1],+m[2],+m[3],+m[4]]);});
(C.G.d||[]).forEach(d=>{if(d[0]!=='F'||d[1]!=='dia'||!(d[8]&&d[8].circ))return;const R=d[3]/2,c0=FR(d[2][0],d[2][1]);
c+=`<circle cx="${f(c0[0])}" cy="${f(c0[1])}" r="${f(R*k)}" fill="none" stroke="${INK}" stroke-width=".7"/>`;if(REC)for(let i=0;i<24;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12;REC.s.push([c0[0]+R*k*Math.cos(a),c0[1]+R*k*Math.sin(a),c0[0]+R*k*Math.cos(b),c0[1]+R*k*Math.sin(b)]);}
const a=rayEnd(PF,d[2],[1,0],R);o+=AXL('F',[d[2][0]-a[0],d[2][1],d[2][0]+a[1],d[2][1]],INK,.7,[{t:a[0]*k,pr:2}]);});
(DFIX.axes||[]).forEach(q=>{const m={F:FR,L:LF,T:TP}[q.V],g=q.seg;o+=q.cont||q.small?ln(m(g[0],g[1]),m(g[2],g[3]),INK,.7,null):AXL(q.V,g);});
(C.G.d||[]).forEach(d=>{if(d[0]!=='T'||d[1]!=='dia')return;const R=d[3]/2,c0=TP(d[2][0],d[2][1]);for(let i=0;i<36;i++){const a=i*Math.PI/18,b=(i+1)*Math.PI/18;REC.s.push([c0[0]+R*k*Math.cos(a),c0[1]-R*k*Math.sin(a),c0[0]+R*k*Math.cos(b),c0[1]-R*k*Math.sin(b)]);}});
c+=dimsSVG(DFIX,{F:q=>FR(q[0],q[1]),L:q=>LF(q[0],q[1]),T:q=>TP(q[0],q[1])},{auto:true});
{const tv=C.DR('top'),mm=(tv.px([10,0,0])[0]-tv.px([0,0,0])[0])/10;
const HR=IGUI.holeAxes(md).map(h=>Math.hypot(h.x,h.y));
(C.G.d||[]).forEach(d=>{if(d[0]!=='T'||d[1]!=='dia')return;const R=d[3]/2;if(HR.some(r=>Math.abs(r-R)<0.05))return;let hit=0;
for(let i=0;i<24;i++){const a=i*Math.PI/12,p=tv.px([d[2][0]+R*Math.cos(a),d[2][1]+R*Math.sin(a),C.z1]);const c0=tv.px([d[2][0],d[2][1],C.z1]),rx=(p[0]-c0[0])/(R*mm||1),ry=(p[1]-c0[1])/(R*mm||1);
if((tv.lines||[]).some(L=>{const ax=L.b[0]-L.a[0],ay=L.b[1]-L.a[1],l2=ax*ax+ay*ay||1e-9,t=Math.max(0,Math.min(1,((p[0]-L.a[0])*ax+(p[1]-L.a[1])*ay)/l2)),ll=Math.sqrt(l2);return Math.abs((ax*rx+ay*ry)/ll)<0.3&&Math.hypot(L.a[0]+ax*t-p[0],L.a[1]+ay*t-p[1])<0.5*mm;}))hit++;}
if(hit<8){const c0=TP(d[2][0],d[2][1]);c+=`<circle cx="${f(c0[0])}" cy="${f(c0[1])}" r="${f(R*k)}" fill="none" stroke="${INK}" stroke-width=".7"/>`;}});}
(C.G.ext||[]).forEach(q=>pts.push(q[0]==='F'?FR(q[1],q[2]):q[0]==='L'?LF(q[1],q[2]):TP(q[1],q[2])));
if(draft){const PKo=.55;
const fz=loopsOn(IG3.conv(md,'y'),[0,0,0],[1,0,0],[0,0,1],[C.x0-2,C.x1+2,C.z0-2,C.z1+2]),lz=loopsOn(IG3.conv(md,'x'),[0,0,0],[0,1,0],[0,0,1],[C.y0-2,C.y1+2,C.z0-2,C.z1+2]),id='igsPk'+(typeof n==='object'?n.key:n);
if(sp.F!=='view')col+=`<defs><clipPath id="${id}f"><rect x="${f(sp.F==='full'?-4000:FR(sp.xb,0)[0])}" y="-4000" width="8000" height="8000"/></clipPath></defs><path clip-path="url(#${id}f)" d="${pathOf(fz,q=>FR(q[0],q[1]))}" fill="${PK}" fill-opacity="${PKo}" fill-rule="evenodd"/>`;
if(sp.L!=='view')col+=`<defs><clipPath id="${id}l"><rect x="${f(sp.L==='full'?-4000:LF(sp.yb,0)[0])}" y="-4000" width="8000" height="8000"/></clipPath></defs><path clip-path="url(#${id}l)" d="${pathOf(lz,q=>LF(q[0],q[1]))}" fill="${PK}" fill-opacity="${PKo}" fill-rule="evenodd"/>`;
if(hz){const hzL=loopsOn(md,[0,0,hz.z],[1,0,0],[0,1,0],[C.x0-2,C.x1+2,C.y0-2,C.y1+2]);col+=`<defs><clipPath id="${id}h"><rect x="${f(sp.H==='half'?TP(sp.tb||0,0)[0]:-4000)}" y="${f(sp.H==='halfD'?k*C.TY:-4000)}" width="8000" height="8000"/></clipPath></defs><path clip-path="url(#${id}h)" d="${pathOf(hzL,q=>TP(q[0],q[1]))}" fill="${PK}" fill-opacity="${PKo}" fill-rule="evenodd"/>`;}
col+=yellow(C);
const lab=labeler();
const KP=IGUI.keyPts(md),zs=[...new Set(KP.map(p=>p.z))];
zs.forEach(z=>{c+=ln(FR(C.x1+2,z),LF(C.y1+2,z),CONN,.8);});KP.forEach(p=>{c+=dot(LF(p.y,p.z),AUX,2);});
const SG=secGeo(C);
if(SG){const{SC,X,Z}=SG,Ls=LT.s;
c+=ln(FR(SG.xa,SG.za),FR(SG.xb,SG.zb),INK,.7,AX);
o+=IGUI.secMark(FR(SG.xa,SG.za),FR(SG.xb,SG.zb),k,Ls);
const all=SG.S.all,sb=bbox(all.flatMap(lp=>lp.map(q=>SC(q[0],q[1]))),0),hid='igsSH'+n;
col+=`<path d="${pathOf(all,q=>SC(q[0],q[1]))}" fill="${PK}" fill-opacity="${PKo}" fill-rule="evenodd"/>`;
o+=`<defs>${hatch(hid,IGUI.hatchDeg(SG.th))}</defs><path d="${pathOf(all,q=>SC(q[0],q[1]))}" fill="url(#${hid})" fill-rule="evenodd" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>`
+lb([(sb[0]+sb[2])/2,sb[1]-14],Ls);
const sym=all.every(lp=>lp.every((q,i)=>i%7||IG3.J(md.tree,X(q[0]),-q[1]*0.98,Z(q[0]))<0.6));
if(sym){let ua=1e9,ub=-1e9;all.forEach(lp=>lp.forEach(q=>{ua=Math.min(ua,q[0]);ub=Math.max(ub,q[0]);}));o+=ln(SC(ua-6,0),SC(ub+6,0),INK,.8,AX);}
pts.push([sb[0],sb[1]-44],[sb[2],sb[3]],FR(SG.X(-20),SG.Z(-20)),FR(SG.X(SG.L+20),SG.Z(SG.L+20)),[FR(SG.X(-20),SG.Z(-20))[0]-40,FR(SG.X(-20),SG.Z(-20))[1]],[FR(SG.X(SG.L+20),SG.Z(SG.L+20))[0],FR(SG.X(SG.L+20),SG.Z(SG.L+20))[1]-40]);
const P=secPoints(C,SG);
P.forEach(p=>{const x=X(p.u),F=FR(x,Z(p.u)),ym=Math.min(...p.ys);c+=ln(F,SC(p.u,Math.min(ym,0)),CONN,.8)+ln(F,TP(x,Math.min(...p.ys,C.y0)),CONN,.6)+dot(F,AUX);
p.ys.forEach(y=>{c+=dot(SC(p.u,y),AUX)+dot(TP(x,y),AUX,2);});});
{const dn={};P.forEach(p=>{const q=p.cone;if(!q)return;const kk=q.r.toFixed(1);if(dn[kk])return;dn[kk]=1;const cc=C.TP(q.cx,q.cy),xs=X(p.u)>=q.cx?1:-1;
c+=ln(FR(q.cx,q.z),FR(q.cx+xs*q.r,q.z),AUX,.7,'4 3')+`<circle cx="${f(cc[0])}" cy="${f(cc[1])}" r="${f(q.r*k)}" fill="none" stroke="${AUX}" stroke-width=".7" stroke-dasharray="4 3"/>`;});}
P.forEach(p=>{const same=P.filter(q=>Math.abs(q.u-p.u)<0.5);if(same[0]===p){const F=FR(X(p.u),Z(p.u)),tw=same.map(q=>q.n+'″').join('≡');t+=lab(F,tw,AUX,-18-8*(tw.length-3),-5);}
const yl=Math.min(...p.ys);t+=lab(SC(p.u,yl),p.n+'₁',AUX,6,13)+lab(TP(X(p.u),yl),p.n+'′',AUX,6,13);});
t+=lab.flush(o+c+t);lab.boxes.forEach(b=>pts.push([b[0],b[1]],[b[2],b[3]]));}}
REC.s.forEach(g=>pts.push([g[0],g[1]],[g[2],g[3]]));let B=bbox(pts,30),fr='';
if(draft){const bw=k*70,bh=k*34;B[3]+=bh+12;const bx=B[2]-bw-10,by=B[3]-bh-10;
fr=`<rect x="${f(B[0])}" y="${f(B[1])}" width="${f(B[2]-B[0])}" height="${f(B[3]-B[1])}" fill="#fff" stroke="${INK}" stroke-width=".8"/><rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" fill="#fff" stroke="${INK}" stroke-width=".8"/>`
+['Задача № 2','Вариант № '+n,'Фамилия И. О.','Группа ______'].map((x,i)=>`<text x="${f(bx+12)}" y="${f(by+bh*(i+.82)/4)}" class="igl-tbt">${x}</text>`).join('');}
else{pts.push(...textPts(o+c+t));const S=fmtSheet(pts,typeof n==='object'?n.nv:n);B=S.B;fr=S.fr;o=S.pre+o;t+=S.post;}
return`<svg class="igs-sheet igl-sv" viewBox="${f(B[0])} ${f(B[1])} ${f(B[2]-B[0])} ${f(B[3]-B[1])}" role="img" aria-label="${draft?'Черновик':'Чистовик'}, вариант ${typeof n==='object'?n.nv:n}">${fr}${col}${o}${c}${t}</svg>`;}
function checkDims(n){const C=ctx(n),md=C.md,sp=C.sp,bad=[],list=(C.G.d||[]);
const views={F:C.DR(sp.fk,0,sp.xb),L:C.DR(sp.lk,0,sp.yb),T:C.DR('top'),F0:C.DR('front0'),L0:C.DR('left0')};
const to3=(V,q)=>V==='F'?[q[0],0,q[1]]:V==='L'?[0,q[0],q[1]]:[q[0],q[1],C.z1];
const near=(V,q)=>{const P3=to3(V,q),ds=[V];return ds.some(k2=>{const d=views[k2],p=d.px(P3),mm=(d.px([10,0,0])[0]-d.px([0,0,0])[0])/10||1;
return(d.lines||[]).some(L=>{const ax=L.b[0]-L.a[0],ay=L.b[1]-L.a[1],l2=ax*ax+ay*ay||1e-9,t=Math.max(0,Math.min(1,((p[0]-L.a[0])*ax+(p[1]-L.a[1])*ay)/l2));return Math.hypot(L.a[0]+ax*t-p[0],L.a[1]+ay*t-p[1])<0.7*mm;});});};
const num=tx=>{const m=/(\d+(?:[.,]\d+)?)/.exec(String(tx).replace(/^\d+\s*отв\.?\s*/,''));return m?+m[1].replace(',','.'):NaN;};
const nm=d=>'Вариант '+n+' · '+d[0]+' '+d[1]+' «'+(d[1]==='h1'||d[1]==='v1'?d[4]:d[1]==='dia'?d[6]:d[1]==='lead'?d[4]:d[1]==='ang'?d[6]:d[5])+'»';
list.forEach(d=>{const V=d[0],t=d[1];
if(t==='h'||t==='v'){const A=d[2],B=d[3],L=t==='h'?Math.abs(B[0]-A[0]):Math.abs(B[1]-A[1]),v=num(d[5]);if(!(d[6]&&d[6].noVal)&&Math.abs(L-v)>0.15)bad.push({name:nm(d),rule:'число ≠ расстояние по модели',msg:L.toFixed(2)+' ≠ '+v});
[A,B].forEach(q=>{if(!(d[6]&&d[6].free)&&!near(V,q))bad.push({name:nm(d),rule:'выносная линия не упирается в контур',msg:JSON.stringify(q)});});}
else if(t==='v1'){const A=d[2],v=num(d[4]);if(Math.abs(2*Math.abs(A[1])-v)>0.15)bad.push({name:nm(d),rule:'число ≠ размер по модели',msg:(2*Math.abs(A[1])).toFixed(2)+' ≠ '+v});}
else if(t==='h1'){const A=d[2],v=num(d[4]);if(Math.abs(2*Math.abs(A[0])-v)>0.15)bad.push({name:nm(d),rule:'число ≠ диаметр по модели',msg:(2*Math.abs(A[0])).toFixed(2)+' ≠ '+v});if(!near(V,A))bad.push({name:nm(d),rule:'выносная линия не упирается в контур',msg:JSON.stringify(A)});}
else if(t==='dia'){const c=d[2],D=d[3],v=num(d[6]);if(Math.abs(D-v)>0.15)bad.push({name:nm(d),rule:'число ≠ диаметр',msg:D+' ≠ '+v});const u=[Math.cos(d[4]*Math.PI/180),Math.sin(d[4]*Math.PI/180)],q=[c[0]+u[0]*D/2,c[1]+u[1]*D/2];
if(!(d[8]&&d[8].axis)&&!near(V,q))bad.push({name:nm(d),rule:'стрелка не на окружности чертежа',msg:JSON.stringify(q)});}
else if(t==='lead'){if(!(d[6]&&d[6].free)&&!near(V,d[2]))bad.push({name:nm(d),rule:'стрелка выноски не на линии чертежа',msg:JSON.stringify(d[2])});}});
return bad;}
function checkAll(){const out=[];for(let n=1;n<=30;n++)if(window.IG_DIMS&&IG_DIMS[n])try{out.push(...checkDims(n));}catch(e){out.push({name:'Вариант '+n,rule:'ошибка проверки',msg:String(e).slice(0,120)});}return out;}
const RES='#c9302c',SOFT='#9aa3b5',PTC=[['#2f6fd6','#a9c4f2'],['#0f9d8a','#98dccf'],['#8b4fd1','#cdb4f0'],['#d17a12','#f2c99a']];
function secSteps(n){const C=ctx(n),SG=secGeo(C);if(!SG)return[];const P=secPoints(C,SG),L=[];
const gs=[];for(let i=0;i<P.length;){const g=[P[i]];i++;while(i<P.length&&(Math.abs(P[i].u-g[g.length-1].u)<0.5||(g.length<3&&!(g.length>=2&&P.length-i<=1))))g.push(P[i++]);gs.push(g);}
const twins=g=>{const t=[];g.forEach(p=>{const s=g.filter(q=>Math.abs(q.u-p.u)<0.5);if(s.length>1&&s[0]===p)t.push(s.map(q=>q.n+'″').join('≡'));});return t;};
L.push({t:'След и ось сечения',d:'Плоскость А–А перпендикулярна фронтальной плоскости, поэтому на главном виде она стоит ребром — это прямая, след плоскости (красный штрихпунктир). Все точки сечения лежат на следе. Для построения главный вид берём с невидимым контуром: след пересекает и внутренние поверхности — отверстия, полости, рёбра. Сечение строим по стрелкам: ось сечения проводим параллельно следу, а точки переносим на неё перпендикулярно следу — так фигура получается в натуральную величину.',st:{k:'trace'}});
gs.forEach((g,i)=>{const a=g[0].n,b=g[g.length-1].n,tw=twins(g),cn=g.filter(p=>p.cone).map(p=>p.n);
L.push({t:'Точки '+(a===b?a:a+'–'+b),d:(i===0?'Точку берём там, где след пересекает линию главного вида: край, ребро, образующую. Из n″ опускаем вертикальную линию связи на вид сверху до той же поверхности — получаем n′. Расстояние от горизонтальной оси вида сверху до n′ — глубина точки; тот же отрезок откладываем от оси сечения по перпендикуляру к следу — получаем n₁. Если поверхность симметрична спереди-назад, на одной линии связи лежат две точки — спереди и сзади на одинаковой глубине. Это разные точки, у каждой свой номер: на главном виде их проекции совпадают, на виде сверху и в сечении они симметричны относительно оси.'
:'Так же: n″ на следе → вертикальная линия связи → n′ на виде сверху → глубина от горизонтальной оси → n₁ от оси сечения.')
+(cn.length?' '+(cn.length>1?'Точки '+cn.join(', ')+' лежат':'Точка '+cn[0]+' лежит')+' на конусе: линия связи сама по себе n′ не даёт — нужна параллель. На главном виде через n″ проводим горизонталь до очерка конуса — это радиус параллели на высоте точки; на виде сверху проводим окружность этого радиуса (пунктир того же цвета); n′ — там, где её пересекает линия связи.':'')
+(tw.length?' Проекции '+tw.join(', ')+' на главном виде совпали (знак ≡): на виде сверху и в сечении это разные точки.':''),st:{k:'pts',from:a,to:b}});});
L.push({t:'Обводка и штриховка',d:'Соединяем точки по порядку обхода контура: по плоским граням — прямыми, по поверхностям вращения — плавными кривыми. Контур сечения — сплошной толстой линией, внутри — штриховка '+IGUI.hatchDeg(SG.th)+'°'+(IGUI.hatchDeg(SG.th)!==45?' (под 45° штрихи шли бы почти вдоль оси сечения — поэтому другой угол)':'')+'. Отверстия не штрихуют. Над сечением — «А–А».',st:{k:'fin'}});
return L;}
function secFrame(n,st){REC={s:[],d:[]};try{return frameBody(n,st);}finally{REC=null;}}
function frameBody(n,st){const C=ctx(n),{md,sp,FR,TP,DR}=C,SG=secGeo(C),P=secPoints(C,SG),{SC,X,Z}=SG;let o='',c='',t='',pts=[];
o+=img(C,DR('front0'),0,0)+img(C,DR('top'),0,k*C.TY);
o+=ln(FR(0,C.z0-5),FR(0,C.z1+5),INK,.8,AX)+ln(TP(C.x0-5,0),TP(C.x1+5,0),INK,.8,AX)+ln(TP(0,C.y0-5),TP(0,C.y1+5),INK,.8,AX);
{const dn={};IGUI.holeAxes(md).forEach(h=>{const kx=h.x.toFixed(1);if(!dn[kx]){dn[kx]=1;o+=ln(FR(h.x,h.z0-4),FR(h.x,h.z1+4),INK,.7,AX);}});}
const tr=st.k==='trace';o+=IGUI.secMark(FR(SG.xa,SG.za),FR(SG.xb,SG.zb),k,'А',tr?RES:INK)+ln(FR(SG.X(-6),SG.Z(-6)),FR(SG.X(SG.L+6),SG.Z(SG.L+6)),tr?RES:INK,tr?1.3:.6,AX);
let ua=1e9,ub=-1e9;SG.S.all.forEach(lp=>lp.forEach(q=>{ua=Math.min(ua,q[0]);ub=Math.max(ub,q[0]);}));
o+=ln(SC(ua-6,0),SC(ub+6,0),tr?RES:INK,tr?1.3:.8,AX);
if(tr)[ua,ub].forEach(u=>{c+=ln(FR(X(u),Z(u)),SC(u,0),AUX,1,'5 4');});
const lab=labeler(),upto=st.k==='fin'?1e9:st.k==='pts'?st.to:0,from=st.k==='pts'?st.from:1e9;
P.forEach(p=>{if(p.n>upto)return;const cur=p.n>=from,x=X(p.u),F=FR(x,Z(p.u)),ym=Math.min(...p.ys),[hc,hl]=cur?PTC[(p.n-from)%PTC.length]:[SOFT,'#dfe3ea'];
if(cur){c+=ln(F,SC(p.u,Math.min(ym,0)),hl,1.1)+ln(F,TP(x,Math.min(...p.ys,0)),hl,1.1);
const yr=ym;if(Math.abs(yr)>0.5){const tk=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*5,ny=dx/l*5;return[a,b].map(q=>ln([q[0]-nx,q[1]-ny],[q[0]+nx,q[1]+ny],hc,1.3)).join('');};
c+=ln(TP(x,0),TP(x,yr),hc,2.2)+tk(TP(x,0),TP(x,yr))+ln(SC(p.u,0),SC(p.u,yr),hc,2.2)+tk(SC(p.u,0),SC(p.u,yr));}
if(p.cone){const q=p.cone,cc=TP(q.cx,q.cy),xs=x>=q.cx?1:-1;c+=ln(FR(q.cx,q.z),FR(q.cx+xs*q.r,q.z),hc,1.2,'4 3')+`<circle cx="${f(cc[0])}" cy="${f(cc[1])}" r="${f(q.r*k)}" fill="none" stroke="${hc}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
if(REC)for(let j=0;j<36;j++){const a0=j*Math.PI/18,a1=(j+1)*Math.PI/18;REC.s.push([cc[0]+q.r*k*Math.cos(a0),cc[1]+q.r*k*Math.sin(a0),cc[0]+q.r*k*Math.cos(a1),cc[1]+q.r*k*Math.sin(a1)]);}}}
c+=dot(F,cur?RES:SOFT);p.ys.forEach(y=>{c+=dot(SC(p.u,y),cur?RES:SOFT,2.6)+(cur?dot(TP(x,y),RES,2.4):'');});
if(cur){const same=P.filter(q=>Math.abs(q.u-p.u)<0.5&&q.n>=from&&q.n<=upto);if(same[0]===p)t+=lab(F,same.map(q=>q.n+'″').join('≡'),RES,-18,-5);t+=lab(TP(x,ym),p.n+'′',RES,6,13);}
t+=lab(SC(p.u,Math.min(...p.ys)),p.n+'₁',cur?RES:SOFT,6,13);});
const all=SG.S.all,sb=bbox(all.flatMap(lp=>lp.map(q=>SC(q[0],q[1]))),0);
if(st.k==='fin'){const hid='igsFH'+n;o+=`<defs>${hatch(hid,IGUI.hatchDeg(SG.th))}</defs><path d="${pathOf(all,q=>SC(q[0],q[1]))}" fill="url(#${hid})" fill-rule="evenodd" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>`+txt([(sb[0]+sb[2])/2,sb[1]-14],'А–А','igs-let','middle');}
t+=lab.flush(o+c+t);
pts.push(FR(C.x0-30,C.z1+20),FR(C.x1+10,C.z0),TP(C.x0-30,C.y0-14),TP(C.x1+30,C.y1+14),[sb[0]-30,sb[1]-50],[sb[2]+40,sb[3]+30],FR(SG.X(-20),SG.Z(-20)),FR(SG.X(SG.L+20),SG.Z(SG.L+20)),[FR(SG.X(-20),SG.Z(-20))[0]-40,FR(SG.X(-20),SG.Z(-20))[1]+10],[FR(SG.X(SG.L+20),SG.Z(SG.L+20))[0]+10,FR(SG.X(SG.L+20),SG.Z(SG.L+20))[1]-40]);
const B=bbox(pts,16);
return`<svg class="igs-sheet igl-sv" viewBox="${f(B[0])} ${f(B[1])} ${f(B[2]-B[0])} ${f(B[3]-B[1])}" role="img" aria-label="Сечение по шагам, вариант ${n}"><rect x="${f(B[0])}" y="${f(B[1])}" width="${f(B[2]-B[0])}" height="${f(B[3]-B[1])}" fill="#fff"/>${o}${c}${t}</svg>`;}
return{sheet,forget:n=>{for(const k in MEMO)if(n==null||k.split('|')[0]===String(n))delete MEMO[k];},fmtSheet,textPts,secGeo:n=>secGeo(ctx(n)),secPoints:n=>{const C=ctx(n);return secPoints(C,secGeo(C));},ctx,dimsSVG,dimFix,dimIssues,dimReport,circOn:(segs,c,R)=>circOn(dimPrep(segs),c,R),dimWhy:(segs,A,ax)=>{const G=dimPrep(segs);return{on:dimOn(G,A,ax),c:G.c.filter(c=>Math.hypot(c[0]-A[0],c[1]-A[1])<1),t:G.t.filter(c=>Math.hypot(c[0]-A[0],c[1]-A[1])<1)};},checkDims,checkAll,secSteps,secFrame};
})();
window.IGNK=(function(){
const k=3,NS='http://www.w3.org/2000/svg';
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function open(svg){const host=document.createElement('div');host.style.cssText='position:absolute;left:-99999px;top:0;width:10px;height:10px;overflow:hidden;visibility:hidden';host.innerHTML=svg;document.body.appendChild(host);
const s=host.firstElementChild,vb=s.getAttribute('viewBox').split(/[\s,]+/).map(Number);s.setAttribute('width',vb[2]);s.setAttribute('height',vb[3]);return{host,s,vb};}
function close(D){D.s.removeAttribute('width');D.s.removeAttribute('height');const o=D.s.outerHTML;D.host.remove();return o;}
const CTM=(D,el)=>{const m=el.getCTM();return{a:m.a,b:m.b,c:m.c,d:m.d,e:m.e+D.vb[0],f:m.f+D.vb[1]};};
const ap=(m,p)=>[m.a*p[0]+m.c*p[1]+m.e,m.b*p[0]+m.d*p[1]+m.f];
const boxOf=P=>[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];
const grow=(b,d)=>[b[0]-d,b[1]-d,b[2]+d,b[3]+d];
function bb(D,el){const b=el.getBBox(),m=CTM(D,el);return boxOf([[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(p=>ap(m,p)));}
const PRE='data:image/svg+xml;charset=utf-8,';
const inner=im=>new DOMParser().parseFromString(decodeURIComponent((im.getAttribute('href')||'').slice(PRE.length)),'image/svg+xml');
const save=(im,doc)=>im.setAttribute('href',PRE+encodeURIComponent(new XMLSerializer().serializeToString(doc.documentElement)));
const nums=d=>(d.match(/-?\d*\.?\d+/g)||[]).map(Number);
function views(D){const V=[];
[...D.s.querySelectorAll('image')].forEach(im=>{const doc=inner(im),P=[...doc.querySelectorAll('path')].filter(p=>p.getAttribute('stroke')&&!p.getAttribute('stroke-dasharray')).pop();if(!P)return;
const n=nums(P.getAttribute('d')),m=CTM(D,im),pts=[];for(let i=0;i+1<n.length;i+=2)pts.push(ap(m,[n[i],n[i+1]]));
const b=boxOf(pts),g=V.find(v=>Math.abs(v.m.e-m.e)<0.5&&Math.abs(v.m.f-m.f)<0.5);
if(g){g.ims.push(im);g.b=[Math.min(g.b[0],b[0]),Math.min(g.b[1],b[1]),Math.max(g.b[2],b[2]),Math.max(g.b[3],b[3])];}else V.push({ims:[im],b,m});});
V.sort((a,b)=>a.b[1]-b.b[1]||a.b[0]-b.b[0]);const F=V[0],L=V.find(v=>v!==F&&v.b[0]>F.b[2]),T=V.find(v=>v!==F&&v.b[1]>F.b[3]);
return{F,L,T,all:V};}
const hatchOf=im=>{const doc=inner(im);return doc.querySelector('pattern')?doc:null;};
const TYPES=[
{id:'link',t:'Нарушена проекционная связь',g:'ГОСТ 2.305',th:'views',hint:'сравни высоту главного вида и вида слева',
why:'Вид слева сдвинут вниз: верх и низ детали на нём не на одной горизонтали с главным видом. Виды стоят в проекционной связи — высоты переносят с главного вида горизонтальными линиями.',
make(D,V){if(!V.L||!V.T)return null;const x0=V.L.b[0]-20*k,ymax=V.T.b[1]-5*k,p0=V.L.ims[0].parentNode,mv=[];
[...p0.children].forEach(el=>{if(el.tagName==='defs')return;let b;try{b=bb(D,el);}catch(e){return;}
const c=[(b[0]+b[2])/2,(b[1]+b[3])/2];if(b[2]-b[0]>250*k)return;if(el.tagName==='image'?V.L.ims.includes(el):(c[0]>x0&&c[1]<ymax))mv.push(el);});
if(!mv.length)return null;const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(0 ${4*k})`);p0.insertBefore(g,mv[0]);mv.forEach(el=>g.appendChild(el));
const b=grow(V.L.b,4*k);b[3]+=4*k;return[b];}},
{id:'hidsolid',t:'Невидимый контур нарисован сплошной основной',g:'ГОСТ 2.303',th:'lines',hint:'на каком виде линии, которые должны быть штриховыми',
why:'Невидимые рёбра и очерки (отверстия, внутренние поверхности) проводят штриховой линией толщиной s/3…s/2 — штрихи 2…8 мм, промежутки 1…2 мм. Сплошной основной — только видимый контур.',
make(D,V){for(const v of[V.T,V.L,V.F]){if(!v)continue;for(const im of v.ims){const doc=inner(im),P=[...doc.querySelectorAll('path')],h=P.find(p=>p.getAttribute('stroke-dasharray')),vis=P.filter(p=>p.getAttribute('stroke')&&!p.getAttribute('stroke-dasharray')).pop();
if(!h||!vis||(h.getAttribute('d')||'').length<40)continue;h.removeAttribute('stroke-dasharray');h.setAttribute('stroke-width',vis.getAttribute('stroke-width'));h.setAttribute('stroke-linecap','round');save(im,doc);return[grow(v.b,3*k)];}}return null;}},
{id:'thin',t:'Контур одного вида тонкой линией',g:'ГОСТ 2.303',th:'lines',hint:'сравни толщину видимого контура на всех видах',
why:'Видимый контур — сплошная толстая основная линия толщиной s = 0,5…1,4 мм, и на всех изображениях листа она одна и та же. Здесь один вид обведён тонкой линией.',
make(D,V){const v=V.F;for(const im of v.ims){const doc=inner(im),vis=[...doc.querySelectorAll('path')].filter(p=>p.getAttribute('stroke')&&!p.getAttribute('stroke-dasharray')).pop();if(!vis)continue;vis.setAttribute('stroke-width',(parseFloat(vis.getAttribute('stroke-width'))*0.4).toFixed(2));save(im,doc);}return[grow(v.b,3*k)];}},
{id:'hdir',t:'Штриховка разрезов в разные стороны',g:'ГОСТ 2.306',th:'hatch',hint:'посмотри на наклон штриховки на разных разрезах',
why:'На всех разрезах и сечениях одной детали штриховка одна: тот же наклон 45° в ту же сторону и тот же шаг. Здесь на одном изображении наклон в другую сторону.',
make(D,V){const H=V.all.filter(v=>v.ims.some(hatchOf));if(H.length<2)return null;const v=H[H.length-1];v.ims.forEach(im=>{const doc=hatchOf(im);if(!doc)return;const p=doc.querySelector('pattern');p.setAttribute('patternTransform',(p.getAttribute('patternTransform')||'').replace(/rotate\(([-\d.]+)\)/,(m,a)=>'rotate('+(-(+a))+')'));save(im,doc);});
return H.map(w=>grow(w.b,3*k));}},
{id:'hstep',t:'Разный шаг штриховки',g:'ГОСТ 2.306',th:'hatch',hint:'сравни расстояние между линиями штриховки на разрезах',
why:'Расстояние между линиями штриховки — 1…10 мм, и на всех разрезах одной детали оно одинаковое. Здесь на одном изображении шаг вдвое больше.',
make(D,V){const H=V.all.filter(v=>v.ims.some(hatchOf));if(H.length<2)return null;const v=H[0];v.ims.forEach(im=>{const doc=hatchOf(im);if(!doc)return;const p=doc.querySelector('pattern'),ln=p.querySelector('line'),w=parseFloat(p.getAttribute('width'))*2;
p.setAttribute('width',w.toFixed(2));p.setAttribute('height',w.toFixed(2));if(ln)ln.setAttribute('y2',w.toFixed(2));save(im,doc);});return H.map(w=>grow(w.b,3*k));}},
{id:'nohatch',t:'Разрез не заштрихован',g:'ГОСТ 2.305, 2.306',th:'cuts',hint:'где секущая плоскость прошла по материалу',
why:'Там, где секущая плоскость прошла по материалу детали, получается сечение — его штрихуют (металл — тонкие линии под 45°). Не штрихуют только пустоты и грани, лежащие в самой плоскости.',
make(D,V){for(const v of[V.L,V.F]){if(!v)continue;const im=v.ims.find(hatchOf);if(!im)continue;const doc=inner(im),p=[...doc.querySelectorAll('path')].find(x=>/url\(/.test(x.getAttribute('fill')||''));if(!p)continue;p.remove();save(im,doc);return[grow(v.b,3*k)];}return null;}},
{id:'numline',t:'Размерное число пересечено линией',g:'ГОСТ 2.307',th:'dims',hint:'проверь, не задевает ли линия какое-нибудь число',
why:'Размерное число ставят над размерной линией, ближе к середине, с зазором; его не пересекают и не разделяют никакие линии чертежа. Здесь число опущено на размерную линию.',
make(D,V,R){const T=[...D.s.querySelectorAll('text.igs-dim')].filter(t=>!t.getAttribute('transform')&&/^Ø?\d+$/.test(t.textContent.trim()));if(!T.length)return null;const t=T[Math.floor(R()*T.length)];
t.setAttribute('y',(+t.getAttribute('y')+2.2*k).toFixed(1));return[grow(bb(D,t),4*k)];}},
{id:'letter',t:'Обозначение разреза не совпадает со штрихами',g:'ГОСТ 2.305',th:'cuts',hint:'сверь буквы у штрихов секущей плоскости и надпись над разрезом',
why:'Положение секущей плоскости отмечают разомкнутой линией со стрелками, у стрелок — одна и та же прописная буква; над разрезом пишут те же буквы через тире: «Б–Б».',
make(D,V){const L=[...D.s.querySelectorAll('text.igs-let')].find(t=>/^([А-ЯЁ])\s*–\s*\1$/.test(t.textContent.trim()));if(!L)return null;const ch=L.textContent.trim()[0],nw=ch==='Е'?'Ж':'Е';
const marks=[...D.s.querySelectorAll('text.igs-let')].filter(t=>t.textContent.trim()===ch);L.textContent=nw+'–'+nw;return[grow(bb(D,L),4*k)].concat(marks.map(t=>grow(bb(D,t),6*k)));}},
{id:'axis',t:'Ось выходит за контур слишком далеко',g:'ГОСТ 2.303',th:'lines',hint:'проверь концы осей симметрии',
why:'Осевые и центровые линии выходят за контур изображения на 2…5 мм и кончаются штрихом. Здесь ось главного вида продлена почти на 15 мм.',
make(D,V){const v=V.F,ax=[...D.s.querySelectorAll('line[stroke-dasharray]')].find(l=>{const b=bb(D,l);return b[2]-b[0]<0.5&&b[1]<v.b[1]&&b[3]>v.b[3]&&b[0]>v.b[0]&&b[0]<v.b[2];});if(!ax)return null;
const y1=+ax.getAttribute('y1'),y2=+ax.getAttribute('y2');if(y1<y2)ax.setAttribute('y1',(y1-10*k).toFixed(1));else ax.setAttribute('y2',(y2-10*k).toFixed(1));const b=bb(D,ax);return[[b[0]-8*k,b[1]-4*k,b[2]+8*k,b[1]+16*k]];}},
{id:'missing',t:'На виде не хватает линии',g:'ГОСТ 2.305',th:'views',hint:'сверь каждый вид с деталью: все ли рёбра и очерки на месте',
why:'Вид показывает все видимые рёбра и очерки детали. Здесь одно ребро не обведено — по такому виду деталь читается неверно. Проверяй каждую линию по двум другим видам: где её проекции.',
make(D,V,R){for(const v of[V.F,V.L].filter(Boolean).sort(()=>R()-0.5)){for(const im of v.ims){const doc=inner(im),vis=[...doc.querySelectorAll('path')].filter(p=>p.getAttribute('stroke')&&!p.getAttribute('stroke-dasharray')).pop();if(!vis)continue;
const m=CTM(D,im),subs=vis.getAttribute('d').split(/(?=M)/).filter(Boolean),sc=Math.hypot(m.a,m.b)/k;
const cand=subs.map((s2,i)=>{const n=nums(s2),P=[];for(let j=0;j+1<n.length;j+=2)P.push([n[j],n[j+1]]);let L=0;for(let j=1;j<P.length;j++)L+=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);
const a=P[0],b=P[P.length-1],str=Math.hypot(b[0]-a[0],b[1]-a[1])>0.98*L;return{i,P,L:L*sc,str};}).filter(c=>c.str&&c.L>=12&&c.L<=70);
if(!cand.length)continue;const c=cand[Math.floor(R()*cand.length)];subs.splice(c.i,1);vis.setAttribute('d',subs.join(''));save(im,doc);
const P=c.P.map(p=>ap(m,p));return[grow(boxOf(P),5*k)];}}return null;}},
{id:'stamp',t:'Основная надпись не на месте',g:'ГОСТ 2.104, 2.301',th:'format',hint:'где по ГОСТ стоит основная надпись',
why:'Основная надпись (форма 1, 185 × 55 мм) стоит в правом нижнем углу рамки вплотную к ней; поля рамки: слева 20 мм, с остальных сторон — по 5 мм.',
make(D){const r=[...D.s.querySelectorAll('rect')].find(x=>{const w=+x.getAttribute('width'),h=+x.getAttribute('height');return Math.abs(w/h-185/55)<0.01;});if(!r)return null;const b=bb(D,r),mv=[];
[...D.s.querySelectorAll('line,text,rect')].forEach(el=>{const q=bb(D,el);if(q[0]>=b[0]-0.5&&q[2]<=b[2]+0.5&&q[1]>=b[1]-0.5&&q[3]<=b[3]+0.5)mv.push(el);});
const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(${-15*k} ${-8*k})`);r.parentNode.insertBefore(g,r);mv.forEach(el=>g.appendChild(el));return[[b[0]-15*k,b[1]-8*k,b[2]-15*k,b[3]-8*k]];}},
{id:'font',t:'Размерные числа слишком мелкие',g:'ГОСТ 2.304',th:'font',hint:'сравни высоту цифр размеров с надписями',
why:'Размер шрифта — высота прописных букв в мм из ряда 2,5; 3,5; 5; 7; 10; 14. Меньше 2,5 нельзя; размерные числа пишут шрифтом 3,5 или 5. Здесь цифры около 2 мм.',
make(D){const T=[...D.s.querySelectorAll('text.igs-dim')];if(!T.length)return null;T.forEach(t=>t.style.fontSize='9px');return T.map(t=>grow(bb(D,t),3*k));}},
{id:'value',t:'Размер не соответствует изображению',g:'ГОСТ 2.307, 2.302',th:'dims',hint:'лист в масштабе 1:1 — длина на листе равна размеру',
why:'Размерное число — действительный размер детали. При масштабе 1:1 расстояние между стрелками на листе в миллиметрах равно числу. Здесь число не совпадает с изображением.',
make(D,V,R,n){const G=(window.IG_DIMS&&IG_DIMS[n]&&IG_DIMS[n].d)||[],cand=G.filter(d=>(d[1]==='h'||d[1]==='v')&&/^Ø?\d+$/.test(d[5])&&!(d[6]&&d[6].noVal));
const T=[...D.s.querySelectorAll('text.igs-dim')],once=s2=>T.filter(t=>t.textContent.trim()===s2).length===1;
const ok=cand.filter(d=>once(d[5])).map(d=>T.find(t=>t.textContent.trim()===d[5])).filter(Boolean);if(!ok.length)return null;
const t=ok[Math.floor(R()*ok.length)],s0=t.textContent.trim(),v=+s0.replace('Ø',''),nv=v>=40?v-15:v+10;t.textContent=(s0[0]==='Ø'?'Ø':'')+nv;return[grow(bb(D,t),4*k)];}}
];
const byId=id=>TYPES.find(t=>t.id===id);
function make(n,seed,type){const orig=IGS.sheet(n,'clean'),R=rng(seed*7919+n),list=type?[byId(type)]:TYPES.slice().sort(()=>R()-0.5);
for(const T of list){if(!T)continue;const D=open(orig);let tg=null;try{const V=views(D);tg=T.make(D,V,R,n);}catch(e){console.error(e);tg=null;}
const svg=close(D);if(tg&&tg.length)return{svg,orig,type:T.id,T,targets:tg};}
return null;}
const stats=()=>ST.get('nk',{}),href=(n,s)=>H('ig','nk',n+'-'+s),rnd=()=>1+Math.floor(Math.random()*9999);
const myVar=()=>{try{const v=+localStorage.getItem('nch2_igvar');return v>=1&&v<=30?v:0;}catch(e){return 0;}};
function start(v){const S=stats(),done=Object.values(S).reduce((a,x)=>a+x[1],0),found=Object.values(S).reduce((a,x)=>a+x[0],0),mv=myVar();
const weak=TYPES.map(t=>({t,s:S[t.id]||[0,0]})).filter(x=>x.s[1]>=2&&x.s[0]/x.s[1]<0.7).sort((a,b)=>a.s[0]/a.s[1]-b.s[0]/b.s[1]).slice(0,3);
v.innerHTML=pageHTML({crumbs:[[SUBJ.ig.name,H('ig')],['Нормоконтроль']],next:null,noBottom:true,cls:'igx',body:`
   <div class="intro"><span class="igx-badge">Тренажёр</span><h1>Нормоконтроль: найди нарушение</h1>
    <p class="lead">Перед сдачей лист проверяет нормоконтролёр — по ГОСТ. Здесь ты в его роли: в готовый чистовик ДЗ 2 подсажено <b>одно</b> нарушение — линия, штриховка, размер, буква разреза, проекционная связь. Найди его и нажми на это место.</p></div>
   <div class="nk-why"><b>Зачем.</b> Свои ошибки на своём листе не видно: глаз видит, что хотел нарисовать. Поиск чужих ошибок по правилам учит проверять — а потом и свой лист перед защитой. Каждое нарушение тренажёра проверено автоматическим нормоконтролем сайта: это настоящее нарушение ГОСТ, а не придирка.</div>
   ${done?`<p class="nk-stat">Найдено <b>${found}</b> из ${done}.${weak.length?' Чаще пропускаешь: '+weak.map(x=>x.t.t.toLowerCase()).join('; ')+'.':''}</p>`:''}
   <div class="gy-row nk-go">${mv?`<a class="btn pri" href="${href(mv,rnd())}">На моём варианте (${mv})</a>`:''}<a class="btn ${mv?'':'pri'}" href="${href(1+Math.floor(Math.random()*30),rnd())}">Случайный вариант</a></div>
   <details class="nk-list"><summary>Что бывает (${TYPES.length} типов)</summary><ul>${TYPES.map(t=>`<li><b>${t.t}</b> <span>${t.g}</span></li>`).join('')}</ul></details>`});
NEXT=null;return'Нормоконтроль · '+SUBJ.ig.name;}
function round(v,n,seed){
v.innerHTML=pageHTML({crumbs:[[SUBJ.ig.name,H('ig')],['Нормоконтроль',H('ig','nk')],['Вариант '+n]],next:null,noBottom:true,cls:'igx',body:`<div class="gy-root nk">
   <div class="gy-head"><div class="pl-kicker">ДЗ 2 · вариант ${n} · нормоконтроль</div><h2 class="gy-q">Найди нарушение ГОСТ на чистовике</h2>
    <p class="gy-how">На листе <b>одно</b> нарушение. Увеличь лист и нажми на место, где оно есть.</p></div>
   <div class="gy-bar"><span class="gy-hint" id="nkHint">Нажми на место нарушения</span><button class="gy-zb" id="nkZoom" aria-label="Увеличить лист">＋</button></div>
   <div class="nk-sheet" id="nkSheet"></div>
   <div class="gy-res" id="nkRes" aria-live="polite"></div>
   <div class="gy-row"><button class="btn ghost" id="nkShow">Показать нарушение</button><button class="btn ghost" id="nkCmp" hidden>Верный лист</button><a class="btn pri" href="${href(n,rnd())}">Следующее</a><a class="btn" href="${HDZ('ig2',n)}">Вариант ${n}</a></div></div>`});
const box=v.querySelector('#nkSheet'),L=IGUI.loading(box,'Готовлю лист','Считаю виды детали — на телефоне это может занять до полминуты');
const md=IG_VARS[n],sp=IGUI.igSpec(md),Q=[()=>IG3.drawing(md,sp.fk,900,0,sp.xb),()=>IG3.drawing(md,sp.lk,900,0,sp.yb),()=>IG3.drawing(md,md.hz?'topNH':'top',900)].concat(md.hz?[()=>IG3.drawing(md,'topcut',900,md.hz.z)]:[]).concat([()=>IGS.sheet(n,'clean')]);
const alive=()=>box.isConnected;
(async()=>{for(let i=0;i<Q.length;i++){await IGUI.frame();if(!alive())return;try{Q[i]();}catch(e){console.error(e);}L.p(i+1,Q.length+1);}
await IGUI.frame();if(!alive())return;let P=null;try{P=make(n,seed);}catch(e){console.error(e);}L.done();
if(!P){box.innerHTML='<div class="box warn">Не получилось подготовить лист этого варианта.</div>';return;}
play(v,box,n,P);})();
return'Нормоконтроль · вариант '+n;}
function play(v,box,n,P){const S={miss:0,done:false,zoom:window.innerWidth<700?2:1,cmp:false},T=P.T,res=v.querySelector('#nkRes');
const mark=()=>P.targets.map(b=>`<rect x="${b[0]}" y="${b[1]}" width="${b[2]-b[0]}" height="${b[3]-b[1]}" rx="${3*k}" fill="rgba(201,48,44,.08)" stroke="#c9302c" stroke-width="${0.8*k}" stroke-dasharray="${3*k} ${2*k}"/>`).join('');
const draw=()=>{let svg=S.cmp?P.orig:P.svg;if(S.done&&!S.cmp)svg=svg.replace(/<\/svg>$/,`<g class="nk-mk">${mark()}</g></svg>`);
const sl=box.scrollLeft,st=box.scrollTop;box.innerHTML=svg;const s=box.querySelector('svg');s.style.width=(100*S.zoom)+'%';s.style.height='auto';s.style.display='block';s.style.cursor=S.done?'default':'crosshair';box.scrollLeft=sl;box.scrollTop=st;
s.addEventListener('click',ev=>{if(S.done)return;const p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(s.getScreenCTM().inverse()),q=[p.x,p.y];
const hit=P.targets.some(b=>q[0]>=b[0]-4*k&&q[0]<=b[2]+4*k&&q[1]>=b[1]-4*k&&q[1]<=b[3]+4*k);
if(hit)finish(true);else{S.miss++;try{FX.buzz&&FX.buzz(12);}catch(e){}res.innerHTML=`<div class="gy-bad"><b>Здесь всё по ГОСТ.</b> ${S.miss>=2?'Подсказка: '+T.hint+'.':'Ищи дальше.'}</div>`;}});};
const finish=ok=>{if(S.done)return;S.done=true;const st=stats(),a=st[T.id]||[0,0];a[1]++;if(ok&&!S.miss)a[0]++;st[T.id]=a;ST.set('nk',st);
try{FX.buzz&&FX.buzz(ok?'ok':12);}catch(e){}try{TRACK&&TRACK('ig_nk',{type:T.id,ok:ok?1:0});}catch(e){}
res.innerHTML=CATSAY(ok?'happy':'oops',`<b>${ok?'Нашёл! ':'Нарушение здесь. '}${T.t}</b> <span class="nk-g">${T.g}</span><p>${T.why}</p><a href="${H('ig','theory',T.th)}">Теория: ${T.th==='views'?'виды':T.th==='cuts'?'разрезы':T.th==='hatch'?'штриховка':T.th==='dims'?'размеры':T.th==='lines'?'линии':T.th==='font'?'шрифты':'форматы'} →</a>`,ok?'cs-ok':'');
v.querySelector('#nkCmp').hidden=false;v.querySelector('#nkShow').hidden=true;v.querySelector('#nkHint').textContent='Красная рамка — где нарушение';draw();};
v.querySelector('#nkShow').addEventListener('click',()=>finish(false));
v.querySelector('#nkCmp').addEventListener('click',e=>{S.cmp=!S.cmp;e.currentTarget.textContent=S.cmp?'Лист с нарушением':'Верный лист';v.querySelector('#nkHint').textContent=S.cmp?'Так по ГОСТ':'Красная рамка — где нарушение';draw();});
v.querySelector('#nkZoom').addEventListener('click',e=>{S.zoom=S.zoom===1?2:S.zoom===2?3:1;e.currentTarget.textContent=S.zoom===3?'－':'＋';draw();});
draw();}
function view(v,item){const m=/^(\d+)-(\d+)$/.exec(item||'');if(m&&+m[1]>=1&&+m[1]<=30&&window.IG_VARS&&IG_VARS[+m[1]])return round(v,+m[1],+m[2]);return start(v);}
return{view,make,TYPES};
})();
window.IGREAD=(function(){
const k3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nr=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
const f=v=>Math.round(v*10)/10,mmS=v=>String(Math.round(v*10)/10).replace('.',',');
function viewsOf(svg,model){const cand=[];[model,model._cvy,model._cvx].forEach(m=>{if(m&&m._dw)m._dw.forEach(d=>cand.push(d));});
const R=svg.getScreenCTM().inverse();
return[...svg.querySelectorAll('image')].map(im=>{const d=cand.find(c=>c.url===im.getAttribute('href'));if(!d)return null;
const M=R.multiply(im.getScreenCTM()),P=p=>{const q=new DOMPoint(p[0],p[1]).matrixTransform(M);return[q.x,q.y];};
let clip=null;const g=im.closest('[clip-path]');if(g){const id=/url\(#([^)]+)\)/.exec(g.getAttribute('clip-path')),r=id&&svg.querySelector('#'+CSS.escape(id[1])+' rect');
if(r){const Mg=R.multiply(g.getScreenCTM()),a=new DOMPoint(+r.getAttribute('x'),+r.getAttribute('y')).matrixTransform(Mg),b=new DOMPoint(+r.getAttribute('x')+ +r.getAttribute('width'),+r.getAttribute('y')+ +r.getAttribute('height')).matrixTransform(Mg);clip=[Math.min(a.x,b.x),Math.min(a.y,b.y),Math.max(a.x,b.x),Math.max(a.y,b.y)];}}
const inC=p=>!clip||p[0]>=clip[0]-0.5&&p[0]<=clip[2]+0.5&&p[1]>=clip[1]-0.5&&p[1]<=clip[3]+0.5;
const L=(d.lines||[]).map(l=>({l,a:P(l.a),b:P(l.b)})).filter(s=>inC(s.a)&&inC(s.b));
const o=d.px([0,0,0]),ex=d.px([10,0,0]),ey=d.px([0,10,0]),ez=d.px([0,0,10]),dir=Math.hypot(ex[0]-o[0],ex[1]-o[1])<1?'left':Math.hypot(ez[0]-o[0],ez[1]-o[1])<1?'top':'front';
return{im,d,P,L,dir,box:L.reduce((b,s)=>[Math.min(b[0],s.a[0],s.b[0]),Math.min(b[1],s.a[1],s.b[1]),Math.max(b[2],s.a[0],s.b[0]),Math.max(b[3],s.a[1],s.b[1])],[1e9,1e9,-1e9,-1e9])};
}).filter(Boolean);}
const segD=(p,a,b)=>{const ax=b[0]-a[0],ay=b[1]-a[1],l2=ax*ax+ay*ay||1e-12,t=Math.max(0,Math.min(1,((p[0]-a[0])*ax+(p[1]-a[1])*ay)/l2));return Math.hypot(a[0]+ax*t-p[0],a[1]+ay*t-p[1]);};
function chain(V,s0){const segs=V.L.map(s=>s.l),used=new Set([s0]),out=[s0.a3.slice(),s0.b3.slice()];
const grow=(end)=>{for(let it=0;it<4000;it++){const P=end?out[out.length-1]:out[0],Q=end?out[out.length-2]:out[1],t=nr(sub(P,Q));let best=null,bd=0.9;
for(const s of segs){if(used.has(s))continue;for(const[x,y]of[[s.a3,s.b3],[s.b3,s.a3]]){if(k3(x,P)>0.06)continue;const u=nr(sub(y,x)),c=dt(u,t);if(c>bd){bd=c;best=[s,y];}}}
if(!best)return;used.add(best[0]);if(end)out.push(best[1].slice());else out.unshift(best[1].slice());}};
grow(true);grow(false);return out;}
function describe(P,s0){const n=P.length,A=P[0],B=P[n-1],ch=k3(A,B);let L=0;for(let i=1;i<n;i++)L+=k3(P[i-1],P[i]);
const kind=s0.c?'линия контура разреза — край сечения на секущей плоскости':s0.e?'ребро — линия, где сходятся две поверхности детали':'очерк — граница видимой части кривой поверхности (крайняя образующая или контур); на других видах в этом месте линии нет';
let shape='',where='';
if(ch>0.98*L&&L>0.3){const u=nr(sub(B,A)),ax=u.map(Math.abs),par=i=>ax[i]>0.999,zero=i=>ax[i]<0.02;
shape='отрезок прямой, '+mmS(L)+' мм';
if(par(2))where='вертикальная — <b>горизонтально проецирующая</b> прямая: на виде сверху — точка, на главном виде и виде слева — в натуральную величину';
else if(par(1))where='идёт от нас вглубь — <b>фронтально проецирующая</b>: на главном виде — точка, на виде сверху и виде слева — в натуральную величину';
else if(par(0))where='идёт слева направо — <b>профильно проецирующая</b>: на виде слева — точка, на главном виде и виде сверху — в натуральную величину';
else if(zero(2))where='лежит в горизонтальной плоскости — <b>горизонталь</b>: в натуральную величину на виде сверху, на главном виде — параллельна оси x';
else if(zero(1))where='<b>фронталь</b>: в натуральную величину на главном виде, на виде сверху — параллельна оси x';
else if(zero(0))where='<b>профильная прямая</b>: в натуральную величину на виде слева, на главном виде и виде сверху — вертикальна';
else where='<b>прямая общего положения</b>: ни на одном виде не в натуральную величину';}
else{let nrm=[0,0,0];for(let i=1;i+1<n;i++){const c=cr(sub(P[i],A),sub(P[i+1],A));if(dt(c,nrm)<0)for(let j=0;j<3;j++)c[j]=-c[j];for(let j=0;j<3;j++)nrm[j]+=c[j];}nrm=nr(nrm);
const flat=P.every(p=>Math.abs(dt(sub(p,A),nrm))<0.15),mid=P[Math.floor(n/2)];
const a=A,b=mid,c=n>2?P[n-1]:B,ab=sub(b,a),ac=sub(c,a),N=cr(ab,ac),d2=2*dt(N,N);
let R=0,ok=false;if(flat&&d2>1e-9){const t1=cr(N,ab).map(v=>v*dt(ac,ac)),t2=cr(ac,N).map(v=>v*dt(ab,ab)),O=a.map((v,i)=>v+(t1[i]+t2[i])/d2);R=k3(O,a);ok=R>0.3&&P.every(p=>Math.abs(k3(p,O)-R)<0.12);}
const closed=k3(A,B)<0.1,axn=nrm.map(Math.abs);
if(ok){shape=(closed?'окружность Ø':'дуга окружности R')+mmS(closed?2*R:R)+(closed?'':' мм')+(closed?' мм':'');
if(axn[2]>0.999)where='в горизонтальной плоскости: на виде сверху — '+(closed?'окружность':'дуга')+' в натуральную величину, на главном виде и виде слева — отрезок прямой'+(closed?' длиной '+mmS(2*R)+' мм':'');
else if(axn[1]>0.999)where='во фронтальной плоскости: на главном виде — в натуральную величину, на виде сверху и виде слева — отрезок';
else if(axn[0]>0.999)where='в профильной плоскости: на виде слева — в натуральную величину, на главном виде и виде сверху — отрезок';
else where='в наклонной плоскости: на видах — эллипс (его часть)';}
else if(flat){shape='плоская кривая, длина '+mmS(L)+' мм';where=axn[2]>0.999?'лежит в горизонтальной плоскости — на виде сверху без искажения':axn[1]>0.999?'лежит во фронтальной плоскости — на главном виде без искажения':axn[0]>0.999?'лежит в профильной плоскости — на виде слева без искажения':'это сечение кривой поверхности наклонной плоскостью (эллипс, парабола…) — строится по точкам';}
else{shape='пространственная кривая, длина '+mmS(L)+' мм';where='линия пересечения двух кривых поверхностей — на чертеже её строят по точкам (способом секущих плоскостей или сфер)';}}
return{kind,shape,where,L};}
const NAME={front:'главный вид',top:'вид сверху',left:'вид слева'};
function attach(box,model,cap){let on=false,svg=null,VV=null,sel=null;
const clear=()=>{if(svg){const g=svg.querySelector('.rd-ov');if(g)g.remove();}sel=null;if(cap)cap.innerHTML=on?'Нажми на любую линию детали — она подсветится на всех видах.':'';};
const setup=()=>{svg=box.querySelector('svg');if(!svg)return false;VV=viewsOf(svg,model);return VV.length>0;};
const pick=ev=>{if(!on)return;if(!svg||!svg.isConnected)if(!setup())return;const R=svg.getScreenCTM().inverse(),p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(R),q=[p.x,p.y];
const tol=Math.max(4*3,14*Math.hypot(R.a,R.b));
let best=null,bd=tol;VV.forEach(V=>V.L.forEach(s=>{const d=segD(q,s.a,s.b);if(d<bd){bd=d;best={V,s};}}));
clear();if(!best)return;ev.preventDefault&&ev.preventDefault();
const P3=chain(best.V,best.s.l),info=describe(P3,best.s.l);
const NS='http://www.w3.org/2000/svg',g=document.createElementNS(NS,'g');g.setAttribute('class','rd-ov');g.setAttribute('pointer-events','none');
const seen={},col='#e8590c',w=2.6;
VV.forEach(V=>{const pts=[];for(let i=0;i<P3.length;i++){if(i&&k3(P3[i],P3[i-1])>2){const m=Math.ceil(k3(P3[i],P3[i-1])/1.2);for(let j=1;j<m;j++)pts.push(V.P(V.d.px(P3[i-1].map((v,t)=>v+(P3[i][t]-v)*j/m))));}pts.push(V.P(V.d.px(P3[i])));}
const ext=Math.max(...pts.map(p=>Math.hypot(p[0]-pts[0][0],p[1]-pts[0][1])));
if(ext<1.5){const c=pts[0];const e=document.createElementNS(NS,'circle');e.setAttribute('cx',c[0]);e.setAttribute('cy',c[1]);e.setAttribute('r',5);e.setAttribute('fill',col);e.setAttribute('stroke','#fff');e.setAttribute('stroke-width',1.5);g.appendChild(e);seen[V.dir]=(seen[V.dir]||'')+'точка';return;}
const cls=p=>{let v=1e9,h=1e9;V.L.forEach(s=>{const d=segD(p,s.a,s.b);if(s.l.h){if(d<h)h=d;}else if(d<v)v=d;});return v<1.6?'v':h<1.6?'h':'g';};
let run=null;const flush=()=>{if(run&&run.p.length>1){seen[V.dir]=(seen[V.dir]||'')+run.t.repeat(run.p.length-1);const e=document.createElementNS(NS,'path');e.setAttribute('d',run.p.map((p,i)=>(i?'L':'M')+f(p[0])+' '+f(p[1])).join(''));e.setAttribute('fill','none');e.setAttribute('stroke',col);
e.setAttribute('stroke-width',run.t==='g'?1.6:w);e.setAttribute('stroke-linecap','round');e.setAttribute('stroke-linejoin','round');if(run.t!=='v')e.setAttribute('stroke-dasharray',run.t==='h'?'7 4':'2 5');if(run.t==='g')e.setAttribute('opacity','.75');g.appendChild(e);}};
pts.forEach(p=>{const t=cls(p);if(!run||run.t!==t){const last=run&&run.p[run.p.length-1];flush();run={t,p:last?[last]:[]};}run.p.push(p);});flush();});
svg.appendChild(g);sel=best;
const how=d=>{const s=seen[d]||'';if(/точка/.test(s))return'точка';const n=s.length||1,c=ch=>(s.split(ch).length-1)/n;return c('v')>=0.6?'видна':c('h')>=0.6?'невидима (штриховая)':c('v')+c('h')>=0.6?'видна частично':'линии нет';};
const up=t=>t.replace(/^((?:<[^>]+>)*)(.)/,(m,a,c)=>a+c.toUpperCase());
if(cap)cap.innerHTML=`<b>${up(info.shape)}</b> · ${info.kind}.<br>${up(info.where)}.<span class="rd-leg">${['front','top','left'].filter(d=>VV.some(V=>V.dir===d)).map(d=>`<i>${NAME[d]}: ${how(d)}</i>`).join('')}</span>`;
try{FX.buzz&&FX.buzz(6);}catch(e){}};
box.addEventListener('click',pick);
return{set(v){on=v;if(on)setup();clear();box.classList.toggle('rd-on',on);},off(){on=false;clear();box.removeEventListener('click',pick);},refresh(){svg=null;clear();if(on)setup();}};}
return{attach,describe,chain,viewsOf};
})();
function viewIG(v,r){
if(r&&(r.tab==='dz'||r.tab==='hw2'))return dzOld('ig',r.tab==='hw2'?{item:'2',sub:r.item}:r);
if(window.IGUI)return IGUI.view(v,r||{});
setTimeout(()=>redir('#/'),0);return'Начерт';
v.innerHTML=`<div class="wrap page igsoon">
   <div class="igs-hero">
    <span class="igs-badge"><i aria-hidden="true"></i>Скоро</span>
    <h1>Инженерная графика</h1>
    <p class="lead">Готовим раздел целиком, по тем же правилам, что и начерт: каждое построение — по шагам. Сейчас фокус на начертательной геометрии: подготовка к РК, решённая тетрадь, 3D-модель с эпюром и теория.</p>
   </div>
   <h2 class="igs-h">Что появится</h2>
   <div class="igs-grid">
    <div class="igs-c c1"><span class="igs-n">01</span><b>Как решать ДЗ</b><p>Разбор каждого домашнего задания: с чего начать, какие виды и разрезы нужны, как оформить лист.</p></div>
    <div class="igs-c c2"><span class="igs-n">02</span><b>Решённая тетрадь</b><p>Все задачи рабочей тетради по инженерной графике — по шагам, как в начерте.</p></div>
    <div class="igs-c c3 gift"><span class="igs-n">03</span><b>Сюрприз</b><p>Такого ещё не было. Подсказка: чертёж оживёт.</p><span class="igs-lock" aria-hidden="true">🎁</span></div>
   </div>
   <div class="igs-cta">
    <div><b>Пока готовим — прокачай начерт</b><span>РК по начертательной геометрии ближе, чем кажется</span></div>
    <div class="igs-btns"><a class="btn pri" href="${H('ng','check')}">Подготовка к РК →</a><a class="btn" href="${H('ng','tasks')}">Решённая тетрадь</a></div>
   </div>
   <p class="igs-share">Скинь одногруппникам, чтобы не пропустили запуск: ${FX.juicyBtn('sm')}</p>
  </div>`;
NEXT=null;
return SUBJ.ig.name+' · скоро';
}
function viewPart(v){return viewIG(v);}
function viewKG(v){
v.innerHTML=pageHTML({crumbs:[[SUBJ.kg.name]],next:null,noBottom:true,cls:'kgpage',body:`
   <section class="kgp" aria-labelledby="kgH">
    <div class="kgp-sheet">
     <div class="kgp-shh" aria-hidden="true">Тсс!</div>
     <div class="kgp-stamp" role="img" aria-label="Гриф: секретно"><svg viewBox="0 0 460 190" aria-hidden="true"><defs><filter id="kgInk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.85" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs><g filter="url(#kgInk)" fill="none" stroke="#c2281d"><rect x="6" y="6" width="448" height="178" rx="14" stroke-width="9"/><rect x="24" y="24" width="412" height="142" rx="6" stroke-width="3"/><text x="230" y="112" text-anchor="middle" fill="#c2281d" stroke="none" font-family="Geologica,Impact,sans-serif" font-weight="800" font-size="76" letter-spacing="1">СЕКРЕТНО!</text><text x="230" y="146" text-anchor="middle" fill="#c2281d" stroke="none" font-family="IBM Plex Mono,monospace" font-weight="600" font-size="15" letter-spacing="5">ДОПУСК · РК1</text></g></svg></div>
     <h1 id="kgH" class="kgp-h">${SUBJ.kg.name}</h1>
     <p class="kgp-sub">Раздел в разработке. Что внутри — пока секрет.</p>
     <div class="kgp-act"><a class="btn pri" href="${H('ng','path')}">Начертательная геометрия</a><a class="btn" href="${H('ig','path')}">Инженерная графика</a></div>
     <div class="kgp-fine">Только для студентов потока · скоро</div>
    </div>
   </section>`});
NEXT=null;
return SUBJ.kg.name;
}
function viewEpure(v){
const L=(window.LABS||[]).find(x=>x.id==='epure3d');
const tg=resumeTarget();
const next=tg?{label:tg.label,sub:'вернуться к обучению',href:tg.href}:{label:'Начать: урок 1',sub:'Точка. Эпюр Монжа',href:H('ng','path',COURSE[0].id)};
v.innerHTML=pageHTML({crumbs:[['Эпюр']],next,cls:'wide',body:`
   <div id="epHost" class="epwide"></div>`});
NEXT=next;
if(L)mountLab($('epHost'),L);else $('epHost').innerHTML='<div class="box warn"><h4>Эпюр</h4>Модуль не загружен.</div>';
return'Эпюр';
}
const L3D=(function(){
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>mul(a,1/(len(a)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t)),dist=(a,b)=>len(sub(a,b));
const DEG=180/Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>x<=0?0:x>=1?1:x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,seg01=(t,a,b)=>ease((t-a)/(b-a));
const rotA=(X,O,k,phi)=>{const r=sub(X,O),c=Math.cos(phi),s=Math.sin(phi);return add(O,add(add(mul(r,c),mul(crs(k,r),s)),mul(k,dot(k,r)*(1-c))));};
const foot=(X,P,Q)=>{const d=unit(sub(Q,P));return add(P,mul(d,dot(sub(X,P),d)));};
const angOf=(V,P,Q)=>Math.acos(clamp(dot(unit(sub(P,V)),unit(sub(Q,V))),-1,1))*DEG;
const pr1=p=>[p[0],p[1],0],pr2=p=>[p[0],0,p[2]];
const Z=[0,0,1],Y=[0,1,0];
const fmt=v=>String(Math.round(v*10)/10).replace('.',',');
const camOf=(yaw,pit)=>{const E=[-Math.sin(yaw)*Math.cos(pit),Math.cos(yaw)*Math.cos(pit),Math.sin(pit)];let R=crs(Z,E);if(len(R)<1e-6)R=[-1,0,0];R=unit(R);return{E,R,U:crs(E,R)};};
const camE=E=>{const d=unit(E),pit=Math.asin(clamp(d[2],-.999,.999));return{yaw:Math.atan2(-d[0],d[1]),pit};};
const HOME={yaw:-0.42,pit:0.32},TOP={yaw:0,pit:1.5},FRONT={yaw:0,pit:0.0001};
const EH=camOf(HOME.yaw,HOME.pit).E;
function bestHome(ns){let best={yaw:HOME.yaw,pit:HOME.pit,s:-9};
for(let yaw=-.8;yaw<=.8;yaw+=.05)for(const pit of[.26,.32,.4,.48]){const E=camOf(yaw,pit).E;if(E[1]<.4)continue;
const s=Math.min(...ns.map(n=>Math.abs(dot(E,n))))+.15*E[1]-.2*Math.abs(yaw-HOME.yaw);if(s>best.s)best={yaw,pit,s};}
return{yaw:best.yaw,pit:best.pit};}
const levelAng=(O0,Q,li,X)=>{const k=unit(sub(Q,O0)),O=add(O0,mul(k,dot(sub(X,O0),k))),r=sub(X,O),R=len(r),h=r.slice();h[li]=0;const rt=mul(unit(h),R);
return Math.atan2(dot(crs(r,rt),k),dot(r,rt));};
function Scene(){const S={items:[]};
S.line=(a,b,k,o)=>S.items.push(Object.assign({t:'l',a,b,k},o||{}));
S.path=(ps,k,o)=>{for(let i=0;i+1<ps.length;i++)S.line(ps[i],ps[i+1],k,o);};
S.poly=(p,k,o)=>S.items.push(Object.assign({t:'p',p,k},o||{}));
S.plane=(p,k,lab,o)=>S.items.push(Object.assign({t:'P',p,k,lab},o||{}));
S.pt=(p,lab,k,o)=>S.items.push(Object.assign({t:'o',p,lab,k},o||{}));
S.txt=(p,lab,k,o)=>S.items.push(Object.assign({t:'x',p,lab,k},o||{}));
S.angle=(V,P,Q,r,lab,k)=>{const a=unit(sub(P,V)),b=unit(sub(Q,V)),ps=[V];for(let i=0;i<=20;i++)ps.push(add(V,mul(unit(lerp(a,b,i/20)),r)));
S.items.push({t:'p',p:ps,k:k||'ang',fillOp:.28});if(lab)S.txt(add(V,mul(unit(add(a,b)),r+9)),lab,k||'ang',{big:1});};
S.circle=(C,n,R,k,o,a0,a1)=>{n=unit(n);let u=crs(n,Z);if(len(u)<1e-6)u=crs(n,Y);u=unit(u);const v=crs(n,u),ps=[];a0=a0||0;a1=a1==null?Math.PI*2:a1;
for(let i=0;i<=48;i++){const t=a0+(a1-a0)*i/48;ps.push(add(C,add(mul(u,R*Math.cos(t)),mul(v,R*Math.sin(t)))));}S.path(ps,k,o);};
S.arcAbout=(X,O,k,phi,kind,o)=>{const ps=[];for(let i=0;i<=30;i++)ps.push(rotA(X,O,k,phi*i/30));S.path(ps,kind,o);};
S.sq=(V,P,Q,s,k)=>{const a=unit(sub(P,V)),b=unit(sub(Q,V));s=s||5;S.path([add(V,mul(a,s)),add(add(V,mul(a,s)),mul(b,s)),add(V,mul(b,s))],k||'res',{w:1.4});};
return S;}
function drawFig(S,F,M,o){o=o||{};const P={};Object.keys(F.pts).forEach(n=>P[n]=M(F.pts[n]));
const k=o.k||'fig';
(F.polys||[]).forEach(pl=>S.poly(pl.map(n=>P[n]),o.ghost?'ghost':k));
(F.segs||[]).forEach(s=>{const a=P[s[0]],b=P[s[1]],e1=s[2]||0,e2=s[3]==null?e1:s[3];S.line(lerp(a,b,-e1),lerp(a,b,1+e2),o.ghost?'ghost':k,{w:o.ghost?1.2:2.6,l:o.ghost?null:s[4],lat:s[5]==null?.93:s[5]});});
if(!o.ghost)(F.show||Object.keys(F.pts)).forEach(n=>S.pt(P[n],(o.bar&&!(F.fixed||F.lvl||[]).includes(n)?bar(n):n),k));
if(o.proj!==false&&!o.ghost)projFig(S,F,P,o);
return P;}
const bar=n=>n.length===1?n+'̄':n;
function projFig(S,F,P,o){const pk=o.pk||'pr';
(F.polys||[]).forEach(pl=>{S.poly(pl.map(n=>pr1(P[n])),pk,{fillOp:.1});S.poly(pl.map(n=>pr2(P[n])),pk,{fillOp:.1});});
(F.segs||[]).forEach(s=>{const a=P[s[0]],b=P[s[1]],e1=s[2]||0,e2=s[3]==null?e1:s[3],A=lerp(a,b,-e1),B=lerp(a,b,1+e2);
S.line(pr1(A),pr1(B),pk,{w:1.6});S.line(pr2(A),pr2(B),pk,{w:1.6});});
if(o.conn!==false)(F.show||Object.keys(F.pts)).forEach(n=>{const p=P[n];S.line(p,pr1(p),'conn');S.line(p,pr2(p),'conn');
if(o.plab!==false){S.pt(pr1(p),n+'′','pr',{sm:1});S.pt(pr2(p),n+'″','pr',{sm:1});}});}
function drawCon(S,C,M,o){if(!C)return;o=o||{};const k=o.k||'res',P={};Object.keys(C.pts||{}).forEach(n=>P[n]=M(C.pts[n]));
const G=n=>P[n]||(o.FP&&o.FP[n]);
(C.polys||[]).forEach(pl=>S.poly(pl.map(G),k,{fillOp:.18,w:2.6}));
(C.segs||[]).forEach(s=>S.line(G(s[0]),G(s[1]),k,{w:2.8,l:s[2]}));
(C.circ||[]).forEach(c=>{const ps=c.ps.map(M);S.path(ps.concat([ps[0]]),k,{w:2});});
(C.sq||[]).forEach(q=>S.sq(G(q[0]),G(q[1]),G(q[2]),5,k));
(C.ang||[]).forEach(a=>S.angle(G(a[0]),G(a[1]),G(a[2]),a[3]||14,o.nolab?null:a[4],'ang'));
Object.keys(P).forEach(n=>S.pt(P[n],o.bar?bar(n):n,k));
if(o.proj){(C.segs||[]).forEach(s=>{S.line(pr1(G(s[0])),pr1(G(s[1])),'res',{w:1.8});S.line(pr2(G(s[0])),pr2(G(s[1])),'res',{w:1.8});});
(C.polys||[]).forEach(pl=>{S.poly(pl.map(n=>pr1(G(n))),'res',{fillOp:.08,w:1.8});S.poly(pl.map(n=>pr2(G(n))),'res',{fillOp:.08,w:1.8});});
Object.keys(P).forEach(n=>{S.line(P[n],pr1(P[n]),'conn');S.line(P[n],pr2(P[n]),'conn');S.pt(pr1(P[n]),n+'′','res',{sm:1});S.pt(pr2(P[n]),n+'″','res',{sm:1});});}
return P;}
const allPts=F=>Object.values(F.pts);
function risen(O,w,lie,up,a,w0,w1,Hh){const v=add(mul(lie,Math.cos(a*Math.PI/2)),mul(up,Math.sin(a*Math.PI/2))),Q=(s,t)=>add(add(O,mul(w,s)),mul(v,t));
return[Q(w0,0),Q(w1,0),Q(w1,Hh),Q(w0,Hh)];}
const spanOn=(ps,O,w)=>{const s=ps.map(p=>dot(sub(p,O),w));return[Math.min(...s)-14,Math.max(...s)+14];};
const GAP=22;
function pickSigns(ps,n4b,n5b,base,isF,two){const bb=a=>{const x=a.map(p=>p[0]),y=a.map(p=>p[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];};
const ov=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])),ar=a=>(a[2]-a[0])*(a[3]-a[1]);
let best=null;for(const s4 of[1,-1])for(const s5 of(two?[1,-1]:[1])){const n4=mul(n4b,s4),n5=mul(n5b,s5);
const s0=Math.min(...ps.map(p=>dot(p,n4)))-GAP,O4=mul(n4,s0),w4=unit(crs(base,n4)),q4=p=>sub(p,mul(n4,dot(p,n4)-s0)),old=isF?L.F:L.H;
const U4=q=>old(sub(add(O4,mul(w4,dot(sub(q,O4),w4))),mul(n4,dot(q,base))));
const orig=[].concat(...ps.map(p=>[L.F(p),L.H(p)])),A4=ps.map(p=>U4(q4(p)));
let sc=ov(bb(orig),bb(A4))*4,all=orig.concat(A4);
if(two){const d5=Math.max(...ps.map(p=>dot(p,n5)))+GAP,q5=p=>add(p,mul(n5,d5-dot(p,n5))),ctr=mul(ps.reduce((a,p)=>add(a,p),[0,0,0]),1/ps.length);
const B5=add(q4(ctr),mul(n5,d5-dot(q4(ctr),n5))),u5=unit(crs(n5,n4)),U5=q=>U4(add(add(B5,mul(u5,dot(sub(q,B5),u5))),mul(n5,dot(sub(q,B5),n4))));
const A5=ps.map(p=>U5(q5(p)));sc+=ov(bb(orig.concat(A4)),bb(A5))*4;all=all.concat(A5);}
sc+=ar(bb(all))*.15;if(!best||sc<best.sc)best={sc,n4,n5};}
return best;}
function zamPlane(F){
const isF=F.lv==='f',base=isF?Y:Z,oldN=isF?'π₂':'π₁',keepN=isF?'π₁':'π₂',ax1=isF?'x₂₄':'x₁₄',lvl=isF?'f':'h',mes=isF?'глубины y':'высоты z';
const H1=F.pts[F.lvl[0]],H2=F.pts[F.lvl[1]];let n4=unit(sub(H2,H1));
const nT=unit(crs(sub(F.pts[F.tri[1]],F.pts[F.tri[0]]),sub(F.pts[F.tri[2]],F.pts[F.tri[0]]))),HM=bestHome(F.stop?[n4]:[n4,nT]),EH=camOf(HM.yaw,HM.pit).E;
const ps=allPts(F).concat(F.con?Object.values(F.con.pts||{}):[]),PS=pickSigns(ps,n4,nT,base,isF,!F.stop);n4=PS.n4;
const s0=Math.min(...ps.map(p=>dot(p,n4)))-GAP,O4=mul(n4,s0),w4=unit(crs(base,n4)),[a0,a1]=spanOn(ps,O4,w4),H4=Math.max(...ps.map(p=>dot(p,base)))+14;
const q4=p=>sub(p,mul(n4,dot(p,n4)-s0));
const ctr=mul(ps.reduce((s,p)=>add(s,p),[0,0,0]),1/ps.length);
let n5=PS.n5;
const d5=Math.max(...ps.map(p=>dot(p,n5)))+GAP,q5=p=>add(p,mul(n5,d5-dot(p,n5)));
const B5=add(q4(ctr),mul(n5,d5-dot(q4(ctr),n5))),u5=unit(crs(n5,n4)),[b0,b1]=spanOn(ps.map(q4),B5,u5);
const T5=Math.max(...ps.map(p=>dot(sub(p,B5),n4)))+14;
const look4=camE(n4),look5=camE(mul(n5,-1));
const pi4=a=>risen(O4,w4,mul(n4,-1),base,a,a0,a1,H4),pi5=a=>risen(B5,u5,n5,n4,a,b0,b1,T5);
const ax=(O,w,s,e,lab,k)=>{const A=add(O,mul(w,s-6)),B=add(O,mul(w,e+6));return{A,B,lab,k};};
const X14=ax(O4,w4,a0,a1,ax1,'p4'),X45=ax(B5,u5,b0,b1,'x₄₅','p5');
const showAx=(S,X)=>{S.line(X.A,X.B,'axis',{w:2.2,l:X.lab,lat:0});};
const lvlLine=S=>{const a=lerp(H1,H2,-.35),b=lerp(H1,H2,1.35);S.line(a,b,'lvl',{w:2.6,l:lvl,lat:1});S.line(pr1(a),pr1(b),'lvl',{w:1.6,l:lvl+'′',lat:1});S.line(pr2(a),pr2(b),'lvl',{w:1.6,l:lvl+'″',lat:1});};
const st=[];
st.push({t:'Дано',d:F.given,cam:HM,draw:S=>{drawFig(S,F,p=>p);}});
st.push({t:(isF?'Фронталь f':'Горизонталь h')+' плоскости',d:isF?'Проводим в плоскости фронталь f: f′ ∥ x. Она параллельна π₂ — значит, плоскость ⟂ π₄, если π₄ ⟂ f.':'Проводим в плоскости горизонталь h: h″ ∥ x. Она параллельна π₁ — значит, плоскость ⟂ π₄, если π₄ ⟂ h.',cam:HM,draw:S=>{drawFig(S,F,p=>p);lvlLine(S);}});
st.push({t:'Новая плоскость π₄ ⟂ '+lvl,d:'Ставим π₄ перпендикулярно '+oldN+' и '+lvl+'. Она «поднимается» из '+oldN+' вокруг новой оси '+ax1+'. На эпюре это значит: '+ax1+' ⟂ '+lvl+(isF?'″':'′')+'.',cam:HM,dur:2200,
draw:(S,u)=>{drawFig(S,F,p=>p);lvlLine(S);S.plane(pi4(u),'p4','π₄');showAx(S,X14);}});
st.push({t:'Проецируем на π₄',d:'Лучи ⟂ π₄ (параллельно '+lvl+'). Сохраняются '+mes+': расстояние от точки до '+ax1+' на π₄ — то же, что до оси x на '+keepN+'. Вся плоскость легла на π₄ одной прямой.',cam:HM,dur:2000,
draw:(S,u)=>{drawFig(S,F,p=>p);lvlLine(S);S.plane(pi4(1),'p4','π₄');showAx(S,X14);
(F.show||Object.keys(F.pts)).forEach(n=>{const p=F.pts[n];S.line(p,lerp(p,q4(p),u),'ray4');if(u>=1){S.pt(q4(p),n+'₄','p4',{sm:1});S.line(q4(p),sub(q4(p),mul(base,dot(q4(p),base))),'p4',{w:1,dash:'2 3'});}});
if(u>=1)(F.segs||[]).forEach(s=>{const a=F.pts[s[0]],b=F.pts[s[1]];S.line(q4(lerp(a,b,-(s[2]||0))),q4(lerp(a,b,1+(s[3]==null?s[2]||0:s[3]))),'p4',{w:2.4});});}});
const proj4=(S)=>{S.plane(pi4(1),'p4','π₄',{on:1});showAx(S,X14);(F.show||Object.keys(F.pts)).forEach(n=>{const p=F.pts[n];S.line(p,q4(p),'ray4');S.pt(q4(p),n+'₄','p4',{sm:1});});
(F.segs||[]).forEach(s=>{const a=F.pts[s[0]],b=F.pts[s[1]];S.line(q4(lerp(a,b,-(s[2]||0))),q4(lerp(a,b,1+(s[3]==null?s[2]||0:s[3]))),'p4',{w:2.4});});};
st.push({t:'Смотрим вдоль '+lvl,d:lvl+' видна точкой, вся плоскость — прямой: она стала проецирующей относительно π₄. '+(F.stop?F.res1:'Это половина пути.'),cam:look4,dur:1600,
draw:S=>{drawFig(S,F,p=>p,{proj:false});lvlLine(S);proj4(S);if(F.stop&&F.draw1)F.draw1(S,q4,X14);}});
const EPC={F,n4,O4,w4,base,isF,n5,B5,u5,a0,a1,b0,b1,q4,q5,kind:'plane',ep1:F.ep1?(it,U4)=>F.ep1(it,U4,q4,X14):null};
if(F.stop){epZam(st,EPC);return finish(F,st);}
st.push({t:'Вторая замена: π₅ ∥ плоскости',d:'Ставим π₅ ⟂ π₄ и параллельно плоскости фигуры. Она поднимается из π₄ вокруг оси x₄₅. На эпюре: x₄₅ ∥ прямой-проекции на π₄.',cam:HM,dur:2200,
draw:(S,u)=>{drawFig(S,F,p=>p,{proj:false});proj4(S);S.plane(pi5(u),'p5','π₅');showAx(S,X45);}});
st.push({t:'Проецируем на π₅',d:'Лучи ⟂ π₅. Теперь сохраняется π₄: расстояния до x₄₅ берём с прежнего поля — от точек до '+ax1+'. Плоскость ∥ π₅ — фигура видна в натуральную величину.',cam:HM,dur:2000,
draw:(S,u)=>{drawFig(S,F,p=>p,{proj:false});proj4(S);S.plane(pi5(1),'p5','π₅');showAx(S,X45);
(F.show||Object.keys(F.pts)).forEach(n=>{const p=F.pts[n];S.line(p,lerp(p,q5(p),u),'ray5');if(u>=1)S.pt(q5(p),n+'₅','p5',{sm:1});});
if(u>=1){drawFig(S,F,q5,{proj:false,k:'p5f'});}}});
st.push({t:'Натуральная величина',d:F.resTxt,cam:look5,dur:1600,
draw:S=>{drawFig(S,F,p=>p,{proj:false,k:'ghost2'});S.plane(pi5(1),'p5','π₅',{on:1});showAx(S,X45);drawFig(S,F,q5,{proj:false,k:'p5f'});(F.show||Object.keys(F.pts)).forEach(n=>S.pt(q5(F.pts[n]),n+'₅','p5',{sm:1}));drawCon(S,F.con,q5,{FP:mapPts(F,q5)});}});
if(F.back)st.push({t:'Возвращаем ответ',d:F.backTxt||'Точки ответа возвращаем по линиям связи: с π₅ на π₄, затем на π₁ и π₂.',cam:HM,dur:2200,
draw:(S,u)=>{drawFig(S,F,p=>p);S.plane(pi5(1),'p5','π₅');drawCon(S,F.con,q5,{FP:mapPts(F,q5),nolab:1});
Object.values(F.con.pts||{}).forEach(p=>S.line(q5(p),lerp(q5(p),p,u),'ray5'));if(u>=1)drawCon(S,F.con,p=>p,{FP:F.pts,proj:true});}});
epZam(st,EPC);return finish(F,st);}
const mapPts=(F,M)=>{const P={};Object.keys(F.pts).forEach(n=>P[n]=M(F.pts[n]));return P;};
function zamLine(F){
const P0=F.pts[F.ln[0]],Q0=F.pts[F.ln[1]],d=unit(sub(Q0,P0));
let n4=unit(crs(Z,[d[0],d[1],0]));const HM=bestHome([n4,d]),EH=camOf(HM.yaw,HM.pit).E;
const ps=allPts(F),PS=pickSigns(ps,n4,d,Z,false,true);n4=PS.n4;const s0=Math.min(...ps.map(p=>dot(p,n4)))-GAP,O4=mul(n4,s0),w4=unit(crs(Z,n4)),[a0,a1]=spanOn(ps,O4,w4),H4=Math.max(...ps.map(p=>p[2]))+14;
const q4=p=>sub(p,mul(n4,dot(p,n4)-s0));
let n5=PS.n5;
const d5=Math.max(...ps.map(p=>dot(p,n5)))+GAP,q5=p=>add(p,mul(n5,d5-dot(p,n5)));
const ctr=mul(ps.reduce((s,p)=>add(s,p),[0,0,0]),1/ps.length),B5=add(q4(ctr),mul(n5,d5-dot(q4(ctr),n5))),u5=unit(crs(n5,n4));
const[b0,b1]=spanOn(ps.map(q4),B5,u5),T5=Math.max(...ps.map(p=>dot(sub(p,B5),n4)))+14;
const pi4=a=>risen(O4,w4,mul(n4,-1),Z,a,a0,a1,H4),pi5=a=>risen(B5,u5,n5,n4,a,b0,b1,T5);
const X14={A:add(O4,mul(w4,a0-6)),B:add(O4,mul(w4,a1+6))},X45={A:add(B5,mul(u5,b0-6)),B:add(B5,mul(u5,b1+6))};
const segs4=(S,M,k)=>(F.segs||[]).forEach(s=>{const a=F.pts[s[0]],b=F.pts[s[1]];S.line(M(lerp(a,b,-(s[2]||0))),M(lerp(a,b,1+(s[3]==null?s[2]||0:s[3]))),k,{w:2.4});});
const ln=F.ln.join(''),st=[];
st.push({t:'Дано',d:F.given,cam:HM,draw:S=>{drawFig(S,F,p=>p);}});
st.push({t:'Первая замена: π₄ ∥ '+ln,d:'Ставим π₄ ⟂ π₁ и параллельно прямой '+ln+'. Она поднимается из π₁ вокруг оси x₁₄. На эпюре: x₁₄ ∥ '+F.ln.map(n=>n+'′').join('')+'.',cam:HM,dur:2200,
draw:(S,u)=>{drawFig(S,F,p=>p);S.plane(pi4(u),'p4','π₄');S.line(X14.A,X14.B,'axis',{w:2.2,l:'x₁₄',lat:0});}});
st.push({t:'Проецируем на π₄',d:'Лучи ⟂ π₄, сохраняются высоты z. Прямая '+ln+' параллельна π₄ — на π₄ она в натуральную величину (стала прямой уровня).',cam:HM,dur:2000,
draw:(S,u)=>{drawFig(S,F,p=>p);S.plane(pi4(1),'p4','π₄');S.line(X14.A,X14.B,'axis',{w:2.2,l:'x₁₄',lat:0});
(F.show||Object.keys(F.pts)).forEach(n=>{const p=F.pts[n];S.line(p,lerp(p,q4(p),u),'ray4');if(u>=1)S.pt(q4(p),n+'₄','p4',{sm:1});});if(u>=1)segs4(S,q4,'p4');}});
const on4=S=>{S.plane(pi4(1),'p4','π₄');S.line(X14.A,X14.B,'axis',{w:2.2,l:'x₁₄',lat:0});segs4(S,q4,'p4');(F.show||Object.keys(F.pts)).forEach(n=>S.pt(q4(F.pts[n]),n+'₄','p4',{sm:1}));};
st.push({t:'Вторая замена: π₅ ⟂ '+ln,d:'Ставим π₅ ⟂ π₄ и перпендикулярно '+ln+'. Она поднимается из π₄ вокруг оси x₄₅. На эпюре: x₄₅ ⟂ '+F.ln.map(n=>n+'₄').join('')+'.',cam:HM,dur:2200,
draw:(S,u)=>{drawFig(S,F,p=>p,{proj:false});on4(S);S.plane(pi5(u),'p5','π₅');S.line(X45.A,X45.B,'axis',{w:2.2,l:'x₄₅',lat:0});}});
st.push({t:'Проецируем на π₅',d:'Лучи ⟂ π₅ — вдоль '+ln+'. Прямая '+ln+' спроецировалась в точку. '+F.res5,cam:HM,dur:2000,
draw:(S,u)=>{drawFig(S,F,p=>p,{proj:false});on4(S);S.plane(pi5(1),'p5','π₅');S.line(X45.A,X45.B,'axis',{w:2.2,l:'x₄₅',lat:0});
(F.show||Object.keys(F.pts)).forEach(n=>{const p=F.pts[n];S.line(p,lerp(p,q5(p),u),'ray5');if(u>=1)S.pt(q5(p),n+'₅','p5',{sm:1});});if(u>=1)segs4(S,q5,'p5f');}});
st.push({t:'Смотрим вдоль '+ln,d:F.resTxt,cam:camE(mul(n5,-1)),dur:1600,
draw:S=>{drawFig(S,F,p=>p,{proj:false,k:'ghost2'});S.plane(pi5(1),'p5','π₅',{on:1});S.line(X45.A,X45.B,'axis',{w:2.2,l:'x₄₅',lat:0});segs4(S,q5,'p5f');
(F.show||Object.keys(F.pts)).forEach(n=>S.pt(q5(F.pts[n]),n+'₅','p5',{sm:1}));drawCon(S,F.con,q5,{FP:mapPts(F,q5)});}});
epZam(st,{F,n4,O4,w4,base:Z,isF:false,n5,B5,u5,a0,a1,b0,b1,q4,q5,kind:'line'});
return finish(F,st);}
function rotProj(F){F.fixed=[F.i];
const A=F.pts[F.i],H1=F.pts[F.lvl[0]],H2=F.pts[F.lvl[1]],hd=sub(H2,H1);
const cur=Math.atan2(hd[1],hd[0]);let dl=Math.PI/2-cur;dl=Math.atan2(Math.sin(dl),Math.cos(dl));if(Math.abs(dl)>Math.PI/2)dl+=dl>0?-Math.PI:Math.PI;
const O=[A[0],A[1],0],M=u=>p=>rotA(p,O,Z,dl*u);
const zT=Math.max(...allPts(F).map(p=>p[2]))+16,iAx=S=>{S.line([A[0],A[1],-2],[A[0],A[1],zT],'iax',{w:2.4,l:'i',lat:1});S.pt(O,'i′','iax',{sm:1});};
const hL=(S,m)=>{const a=m(lerp(H1,H2,-.3)),b=m(lerp(H1,H2,1.3));S.line(a,b,'lvl',{w:2.6,l:'h',lat:1});S.line(pr1(a),pr1(b),'lvl',{w:1.6,l:'h′',lat:1});S.line(pr2(a),pr2(b),'lvl',{w:1.6,l:'h″',lat:1});};
const st=[];
st.push({t:'Дано',d:F.given,cam:HOME,draw:S=>{drawFig(S,F,p=>p);}});
st.push({t:'Горизонталь h и ось i ⟂ π₁',d:'Проводим горизонталь h (h″ ∥ x). Ось вращения i — перпендикулярно π₁, через точку '+F.i+' (на π₁ ось — точка i′ ≡ '+F.i+'′). Точка '+F.i+' на оси — не двигается.',cam:HOME,
draw:S=>{drawFig(S,F,p=>p);hL(S,p=>p);iAx(S);}});
st.push({t:'Поворот вокруг i',d:'Каждая точка идёт по горизонтальной окружности вокруг i: высоты z не меняются, на π₁ фигура поворачивается как жёсткая (не искажается). Поворачиваем, пока h′ не станет ⟂ x — тогда h ⟂ π₂.',cam:HOME,dur:3000,
draw:(S,u)=>{drawFig(S,F,p=>p,{ghost:1});const m=M(u);drawFig(S,F,m,{bar:1});hL(S,m);iAx(S);
(F.show||Object.keys(F.pts)).forEach(n=>{const p=F.pts[n];if(dist(pr1(p),O)<.5)return;S.arcAbout(p,O,Z,dl*u,'path',{w:1.8});S.circle([A[0],A[1],p[2]],Z,dist(pr1(p),O),'path',{w:.8,dash:'2 4'});});}});
const m1=M(1);
st.push({t:'Смотрим спереди: плоскость — прямая',d:'h теперь ⟂ π₂ — на π₂ она точка, а вся плоскость — прямая (фронтально-проецирующая). Угол этой прямой с осью x — угол наклона плоскости к π₁.',cam:FRONT,dur:1800,
draw:S=>{drawFig(S,F,p=>p,{ghost:1});const P=drawFig(S,F,m1,{bar:1});hL(S,m1);iAx(S);
const ps=(F.show||Object.keys(F.pts)).map(n=>pr2(P[n]));ps.sort((a,b)=>a[2]-b[2]);const lo=ps[0],hi=ps[ps.length-1],dd=sub(hi,lo);
const t0=-lo[2]/dd[2],X=add(lo,mul(dd,t0)),dir=dd[0]>0?[1,0,0]:[-1,0,0];
S.line(X,lerp(X,hi,1.08),'res',{w:2.8});S.angle(X,add(X,dir),hi,16,'α = '+fmt(F.alpha)+'°','ang');}});
epRotP(st,{F,A,M,H1,H2,zT});
return finish(F,st);}
function rotLevel(F){
const isF=F.lv==='f',li=isF?1:2,lvl=isF?'f':'h',pl=isF?'π₂':'π₁',prj=isF?pr2:pr1,pm=isF?'″':'′';
const H1=F.pts[F.lvl[0]],H2=F.pts[F.lvl[1]],k=unit(sub(H2,H1)),R0=F.pts[F.ref];
const phi=levelAng(H1,H2,li,R0),M=u=>p=>rotA(p,H1,k,phi*u),O=foot(R0,H1,H2),Rr=dist(R0,O);
const lvlLine=S=>{const a=lerp(H1,H2,-.4),b=lerp(H1,H2,1.4);S.line(a,b,'lvl',{w:2.8,l:lvl,lat:1});S.line(pr1(a),pr1(b),'lvl',{w:1.6,l:lvl+'′',lat:1});S.line(pr2(a),pr2(b),'lvl',{w:1.6,l:lvl+'″',lat:1});};
const vw=isF?FRONT:TOP,st=[];
const rotPlane=()=>{let a=unit(crs(k,isF?Y:Z)),b=crs(k,a);b=unit(b);const r=Rr+8;return[add(O,add(mul(a,-r),mul(b,-r))),add(O,add(mul(a,r),mul(b,-r))),add(O,add(mul(a,r),mul(b,r))),add(O,add(mul(a,-r),mul(b,r)))];};
const tr=unit(crs(k,isF?Y:Z));
st.push({t:'Дано',d:F.given,cam:HOME,draw:S=>{drawFig(S,F,p=>p);}});
st.push({t:'Ось вращения — '+(isF?'фронталь f':'горизонталь h'),d:'Проводим '+(isF?'фронталь f (f′ ∥ x)':'горизонталь h (h″ ∥ x)')+' через точки '+F.lvl.join(' и ')+'. Это ось вращения: точки на ней не двигаются.',cam:HOME,
draw:S=>{drawFig(S,F,p=>p);lvlLine(S);}});
st.push({t:'Как движется точка '+F.ref,d:'Точка '+F.ref+' вращается в плоскости ⟂ '+lvl+' по окружности с центром O на оси. Эта плоскость ⟂ '+pl+' — на '+pl+' её след: прямая через '+F.ref+pm+' ⟂ '+lvl+pm+'. Радиус O'+F.ref+' на чертеже искажён — его находят прямоугольным треугольником (катет O'+pm+F.ref+pm+' и Δ'+(isF?'y':'z')+').',cam:HOME,dur:1500,
draw:(S,u)=>{drawFig(S,F,p=>p);lvlLine(S);S.plane(rotPlane(),'rp',null);S.circle(O,k,Rr,'path',{w:1.4,dash:'5 4'});S.line(O,R0,'path',{w:2.4,l:'R',lat:.5});S.pt(O,'O','path');
const t0=prj(O);S.line(add(t0,mul(tr,-(Rr+12))),add(t0,mul(tr,Rr+12)),'path',{w:1.6,dash:'6 3',l:'след',lat:1});
const Rl=R0.slice();Rl[li]=O[li];S.line(R0,Rl,'path',{w:1.2,dash:'2 3'});S.line(O,Rl,'path',{w:1.2,dash:'2 3'});S.sq(Rl,O,R0,4,'path');S.txt(lerp(R0,Rl,.5),'Δ'+(isF?'y':'z'),'path');}});
st.push({t:'Поворачиваем плоскость',d:'Вся плоскость поворачивается вокруг '+lvl+', как дверь на петлях: на один и тот же угол. Поворачиваем, пока радиус O'+F.ref+' не станет ∥ '+pl+' — тогда и плоскость ∥ '+pl+'.',cam:HOME,dur:3200,
draw:(S,u)=>{drawFig(S,F,p=>p,{ghost:1});const m=M(u);drawFig(S,F,m,{bar:1});lvlLine(S);S.arcAbout(R0,H1,k,phi*u,'path',{w:2});S.circle(O,k,Rr,'path',{w:.8,dash:'2 4'});S.line(O,m(R0),'path',{w:2.2});}});
const m1=M(1);
st.push({t:'Натуральная величина',d:F.resTxt,cam:vw,dur:1800,
draw:S=>{drawFig(S,F,p=>p,{ghost:1});const P=drawFig(S,F,m1,{bar:1,conn:false});lvlLine(S);drawCon(S,F.con,m1,{FP:P,bar:1});}});
if(F.back){
st.push({t:'Обратный поворот',d:F.backTxt||'Поворачиваем плоскость обратно — вместе с построенным ответом. Каждая точка снова идёт по своей окружности ⟂ '+lvl+'; на '+pl+' — по прямой ⟂ '+lvl+pm+'.',cam:HOME,dur:3000,
draw:(S,u)=>{const m=M(1-u);drawFig(S,F,p=>p,{ghost:1});const P=drawFig(S,F,m,{bar:u<1});lvlLine(S);drawCon(S,F.con,m,{FP:P,bar:u<1,nolab:u<1});
Object.values(F.con.pts||{}).forEach(p=>S.arcAbout(m1(p),H1,k,-phi*u,'path',{w:1.6}));}});
st.push({t:'Ответ на проекциях',d:F.ansTxt||'Ответ — на π₁ и π₂, по линиям связи.',cam:HOME,
draw:S=>{const P=drawFig(S,F,p=>p);lvlLine(S);drawCon(S,F.con,p=>p,{FP:P,proj:true});}});}
if(!isF)epRotL(st,{F,H1,H2,M,O,R0,back:!!F.back});
return finish(F,st);}
const eF=p=>L.F(p),eH=p=>L.H(p);
const s2=(a,b)=>[a[0]-b[0],a[1]-b[1]],a2=(a,b)=>[a[0]+b[0],a[1]+b[1]],m2=(a,k)=>[a[0]*k,a[1]*k],l2=a=>Math.hypot(a[0],a[1]),u2=a=>m2(a,1/(l2(a)||1)),lp2=(a,b,t)=>a2(a,m2(s2(b,a),t));
const scr=(c,p)=>Math.atan2(-(p[1]-c[1]),p[0]-c[0])*DEG;
const x2=(p1,p2,q1,q2)=>{const d=s2(p2,p1),e=s2(q2,q1),den=d[0]*e[1]-d[1]*e[0];if(Math.abs(den)<1e-9)return null;const t=((q1[0]-p1[0])*e[1]-(q1[1]-p1[1])*e[0])/den;return a2(p1,m2(d,t));};
const arc2=(it,c,p,q,k)=>{const r=l2(s2(p,c));if(r<.5)return;const a1=scr(c,p),a2_=scr(c,q);let d=a2_-a1;while(d>180)d-=360;while(d<-180)d+=360;it.push(d>0?L.arc(c,r,a1,a1+d,k):L.arc(c,r,a1+d,a1,k));};
const nm=(n,o)=>o&&o.bar&&!(o.fixed||[]).includes(n)?n+'̄':n;
function eFig(it,F,P,o){o=o||{};const k=o.k||'main',fs=o.fs||[[eF,'″'],[eH,'′']];
fs.forEach(([pf,mk])=>{(F.polys||[]).forEach(pl=>it.push(L.poly(pl.map(n=>pf(P[n])),k,true)));
(F.segs||[]).forEach(sg=>{const a=P[sg[0]],b=P[sg[1]],e1=sg[2]||0,e2=sg[3]==null?e1:sg[3];if(F.polys&&F.polys.length&&!sg[4])return;
it.push(L.seg(pf(lerp(a,b,-e1)),pf(lerp(a,b,1+e2)),k,sg[4]&&!o.nolab?sg[4]+(o.bar?'̄':'')+mk:null,'e'));});
if(!o.nolab)(F.show||Object.keys(F.pts)).forEach(n=>it.push(L.pt(pf(P[n]),nm(n,o)+mk,mk==='″'?'ne':'se',k)));});
if(o.conn!==false&&!o.fs)(F.show||Object.keys(F.pts)).forEach(n=>it.push(L.conn(eF(P[n]),eH(P[n]))));}
function eCon(it,C,M,FP,o){if(!C)return;o=o||{};const P={};Object.keys(C.pts||{}).forEach(n=>P[n]=M(C.pts[n]));const G=n=>P[n]||FP[n],fs=o.fs||[[eH,'′']];
fs.forEach(([pf,mk])=>{(C.polys||[]).forEach(pl=>it.push(L.poly(pl.map(n=>pf(G(n))),'res',true)));
(C.segs||[]).forEach(sg=>it.push(L.seg(pf(G(sg[0])),pf(G(sg[1])),'res',o.lab&&sg[2]?sg[2]:null,'e')));
if(!o.nocirc)(C.circ||[]).forEach(c=>{const ps=c.ps.map(M).map(pf);it.push(L.poly(ps,'res',true));});
if(o.ang!==false)(C.ang||[]).forEach(a=>{try{it.push(L.ang(pf(G(a[0])),pf(G(a[1])),pf(G(a[2])),o.lab?a[4]:'','res',26));}catch(e){}});
Object.keys(P).forEach(n=>it.push(L.pt(pf(P[n]),nm(n,o)+mk,mk==='″'?'ne':'se','res')));});
if(o.conn)Object.keys(P).forEach(n=>it.push(L.conn(eF(P[n]),eH(P[n]))));}
const epInit=()=>[L.axis()];
function epZam(st,c){const{F,n4,O4,w4,base,isF,n5,B5,u5,a0,a1,b0,b1,kind}=c,q4=c.q4,q5=c.q5;
const old=isF?eF:eH,oldM=isF?'″':'′';
const U4=q=>old(sub(add(O4,mul(w4,dot(sub(q,O4),w4))),mul(n4,dot(q,base))));
const U5=q=>U4(add(add(B5,mul(u5,dot(sub(q,B5),u5))),mul(n5,dot(sub(q,B5),n4))));
const X14=[U4(add(O4,mul(w4,a0-8))),U4(add(O4,mul(w4,a1+8)))],X45=[U4(add(B5,mul(u5,b0-8))),U4(add(B5,mul(u5,b1+8)))];
const ax1=isF?'x₂₄':'x₁₄',names=F.show||Object.keys(F.pts);
const fig4=(it,pf,mk,k)=>eFig(it,F,F.pts,{fs:[[p=>pf(p),mk]],k:k||'aux'});
const lvl=it=>{if(!F.lvl)return;const H1=F.pts[F.lvl[0]],H2=F.pts[F.lvl[1]],a=lerp(H1,H2,-.4),b=lerp(H1,H2,1.4),n=isF?'f':'h';
it.push(L.seg(eF(a),eF(b),'aux',n+'″','e'),L.seg(eH(a),eH(b),'aux',n+'′','e'));};
const S={ax4:0,pr4:0,ax5:0,pr5:0,con:0,back:0,lvl:0,stop1:0};
const stage=kind==='plane'?[{},{lvl:1},{lvl:1,ax4:1},{lvl:1,ax4:1,pr4:1},{lvl:1,ax4:1,pr4:1,stop1:1},{lvl:1,ax4:1,pr4:1,ax5:1},{lvl:1,ax4:1,pr4:1,ax5:1,pr5:1},{lvl:1,ax4:1,pr4:1,ax5:1,pr5:1,con:1},{lvl:1,ax4:1,pr4:1,ax5:1,pr5:1,con:1,back:1}]
:[{},{ax4:1},{ax4:1,pr4:1},{ax4:1,pr4:1,ax5:1},{ax4:1,pr4:1,ax5:1,pr5:1},{ax4:1,pr4:1,ax5:1,pr5:1,con:1}];
const lv=isF?'f':'h',lvP=isF?'″':'′',ms=isF?'глубины y (расстояния от точек до оси x на π₁)':'высоты z (расстояния от точек до оси x на π₂)',ln=F.ln?F.ln.join(''):'';
const E=kind==='plane'?[
'Перечерти обе проекции. '+(F.given||''),
isF?'Фронталь f: f′ ∥ x, затем f″ по линиям связи. Через неё плоскость станет проецирующей.':'Горизонталь h: h″ ∥ x, затем h′ по линиям связи. Через неё плоскость станет проецирующей.',
'Новая ось '+ax1+' ⟂ '+lv+lvP+' — в свободном месте чертежа.',
'Из каждой точки — линия связи ⟂ '+ax1+'. От '+ax1+' откладываем '+ms+'. Все точки плоскости легли на одну прямую.',
F.stop?(F.res1||''):'Плоскость на π₄ — прямая: она стала проецирующей. Половина пути пройдена.',
'Ось x₄₅ ∥ этой прямой, на любом удобном расстоянии.',
'Из точек π₄ — линии связи ⟂ x₄₅. От x₄₅ откладываем расстояния от точек на старом поле до '+ax1+'.',
F.resTxt||'',
'Точки ответа возвращаем по линиям связи: π₅ → π₄ → '+(isF?'π₂ → π₁':'π₁ → π₂')+', расстояния переносим те же.']
:['Перечерти обе проекции. '+(F.given||''),
'Первая замена: ось x₁₄ ∥ '+F.ln.map(n=>n+'′').join('')+'.',
'Линии связи ⟂ x₁₄, от оси откладываем высоты z (с π₂). '+ln+'₄ — натуральная величина отрезка '+ln+'.',
'Вторая замена: ось x₄₅ ⟂ '+F.ln.map(n=>n+'₄').join('')+'.',
'Линии связи ⟂ x₄₅, откладываем расстояния от точек на π₁ до x₁₄. Прямая '+ln+' проецируется в точку.',
F.resTxt||''];
st.forEach((sp,i)=>{sp.e=E[i];const g=Object.assign({},S,stage[i]||stage[stage.length-1]);sp.ep=()=>{const it=epInit();
const i4=stage.findIndex(x=>x.pr4),i5=stage.findIndex(x=>x.pr5);
eFig(it,F,F.pts);if(g.lvl&&(i5<0||i<i5))lvl(it);
if(g.ax4)it.push(L.seg(X14[0],X14[1],'main',ax1,'e'));
if(g.pr4){if(i===i4||i===i4+1)names.forEach(n=>{const p=F.pts[n];it.push(L.conn(old(p),U4(q4(p))));});fig4(it,p=>U4(q4(p)),'₄');}
if(g.stop1&&c.ep1)c.ep1(it,U4);
if(g.ax5)it.push(L.seg(X45[0],X45[1],'main','x₄₅','e'));
if(g.pr5){if(i===i5)names.forEach(n=>{const p=F.pts[n];it.push(L.conn(U4(q4(p)),U5(q5(p))));});fig4(it,p=>U5(q5(p)),'₅',g.con?'main':'aux');}
if(g.con)eCon(it,F.con,q5,mapPts(F,q5),{fs:[[U5,'₅']],lab:1});
if(g.back&&F.con){Object.values(F.con.pts||{}).forEach(p=>{it.push(L.conn(U5(q5(p)),U4(q4(p))),L.conn(U4(q4(p)),old(p)));});eCon(it,F.con,p=>p,F.pts,{fs:[[eF,'″'],[eH,'′']],ang:false,conn:1,nocirc:1});}
return it;};});}
function epRotL(st,c){const{F,H1,H2,M,O,R0,back}=c,M1=M(1),names=F.show||Object.keys(F.pts),fx=F.lvl;
const hd=u2(s2(eH(H2),eH(H1))),pp=[-hd[1],hd[0]];
const hL=it=>{const a=lerp(H1,H2,-.45),b=lerp(H1,H2,1.45);it.push(L.seg(eF(a),eF(b),'aux','h″','e'),L.seg(eH(a),eH(b),'aux','h′','e'));};
const tr=(it,X,Y)=>{const p=eH(X),q=eH(Y||X);const t0=dot2(s2(p,p),pp);it.push(L.seg(a2(p,m2(pp,-14)),a2(q,m2(pp,14)),'auxd'));};
const Op=eH(O),Rp=eH(R0),dz=Math.abs(R0[2]-O[2])*L.S,Rr=u2(s2(Rp,Op)),R0p=a2(Rp,m2([-Rr[1],Rr[0]],dz)),Rb=eH(M1(R0));
const R_=F.ref,E=['Перечерти обе проекции. '+(F.given||''),
'Горизонталь h через '+F.lvl[0]+': h″ ∥ x, точка '+F.lvl[1]+' — на пересечении, h′ по линии связи. h — ось вращения: точки '+F.lvl.join(' и ')+' не двигаются.',
'Из '+R_+'′ — перпендикуляр к h′: след плоскости вращения, на h′ — центр O′. Радиус: катет O′'+R_+'′, второй катет — Δz (разность высот '+R_+' и h, берём с π₂), гипотенуза R — натуральный радиус.',
'Дугой R из O′ отмечаем '+R_+'̄′ на следе. Остальные точки плоскости идут по своим перпендикулярам к h′. Горизонтальная проекция теперь — натуральная величина.',
F.resTxt||'',
'Обратный поворот: каждую точку ответа ведём по перпендикуляру к h′ до исходной проекции.',
(F.ansTxt||'Ответ на обеих проекциях.')+' Фронтальные проекции — по линиям связи.'];
st.forEach((sp,i)=>{sp.e=E[i];sp.ep=()=>{const it=epInit();eFig(it,F,F.pts);if(i>=1)hL(it);
if(i===2||i===3){it.push(L.pt(Op,'O′','sw','aux'));it.push(L.seg(Rp,R0p,'aux','Δz','e'),L.seg(Op,R0p,'aux','R','e'));try{it.push(L.sq(Rp,Op,R0p,'aux'));}catch(e){}tr(it,R0,M1(R0));}
if(i===3){arc2(it,Op,R0p,Rb,'aux');names.filter(n=>!fx.includes(n)&&n!==F.ref).forEach(n=>tr(it,F.pts[n],M1(F.pts[n])));}
if(i===3||i===4)eFig(it,F,mapPts(F,M1),{fs:[[eH,'′']],k:i===4?(F.con?'main':'res'):'aux',bar:1,fixed:fx});
if(i===4)eCon(it,F.con,M1,mapPts(F,M1),{fs:[[eH,'′']],lab:1,bar:1,fixed:fx});
if(i===5&&F.con){eFig(it,F,mapPts(F,M1),{fs:[[eH,'′']],k:'aux',bar:1,fixed:fx,nolab:1});Object.values(F.con.pts||{}).forEach(p=>tr(it,p,M1(p)));eCon(it,F.con,M1,mapPts(F,M1),{fs:[[eH,'′']],bar:1,ang:false,fixed:fx,nocirc:1});eCon(it,F.con,p=>p,F.pts,{fs:[[eH,'′']],ang:false,nocirc:1});}
if(i===6&&F.con)eCon(it,F.con,p=>p,F.pts,{fs:[[eF,'″'],[eH,'′']],ang:false,conn:1,nocirc:1});
return it;};});}
const dot2=(a,b)=>a[0]*b[0]+a[1]*b[1];
function epRotP(st,c){const{F,A,M,H1,H2,zT}=c,M1=M(1),names=F.show||Object.keys(F.pts);
const hL=(it,m,k,b)=>{const a=m(lerp(H1,H2,-.35)),e=m(lerp(H1,H2,1.35));it.push(L.seg(eF(a),eF(e),k,'h'+(b?'̄':'')+'″','e'),L.seg(eH(a),eH(e),k,'h'+(b?'̄':'')+'′','e'));};
const E=['Перечерти обе проекции. '+(F.given||''),
'Горизонталь h: h″ ∥ x, h′ по линии связи. Ось i ⟂ π₁ через '+F.i+': i′ совпадает с '+F.i+'′, i″ ⟂ x.',
'Поворачиваем горизонтальную проекцию вокруг i′ — все точки на один угол, дугами — до h̄′ ⟂ x. Фигура на π₁ не искажается. Фронтальные проекции точек идут по горизонталям: высоты не меняются.',
'Фронтальная проекция легла в прямую: плоскость стала фронтально-проецирующей. Угол этой прямой с осью x — α = '+fmt(F.alpha)+'°.'];
st.forEach((sp,i)=>{sp.e=E[i];sp.ep=()=>{const it=epInit();eFig(it,F,F.pts);if(i>=1){hL(it,p=>p,'aux');it.push(L.pt(eH(A),'i′','sw','aux'),L.seg(eF([A[0],0,-2]),eF([A[0],0,zT]),'aux','i″','e'));}
if(i===2)names.forEach(n=>{const p=F.pts[n];if(dist(pr1(p),pr1(A))<.3)return;arc2(it,eH(A),eH(p),eH(M1(p)),'aux');it.push(L.seg(eF(p),eF(M1(p)),'auxd'));});
if(i>=2){eFig(it,F,mapPts(F,M1),{k:i===3?'main':'aux',bar:1,fixed:[F.i],conn:i===2});hL(it,M1,'aux',1);}
if(i>=3){const ps=names.map(n=>eF(M1(F.pts[n]))).sort((a,b)=>a[1]-b[1]),hi=ps[0],lo=ps[ps.length-1],X=x2(lo,hi,[0,0],[1,0]);
if(X){const far=l2(s2(hi,X))>l2(s2(lo,X))?hi:lo,ref=[X[0]+(far[0]>X[0]?40:-40),0];it.push(L.seg(X,far,'res'));try{it.push(L.ang(X,ref,far,'α = '+fmt(F.alpha)+'°','res',26));}catch(e){}}}
return it;};});}
function epStep(SC,si){const s=SC.steps[si];return s&&s.ep?s.ep():null;}
function epAll(SC){if(SC._epAll)return SC._epAll;let a=[];SC.steps.forEach(s=>{if(s.ep)try{a=a.concat(s.ep());}catch(e){}});return SC._epAll=a;}
function finish(F,st){
const pts=[[0,0,0]],own=st.map(()=>[]);st.forEach((s,i)=>[0,.5,1].forEach(u=>{const S=Scene();s.draw(S,u);S.items.forEach(o=>{const q=o.t==='l'?[o.a,o.b]:o.p&&o.p.length&&Array.isArray(o.p[0])?o.p:o.p?[o.p]:[];pts.push(...q);own[i].push(...q);});}));
const mn=[0,1,2].map(i=>Math.min(...pts.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...pts.map(p=>p[i])));
const box={x0:Math.min(-4,mn[0]-8),x1:mx[0]+10,y1:Math.max(20,mx[1]+8),z1:Math.max(20,mx[2]+8)};
pts.push([box.x0,0,0],[box.x1,0,0],[box.x1,box.y1,0],[box.x0,box.y1,0],[box.x1,0,box.z1],[box.x0,0,box.z1]);
const c=[0,1,2].map(i=>(Math.min(...pts.map(p=>p[i]))+Math.max(...pts.map(p=>p[i])))/2);
const R=Math.max(...pts.map(p=>dist(p,c)));
const c0=st[0].cam,boxP=pts.slice(-6);
const fits=st.map((s,i)=>{const home=Math.abs(s.cam.yaw-c0.yaw)<1e-6&&Math.abs(s.cam.pit-c0.pit)<1e-6;return fitAt(home?pts:own[i].concat(own[i].length?[]:boxP),c,s.cam.yaw,s.cam.pit);});
return{title:F.title,steps:st,box,c,R,F,pts,fits};}
function fitAt(pts,c,yaw,pit){const cam=camOf(yaw,pit),us=pts.map(p=>dot(sub(p,c),cam.R)),vs=pts.map(p=>dot(sub(p,c),cam.U));
const u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs);
return{k:Math.min(1000*.9/(u1-u0||1),640*.86/(v1-v0||1)),ou:(u0+u1)/2,ov:(v0+v1)/2};}
const COL={fig:'#13235a',ghost:'#9aa3b5',ghost2:'#9aa3b5',pr:'#3567b5',conn:'#9dbbe0',lvl:'#14804e',p1:'#a08c5c',p2:'#5f7fb8',p4:'#14804e',p5:'#b8327a',p5f:'#b8327a',ray4:'#14804e',ray5:'#b8327a',
axis:'#111827',res:'#d1281f',ang:'#d1281f',path:'#d97706',iax:'#111827',rp:'#d97706'};
const FILL={p1:'#e9dfc4',p2:'#d3def2',p4:'#bfe3cf',p5:'#f1c9de',rp:'#fde7c4'};
function svg(SC,si,u,view){
const st=SC.steps[si],S=Scene();st.draw(S,u);
const W=view.W||1000,Hh=view.H||640,cam=camOf(view.yaw,view.pit),ft=view.fit||SC.fits[si],k=ft.k*(view.z||1),c0=SC.c;
const P=p=>{const d=sub(p,c0);return[W/2+(dot(d,cam.R)-ft.ou)*k,Hh/2-(dot(d,cam.U)-ft.ov)*k+12,dot(d,cam.E)];},f=v=>Math.round(v*10)/10;
const out=[],B=SC.box,opt=view.opt||{};
const plane=(ps,k,lab,on,z)=>{const q=ps.map(P),fl=FILL[k]||'#ddd',sc=COL[k]||'#888',lp=q.reduce((m,x)=>x[0]+(-x[1])>m[0]+(-m[1])?x:m,q[0]);
out.push({z:z==null?-1e5+Math.min(...q.map(x=>x[2])):z,s:`<polygon points="${q.map(x=>f(x[0])+','+f(x[1])).join(' ')}" fill="${fl}" fill-opacity="${on?.5:.36}" stroke="${sc}" stroke-opacity="${on?1:.7}" stroke-width="${on?2.4:1.4}" stroke-linejoin="round"/>`+(lab?`<text x="${f(lp[0]+8)}" y="${f(lp[1]+22)}" class="l3-pl" fill="${sc}">${lab}</text>`:'')});};
if(opt.planes!==false){plane([[B.x1,0,0],[B.x0,0,0],[B.x0,0,B.z1],[B.x1,0,B.z1]],'p2','π₂');plane([[B.x1,0,0],[B.x0,0,0],[B.x0,B.y1,0],[B.x1,B.y1,0]],'p1','π₁');
const a=P([B.x1+6,0,0]),b=P([B.x0-4,0,0]);out.push({z:-9e4,s:`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="#111" stroke-width="2"/><text x="${f(b[0]+(b[0]<a[0]?-18:8))}" y="${f(b[1]+6)}" class="l3-ax">x</text>`});}
S.items.forEach(o=>{
if(o.t==='P'){if(opt.newPlanes===false)return;plane(o.p,o.k,o.lab,o.on,o.k==='rp'?-8e4:-7e4+Math.min(...o.p.map(P).map(x=>x[2])));return;}
const cl=COL[o.k]||'#334155';
if((o.k==='pr'||o.k==='conn')&&opt.proj===false)return;
if(o.t==='p'){const q=o.p.map(P),op=o.fillOp!=null?o.fillOp:o.k==='ghost'?.05:o.k==='fig'?.2:o.k==='p5f'?.25:.14;
out.push({z:o.k==='ang'?5e4:q.reduce((s,x)=>s+x[2],0)/q.length-2,s:`<polygon points="${q.map(x=>f(x[0])+','+f(x[1])).join(' ')}" fill="${cl}" fill-opacity="${op}" stroke="${cl}" stroke-width="${o.w||(o.k==='ang'?2:1.6)}"${o.k==='ghost'?' stroke-dasharray="5 4"':''} stroke-linejoin="round"/>`});return;}
if(o.t==='l'){const a=P(o.a),b=P(o.b),dash=o.dash||({conn:'3 4',ray4:'6 4',ray5:'6 4',axis:'',iax:'14 4 3 4',ghost:'5 4',ghost2:'5 4'})[o.k]||'';
const w=o.w||({conn:1,ray4:1.5,ray5:1.5}[o.k])||1.6,lat=o.lat==null?1:o.lat,L=[a[0]+(b[0]-a[0])*lat,a[1]+(b[1]-a[1])*lat];
const z=(a[2]+b[2])/2+(o.k==='lvl'||o.k==='iax'||o.k==='axis'?8:o.k==='res'?20:0);
out.push({z,s:`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${cl}" stroke-width="${w}"${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="round"/>`});
if(o.l)out.push({z:4e4,s:`<text x="${f(L[0]+7)}" y="${f(L[1]-7)}" class="l3-ll" fill="${cl}">${o.l}</text>`});return;}
if(o.t==='o'){const q=P(o.p);
if(o.sm){if(opt.labels===false&&o.k==='pr')return;out.push({z:3e4,s:`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.6" fill="${cl}"/><text x="${f(q[0]+5)}" y="${f(q[1]+15)}" class="l3-sm" fill="${cl}">${o.lab}</text>`});return;}
out.push({z:4.5e4,s:`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4.2" fill="${cl}" stroke="#fff" stroke-width="1.4"/><text x="${f(q[0]+8)}" y="${f(q[1]-8)}" class="l3-lb" fill="${cl}">${o.lab}</text>`});return;}
if(o.t==='x'){const q=P(o.p);out.push({z:6e4,s:`<text x="${f(q[0])}" y="${f(q[1])}" text-anchor="middle" class="${o.big?'l3-big':'l3-ll'}" fill="${cl}">${o.lab}</text>`});}
});
out.sort((a,b)=>a.z-b.z);
return`<svg viewBox="0 0 ${W} ${Hh}" class="l3" role="img" aria-label="${(st.t||'').replace(/"/g,'')}">${out.map(x=>x.s).join('')}</svg>`;}
const LINE=(n1,n2,e,l)=>[n1,n2,e==null?.25:e,e==null?.25:e,l];
function F_ang(){const K=[54,42,12],A1=[82,14,44],B2=[18,24,44];
const P={K,'1':A1,'2':B2},phi=angOf(K,A1,B2);
return{ask:'Определить натуральную величину угла между пересекающимися прямыми a и b.',gv:['K'],title:'Угол между прямыми a и b',pts:P,segs:[['K','1',.1,.35,'a'],['K','2',.1,.35,'b']],tri:['K','1','2'],lvl:['1','2'],ref:'K',
given:'Прямые a и b пересекаются в точке K. Обе — общего положения, их плоскость тоже: угол на π₁ и π₂ искажён.',
con:{pts:{},ang:[['K','1','2',16,'φ = '+fmt(phi)+'°']]},resTxt:'Плоскость угла ∥ плоскости проекций — угол виден без искажения: φ = '+fmt(phi)+'°.'};}
function F_incl(){const A=[80,12,20],B=[18,22,52],C=[48,52,6],t=(A[2]-B[2])/(C[2]-B[2]),I=lerp(B,C,t);
const n=unit(crs(sub(B,A),sub(C,A))),al=Math.acos(Math.abs(n[2]))*DEG;
return{ask:'Определить угол наклона плоскости, заданной треугольником ABC, к горизонтальной плоскости проекций.',gv:['A','B','C'],title:'Угол наклона плоскости к π₁',pts:{A,B,C,'1':I},show:['A','B','C','1'],segs:[['A','B',0],['B','C',0],['C','A',0]],polys:[['A','B','C']],tri:['A','B','C'],lvl:['A','1'],i:'A',alpha:al,stop:1,
given:'Плоскость задана треугольником ABC общего положения. Угол между ней и π₁ на чертеже не виден.',
res1:'Угол между этой прямой и осью x₁₄ — угол α плоскости с π₁: α = '+fmt(al)+'°.',
ep1:(it,U4,q4,X)=>{const ax0=U4(X.A),ax1=U4(X.B),ps=[A,B,C].map(p=>U4(q4(p)));let lo=ps[0],hi=ps[0];ps.forEach(p=>{if(l2(s2(p,ps[0]))>l2(s2(hi,ps[0])))hi=p;});ps.forEach(p=>{if(l2(s2(p,hi))>l2(s2(lo,hi)))lo=p;});
const X0=x2(lo,hi,ax0,ax1);if(!X0)return;const far=l2(s2(hi,X0))>l2(s2(lo,X0))?hi:lo,ad=u2(s2(ax1,ax0)),sg=dot2(s2(far,X0),ad)>0?1:-1,ref=a2(X0,m2(ad,40*sg));
it.push(L.seg(X0,far,'res'));try{it.push(L.ang(X0,ref,far,'α = '+fmt(al)+'°','res',26));}catch(e){}},
draw1:(S,q4,X)=>{const ps=['A','B','C'].map(n=>q4([A,B,C][['A','B','C'].indexOf(n)])).sort((a,b)=>a[2]-b[2]),lo=ps[0],hi=ps[2],d=sub(hi,lo),X0=add(lo,mul(d,-lo[2]/d[2]));
const w=unit(sub(X.B,X.A)),dir=dot(w,sub(hi,X0))>0?w:mul(w,-1);S.line(X0,lerp(X0,hi,1.05),'res',{w:2.8});S.angle(X0,add(X0,dir),hi,16,'α = '+fmt(al)+'°','ang');}};}
function F_nv(){const A=[82,40,14],B=[50,10,52],C=[16,34,26],t=(C[2]-A[2])/(B[2]-A[2]),I=lerp(A,B,t);
const a=sub(B,A),b=sub(C,A),n=crs(a,b),Oc=add(A,mul(add(mul(crs(n,a),dot(b,b)),mul(crs(b,n),dot(a,a))),1/(2*dot(n,n)))),Rc=dist(Oc,A);
const ps=[];const u=unit(sub(A,Oc)),v=unit(crs(unit(n),u));for(let i=0;i<48;i++){const t=i/48*2*Math.PI;ps.push(add(Oc,add(mul(u,Rc*Math.cos(t)),mul(v,Rc*Math.sin(t)))));}
return{ask:'Определить натуральную величину треугольника ABC и построить центр описанной около него окружности.',gv:['A','B','C'],title:'Натуральная величина треугольника и центр описанной окружности',pts:{A,B,C,'1':I},show:['A','B','C','1'],segs:[['A','B',0],['B','C',0],['C','A',0]],polys:[['A','B','C']],tri:['A','B','C'],lvl:['C','1'],ref:'B',back:1,
given:'Треугольник ABC общего положения. Нужна его натуральная величина и центр описанной окружности.',
con:{pts:{M:Oc},segs:[['M','A'],['M','B'],['M','C']],circ:[{ps}]},resTxt:'Треугольник в натуральную величину. Центр описанной окружности M — пересечение серединных перпендикуляров к сторонам; радиус '+fmt(Rc)+' мм.',
backTxt:'Центр M возвращаем на исходный треугольник — и получаем M′, M″ по линиям связи.',ansTxt:'Центр описанной окружности M: M′ и M″ на проекциях треугольника.'};}
function F_bis(){const K=[30,46,10],A1=[76,32,44],B2=[14,10,44];
const ua=unit(sub(A1,K)),ub=unit(sub(B2,K)),bd=unit(add(ua,ub)),d=sub(B2,A1);
const nn=crs(bd,d),s=dot(crs(sub(A1,K),d),nn)/dot(nn,nn),Mb=add(K,mul(bd,s));
return{ask:'Построить проекции биссектрисы угла между пересекающимися прямыми a и b.',gv:['K'],title:'Биссектриса угла между прямыми',pts:{K,'1':A1,'2':B2},segs:[['K','1',.1,.3,'a'],['K','2',.1,.3,'b']],lvl:['1','2'],ref:'K',back:1,tri:['K','1','2'],
given:'Прямые a и b пересекаются в K. Делить угол пополам на проекциях нельзя — он искажён.',
con:{pts:{M:Mb},segs:[['K','M','ℓ']],ang:[['K','1','M',13,'½φ'],['K','M','2',17,'½φ']]},resTxt:'В натуральной величине делим угол пополам: биссектриса KM. Точка M лежит на h — на оси вращения, она не двигается!',
backTxt:'Обратно поворачивается только K: M на оси — стоит на месте. Биссектриса — KM.'};}
function F_dll(){const d=[-50,20,30],P=[82,10,20],Q=[72,40,5],P2=add(P,d),Q2=add(Q,d);
const Fq=foot(P,Q,Q2),dd=dist(P,Fq);
return{ask:'Определить расстояние между параллельными прямыми a и b.',gv:[],title:'Расстояние между параллельными прямыми',pts:{A:P,B:P2,C:Q,D:Q2},segs:[['A','B',.1,.1,'a'],['C','D',.1,.1,'b']],ln:['A','B'],
given:'Прямые a ∥ b (a′ ∥ b′ и a″ ∥ b″), обе общего положения. Расстояние между ними на чертеже не видно.',
res5:'И b — тоже: параллельные прямые стали двумя точками.',
con:{pts:{K:Fq},segs:[['A','K','d']]},resTxt:'Обе прямые — точки. Расстояние между точками a₅ и b₅ — расстояние между прямыми: d = '+fmt(dd)+' мм.'};}
function F_dllR(){const F=F_dll(),A=F.pts.A,B=F.pts.B,C=F.pts.C,D=F.pts.D,z0=28,t1=(z0-A[2])/(B[2]-A[2]),t2=(z0-C[2])/(D[2]-C[2]);
const I1=lerp(A,B,t1),I2=lerp(C,D,t2),Fq=foot(I1,C,D);
return Object.assign(F,{pts:{A,B,C,D,'1':I1,'2':I2},lvl:['1','2'],ref:'A',show:['A','B','C','D','1','2'],
con:{pts:{K:Fq},segs:[['1','K','d']],sq:[['K','1','D']]},resTxt:'Плоскость прямых ∥ π₁: видим a и b без искажения. Перпендикуляр между ними — расстояние d = '+fmt(dist(I1,Fq))+' мм.'});}
function F_dpp(){const B=[18,10,50],C=[82,20,40],D=[46,50,8],A=[72,52,50],t=(C[2]-B[2])/(D[2]-B[2]),I=lerp(B,D,t);
const n=unit(crs(sub(C,B),sub(D,B))),K=sub(A,mul(n,dot(sub(A,B),n))),dd=dist(A,K);
return{ask:'Определить расстояние от точки A до плоскости, заданной треугольником BCD.',gv:['A','B','C','D'],title:'Расстояние от точки до плоскости',pts:{A,B,C,D,'1':I},show:['A','B','C','D','1'],segs:[['B','C',0],['C','D',0],['D','B',0]],polys:[['B','C','D']],tri:['B','C','D'],lvl:['C','1'],stop:1,con:{pts:{K}},
given:'Плоскость — треугольник BCD, точка A вне её. Перпендикуляр к плоскости общего положения искажается на обеих проекциях.',
res1:'Перпендикуляр из A₄ на эту прямую — расстояние в натуральную величину: d = '+fmt(dd)+' мм. Хватило одной замены!',
ep1:(it,U4,q4)=>{const a=U4(q4(A)),k=U4(q4(K));it.push(L.seg(a,k,'res','d = '+fmt(dd),'e'),L.pt(k,'K₄','se','res'));try{it.push(L.sq(k,a,U4(q4(C)),'res'));}catch(e){}},
draw1:(S,q4)=>{S.line(A,K,'res',{w:2.4});S.pt(K,'K','res');S.line(q4(A),q4(K),'res',{w:3,l:'d = '+fmt(dd),lat:.5});S.sq(q4(K),q4(A),q4(C),5,'res');S.pt(q4(K),'K₄','res',{sm:1});}};}
function F_dih(){const A=[84,18,12],B=[22,34,40],C=[62,58,50],D=[46,6,50];
const d=unit(sub(B,A)),pc=sub(sub(C,A),mul(d,dot(sub(C,A),d))),pd=sub(sub(D,A),mul(d,dot(sub(D,A),d))),th=Math.acos(clamp(dot(unit(pc),unit(pd)),-1,1))*DEG;
const Fc=foot(C,A,B);
return{ask:'Определить величину угла между плоскостями, заданными треугольниками ACB и ADB.',gv:['A','B','C','D'],title:'Угол между плоскостями (двугранный)',pts:{A,B,C,D},segs:[['A','B',0],['A','C',0],['B','C',0],['A','D',0],['B','D',0]],polys:[['A','B','C'],['A','B','D']],ln:['A','B'],
given:'Грани ACB и ADB с общим ребром AB. Угол между ними виден, когда ребро — проецирующая прямая.',
res5:'Ребро AB — точка, обе грани — прямые.',
con:{pts:{},ang:[['A','C','D',16,'θ = '+fmt(th)+'°']]},resTxt:'Ребро AB — точка, грани — прямые A₅C₅ и A₅D₅. Угол между ними — двугранный угол: θ = '+fmt(th)+'°'+(th>90?' (угол между плоскостями — острый: '+fmt(180-th)+'°)':'')+'.'};}
function triOnLine(A,P1,P2,kind){const t=(A[2]-P1[2])/(P2[2]-P1[2]),I=lerp(P1,P2,t),K=foot(A,P1,P2),dd=dist(A,K),u=unit(sub(P2,P1));
if(kind==='tri'){const s=dd/Math.sqrt(3);return{I,K,d:dd,side:2*s,pts:{B:add(K,mul(u,-s)),C:add(K,mul(u,s))},polys:[['A','B','C']],sq:[['K','A','P']]};}
const B=K,C=add(K,mul(u,dd)),D=add(A,mul(u,dd));return{I,K,d:dd,side:dd,pts:{B,C,D},polys:[['A','B','C','D']]};}
function F_tri(){const A=[35,15,45],P1=[85,40,50],P2=[15,45,12],T=triOnLine(A,P1,P2,'tri');
return{ask:'Построить проекции равностороннего треугольника ABC с вершиной в точке A и стороной BC на прямой a.',gv:['A'],gs:[0],title:'Равносторонний треугольник со стороной на прямой a',pts:{A,'1':T.I,'2':P2,P:P1},show:['A','1','2'],segs:[['P','2',.15,.15,'a'],['A','1',0,0]],lvl:['A','1'],ref:'2',back:1,tri:['A','1','2'],
given:'Точка A и прямая a задают плоскость общего положения. Нужен равносторонний треугольник ABC: вершина A, сторона BC на a.',
con:{pts:T.pts,polys:T.polys},resTxt:'Плоскость (A, a) — в натуральную величину. Высота из A на a — d = '+fmt(T.d)+' мм; сторона = 2d/√3 = '+fmt(T.side)+' мм. Строим треугольник циркулем.',
ansTxt:'Вершины B и C вернулись на прямую a. Проекции треугольника на π₁ и π₂ — по линиям связи.'};}
function F_sq(){const A=[70,48,15],P1=[92,10,46],P2=[14,24,10],T=triOnLine(A,P1,P2,'sq');
return{ask:'Построить проекции квадрата ABCD с вершиной A и стороной BC на прямой a.',gv:['A'],gs:[0],title:'Квадрат со стороной на прямой a',pts:{A,'1':T.I,'2':P1,P:P2},show:['A','1','2'],segs:[['2','P',.12,.12,'a'],['A','1',0,0]],lvl:['A','1'],ref:'2',back:1,tri:['A','1','2'],
given:'Точка A и прямая a. Построить квадрат ABCD, сторона BC — на a.',
con:{pts:T.pts,polys:T.polys},resTxt:'Плоскость (A, a) — в натуральную величину. AB ⟂ a, значит сторона = расстояние от A до a: '+fmt(T.d)+' мм. Строим квадрат.',
ansTxt:'Квадрат вернулся на место: B и C — на прямой a. На проекциях он — параллелограмм (искажён), так и должно быть.'};}
function F_tkA(){const P=[70,0,0],K=[46,32,30],Bp=[2,14,44],I=lerp(P,K,Bp[1]/K[1]),phi=angOf(K,P,Bp),ph=Math.min(phi,180-phi);
return{title:'Билет, задача А: угол между a и b — замена плоскостей',pts:{K,B:Bp,'1':I,P},show:['K','B','1'],segs:[['P','K',0,.15,'a'],['K','B',.15,.12,'b']],tri:['K','1','B'],lv:'f',lvl:['1','B'],
given:'a и b пересекаются в K. Найти натуральную величину угла способом замены плоскостей. Начнём с фронтали f = 1B (как в разборе на сайте).',
con:{pts:{},ang:[['K','1','B',14,'φ ≈ '+Math.round(ph)+'°']]},resTxt:'Плоскость угла ∥ π₅ — угол без искажения: φ ≈ '+Math.round(ph)+'°.'};}
function F_tkB(){const A=[70,6,35],B=[7,15,48],C=[34,47,8],I=lerp(B,C,(A[2]-B[2])/(C[2]-B[2])),n=unit(crs(sub(B,A),sub(C,A)));
return{title:'Билет, задача Б: угол наклона ABC к π₁ — вращение вокруг проецирующей',pts:{A,B,C,'1':I},show:['A','B','C','1'],segs:[['A','B',0],['B','C',0],['C','A',0]],polys:[['A','B','C']],lvl:['A','1'],i:'A',alpha:Math.acos(Math.abs(n[2]))*DEG,
given:'Треугольник ABC. Найти угол наклона его плоскости к π₁, вращая вокруг оси i ⟂ π₁.'};}
function F_tkV(){const A=[41,23,38],P1=[54,4,21],P2=[11,32,35],t=(A[2]-P1[2])/(P2[2]-P1[2]),I=lerp(P1,P2,t),K=foot(A,P1,P2),dd=dist(A,K),u=unit(sub(P2,P1)),s=dd/Math.sqrt(3);
return{title:'Билет, задача В: равносторонний треугольник — вращение вокруг h',pts:{A,'1':I,'2':P1,P:P2},show:['A','1','2'],segs:[['2','P',.08,.08,'a'],['A','1',0,0]],lvl:['A','1'],ref:'2',back:1,tri:['A','1','2'],
given:'Точка A и прямая a. Построить проекции равностороннего треугольника ABC, сторона BC на a. Вращение вокруг горизонтали.',
con:{pts:{B:add(K,mul(u,-s)),C:add(K,mul(u,s))},polys:[['A','B','C']]},resTxt:'Плоскость ∥ π₁. Высота d = '+fmt(dd)+' мм, сторона = 2d/√3 ≈ '+Math.round(2*s)+' мм. Строим треугольник.',
ansTxt:'B и C вернулись на a. Проекции треугольника — по линиям связи.'};}
function epure(F){const it=[L.axis()],Fp=p=>L.F(p),Hp=p=>L.H(p),sg=F.segs||[],gs=F.gs||sg.map((_,i)=>i);
(F.polys||[]).forEach(pl=>{it.push(L.poly(pl.map(n=>Fp(F.pts[n])),'main',true));it.push(L.poly(pl.map(n=>Hp(F.pts[n])),'main',true));});
gs.forEach(i=>{const q=sg[i],a=F.pts[q[0]],b=F.pts[q[1]],e1=q[2]||0,e2=q[3]==null?e1:q[3],A=lerp(a,b,-e1),B=lerp(a,b,1+e2);
if(F.polys&&F.polys.length&&!q[4])return;
it.push(L.seg(Fp(A),Fp(B),'main',q[4]?q[4]+'″':null,'e'));it.push(L.seg(Hp(A),Hp(B),'main',q[4]?q[4]+'′':null,'e'));
if(q[4]){it.push(L.conn(Fp(A),Hp(A)));it.push(L.conn(Fp(B),Hp(B)));}});
(F.gv||[]).forEach(n=>{const p=F.pts[n];it.push(L.conn(Fp(p),Hp(p)),L.pt(Fp(p),n+'″','n'),L.pt(Hp(p),n+'′','s'));});
return it;}
const FIG={ang:F_ang,incl:F_incl,nv:F_nv,bis:F_bis,dll:F_dll,dpp:F_dpp,dih:F_dih,tri:F_tri,sq:F_sq};
const example=id=>{const f=FIG[id];if(!f)return null;const F=f();let items=null;try{items=epure(F);}catch(e){}return{ask:F.ask,given:F.given,items};};
function F_ang2(){const K=[58,12,50],A1=[80,50,22],B2=[24,20,22],phi=angOf(K,A1,B2);
return{ask:'Определить натуральную величину угла между пересекающимися прямыми c и d.',gv:['K'],title:'Угол между прямыми c и d',pts:{K,'1':A1,'2':B2},segs:[['K','1',.1,.3,'c'],['K','2',.1,.3,'d']],tri:['K','1','2'],lvl:['1','2'],ref:'K',
given:'Прямые c и d пересекаются в точке K, обе общего положения.',con:{pts:{},ang:[['K','1','2',16,'φ = '+fmt(phi)+'°']]},resTxt:'Плоскость угла ∥ π₁ — угол без искажения: φ = '+fmt(phi)+'°.'};}
function F_incl2(){const A=[28,50,12],B=[70,8,30],C=[92,40,55],I=lerp(A,C,(B[2]-A[2])/(C[2]-A[2])),n=unit(crs(sub(B,A),sub(C,A))),al=Math.acos(Math.abs(n[2]))*DEG;
return{ask:'Определить угол наклона плоскости, заданной треугольником ABC, к горизонтальной плоскости проекций.',gv:['A','B','C'],title:'Угол наклона плоскости к π₁',pts:{A,B,C,'1':I},show:['A','B','C','1'],segs:[['A','B',0],['B','C',0],['C','A',0]],polys:[['A','B','C']],tri:['A','B','C'],lvl:['B','1'],i:'B',alpha:al,
given:'Треугольник ABC общего положения.'};}
function F_nv2(){const B=[20,30,30],C=[55,58,5],D=[92,10,58],I=lerp(C,D,(B[2]-C[2])/(D[2]-C[2])),an=angOf(B,C,D);
return{ask:'Определить натуральную величину треугольника BCD.',gv:['B','C','D'],title:'Натуральная величина треугольника BCD',pts:{B,C,D,'1':I},show:['B','C','D','1'],segs:[['B','C',0],['C','D',0],['D','B',0]],polys:[['B','C','D']],tri:['B','C','D'],lvl:['B','1'],ref:'C',
given:'Треугольник BCD общего положения.',con:null,resTxt:'Плоскость треугольника ∥ π₁: на π₁ — натуральная величина BCD (угол при B = '+fmt(an)+'°).'};}
function F_dll2(){const P=[20,10,10],d=[50,20,35],w=[10,32,-6],P2=add(P,d),Q=add(P,w),Q2=add(Q,d),z0=25,t1=(z0-P[2])/d[2],t2=(z0-Q[2])/d[2],I1=lerp(P,P2,t1),I2=lerp(Q,Q2,t2),Fq=foot(I1,Q,Q2);
return{ask:'Определить расстояние между параллельными прямыми c и d.',gv:[],title:'Расстояние между параллельными прямыми',pts:{A:P,B:P2,C:Q,D:Q2,'1':I1,'2':I2},show:['A','B','C','D','1','2'],segs:[['A','B',.1,.1,'c'],['C','D',.1,.1,'d']],lvl:['1','2'],ref:'A',tri:['A','B','C'],
given:'Прямые c ∥ d общего положения.',con:{pts:{K:Fq},segs:[['1','K','δ']],sq:[['K','1','D']]},resTxt:'Плоскость прямых ∥ π₁: перпендикуляр между ними — расстояние δ = '+fmt(dist(I1,Fq))+' мм.'};}
function F_tri2(){const A=[40,48,15],P1=[20,8,48],P2=[95,20,5],T=triOnLine(A,P1,P2,'tri');
return{ask:'Построить проекции равностороннего треугольника ABC с вершиной в точке A и стороной BC на прямой a.',gv:['A'],gs:[0],title:'Равносторонний треугольник со стороной на прямой a',pts:{A,'1':T.I,'2':P1,P:P2},show:['A','1','2'],segs:[['2','P',.12,.12,'a'],['A','1',0,0]],lvl:['A','1'],ref:'2',back:1,tri:['A','1','2'],
given:'Точка A и прямая a общего положения.',con:{pts:T.pts,polys:T.polys},resTxt:'Плоскость (A, a) — в натуральную величину. Высота из A на a — d = '+fmt(T.d)+' мм; сторона = 2d/√3 = '+fmt(T.side)+' мм.'};}
function F_sq2(){const A=[80,12,40],P1=[90,40,10],P2=[15,55,52],T=triOnLine(A,P1,P2,'sq');
return{ask:'Построить проекции квадрата ABCD с вершиной A и стороной BC на прямой a.',gv:['A'],gs:[0],title:'Квадрат со стороной на прямой a',pts:{A,'1':T.I,'2':P1,P:P2},show:['A','1','2'],segs:[['2','P',.12,.12,'a'],['A','1',0,0]],lvl:['A','1'],ref:'2',back:1,tri:['A','1','2'],
given:'Точка A и прямая a.',con:{pts:T.pts,polys:T.polys},resTxt:'Плоскость (A, a) — в натуральную величину. AB ⟂ a: сторона = расстояние от A до a = '+fmt(T.d)+' мм.'};}
const SCN={
ang:{zam:()=>zamPlane(F_ang()),rotl:()=>rotLevel(F_ang2())},
incl:{zam:()=>zamPlane(F_incl()),rotp:()=>rotProj(F_incl2())},
nv:{zam:()=>zamPlane(F_nv()),rotl:()=>rotLevel(F_nv2())},
bis:{rotl:()=>rotLevel(F_bis())},
dll:{zam:()=>zamLine(F_dll()),rotl:()=>rotLevel(F_dll2())},
dpp:{zam:()=>zamPlane(F_dpp())},
dih:{zam:()=>zamLine(F_dih())},
tri:{rotl:()=>rotLevel(F_tri()),zam:()=>zamPlane(F_tri2())},
sq:{rotl:()=>rotLevel(F_sq()),zam:()=>zamPlane(F_sq2())},
'R2-A':{zam:()=>zamPlane(F_tkA())},'R2-B':{rotp:()=>rotProj(F_tkB())},'R2-V':{rotl:()=>rotLevel(F_tkV())}};
const CACHE={};
function scene(id,mk){const key=id+'/'+mk;if(CACHE[key])return CACHE[key];const f=SCN[id]&&SCN[id][mk];if(!f)return null;return CACHE[key]=f();}
const has=(id,mk)=>!!(SCN[id]&&SCN[id][mk]);
function big(svg,W,H,box,o){if(!svg||!svg.getBoundingClientRect)return;o=o||{};const r=(box||svg).getBoundingClientRect();if(!r.width||!r.height)return;
const sc=Math.min(r.width/W,r.height/H),k=1/Math.max(sc,.05),m=o.m||1,ph=r.width<620,fs=(o.fs||15)*(ph?.75:1);
svg.style.setProperty('--u',k*(ph?.85:1));svg.style.setProperty('--lf',(fs*k)+'px');
if(!svg.classList.contains('dwg'))svg.querySelectorAll('[stroke-width]').forEach(e=>{if(e.tagName==='text'||e.tagName==='circle')return;const w=+e.getAttribute('stroke-width');if(w>0)e.setAttribute('stroke-width',(Math.min(Math.max(w*m,.8),3)*k).toFixed(3));});
svg.querySelectorAll('circle').forEach(e=>{const rr=+e.getAttribute('r');if(rr>0&&rr<8){e.setAttribute('r',(2.6*k*(ph?.85:1)).toFixed(3));if(e.getAttribute('stroke-width')&&!svg.classList.contains('dwg'))e.setAttribute('stroke-width',(.8*k).toFixed(3));}});}
function mount(host,SC,o){o=o||{};
host.innerHTML=`<div class="l3-st" data-l3-st></div>
   <div class="l3-bar"><button type="button" data-l3="play" title="Повторить анимацию шага (R)">↻</button><input type="range" min="0" max="1000" value="1000" data-l3="u" aria-label="Ход анимации шага">
    <button type="button" data-l3="proj" class="on" title="Проекции на π₁ и π₂">π₁π₂</button><button type="button" data-l3="np" class="on" title="Новые плоскости π₄, π₅">π₄π₅</button>
    <button type="button" data-l3="home" title="Вид по умолчанию (V)">⌂</button><button type="button" data-l3="top" title="Вид сверху">⊤</button><button type="button" data-l3="front" title="Вид спереди">⊥</button></div>
   <p class="l3-hint">тяни мышью — повернуть · колесо — масштаб · двойной щелчок — вид шага</p>`;
const st=host.querySelector('[data-l3-st]'),rg=host.querySelector('[data-l3="u"]');
const V={yaw:HOME.yaw,pit:HOME.pit,z:1,fit:SC.fits[0],opt:{proj:true,newPlanes:true}},A={si:0,u:1,raf:0,anim:null,cam:null};
const draw=()=>{st.innerHTML=svg(SC,A.si,A.u,{W:1000,H:640,yaw:V.yaw,pit:V.pit,z:V.z,fit:V.fit,opt:V.opt});rg.value=Math.round(A.u*1000);big(st.firstChild,1000,640,st);};
const tick=now=>{A.raf=0;let more=false;
if(A.cam){const t=Math.min(1,(now-A.cam.t0)/A.cam.dur),e=ease(t);let dy=A.cam.to.yaw-A.cam.from.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));V.yaw=A.cam.from.yaw+dy*e;V.pit=A.cam.from.pit+(A.cam.to.pit-A.cam.from.pit)*e;V.z=A.cam.from.z+(1-A.cam.from.z)*e;const F0=A.cam.from.fit,F1=A.cam.to.fit;V.fit={k:F0.k+(F1.k-F0.k)*e,ou:F0.ou+(F1.ou-F0.ou)*e,ov:F0.ov+(F1.ov-F0.ov)*e};if(t<1)more=true;else A.cam=null;}
if(A.anim){const t=Math.min(1,(now-A.anim.t0)/A.anim.dur);A.u=ease(t);if(t<1)more=true;else A.anim=null;}
draw();if(more)A.raf=requestAnimationFrame(tick);};
const kick=()=>{if(!A.raf)A.raf=requestAnimationFrame(tick);};
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const camTo=(c,dur)=>{c=Object.assign({},c,{fit:c.fit||fitAt(SC.pts,SC.c,c.yaw,c.pit)});A.cam={from:{yaw:V.yaw,pit:V.pit,z:V.z,fit:V.fit},to:c,t0:performance.now(),dur:reduce?1:(dur||1100)};kick();};
function go(si,instant){si=clamp(si,0,SC.steps.length-1);if(si===A.si&&!instant)return;base=null;const s=SC.steps[si],fwd=si>A.si;A.si=si;
if(s.dur&&fwd&&!instant&&!reduce){A.u=0;A.anim={t0:performance.now()+350,dur:s.dur};}else{A.u=1;A.anim=null;}
if(instant){V.yaw=s.cam.yaw;V.pit=s.cam.pit;V.z=1;V.fit=SC.fits[si];draw();}else camTo(Object.assign({fit:SC.fits[si]},s.cam));if(o.onStep)o.onStep(si);}
function replay(){const s=SC.steps[A.si];if(!s.dur)return;A.u=0;A.anim={t0:performance.now(),dur:s.dur};kick();}
let drag=null;st.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};A.cam=null;try{st.setPointerCapture(e.pointerId);}catch(_){}});
st.addEventListener('pointermove',e=>{if(!drag)return;V.yaw-=(e.clientX-drag.x)*.008;V.pit=clamp(V.pit+(e.clientY-drag.y)*.008,-1.5,1.55);drag={x:e.clientX,y:e.clientY};draw();});
const end=()=>{drag=null;};st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);
st.addEventListener('wheel',e=>{e.preventDefault();V.z=clamp(V.z*Math.exp(-e.deltaY*.0015),.5,3.5);draw();},{passive:false});
st.addEventListener('dblclick',()=>camTo(Object.assign({fit:SC.fits[A.si]},SC.steps[A.si].cam)));
host.querySelector('.l3-bar').addEventListener('click',e=>{const b=e.target.closest('button[data-l3]');if(!b)return;const a=b.dataset.l3;
if(a==='play')replay();else if(a==='home')camTo(Object.assign({fit:SC.fits[A.si]},SC.steps[A.si].cam));else if(a==='top')camTo(TOP);else if(a==='front')camTo(FRONT);
else if(a==='proj'){V.opt.proj=!V.opt.proj;b.classList.toggle('on',V.opt.proj);draw();}else if(a==='np'){V.opt.newPlanes=!V.opt.newPlanes;b.classList.toggle('on',V.opt.newPlanes);draw();}});
rg.addEventListener('input',()=>{A.anim=null;A.u=rg.value/1000;draw();});
let mode='',autoT=0,spinR=0,held=0,base=null;const now=()=>performance.now();
st.addEventListener('pointerdown',()=>{held=now()+10000;base=null;});
st.addEventListener('wheel',()=>{held=now()+10000;},{passive:true});
const autoStep=()=>{autoT=0;if(mode!=='auto'||!host.isConnected)return;if(now()<held){autoT=setTimeout(autoStep,1000);return;}
const nx=A.si+1;if(nx<SC.steps.length){go(nx);autoT=setTimeout(autoStep,(SC.steps[nx].dur||0)+2800);}else autoT=setTimeout(()=>{if(mode!=='auto')return;go(0);autoT=setTimeout(autoStep,2400);},2600);};
const spin=t=>{spinR=0;if(mode!=='spin'||!host.isConnected)return;if(!drag&&!A.cam&&!A.anim&&now()>=held){if(!base)base={yaw:V.yaw,t};V.yaw=base.yaw+.32*Math.sin((t-base.t)/2600);draw();}spinR=requestAnimationFrame(spin);};
function setMode(m){if(m===mode)return;mode=m||'';clearTimeout(autoT);autoT=0;cancelAnimationFrame(spinR);spinR=0;base=null;
if(mode==='auto')autoT=setTimeout(autoStep,1600);if(mode==='spin')spinR=requestAnimationFrame(spin);}
go(o.start||0,true);if(o.mode)setMode(o.mode);
return{go,replay,setMode,host,view:()=>camTo(Object.assign({fit:SC.fits[A.si]},SC.steps[A.si].cam)),get si(){return A.si;},n:SC.steps.length,stop:()=>{cancelAnimationFrame(A.raf);setMode('');}};}
return{scene,has,mount,svg,example,big,epure:epStep,epAll,_:{zamPlane,zamLine,rotProj,rotLevel,F_ang,F_incl,F_nv,F_bis,F_dll,F_dllR,F_dpp,F_dih,F_tri,F_sq,F_tkA,F_tkB,F_tkV,levelAng,rotA,SCN}};
})();
const EPX=(function(){
const s3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],a3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],m3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const d3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],c3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const l3=a=>Math.hypot(a[0],a[1],a[2]),u3=a=>m3(a,1/(l3(a)||1)),lp3=(a,b,t)=>a3(a,m3(s3(b,a),t));
const s2=(a,b)=>[a[0]-b[0],a[1]-b[1]],a2=(a,b)=>[a[0]+b[0],a[1]+b[1]],m2=(a,k)=>[a[0]*k,a[1]*k],dt=(a,b)=>a[0]*b[0]+a[1]*b[1];
const l2=a=>Math.hypot(a[0],a[1]),u2=a=>m2(a,1/(l2(a)||1)),pp=a=>[-a[1],a[0]],ds=(a,b)=>l2(s2(a,b)),lp2=(a,b,t)=>a2(a,m2(s2(b,a),t));
const ft=(p,a,d)=>{d=u2(d);return a2(a,m2(d,dt(s2(p,a),d)));};
const X2=(p,d,q,e)=>{const den=d[0]*e[1]-d[1]*e[0],t=((q[0]-p[0])*e[1]-(q[1]-p[1])*e[0])/den;return a2(p,m2(d,t));};
const DEG=180/Math.PI,ang2=(v,p,q)=>Math.acos(Math.max(-1,Math.min(1,dt(u2(s2(p,v)),u2(s2(q,v))))))*DEG;
const fm=v=>(Math.round(v*10)/10).toFixed(1).replace('.',',').replace('-','−');
const F=P=>[-P[0],-P[2]],Hp=P=>[-P[0],P[1]];
function Dw(){const it=[];let at=0;
const add=o=>{if(o.st==null)o.st=at;it.push(o);return o;};
const D={it,
at:k=>{at=k;return D;},
seg:(p,q,c,o)=>add(Object.assign({k:'seg',p,q,c:c||'main'},o)),
line:(p,q,c,e0,e1,o)=>{const d=u2(s2(q,p));return add(Object.assign({k:'seg',p:a2(p,m2(d,-(e0||0))),q:a2(q,m2(d,e1||0)),c:c||'aux'},o));},
pt:(p,l,c,o)=>add(Object.assign({k:'pt',p,l,c:c||'main'},o)),
lab:(p,l,c,o)=>add(Object.assign({k:'lab',p,l,c:c||'main'},o)),
sq:(v,p,q,c,o)=>add(Object.assign({k:'sq',v,p,q,c:c||'aux'},o)),
tick:(p,q,n,c,o)=>add(Object.assign({k:'tick',p,q,n,c:c||'tk'},o)),
arc:(o_,r,p,q,c,o)=>add(Object.assign({k:'arc',o:o_,r,p,q,c:c||'aux'},o)),
ang:(v,p,q,r,l,c,o)=>add(Object.assign({k:'ang',v,p,q,r,l,c:c||'res'},o)),
poly:(ps,c,o)=>add(Object.assign({k:'poly',ps,c:c||'fill'},o)),
circ:(o_,r,c,o)=>add(Object.assign({k:'circ',o:o_,r,c:c||'thin'},o)),
dim:(p,q,l,c,o)=>add(Object.assign({k:'dim',p,q,l,c:c||'dim'},o)),
span:(ps,c,ext,o)=>{const d=u2(s2(ps[1],ps[0])),t=ps.map(p=>dt(s2(p,ps[0]),d)),e=ext==null?5:ext;return add(Object.assign({k:'seg',p:a2(ps[0],m2(d,Math.min(...t)-e)),q:a2(ps[0],m2(d,Math.max(...t)+e)),c:c||'tr'},o));},
axes:(x0,x1,y0,y1)=>{D.seg([x0,0],[x1,0],'ax');D.lab([x0,0],'x_{12}','ax',{pos:'nw'});D.seg([0,y0],[0,y1],'ax');
D.lab([0,y0],'Z','ax',{pos:'e',dx:2});D.lab([0,y1],'Y','ax',{pos:'e',dx:2});D.pt([0,0],'O','ax',{pos:'ne',r:0});return D;}};
return D;}
const toks=l=>{const out=[];let i=0;while(i<l.length){const ch=l[i];
if(ch==='~'&&i+1<l.length){out.push({o:l[i+1]});i+=2;continue;}
if(ch==='_'){if(l[i+1]==='{'){const j=l.indexOf('}',i);out.push({s:l.slice(i+2,j)});i=j+1;continue;}const m=/^_([0-9]+|[A-Za-zА-я])/.exec(l.slice(i));if(m){out.push({s:m[1]});i+=m[0].length;continue;}}
out.push({t:ch});i++;}
return out;};
const escH=s=>String(s).replace(/&(?!(?:[a-z]+|#\d+);)/g,'&amp;').replace(/</g,'&lt;');
const ROMS={'4':'IV','5':'V','6':'VI'};
const romT=l=>{const T=toks(l);T.forEach((x,i)=>{if(x.s&&ROMS[x.s]&&!(i&&/π$/.test(T[i-1].t||'')))x.r=ROMS[x.s];});return T;};
const lblHTML=l=>romT(l).map(x=>x.o?`<span class="lx-ov">${escH(x.o)}</span>`:x.r?`<sup class="ri">${x.r}</sup>`:x.s?`<sub>${escH(x.s)}</sub>`:escH(x.t)).join('');
const lblSVG=(l,fs)=>{let h='',sub=false;romT(l).forEach(x=>{if(x.r){h+=`<tspan font-size="${(fs*.66).toFixed(3)}" dy="${(-fs*.4).toFixed(3)}">${x.r}</tspan>`;sub=-1;return;}
if(sub===-1){sub=false;if(!x.s){const dy=` dy="${(fs*.4).toFixed(3)}"`;h+=x.o?`<tspan text-decoration="overline"${dy}>${escH(x.o)}</tspan>`:`<tspan${dy}>${escH(x.t)}</tspan>`;return;}}
if(x.s){h+=`<tspan font-size="${(fs*.68).toFixed(3)}" dy="${(fs*.28).toFixed(3)}">${escH(x.s)}</tspan>`;sub=true;return;}
const dy=sub?` dy="${(-fs*.28).toFixed(3)}"`:'';sub=false;h+=x.o?`<tspan text-decoration="overline"${dy}>${escH(x.o)}</tspan>`:`<tspan${dy}>${escH(x.t)}</tspan>`;});return h;};
const lblW=l=>toks(l).reduce((w,x)=>w+(x.s?x.s.length*.42:x.t&&/[′″]/.test(x.t)?.28:x.t===' '?.3:.62),0);
const mk=s=>String(s).replace(/([A-Za-zА-я])_\{([^}]+)\}/g,'$1<sub>$2</sub>').replace(/([A-Za-zΔ])_([A-Za-z0-9]+)/g,'$1<sub>$2</sub>').replace(/~([A-Z])/g,'<span class="lx-ov">$1</span>').replace(/([A-Z])̄/g,'<span class="lx-ov">$1</span>');
const CL={main:['#15161a',2.3],hid:['#15161a',1.35,'6 3.5'],thin:['#15161a',.85],link:['#9dbbe0',.7],ax:['#15161a',1.3],ax2:['#15161a',1.3],ax3:['#15161a',1.3],
aux:['#3567b5',1.1],rot:['#3567b5',1.4],tr:['#3567b5',1],v4:['#15161a',2.3],v5:['#15161a',2.3],bar:['#15161a',2.3],bth:['#3567b5',1.1],res:['#c9302c',2.5],ctx:['#a3a9b4',1.1],ctxh:['#a3a9b4',1,'6 3.5'],circ:['#3567b5',1],thin2:['#3567b5',1],hidr:['#c9302c',2,'6 3.5'],ok:['#1f7a4f',1.6],tk:['#15161a',1.1],trc:['#3567b5',1],dim:['#3567b5',.85],fill:['none',0],pl:['#5f6168',0],pl4:['#5f6168',0]};
const LBC={ok:'#1f7a4f',tr:'#2a5aa6',dim:'#2a5aa6',hidr:'#b02a26',main:'#15161a',ax:'#15161a',ax2:'#15161a',ax3:'#15161a',aux:'#2a5aa6',rot:'#2a5aa6',v4:'#15161a',v5:'#15161a',bar:'#15161a',bth:'#2a5aa6',res:'#b02a26',pl:'#5f6168',pl4:'#5f6168',tk:'#15161a',thin:'#15161a'};
let CUR='#3567b5';
function bbox(it){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const P=p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);};
it.forEach(o=>{if(o.k==='seg'||o.k==='dim'){P(o.p);P(o.q);}else if(o.k==='pt'||o.k==='lab')P(o.p);else if(o.k==='circ'||o.k==='arc'){P(a2(o.o,[-o.r,-o.r]));P(a2(o.o,[o.r,o.r]));}else if(o.k==='poly')o.ps.forEach(P);});
return[x0,y0,x1,y1];}
const segD=(p,a,b)=>{const d=s2(b,a),L=dt(d,d)||1,t=Math.max(0,Math.min(1,dt(s2(p,a),d)/L));return ds(p,a2(a,m2(d,t)));};
const DIRS={e:[1,0],ne:[.75,-.75],n:[0,-1],nw:[-.75,-.75],w:[-1,0],sw:[-.75,.75],s:[0,1],se:[.75,.75]};
function placeLabels(it,u,fs){const segs=it.filter(o=>o.k==='seg').map(o=>[o.p,o.q]),pts=it.filter(o=>o.k==='pt').map(o=>o.p),boxes=[];
const score=(c,w,h)=>{const r=Math.min(w,h)/2;let m=1e9;segs.forEach(([a,b])=>{m=Math.min(m,segD(c,a,b)-r);});pts.forEach(p=>{m=Math.min(m,ds(c,p)-r-4*u);});
boxes.forEach(b=>{const dx=Math.max(0,Math.abs(c[0]-b[0])-(w+b[2])/2),dy=Math.max(0,Math.abs(c[1]-b[1])-(h+b[3])/2);m=Math.min(m,Math.hypot(dx,dy)-2*u);});return m;};
it.filter(o=>(o.k==='pt'&&o.l)||o.k==='lab'||((o.k==='ang'||o.k==='dim')&&o.l)).forEach(o=>{
const f=(o.big?1.15:o.sm?.82:1)*fs*u,w=lblW(o.l)*f+4*u,h=f*1.05;let best=null;
if(o.k==='ang'){const m=u2(a2(u2(s2(o.p,o.v)),u2(s2(o.q,o.v))));const c=a2(o.v,m2(m,o.r*2.6*u+Math.abs(m[0])*w/2+Math.abs(m[1])*h/2+6*u));o.lp=c;boxes.push([c[0],c[1],w,h]);return;}
if(o.k==='dim'&&!o.pp)o.pp=lp2(o.p,o.q,.5);
const cand=o.pos&&o.pos!=='auto'?[o.pos]:Object.keys(DIRS);
[1,2.3,3.8].forEach((ring,ri)=>cand.forEach((k,i)=>{if(k==='c'){if(!ri)best={c:o.pp||o.p,s:1};return;}if(ri&&o.pos&&o.pos!=='auto')return;
const d=DIRS[k],g=(o.k==='pt'?7:5)*u*ring,c=[(o.pp||o.p)[0]+d[0]*(w/2+g)+(o.dx||0)*u,(o.pp||o.p)[1]+d[1]*(h/2+g)+(o.dy||0)*u];
const s=Math.min(score(c,w,h),6*u)-i*0.02*u-ri*2.5*u;if(!best||s>best.s)best={c,s};}));
o.lp=best.c;boxes.push([best.c[0],best.c[1],w,h]);});}
function render(box,task,k,full){
const W=box.clientWidth,Hh_=box.clientHeight;if(!W||!Hh_)return;
const CLx=task.pal?Object.assign({},CL,task.pal):CL,LBx=task.lpal?Object.assign({},LBC,task.lpal):LBC;
const it=task.D.it,fc=task.f0,pad=10,fs=task.fs?task.fs(W):Math.max(14,Math.min(19,W/58));
let bb=fc?(()=>{const b=bbox(fc.map(p=>({k:'pt',p})));return[b[0]-14,b[1]-14,b[2]+14,b[3]+14];})():task.bb||(task.bb=bbox(it)),bw,bh,u;
for(let pass=0;pass<3;pass++){bw=bb[2]-bb[0]+2*pad;bh=bb[3]-bb[1]+2*pad;u=1/Math.min(W/bw,Hh_/bh);
if(task._u!==u){placeLabels(it,u,fs);task._u=u;}
if(fc)break;
let e=bb.slice();it.forEach(o=>{if(!o.l||!o.lp)return;const f=(o.big?1.15:o.sm?.82:1)*fs*u,w=lblW(o.l)*f/2+2*u,h=f*.6;
e=[Math.min(e[0],o.lp[0]-w+pad),Math.min(e[1],o.lp[1]-h+pad),Math.max(e[2],o.lp[0]+w-pad),Math.max(e[3],o.lp[1]+h-pad)];});
if(e[0]>=bb[0]-.01&&e[1]>=bb[1]-.01&&e[2]<=bb[2]+.01&&e[3]<=bb[3]+.01)break;bb=e;}
const vw=W*u,vh=Hh_*u,x0=bb[0]-pad-(vw-bw)/2,y0=bb[1]-pad-(vh-bh)/2;
const vis=it.filter(o=>o.st<=k&&(o.till==null||k<=o.till)).sort((a,b)=>(a.c==='link'?0:1)-(b.c==='link'?0:1)),cur=o=>!full&&k>0&&o.st===k;
CUR=k>0&&task.steps[k-1]&&task.steps[k-1].back?(task.curB||'#6633dd'):(task.cur||'#3567b5');
const n=v=>v.toFixed(3),P=p=>n(p[0])+' '+n(p[1]);
const sw=(c,o)=>{const s=CLx[o.c2&&!cur(o)?o.c2:c]||CLx.aux;return s;};
let g='',glow='',top='',lab='';
const stroke=(o,path)=>{const s=sw(o.c,o),c=cur(o),w=(s[1]+(c?.8:0))*u,dash=s[2]?` stroke-dasharray="${s[2].split(' ').map(x=>n(x*u)).join(' ')}"`:'';
if(c&&task.glow)glow+=`<path d="${path}" fill="none" stroke="${CUR}" stroke-opacity=".22" stroke-width="${n(w+9*u)}" stroke-linecap="round"/>`;
return`<path d="${path}" fill="none" stroke="${c?CUR:s[0]}" stroke-width="${n(w)}"${dash} stroke-linecap="round" stroke-linejoin="round"/>`;};
vis.forEach(o=>{
if(o.k==='poly')g=`<path d="M${o.ps.map(P).join('L')}Z" fill="${o.fl||(cur(o)?'rgba(234,88,12,.10)':'rgba(29,78,216,.07)')}"/>`+g;
else if(o.k==='seg')g+=stroke(o,`M${P(o.p)}L${P(o.q)}`);
else if(o.k==='circ')g+=stroke(o,`M${P([o.o[0]+o.r,o.o[1]])}A${n(o.r)} ${n(o.r)} 0 1 1 ${P([o.o[0]-o.r,o.o[1]])}A${n(o.r)} ${n(o.r)} 0 1 1 ${P([o.o[0]+o.r,o.o[1]])}`);
else if(o.k==='arc'){const a0=Math.atan2(o.p[1]-o.o[1],o.p[0]-o.o[0]),a1=Math.atan2(o.q[1]-o.o[1],o.q[0]-o.o[0]);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
const q=a2(o.o,[o.r*Math.cos(a1),o.r*Math.sin(a1)]),p0=a2(o.o,[o.r*Math.cos(a0),o.r*Math.sin(a0)]);g+=stroke(o,`M${P(p0)}A${n(o.r)} ${n(o.r)} 0 0 ${da>0?1:0} ${P(q)}`);}
else if(o.k==='sq'){const s=10*u,d1=u2(s2(o.p,o.v)),d2=u2(s2(o.q,o.v));g+=stroke(Object.assign({},o,{c:o.c}),`M${P(a2(o.v,m2(d1,s)))}L${P(a2(a2(o.v,m2(d1,s)),m2(d2,s)))}L${P(a2(o.v,m2(d2,s)))}`);}
else if(o.k==='tick'){const m=lp2(o.p,o.q,.5),d=u2(s2(o.q,o.p)),w=pp(d);let h='';for(let i=0;i<o.n;i++){const c=a2(m,m2(d,(i-(o.n-1)/2)*3.2*u));h+=`M${P(a2(c,m2(w,-6*u)))}L${P(a2(c,m2(w,6*u)))}`;}g+=stroke(o,h);}
else if(o.k==='dim'){const d=u2(s2(o.q,o.p)),w=pp(d),a=7*u,b=2.6*u,hd=(t,s)=>`M${P(a2(t,a2(m2(d,s*a),m2(w,b))))}L${P(t)}L${P(a2(t,a2(m2(d,s*a),m2(w,-b))))}`;
g+=stroke(o,`M${P(o.p)}L${P(o.q)}`+hd(o.p,1)+hd(o.q,-1));}
else if(o.k==='ang'){const a0=Math.atan2(o.p[1]-o.v[1],o.p[0]-o.v[0]),a1=Math.atan2(o.q[1]-o.v[1],o.q[0]-o.v[0]);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;const r=o.r*u*2.6;
const p0=a2(o.v,[r*Math.cos(a0),r*Math.sin(a0)]),p1=a2(o.v,[r*Math.cos(a1),r*Math.sin(a1)]);g+=stroke(o,`M${P(p0)}A${n(r)} ${n(r)} 0 0 ${da>0?1:0} ${P(p1)}`);}
});
vis.forEach(o=>{if(o.k==='pt'&&o.r!==0){const c=cur(o),col=c?CUR:LBx[o.c]||'#0d1b2e';top+=`<circle cx="${n(o.p[0])}" cy="${n(o.p[1])}" r="${n((c?3:2.6)*u)}" fill="${col}"/>`;if(0)top+=`<circle cx="${n(o.p[0])}" cy="${n(o.p[1])}" r="${n((c?4.4:3.6)*u)}" fill="${col}" stroke="#fff" stroke-width="${n(1.4*u)}"/>`;}});
vis.forEach(o=>{if(!o.l||!o.lp)return;const c=cur(o),col=c?CUR:LBx[o.c]||'#0d1b2e',f=(o.big?1.15:o.sm?.82:1)*fs*u;
const w=700;
lab+=`<text x="${n(o.lp[0])}" y="${n(o.lp[1]+f*.36)}" text-anchor="middle" font-size="${n(f*.92)}" font-weight="${w}" fill="${col}" stroke="#fff" stroke-width="${n(f*.18)}" paint-order="stroke" stroke-linejoin="round">${lblSVG(o.l,f)}</text>`;});
const gx0=Math.floor(x0/5)*5,gy0=Math.floor(y0/5)*5;let grid='';
for(let x=gx0;x<=x0+vw;x+=5)grid+=`M${n(x)} ${n(y0)}V${n(y0+vh)}`;for(let y=gy0;y<=y0+vh;y+=5)grid+=`M${n(x0)} ${n(y)}H${n(x0+vw)}`;
box.innerHTML=`<svg viewBox="${n(x0)} ${n(y0)} ${n(vw)} ${n(vh)}" width="${W}" height="${Hh_}" role="img" aria-label="Эпюр: ${escH(task.t)}" font-family="'NchGost','NchSerif',serif">${glow}${g}${top}${lab}</svg>`;}
function panel(t,k,o){o=o||{};const n=t.steps.length;
const head=o.nohead?'':`<p class="lx-kick">${t.n!=null&&t.n!==''?'Задача '+t.n+' · ':''}${escH(t.m)}</p><h2>${escH(t.t)}</h2>`;
if(k===0)return`<div class="lx-pn">${head}<div class="lx-cond"><span>Условие</span>${mk(t.cond)}</div>
      <section class="lx-al"><h3><b>А</b>Алгоритм словами</h3><ol>${t.A.map(x=>`<li>${mk(x)}</li>`).join('')}</ol></section>
      <section class="lx-al lx-sym"><h3><b>Б</b>В пространстве</h3><ol>${t.Bs.map(x=>`<li>${mk(x)}</li>`).join('')}</ol></section></div>`;
if(k>n)return`<div class="lx-pn">${head}<div class="lx-ans"><span>Ответ</span><b>${mk(t.ans)}</b>${t.ok===false?'<i>⚠ проверка не сошлась</i>':''}</div>
      ${t.back?`<section class="lx-al lx-bks"><h3><b>↩</b>Обратный переход</h3><ul>${t.back.map(x=>`<li>${mk(x)}</li>`).join('')}</ul></section>`:''}
      ${(t.err||[]).length?`<section class="lx-al lx-er"><h3><b>!</b>Где ошибаются</h3><ul>${t.err.map(x=>`<li>${mk(x)}</li>`).join('')}</ul></section>`:''}</div>`;
const st=t.steps[k-1];
return`<div class="lx-pn">${head}
      <div class="lx-now${st.back?' bk':''}"><span class="lx-sn">${st.back?'↩ Обратный переход · ':''}Шаг ${k} из ${n}</span><h3>${mk(st.t)}</h3><p>${mk(st.s)}</p></div>
      <section class="lx-al lx-sym lx-v"><h3><b>В</b>На чертеже</h3><ol>${t.steps.map((x,j)=>`<li class="${j<k-1?'on':''}${j===k-1?' now':''}${x.back?' bk':''}"${j>k-1?' hidden':''}><span>${mk(x.v)}</span></li>`).join('')}</ol></section></div>`;}
function player(el,tasks,o){o=o||{};let T=null,ti=0,k=o.k0||0,ro=null;
const get=()=>T||(T=typeof tasks==='function'?tasks():tasks);
el.classList.add('epx');el.tabIndex=-1;
const lite=(t,k,n)=>k===0?`<div class="lx-pn lx-lite">${o.pre?o.pre(t):`<div class="lx-now"><p>${mk(t.cond)}</p></div>`}</div>`
:k>n?`<div class="lx-pn lx-lite">${o.fin?o.fin(t):`<div class="lx-ans"><span>Ответ</span><b>${mk(t.ans)}</b></div>`}</div>`
:`<div class="lx-pn lx-lite"><div class="lx-now"><h3>${mk(t.steps[k-1].t)}</h3><p>${mk(t.steps[k-1].s)}</p></div></div>`;
const put=h=>{if(window.morphInner&&el.firstElementChild)morphInner(el,h);else el.innerHTML=h;};
const SW=new WeakSet(),sw=box=>{if(box&&!SW.has(box)&&window.swipeNav){SW.add(box);swipeNav(box,d=>go(d));}};
function paint(){const L=get(),t=L[ti],n=t.steps.length;
if(o.lite){const fin=o.fin?'Итог':'Ответ',nx=k>n?(o.done?o.done.t:'Готово ✓'):k===0?'Смотреть разбор →':k===n?fin+' →':'Дальше →';
put(`<div class="lx-cond lx-cond-top"><span>Условие</span><p>${mk(t.cond)}</p></div><div class="epx-g"><div class="epx-ep" data-epx-ep></div><div class="epx-side">${lite(t,k,n)}</div></div>
         <div class="gp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n+1}" aria-valuenow="${k}"><i style="width:${Math.round(k/(n+1)*100)}%"></i><em>${k===0?'Условие':k>n?fin:'Шаг '+k+' из '+n}</em></div>
         <div class="epx-nav"><button type="button" class="btn ghost" data-epx-go="-1"${k===0?' disabled':''} aria-label="Предыдущий шаг">← Назад</button>
          <button type="button" class="btn pri epx-next" ${k>n?(o.done?'data-epx-done':'disabled'):'data-epx-go="1"'}>${nx}</button></div>`);
const box=el.querySelector('[data-epx-ep]');render(box,t,Math.min(k,n),k>n);sw(box);try{window.liftQ&&liftQ(el.querySelector('.epx-g'));}catch(e){}
if(ro)ro.disconnect();if(window.ResizeObserver){ro=new ResizeObserver(()=>{if(box.isConnected)render(box,t,Math.min(k,n),k>n);});ro.observe(box);}
return;}
put(`${L.length>1?`<div class="epx-tabs" role="tablist">${L.map((x,j)=>`<button type="button" role="tab" aria-selected="${j===ti}" class="${j===ti?'on':''}" data-epx-t="${j}"><b>${escH(x.n!=null?x.n:j+1)}</b>${escH(x.sh||x.t)}</button>`).join('')}</div>`:''}
<div class="epx-nav"><button type="button" class="btn ghost" data-epx-go="-1"${k===0?' disabled':''} aria-label="Предыдущий шаг">←<span class="epx-bk"> Назад</span></button>
         <div class="epx-mid"><span class="epx-n">${k===0?'Условие':k>n?'Ответ':'Шаг '+k+' из '+n}</span>
          <div class="epx-dots" role="group" aria-label="Шаги решения">${Array.from({length:n+2},(_,j)=>`<button type="button" data-epx-k="${j}" class="${j<k?'on':''}${j===k?' now':''}" aria-label="${j===0?'Условие':j>n?'Ответ':'Шаг '+j}" title="${j===0?'Условие':j>n?'Ответ':'Шаг '+j}"></button>`).join('')}</div>
          <span class="epx-hint">или нажми на чертёж · клавиши ← →</span></div>
         <button type="button" class="btn pri epx-next" data-epx-go="1"${k>n?' disabled':''}>${k===0?'Смотреть разбор →':k===n?'Ответ →':k>n?'Готово ✓':'Дальше →'}</button></div>
        <div class="epx-g"><div class="epx-ep" data-epx-ep></div><div class="epx-side">${panel(t,k,{nohead:o.nohead})}</div></div>`);
const box=el.querySelector('[data-epx-ep]');render(box,t,Math.min(k,n),k>n);sw(box);
if(ro)ro.disconnect();if(window.ResizeObserver){ro=new ResizeObserver(()=>{if(box.isConnected)render(box,t,Math.min(k,n),k>n);});ro.observe(box);}
const now=el.querySelector('.lx-v li.now');if(now&&o.scroll!==false)try{const s=now.closest('.epx-side');if(s&&s.scrollHeight>s.clientHeight)s.scrollTop=now.offsetTop-s.offsetTop-40;}catch(e){}}
function go(d){const n=get()[ti].steps.length;k=Math.max(0,Math.min(n+1,k+d));paint();if(o.onStep)o.onStep(k);}
el.addEventListener('click',e=>{if(o.click&&o.click(e)){paint();return;}if(e.target.closest('[data-epx-done]')&&o.done){o.done.go();return;}const kd=e.target.closest('[data-epx-k]');if(kd){k=+kd.dataset.epxK;paint();if(o.onStep)o.onStep(k);return;}
{const ep=e.target.closest('[data-epx-ep]');if(ep){if(ep.dataset.swiped)return;if(k<=get()[ti].steps.length)go(1);return;}}
const b=e.target.closest('[data-epx-go],[data-epx-t]');if(!b)return;
if(b.dataset.epxT!=null){ti=+b.dataset.epxT;k=0;paint();if(o.onTab)o.onTab(ti);return;}
go(+b.dataset.epxGo);try{el.querySelector('[data-epx-go="'+(+b.dataset.epxGo>0?1:-1)+'"]').focus({preventScroll:true});}catch(err){}});
el.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1);}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1);}});
paint();return{go,tab:j=>{ti=j;k=0;paint();},state:()=>({ti,k}),tasks:get};}
return{s3,a3,m3,d3,c3,l3,u3,lp3,s2,a2,m2,dt,l2,u2,pp,ds,lp2,ft,X2,DEG,ang2,fm,F,Hp,Dw,toks,escH,lblHTML,lblSVG,mk,render,panel,player,bbox};
})();
const PYR=function(P3){
const{s3,a3,m3,d3,c3,l3,u3,lp3,s2,a2,m2,dt,l2,u2,pp,ds,lp2,ft,X2,DEG,ang2,fm,F,Hp,Dw}=EPX;
const{A,B,C}=P3,Sv=P3.S,V3={A,B,C},NM=['A','B','C'];
const mid=ax=>{for(const[p,q]of[['A','B'],['A','C'],['B','C']])if(Math.abs(V3[p][ax]-V3[q][ax])<1e-9)return{P:p,Q:q,R:NM.find(n=>n!==p&&n!==q),tie:true,X:V3[q]};
const P=NM.slice().sort((p,q)=>V3[p][ax]-V3[q][ax])[1],[Q,R]=NM.filter(n=>n!==P);return{P,Q,R,tie:false,X:lp3(V3[Q],V3[R],(V3[Q][ax]-V3[P][ax])/(V3[Q][ax]-V3[R][ax]))};};
const hz=mid(2),fr=mid(1),hP=hz.P,hQR=hz.Q+hz.R,hD=hz.tie?hz.Q:'D',fP=fr.P,fQR=fr.Q+fr.R,fE=fr.tie?fr.Q:'E',HA=V3[hP],FB=V3[fP];
const pz=v=>fm(v).replace(/,0$/,'');
const far3=Q=>[['A','B'],['B','C'],['A','C']].sort((p,q)=>ds(Q[q[0]],Q[q[1]])-ds(Q[p[0]],Q[p[1]]))[0];
const EDG=[['S','A'],['S','B'],['S','C'],['A','B'],['B','C'],['C','A']];
function visOf(pr,dep){const hid=new Set();let comp=null,inner=null;
for(const[i,j]of[[0,4],[1,5],[2,3]]){const[p,q]=EDG[i],[r,t]=EDG[j],P1=pr(P3[p]),P2=pr(P3[q]),Q1=pr(P3[r]),Q2=pr(P3[t]);
const d1=s2(P2,P1),d2=s2(Q2,Q1),den=d1[0]*d2[1]-d1[1]*d2[0];if(Math.abs(den)<1e-9)continue;
const u=((Q1[0]-P1[0])*d2[1]-(Q1[1]-P1[1])*d2[0])/den,v=((Q1[0]-P1[0])*d1[1]-(Q1[1]-P1[1])*d1[0])/den;
if(u>1e-6&&u<1-1e-6&&v>1e-6&&v<1-1e-6){const X=lp3(P3[p],P3[q],u),Y=lp3(P3[r],P3[t],v),xFront=dep(X)>dep(Y);
comp={e1:p+q,e2:r+t,X,Y,front:xFront?p+q:r+t,back:xFront?r+t:p+q,P:a2(P1,m2(d1,u))};hid.add(comp.back);}}
if(!comp)for(const V of['S','A','B','C']){const O=['S','A','B','C'].filter(n=>n!==V),a=pr(P3[O[0]]),b=pr(P3[O[1]]),c=pr(P3[O[2]]),p=pr(P3[V]);
const sg=(x,y,z)=>(y[0]-x[0])*(z[1]-x[1])-(y[1]-x[1])*(z[0]-x[0]),s1=sg(a,b,p),s2_=sg(b,c,p),s3_=sg(c,a,p);
if((s1>0&&s2_>0&&s3_>0)||(s1<0&&s2_<0&&s3_<0)){
const n=c3(s3(P3[O[1]],P3[O[0]]),s3(P3[O[2]],P3[O[0]])),ray=pr===F?[0,1,0]:[0,0,1],X0=pr===F?[-p[0],0,-p[1]]:[-p[0],p[1],0];
const tt=d3(s3(P3[O[0]],X0),n)/d3(ray,n),Xp=a3(X0,m3(ray,tt)),front=dep(P3[V])>dep(Xp);
inner={V,O,front};if(!front)O.forEach(o=>hid.add([V,o].sort((x,y)=>'SABC'.indexOf(x)-'SABC'.indexOf(y)).join('')));break;}}
return{hid,comp,inner};}
const nmE=e=>{const k=['SA','SB','SC','AB','BC','CA'].find(x=>x===e||x===e[1]+e[0]);return k||e;};
const V2=visOf(F,p=>p[1]),V1=visOf(Hp,p=>p[2]);
const hidF=e=>V2.hid.has(nmE(e))||V2.hid.has(e),hidH=e=>V1.hid.has(nmE(e))||V1.hid.has(e);
function given(D,vis,opt){D.at(0);opt=opt||{};const has=n=>!opt.only||opt.only.includes(n);
D.seg([-98,0],[14,0],'ax');D.lab([-98,0],'x_{12}','ax',{pos:'nw'});D.pt([0,0],'O','ax',{pos:'ne',r:0});
D.lab([-98,-3],'π_2','pl',{pos:'nw',dy:-14});D.lab([-98,3],'π_1','pl',{pos:'sw',dy:14});
['A','B','C','S'].filter(has).forEach(n=>{D.seg(F(P3[n]),Hp(P3[n]),'link');});
const E=[['S','A'],['S','B'],['S','C'],['A','B'],['B','C'],['C','A']].filter(([p,q])=>has(p)&&has(q));
E.forEach(([p,q])=>{const e=p+q,hF=vis!==false&&has('S')&&hidF(e),hH=vis!==false&&has('S')&&hidH(e),cx=(opt.ctx||[]).includes(e);
D.seg(F(P3[p]),F(P3[q]),vis===false?'thin':cx?(hF?'ctxh':'ctx'):hF?'hid':'main',vis===false?{st:1,till:2}:{});
D.seg(Hp(P3[p]),Hp(P3[q]),vis===false?'thin':cx?(hH?'ctxh':'ctx'):hH?'hid':'main',vis===false?{st:1,till:4}:{});});
['A','B','C','S'].filter(has).forEach(n=>{D.pt(F(P3[n]),n+'″');D.pt(Hp(P3[n]),n+'′');});}
const nrm=u3(c3(s3(B,A),s3(C,A))),Hh=Math.abs(d3(s3(Sv,A),nrm)),Hft=s3(Sv,m3(nrm,d3(s3(Sv,A),nrm)));
const Dp=hz.X;
const Ep=fr.X;
const T=[];
T.push((()=>{const D=Dw();given(D,false);
const L=e=>e[0]+'″'+e[1]+'″',Lh=e=>e[0]+'′'+e[1]+'′';
const part=(V,isF,st)=>{const pr=isF?F:Hp,ot=isF?Hp:F,k=isF?'″':'′',ko=isF?'′':'″',cd=isF?'y':'z',st0=st,n1=isF?'1':'3',n2=isF?'2':'4';
if(V.comp){const c=V.comp;D.at(st0);D.pt(c.P,n1+k+'≡'+n2+k,'aux',{pos:'auto'});D.seg(c.P,ot(c.X),'link');D.seg(ot(c.X),ot(c.Y),'link');D.pt(ot(c.X),n1+ko,'aux');D.pt(ot(c.Y),n2+ko,'aux');
const iF=c.front===c.e1,cX=isF?c.X[1]:c.X[2],cY=isF?c.Y[1]:c.Y[2];
return[{t:'Конкурирующие точки на '+(isF?'π₂':'π₁'),v:`${n1}${k} ≡ ${n2}${k} = ${c.e1[0]}${k}${c.e1[1]}${k} ∩ ${c.e2[0]}${k}${c.e2[1]}${k};  ${n1} ∈ ${c.e1}, ${n2} ∈ ${c.e2};  ${n1}${ko}, ${n2}${ko} — по линии связи`,
s:`Рёбра ${c.e1} и ${c.e2} скрещиваются, а на ${isF?'π₂':'π₁'} их проекции пересеклись — это две разные точки на одном луче взгляда. Находим их на ${isF?'π₁':'π₂'} линией связи.`},
{t:'Кто ближе — тот видим ('+(isF?'π₂':'π₁')+')',v:`${cd}_${n1} = ${fm(cX)}  ${cX>cY?'&gt;':'&lt;'}  ${cd}_${n2} = ${fm(cY)}  ⇒  ${c.front} видно, ${c.back} — штрих`,
s:isF?'На π₂ смотрим спереди: ближе к нам точка с большим y (дальше от оси на π₁).':'На π₁ смотрим сверху: ближе к нам точка с большим z (выше на π₂).'}];}
const I=V.inner;D.at(st0);D.pt(pr(P3[I.V]),'','res',{r:0});
return[{t:'Вершина внутри — '+(isF?'π₂':'π₁'),v:`${I.V}${k} ∈ △${I.O.map(o=>o+k).join('')};  сравниваем ${cd}_${I.V} с ${cd} грани ${I.O.join('')}`,
s:`Контур проекции — треугольник ${I.O.join('')}, а ${I.V}${k} внутри. Видны рёбра из ${I.V}, только если вершина ${I.V} ближе к нам, чем грань ${I.O.join('')} (${isF?'больше y':'выше по z'}).`},
{t:'Итог для '+(isF?'π₂':'π₁'),v:I.front?`${I.V} ближе грани ⇒ все рёбра видны`:`${I.V} за гранью ⇒ рёбра из ${I.V} — штрих`,s:I.front?'Контур и рёбра из внутренней вершины — сплошные.':'Рёбра из внутренней вершины закрыты гранью — штриховые.'}];};
D.at(1);
const s2_=part(V2,true,2);D.at(3);EDG.forEach(([p,q])=>D.seg(F(P3[p]),F(P3[q]),hidF(p+q)?'hid':'main'));
const s1_=part(V1,false,4);D.at(5);EDG.forEach(([p,q])=>D.seg(Hp(P3[p]),Hp(P3[q]),hidH(p+q)?'hid':'main'));
const hidTxt=(V,k)=>{const h=[...V.hid];return h.length?h.map(e=>e[0]+k+e[1]+k).join(', ')+' — невидимы (штрих), остальное видно':'видны все рёбра';};
return{id:'vis',n:0,sh:'Видимость',t:'Видимость рёбер',m:'метод конкурирующих точек',D,
cond:'Определить видимость рёбер пирамиды SABC на π₁ и π₂.',
A:['Строим проекции вершин и рёбер — пока тонко.','Ищем, где пересекаются проекции <b>скрещивающихся</b> рёбер: это конкурирующие точки 1 и 2.','Находим их на другой проекции линией связи и сравниваем: на π₂ — глубину y, на π₁ — высоту z. Ближе — видно.','Если пересечения нет, одна вершина проецируется внутрь треугольника остальных: её рёбра видны, если она ближе грани.'],
Bs:['1 ∈ одно ребро, 2 ∈ другое, 12 — луч взгляда','π₂: y₁ &gt; y₂ ⇒ ребро с точкой 1 впереди','π₁: z₁ &gt; z₂ ⇒ ребро с точкой 1 сверху'],
steps:[{t:'Проекции вершин и рёбер',v:'A′(x; y), A″(x; z);  A′A″ ⟂ x₁₂',s:'x — влево от O, y — вниз на π₁, z — вверх на π₂. Рёбра — пока тонкими: видимость ещё не знаем.'},
s2_[0],s2_[1],s1_[0],s1_[1]],
ans:'π₂: '+hidTxt(V2,'″')+'.<br>π₁: '+hidTxt(V1,'′')+'.',
err:['Сравнивают не ту координату: для π₂ — глубина y, для π₁ — высота z.','Ищут конкурирующие точки там, где у рёбер общая вершина: там точка одна, сравнивать нечего.']};})());
T.push((()=>{const D=Dw();given(D);
const a=Hp(HA),d=Hp(Dp),u=u2(s2(d,a)),e=pp(u);
const t0=Math.max(...['A','B','C','S'].map(n=>dt(s2(Hp(P3[n]),a),u)))+14,O4=a2(a,m2(u,t0));
const img=P=>a2(ft(Hp(P),O4,e),m2(u,P[2])),fo=P=>ft(Hp(P),O4,e);
const A4=img(A),B4=img(B),C4=img(C),S4=img(Sv);
const ext=[...['A','B','C','S'].map(n=>dt(s2(Hp(P3[n]),O4),e))],e0=Math.min(...ext)-14,e1=Math.max(...ext)+14;
const Q4={A:A4,B:B4,C:C4},fp=far3(Q4),H4=ft(S4,Q4[fp[0]],s2(Q4[fp[1]],Q4[fp[0]])),zH=dt(s2(H4,ft(H4,O4,e)),u);
const Hh1=X2(H4,u,Hp(Sv),e),Hf=[Hh1[0],-zH];
D.at(1);D.line(F(HA),F(Dp),'aux',6,10);D.lab(a2(F(Dp),[11*Math.sign(F(Dp)[0]-F(HA)[0]||1),0]),'h″ ∥ x_{12}','aux',{pos:Math.sign(F(Dp)[0]-F(HA)[0]||1)>0?'e':'w'});if(!hz.tie){D.seg(F(Dp),Hp(Dp),'link');D.pt(F(Dp),'D″','aux');D.pt(d,'D′','aux');}D.line(a,d,'aux',6,10);D.lab(a2(d,m2(u,10)),'h′','aux',{pos:'auto'});
D.at(2);D.seg(a2(O4,m2(e,e0)),a2(O4,m2(e,e1)),'ax2');D.lab(a2(O4,m2(e,e0)),'x_{14}','ax2',{pos:'auto'});D.seg(d,ft(d,O4,e),'thin');D.sq(ft(d,O4,e),a2(O4,m2(e,e1)),a,'ax2');
D.lab(a2(a2(O4,m2(e,e1-4)),m2(u,-5)),'π_1','pl',{pos:'c'});D.lab(a2(a2(O4,m2(e,e1-4)),m2(u,5)),'π_4','pl4',{pos:'c'});
D.at(3);[['A',A4,1],['B',B4,2],['C',C4,3]].forEach(([n,p,tk])=>{D.seg(Hp(P3[n]),p,'link');D.pt(p,n+'_4','v4');if(P3[n][2]>0.5){D.tick(F(P3[n]),[F(P3[n])[0],0],tk,'tk',{till:3});D.tick(fo(P3[n]),p,tk,'tk',{till:3});}});
D.line(Q4[fp[0]],Q4[fp[1]],'v4',8,8);D.lab(lp2(Q4[fp[0]],Q4[fp[1]],1.08),'(ABC)_4','v4',{pos:'auto'});
D.at(4);D.seg(Hp(Sv),S4,'link');D.pt(S4,'S_4','v4');D.tick(F(Sv),[F(Sv)[0],0],3);D.tick(fo(Sv),S4,3);
D.at(5);D.seg(S4,H4,'res');D.sq(H4,S4,Q4[fp[1]],'res');D.pt(H4,'H_4','res');D.lab(lp2(S4,H4,.5),'H = '+fm(Hh)+' мм','res',{pos:'auto',big:1});
D.at(6);D.seg(H4,Hh1,'link',{back:1});D.line(Hp(Sv),Hh1,'aux',0,10,{back:1});D.pt(Hh1,'H′','res');D.seg(Hp(Sv),Hh1,'res');
D.at(7);D.seg(Hh1,Hf,'link');D.pt(Hf,'H″','res');D.seg(F(Sv),Hf,'res');D.tick(ft(H4,O4,e),H4,4);D.tick([Hf[0],0],Hf,4);
const okH=ds(Hh1,Hp(Hft))<0.05&&ds(Hf,F(Hft))<0.05;
return{id:'h',n:1,sh:'Высота',t:'Высота пирамиды',m:'замена плоскостей проекций',D,ok:okH,
cond:'Определить высоту пирамиды SABC способом замены плоскостей проекций.',
A:['В основании ABC проводим горизонталь h.','Ставим новую плоскость π₄ ⟂ h — ось x₁₄ ⟂ h′.','Переносим A, B, C на π₄ — основание станет прямой.','Переносим вершину S.','Высота — перпендикуляр из S₄ к этой прямой.','<b>Обратный переход:</b> возвращаем основание высоты H с π₄ на π₁ и π₂.'],
Bs:['h ⊂ (ABC),  h ∥ π₁','π₄ ⟂ π₁,  π₄ ⟂ h  ⇒  (ABC) ⟂ π₄','SH ⟂ (ABC)  ⇒  SH ∥ π₄  ⇒  |S₄H₄| = |SH|'],
steps:[
{t:'Горизонталь h в основании',v:hz.tie?`h = ${hP}${hz.Q}:  ${hP}″${hz.Q}″ ∥ x₁₂ — ребро само горизонтально;  h′ = ${hP}′${hz.Q}′`:`h″ ∥ x₁₂, ${hP}″ ∈ h″;  D″ = h″ ∩ ${hz.Q}″${hz.R}″;  D′ ∈ ${hz.Q}′${hz.R}′;  h′ = ${hP}′D′`,
s:hz.tie?`z_${hP} = z_${hz.Q} = ${pz(HA[2])}: ребро ${hP}${hz.Q} уже горизонталь — строить ничего не нужно.`:`Через ${hP} — она средняя по высоте (z = ${pz(HA[2])}), поэтому h пересечёт ${hz.Q}${hz.R} внутри треугольника. На π₂ h″ идёт параллельно оси до ${hz.Q}″${hz.R}″, точку D опускаем линией связи на ${hz.Q}′${hz.R}′.`},
{t:'Новая ось x₁₄ ⟂ h′',v:'π₄ ⟂ π₁,  π₄ ⟂ h  ⇒  x₁₄ ⟂ h′',
s:'Ось ставим в свободном месте, чтобы новый вид не налез на старые. Прямой угол с h′ — отмечаем.'},
{t:'A, B, C на π₄',v:'A′A₄ ⟂ x₁₄,  |A₄x₁₄| = |A″x₁₂| = z_A  (так же B, C)',
s:`Заменили π₂ — значит, сохраняется высота z. Берём циркулем на π₂ расстояние от A″ до x₁₂ и откладываем от x₁₄. A₄, B₄, C₄ легли на одну прямую: ${hD}₄ ≡ ${hP}₄ — горизонталь видна точкой.`},
{t:'Вершина S на π₄',v:`S′S₄ ⟂ x₁₄,  |S₄x₁₄| = |S″x₁₂| = ${pz(Sv[2])}`,
s:'Так же: линия связи ⟂ x₁₄, расстояние — с π₂ (штрихи ||| — равные отрезки).'},
{t:'Высота на π₄',v:`S₄H₄ ⟂ (ABC)₄  ⇒  H = |S₄H₄| = ${fm(Hh)} мм`,
s:'Основание — проецирующая плоскость: перпендикуляр к ней виден в натуральную величину, и прямой угол виден тоже.'},
{t:'Обратно на π₁: H′',back:1,v:'H₄H′ ⟂ x₁₄;  SH ∥ π₄ ⇒ S′H′ ∥ x₁₄;  H′ = (H₄H′) ∩ (S′H′)',
s:'H′ лежит на линии связи из H₄. Где именно на ней? SH ∥ π₄, а прямая, параллельная π₄, на π₁ идёт параллельно x₁₄. Из S′ — прямая ∥ x₁₄; пересечение и есть H′.'},
{t:'Обратно на π₂: H″',back:1,v:'H′H″ ⟂ x₁₂,  |H″x₁₂| = |H₄x₁₄| = z_H',
s:'Из H′ — линия связи вверх. Высоту H берём там, где она видна: на π₄ от H₄ до x₁₄ (штрихи ||||), и откладываем от x₁₂. S′H′, S″H″ — проекции высоты.'}],
ans:`H = |S₄H₄| = ${fm(Hh)} мм`,
back:['Назад — так же, как вперёд: линия связи ⟂ оси и то же расстояние (сохраняется z — его и возвращаем).','Второе место для точки даёт свойство прямой: SH ∥ π₄ ⇒ S′H′ ∥ x₁₄.'],
err:['Откладывают от x₁₄ не z, а y — путают, какая плоскость заменена.','Опускают перпендикуляр из S₄ на ось x₁₄, а не на прямую основания.','Ставят H″ «на глаз», без переноса |H₄x₁₄|.']};})());
const nLine=(D,len1,len2)=>{
const dh=u2(s2(Hp(Dp),Hp(HA))),df=u2(s2(F(Ep),F(FB)));return{n1:pp(dh),n2:pp(df)};};
T.push((()=>{const D=Dw();given(D);
const{n1,n2}=nLine();
const hits=[['A','B'],['B','C'],['C','A']].map(([p,q])=>{const P=X2(F(Sv),n2,F(P3[p]),s2(F(P3[q]),F(P3[p]))),t=(P[0]-F(P3[p])[0])/(F(P3[q])[0]-F(P3[p])[0]);return{p,q,P,t,X:lp3(P3[p],P3[q],t)};}).filter(h=>h.t>-1e-9&&h.t<1+1e-9);
const[h1,h2]=hits,K1=X2(Hp(h1.X),s2(Hp(h2.X),Hp(h1.X)),Hp(Sv),n1),K2=X2([K1[0],-200],[0,1],F(Sv),n2);
D.at(1);D.line(F(HA),F(Dp),'aux',6,8);D.lab(a2(F(Dp),[9*Math.sign(F(Dp)[0]-F(HA)[0]||1),0]),'h″','aux',{pos:Math.sign(F(Dp)[0]-F(HA)[0]||1)>0?'e':'w'});if(!hz.tie){D.seg(F(Dp),Hp(Dp),'link');D.pt(F(Dp),'D″','aux');D.pt(Hp(Dp),'D′','aux');}D.line(Hp(HA),Hp(Dp),'aux',4,8);D.lab(lp2(Hp(HA),Hp(Dp),1.12),'h′','aux');
D.line(Hp(FB),Hp(Ep),'aux',6,8);D.lab(a2(Hp(Ep),[9*Math.sign(Hp(Ep)[0]-Hp(FB)[0]||1),0]),'f′','aux',{pos:Math.sign(Hp(Ep)[0]-Hp(FB)[0]||1)>0?'e':'w'});if(!fr.tie){D.seg(Hp(Ep),F(Ep),'link');D.pt(Hp(Ep),'E′','aux');D.pt(F(Ep),'E″','aux');}D.line(F(FB),F(Ep),'aux',4,8);D.lab(lp2(F(FB),F(Ep),1.1),'f″','aux');
D.at(2);D.line(Hp(Sv),K1,'aux',8,10);D.lab(a2(K1,m2(u2(s2(K1,Hp(Sv))),10)),'n′','aux',{pos:'auto'});{const q=X2(Hp(Sv),n1,Hp(HA),s2(Hp(Dp),Hp(HA)));D.seg(Hp(HA),q,'aux');D.seg(q,Hp(Sv),'aux');D.sq(q,Hp(Sv),Hp(HA),'aux');}
D.line(F(Sv),K2,'aux',8,12);D.lab(a2(K2,m2(u2(s2(K2,F(Sv))),12)),'n″','aux',{pos:'auto'});{const q=X2(F(Sv),n2,F(FB),s2(F(Ep),F(FB)));D.seg(F(FB),q,'aux');D.seg(q,F(Sv),'aux');D.sq(q,F(Sv),F(FB),'aux');}
D.at(3);D.lab(a2(F(Sv),m2(u2(s2(F(Sv),K2)),8)),'β″ ≡ n″','aux',{pos:'auto'});
D.at(4);[h1,h2].forEach((h,i)=>{D.pt(F(h.X),(i+1)+'″','aux');D.seg(F(h.X),Hp(h.X),'link');D.pt(Hp(h.X),(i+1)+'′','aux',i?{}:{pos:'n'});});D.seg(Hp(h1.X),Hp(h2.X),'aux');
D.at(5);D.pt(K1,'K′','res',{pos:'e'});D.seg(K1,K2,'link');D.pt(K2,'K″','res');
D.at(6);D.seg(Hp(Sv),K1,'hidr');D.seg(F(Sv),K2,'hidr');
const ok=ds(K1,Hp(Hft))<0.05&&ds(K2,F(Hft))<0.05,E1=h1.p+h1.q,E2=h2.p+h2.q;
return{id:'k',n:'1*',sh:'Проверка H',t:'Проверка: H — точка пересечения прямой и плоскости',m:'без новых плоскостей',D,ok,
cond:'Найти основание высоты H как точку пересечения перпендикуляра n из S с плоскостью основания ABC. Сверить с задачей 1.',
A:['Из S проводим перпендикуляр n к плоскости ABC.','Заключаем прямую n во вспомогательную фронтально-проецирующую плоскость β.','Строим линию пересечения 12 плоскости β с плоскостью ABC.','Находим точку пересечения K линии 12 и прямой n.','Определяем видимость участков прямой.'],
Bs:['n ∋ S,  n ⟂ α(△ABC)','n ⊂ β,  β ⟂ π₂','12 = β ∩ α(△ABC)','K = 12 ∩ n'],
steps:[
{t:'Горизонталь h и фронталь f',v:`h′ = ${hP}′${hD}′ (как в задаче 1);  f′ ∥ x₁₂, ${fP}′ ∈ f′${fr.tie?'':`, E′ = f′ ∩ ${fr.Q}′${fr.R}′`};  f″ = ${fP}″${fE}″`,
s:fr.tie?`y_${fP} = y_${fr.Q}: ребро ${fP}${fr.Q} само фронталь.`:`Фронталь — через ${fP} (средняя по глубине, y = ${pz(FB[1])}): на π₁ f′ ∥ оси до ${fr.Q}′${fr.R}′, E″ — линией связи на ${fr.Q}″${fr.R}″.`},
{t:'Перпендикуляр n из S',v:'n′ ∋ S′, n′ ⟂ h′;   n″ ∋ S″, n″ ⟂ f″',
s:'Прямая ⟂ плоскости, если она ⟂ её горизонтали и фронтали. На π₁ прямой угол с h не искажается, на π₂ — с f.'},
{t:'Вспомогательная плоскость β',v:'n ⊂ β,  β ⟂ π₂  ⇒  β″ ≡ n″',
s:'Фронтально-проецирующая плоскость на π₂ — прямая. Проводим её прямо по n″: всё, что лежит в β, на π₂ — на этой прямой.'},
{t:'Линия пересечения 12',v:`1″ = β″ ∩ ${E1[0]}″${E1[1]}″, 1′ ∈ ${E1[0]}′${E1[1]}′;   2″ = β″ ∩ ${E2[0]}″${E2[1]}″, 2′ ∈ ${E2[0]}′${E2[1]}′`,
s:'На π₂ точки 1″ и 2″ видны сразу — где β″ режет стороны. На π₁ — по линиям связи на тех же сторонах.'},
{t:'Точка K',v:'K′ = 1′2′ ∩ n′;   K″ ∈ n″ (линия связи)',
s:'K лежит и на n, и на линии 12 — значит, и в плоскости ABC.'},
{t:'Видимость и сверка',v:'SK — внутри пирамиды ⇒ штрих;   K ≡ H ✓',
s:'Отрезок SK идёт внутри тела — его закрывают грани, на обеих проекциях он штриховой. K′ и K″ совпали с H′ и H″ из задачи 1 — два способа дали одну точку.'}],
ans:'K ≡ H: H′ и H″ совпали с найденными заменой плоскостей',
err:['На π₂ строят прямой угол с горизонталью — а сохраняется он только с фронталью: n″ ⟂ f″.','β берут не проецирующей — тогда линию 12 не построить по линиям связи.']};})());
T.push((()=>{const D=Dw();given(D);
const a=Hp(A),b=Hp(B),e=u2(s2(b,a));let n=pp(e);if(dt(s2(Hp(C),a),n)<0)n=m2(n,-1);
const s0=Math.max(...['A','B','C','S'].map(k=>dt(s2(Hp(P3[k]),a),n)))+12,O4=a2(a,m2(n,s0));
const img4=P=>a2(ft(Hp(P),O4,e),m2(n,P[2])),dist14=P=>dt(s2(O4,Hp(P)),n);
const Q4={};['A','B','C','S'].forEach(k=>Q4[k]=img4(P3[k]));
const tt=['A','B','C','S'].flatMap(k=>[dt(s2(Hp(P3[k]),O4),e),dt(s2(Q4[k],O4),e)]),t0=Math.min(...tt)-12,t1=Math.max(...tt)+10;
const n5=u2(s2(Q4.B,Q4.A)),e5=pp(n5),O5=a2(Q4.A,m2(n5,Math.max(...['A','B','C','S'].map(k=>dt(s2(Q4[k],Q4.A),n5)))+12));
const img5=P=>a2(ft(Q4[Object.keys(P3).find(k=>P3[k]===P)],O5,e5),m2(n5,dist14(P)));
const Q5={};['A','B','C','S'].forEach(k=>Q5[k]=img5(P3[k]));
const dih=ang2(Q5.A,Q5.C,Q5.S);
D.at(1);D.seg(a2(O4,m2(e,t0)),a2(O4,m2(e,t1)),'ax2');D.lab(a2(O4,m2(e,t0)),'x_{14}','ax2',{pos:'auto'});
D.lab(a2(a2(O4,m2(e,t0+8)),m2(n,-5)),'π_1','pl',{pos:'c'});D.lab(a2(a2(O4,m2(e,t0+8)),m2(n,5)),'π_4','pl4',{pos:'c'});D.lab(lp2(a,b,.5),'∥','ax2',{pos:'auto'});
D.at(2);['A','B','C','S'].forEach((k,i)=>{D.seg(Hp(P3[k]),Q4[k],'link');D.pt(Q4[k],k+'_4','v4');});
[['A','B'],['A','C'],['B','C'],['S','A'],['S','B'],['S','C']].forEach(([p,q])=>D.seg(Q4[p],Q4[q],p+q==='AB'?'res':'v4'));
D.tick(F(A),[F(A)[0],0],1,'tk',{till:2});D.tick(ft(a,O4,e),Q4.A,1,'tk',{till:2});D.tick(F(B),[F(B)[0],0],2,'tk',{till:2});D.tick(ft(b,O4,e),Q4.B,2,'tk',{till:2});
D.lab(lp2(Q4.A,Q4.B,.5),'|AB| = '+fm(l3(s3(A,B))),'res',{pos:'auto'});
D.at(3);D.seg(a2(O5,m2(e5,-6)),a2(O5,m2(e5,Math.max(...['A','B','C','S'].map(k=>dt(s2(Q4[k],O5),e5)))+10)),'ax2');D.lab(a2(O5,m2(e5,-6)),'x_{45}','ax3',{pos:'auto'});
D.seg(Q4.B,a2(ft(Q4.B,O5,e5),m2(n5,4)),'thin');D.sq(ft(Q4.B,O5,e5),a2(ft(Q4.B,O5,e5),e5),Q4.A,'ax2');
{const t5=Math.max(...['A','B','C','S'].map(k=>dt(s2(Q4[k],O5),e5)))+6;D.lab(a2(a2(O5,m2(e5,t5)),m2(n5,-5)),'π_4','pl4',{pos:'c'});D.lab(a2(a2(O5,m2(e5,t5)),m2(n5,5)),'π_5','pl4',{pos:'c'});}
D.at(4);['A','C','S'].forEach(k=>{D.seg(Q4[k],Q5[k],'link');});D.pt(Q5.A,'A_5≡B_5','v5');D.pt(Q5.C,'C_5','v5');D.pt(Q5.S,'S_5','v5');
D.seg(Q5.A,Q5.C,'v5');D.seg(Q5.A,Q5.S,'v5');D.seg(Q5.S,Q5.C,'v5',{thin:1});
D.tick(Hp(C),ft(Hp(C),O4,e),1,'tk',{till:4});D.tick(ft(Q4.C,O5,e5),Q5.C,1,'tk',{till:4});D.tick(Hp(Sv),ft(Hp(Sv),O4,e),2,'tk',{till:4});D.tick(ft(Q4.S,O5,e5),Q5.S,2,'tk',{till:4});
D.at(5);D.ang(Q5.A,Q5.C,Q5.S,14,'φ = '+fm(dih)+'°','res');
return{id:'dih',n:2,sh:'Угол граней',t:'Угол между гранью SAB и основанием',m:'замена плоскостей — дважды',D,ok:(()=>{const ab=u3(s3(B,A)),pr=X=>{const w=s3(X,A);return u3(s3(w,m3(ab,d3(w,ab))));};return Math.abs(dih-Math.acos(d3(pr(C),pr(Sv)))*DEG)<0.05;})(),
cond:'Определить угол между гранью SAB и основанием ABC способом замены плоскостей проекций.',
A:['Общее ребро граней — AB. Делаем его прямой уровня: π₄ ∥ AB.','Переносим точки на π₄ — AB в натуральную величину.','Делаем AB проецирующей: π₅ ⟂ AB.','На π₅ ребро — точка, обе грани — прямые. Угол между ними — искомый.'],
Bs:['π₄ ⟂ π₁,  π₄ ∥ AB  ⇒  |A₄B₄| = |AB|','π₅ ⟂ π₄,  π₅ ⟂ AB  ⇒  A₅ ≡ B₅','(SAB) ⟂ π₅,  (ABC) ⟂ π₅  ⇒  φ = ∠S₅A₅C₅'],
steps:[
{t:'Ось x₁₄ ∥ A′B′',v:'π₄ ⟂ π₁,  π₄ ∥ AB  ⇒  x₁₄ ∥ A′B′',
s:'Новая плоскость стоит вертикально (⟂ π₁) и параллельно ребру. На π₁ её ось — параллельно A′B′, в стороне от чертежа.'},
{t:'Все точки на π₄',v:'P′P₄ ⟂ x₁₄,  |P₄x₁₄| = |P″x₁₂| = z_P   (P = A, B, C, S)',
s:'Заменили π₂ — сохраняется z: берём с π₂, откладываем от x₁₄. Ребро AB на π₄ — в натуральную величину.'},
{t:'Ось x₄₅ ⟂ A₄B₄',v:'π₅ ⟂ π₄,  π₅ ⟂ AB  ⇒  x₄₅ ⟂ A₄B₄',
s:'Ребро — прямая уровня для π₄. Плоскость, перпендикулярная ему, увидит его точкой.'},
{t:'Все точки на π₅',v:'P₄P₅ ⟂ x₄₅,  |P₅x₄₅| = |P′x₁₄|;   A₅ ≡ B₅',
s:'Теперь заменяем π₁: сохраняется расстояние до π₄, а его видно на π₁ — от P′ до x₁₄. A и B на одном расстоянии — слились в точку.'},
{t:'Угол между гранями',v:`φ = ∠S₅A₅C₅ = ${fm(dih)}°`,
s:'Обе грани проходят через ребро-точку — они проецирующие, видны прямыми A₅S₅ и A₅C₅. Угол между ними — без искажения.'}],
ans:`φ = ${fm(dih)}°`,
err:['На π₅ откладывают z с π₂. При второй замене берут расстояние с той плоскости, которую заменяют, — с π₁ до x₁₄.','A₅ и B₅ не совпали — ошибка в x₄₅ (она ⟂ A₄B₄) или в отложенных расстояниях.']};})());
const rotH=(P,O0,u,zh)=>{const p=Hp(P),o=ft(p,O0,u),r1=ds(p,o),dz=P[2]-zh,R=Math.hypot(r1,dz),w=u2(s2(p,o));return{p,o,r1,dz,R,w,bar:a2(o,m2(w,R))};};
const rotF=(P,O0,u,yf)=>{const p=F(P),o=ft(p,O0,u),r1=ds(p,o),dy=P[1]-yf,R=Math.hypot(r1,dy),w=u2(s2(p,o));return{p,o,r1,dy,R,w,bar:a2(o,m2(w,R))};};
const n3B=fP,n3A=fr.tie?fr.R:fr.Q,n3C=fr.tie?fr.Q:fr.R,RN={A:n3A,B:n3B,C:n3C};
const relab=str=>typeof str!=='string'?str:str.replace(/SABC/g,'\u0002').replace(/ABC/g,'\u0001').replace(/[ABC]/g,ch=>RN[ch]).replace(/\u0001/g,'ABC').replace(/\u0002/g,'SABC');
const nrmB=nrm,al1=Math.acos(Math.abs(nrmB[2]))*DEG,al2=Math.acos(Math.abs(nrmB[1]))*DEG;
T.push(((A,B,C)=>{const D=Dw();given(D,true,{only:['A','B','C']});const g0=D.it.length;
const b=F(B),e=F(Ep),u=u2(s2(e,b)),yf=B[1];
const rA=rotF(A,b,u,yf),Ab=rA.bar,ctr=ft(F(C),b,u);
const Cb=fr.tie?F(C):X2(Ab,s2(e,Ab),F(C),s2(F(C),ctr)),Astar=a2(rA.p,m2(u,-rA.dy));
const bH=p=>[p[0],yf];
const mBA=lp2(b,Ab,.5),mBC=lp2(b,Cb,.5),Mb=X2(mBA,pp(s2(Ab,b)),mBC,pp(s2(Cb,b))),Rc=ds(Mb,b);
const Nb=X2(b,s2(Mb,b),Ab,s2(Cb,Ab)),Nf=X2(Nb,pp(u),F(A),s2(F(C),F(A))),tN=(Nf[0]-F(A)[0])/(F(C)[0]-F(A)[0]),N3=lp3(A,C,tN);
const Mf=X2(b,s2(Nf,b),Mb,pp(u)),tM=ds(Mf,b)/ds(Nf,b),M3=lp3(B,N3,tM);
const okM=Math.abs(l3(s3(M3,A))-l3(s3(M3,B)))<0.05&&Math.abs(l3(s3(M3,A))-l3(s3(M3,C)))<0.05&&Math.abs(d3(s3(M3,A),nrm))<0.05;
const okC=Math.abs(ds(Cb,ctr)-Math.hypot(ds(F(C),ctr),C[1]-yf))<0.05;
const xl=Math.min(Ab[0],Cb[0],Hp(Ep)[0])-8;
D.at(1);D.line(Hp(B),[xl,yf],'rot',6,0);D.lab([xl,yf],'f′ ≡ i′','rot',{pos:'w'});D.seg(Hp(Ep),F(Ep),'link');D.pt(Hp(Ep),'E′','aux');D.pt(e,'E″','aux');
D.line(b,e,'rot',6,40);D.lab(a2(e,m2(u,40)),'f″ ≡ i″','rot',{pos:'auto'});
D.at(2);D.seg(b,a2(rA.o,m2(u2(s2(rA.o,b)),5)),'rot');D.line(rA.o,ds(rA.o,Ab)>ds(rA.o,rA.p)?Ab:rA.p,'tr',0,6);if(ds(rA.o,rA.p)>4)D.sq(rA.o,rA.p,b,'aux');D.pt(rA.o,'O_A″','aux',{pos:'auto'});
D.at(3);D.seg(rA.p,Astar,'aux');if(ds(rA.o,rA.p)>4)D.sq(rA.p,Astar,rA.o,'aux');D.lab(lp2(rA.p,Astar,.5),'Δy = '+fm(Math.abs(rA.dy)),'aux',{pos:'auto',sm:1});D.seg(rA.o,Astar,'thin');D.lab(lp2(rA.o,Astar,.55),'R_A','thin',{pos:'auto'});
D.at(4);D.arc(rA.o,rA.R,Astar,Ab,'thin');D.line(rA.p,Ab,'tr',0,0);D.pt(Ab,'~A″','bar');D.seg(bH(Ab),Ab,'link');D.pt(bH(Ab),'~A′','bar',{pos:'s'});
D.at(5);if(!fr.tie){D.seg(b,a2(ctr,m2(u2(s2(ctr,b)),5)),'rot');D.span([ctr,F(C),Cb],'tr');if(ds(ctr,F(C))>4)D.sq(ctr,F(C),b,'aux');}D.line(Ab,e,'bar',0,ds(e,Cb)+4);D.pt(Cb,'~C″','bar');D.seg(bH(Cb),Cb,'link');D.pt(bH(Cb),'~C′','bar',{pos:'s'});
D.at(6);D.poly([b,Ab,Cb],'fill');D.seg(b,Ab,'bar');D.seg(Ab,Cb,'bar');D.seg(Cb,b,'bar');D.lab(lp2(b,Ab,.5),fm(l3(s3(A,B))),'bar',{pos:'auto',sm:1});D.lab(lp2(b,Cb,.5),fm(l3(s3(B,C))),'bar',{pos:'auto',sm:1});D.lab(lp2(Cb,Ab,.5),fm(l3(s3(C,A))),'bar',{pos:'auto',sm:1});
D.at(7);const pb=(m,dir)=>{const w=u2(pp(dir)),sg=dt(s2(Mb,m),w)>0?1:-1;D.line(a2(m,m2(w,-6*sg)),a2(m,m2(w,(ds(Mb,m)+8)*sg)),'thin2',0,0);D.sq(m,a2(m,m2(w,10*sg)),a2(m,u2(dir)),'aux');};
pb(mBA,s2(Ab,b));pb(mBC,s2(Cb,b));D.tick(b,mBA,1,'tk');D.tick(mBA,Ab,1,'tk');D.tick(b,mBC,2,'tk');D.tick(mBC,Cb,2,'tk');D.circ(Mb,Rc,'circ');D.pt(Mb,'~M″','res');
D.at(8);D.line(b,Nb,'aux',0,4);D.pt(Nb,'~N″','bar');
D.at(9);D.span([ft(Nb,b,u),Nb,Nf],'tr');D.pt(Nf,'N″','aux');
D.at(10);D.seg(Nf,Hp(N3),'link');D.pt(Hp(N3),'N′','aux');
D.at(11);D.span([ft(Mb,b,u),Mb,Mf],'tr');D.seg(b,Nf,'aux');D.pt(Mf,'M″','res');
D.at(12);D.seg(Hp(B),Hp(N3),'aux');D.seg(Mf,Hp(M3),'link');D.pt(Hp(M3),'M′','res');
const R={id:'nv',n:3,sh:'Истинный вид',t:'Истинный вид основания ABC и центр окружности',m:'вращение вокруг фронтали',D,ok:okM&&okC,
cond:'Определить истинный вид основания ABC способом вращения вокруг прямой уровня. В истинном виде найти центр M описанной окружности и вернуть его на π₁ и π₂.',
A:['Ось вращения i — фронталь f = BE основания. B и E на оси — стоят на месте.','Каждая точка движется по окружности в плоскости ⟂ f; на π₂ — по прямой ⟂ f″ (след).','Натуральный радиус — гипотенуза: катеты — проекция радиуса на π₂ и Δy.','Поворачиваем A, затем C — через неподвижную E.','△ĀBC̄ — истинный вид. В нём строим центр M̄.','<b>Обратный поворот:</b> M̄ возвращаем через прямую, проходящую через неподвижную точку оси.'],
Bs:['i ≡ f ⊂ (ABC),  f ∥ π₂','поворот вокруг i до (ABC) ∥ π₂  ⇒  △ĀBC̄ — натуральная величина','B ∈ i, E ∈ i  ⇒  B̄ ≡ B,  Ē ≡ E','прямая через точку оси после поворота проходит через неё же'],
steps:[
{t:'Ось вращения i ≡ f = BE',v:'f′ ∥ x₁₂, B′ ∈ f′;  E′ = f′ ∩ A′C′;  E″ ∈ A″C″;  f″ = B″E″ ≡ i″',
s:`Фронталь через B — она средняя по глубине (y = ${pz(B[1])}). Основание наклонено к π₂ на ${pz(al2)}°, к π₁ — на ${pz(al1)}°. ${al2>al1?'Вокруг f точки сдвигаются заметнее — обратный поворот хорошо виден.':'Вокруг h было бы так же: порядок действий одинаковый.'}`},
{t:'След плоскости вращения A',v:'A″O_A″ ⟂ f″,  O_A″ ∈ f″ — центр окружности',
s:'A движется в плоскости ⟂ f. Она фронтально-проецирующая — на π₂ это прямая через A″ ⟂ f″. Центр O_A — на оси.'},
{t:'Натуральный радиус R_A',v:`R_A = √(|O_A″A″|² + Δy²),  Δy = y_f − y_A = ${fm(Math.abs(rA.dy))}`,
s:'Радиус O_A A — отрезок общего положения. Прямоугольный треугольник: катет |O_A″A″|, второй катет Δy (разность глубин) под прямым углом в A″. Гипотенуза — натуральный радиус.'},
{t:'Ā — A после поворота',v:'|O_A″Ā″| = R_A (дуга на след);  Ā′ ∈ f′',
s:'Дугой R_A из O_A″ — на след. После поворота плоскость ∥ π₂, все её точки на глубине оси: Ā′ — на f′.'},
{t:'C̄ — через неподвижную E',v:'E ∈ AC, E ∈ i ⇒ Ē ≡ E;   C̄″ = (Ā″E″) ∩ (C″ … ⟂ f″)',
s:'Радиус C считать не надо: C лежит на прямой AE, а E не двигается. Значит, C̄ — на прямой ĀE, и на своём следе ⟂ f″.'},
{t:'Истинный вид △ABC',v:`△Ā″B″C̄″:  |AB| = ${fm(l3(s3(A,B)))},  |BC| = ${fm(l3(s3(B,C)))},  |CA| = ${fm(l3(s3(C,A)))} мм`,
s:'Плоскость ∥ π₂ — треугольник на π₂ без искажений. На π₁ он — отрезок на f′.'},
{t:'Центр M̄ в истинном виде',v:'M̄″ = (серединный ⟂ к B″Ā″) ∩ (серединный ⟂ к B″C̄″)',
s:'Центр описанной окружности — пересечение серединных перпендикуляров. Строить их можно только в натуральной величине: на π₁, π₂ середины и прямые углы искажены.'},
{t:'Прямая через неподвижную точку',back:1,v:'N̄″ = B″M̄″ ∩ Ā″C̄″',
s:'Сразу вернуть M̄ нельзя: на своём следе она может быть где угодно. Берём прямую через M̄ и точку оси B — она пересекает сторону ĀC̄ в N̄. Прямая BN и после обратного поворота пройдёт через B.'},
{t:'N″ — N на исходном месте',back:1,v:'N̄″N″ ⟂ f″,  N″ ∈ A″C″',
s:'N̄ возвращается по своему следу ⟂ f″ до стороны A″C″ — ведь N лежит на AC.'},
{t:'N′ на π₁',back:1,v:'N″N′ ⟂ x₁₂,  N′ ∈ A′C′',
s:'Точка на ребре — на проекции ребра: линия связи вниз до A′C′.'},
{t:'M″ — на прямой B″N″',back:1,v:'M″ = B″N″ ∩ (M̄″ … ⟂ f″)',
s:'M лежит на прямой BN — она проходит через неподвижную B и уже возвращённую N. Сама M идёт по своему следу ⟂ f″. Пересечение — M″.'},
{t:'M′ — на прямой B′N′',back:1,v:'M″M′ ⟂ x₁₂,  M′ ∈ B′N′',
s:'Линия связи вниз до B′N′. Готово: центр окружности на обеих проекциях. Проверка — |MA| = |MB| = |MC| = R.'}],
ans:`|AB| = ${fm(l3(s3(A,B)))}, |BC| = ${fm(l3(s3(B,C)))}, |CA| = ${fm(l3(s3(C,A)))} мм;  R = ${fm(Rc)} мм`,
back:['Точка возвращается по своему следу ⟂ оси (на π₂ — прямая ⟂ f″).','Где именно на следе — даёт прямая через неподвижную точку оси (или через уже возвращённую точку): она до и после поворота проходит через ту же точку.','На другую проекцию — линией связи на соответствующую прямую.'],
err:['Откладывают на следе проекцию радиуса |O″A″| вместо натурального R.','Возвращают M̄ «на глаз» по следу, без прямой через точку оси.','Строят серединные перпендикуляры на π₂ — до поворота, в искажённом треугольнике.']};
const z2=[b,Ab,Cb,F(A),F(C),Astar,rA.o];[1,2,3,4,5,6,7,8,10].forEach(i=>R.steps[i].f=z2);
if(fr.tie){R.steps[0]={t:'Ось вращения i ≡ f = BC',v:'B″C″ … ; y_B = y_C ⇒ BC ∥ π₂ — это фронталь, i ≡ BC',s:'Две вершины на одной глубине — ребро BC само фронталь. B и C на оси — стоят.'};
R.steps[4]={t:'C на оси — стоит',v:'C ∈ i ⇒ C̄ ≡ C',s:'Третья вершина лежит на оси вращения и не двигается.'};}
const srt=x=>typeof x!=='string'?x:x.replace(/\|([ABC])([ABC])\|/g,(m,p,q)=>'|'+[p,q].sort().join('')+'|');
['t','cond','ans'].forEach(k=>R[k]=srt(relab(R[k])));['A','Bs','back','err'].forEach(k=>R[k]=(R[k]||[]).map(relab));R.steps=R.steps.map(x=>Object.assign({},x,{t:relab(x.t),v:relab(x.v),s:relab(x.s)}));
D.it.slice(g0).forEach(o=>{if(o.l)o.l=relab(o.l);});
return R;})(V3[n3A],V3[n3B],V3[n3C]));
T.push((()=>{const D=Dw();given(D,true,{ctx:['SB','SC','AB','BC','CA']});
const{n1,n2}=nLine(),zh=A[2];
const T2=X2(F(Sv),n2,[0,-zh],[1,0]),T1=X2([T2[0],-200],[0,1],Hp(Sv),n1),a=Hp(A),u=u2(s2(T1,a));
const T3=[-T1[0],T1[1],zh];
const rS=rotH(Sv,a,u,zh),Sb=rS.bar,Sstar=a2(rS.p,m2(u,-rS.dz));
const psi0=ang2(Sb,a,T1),psi=Math.min(psi0,180-psi0),phi=90-psi,phiT=Math.asin(Hh/l3(s3(Sv,A)))*DEG;
D.at(1);D.line(F(HA),F(Dp),'aux',6,8);D.lab(a2(F(Dp),[9*Math.sign(F(Dp)[0]-F(HA)[0]||1),0]),'h″','aux',{pos:Math.sign(F(Dp)[0]-F(HA)[0]||1)>0?'e':'w'});if(!hz.tie){D.seg(F(Dp),Hp(Dp),'link');D.pt(F(Dp),'D″','aux');D.pt(Hp(Dp),'D′','aux');}D.line(Hp(HA),Hp(Dp),'aux',4,8);D.lab(lp2(Hp(HA),Hp(Dp),1.12),'h′','aux');
D.line(Hp(FB),Hp(Ep),'aux',6,8);D.lab(a2(Hp(Ep),[9*Math.sign(Hp(Ep)[0]-Hp(FB)[0]||1),0]),'f′','aux',{pos:Math.sign(Hp(Ep)[0]-Hp(FB)[0]||1)>0?'e':'w'});if(!fr.tie){D.seg(Hp(Ep),F(Ep),'link');D.pt(Hp(Ep),'E′','aux');D.pt(F(Ep),'E″','aux');}D.line(F(FB),F(Ep),'aux',4,8);D.lab(lp2(F(FB),F(Ep),1.1),'f″','aux');
D.at(2);D.line(Hp(Sv),T1,'aux',10,12);D.lab(a2(T1,m2(u2(s2(T1,Hp(Sv))),12)),'n′','aux',{pos:'auto'});{const q=X2(Hp(Sv),n1,Hp(HA),s2(Hp(Dp),Hp(HA)));D.seg(Hp(HA),q,'aux');D.seg(q,Hp(Sv),'aux');D.sq(q,Hp(Sv),Hp(HA),'aux');}
D.line(F(Sv),T2,'aux',8,10);D.lab(a2(F(Sv),m2(u2(s2(F(Sv),T2)),8)),'n″','aux',{pos:'auto'});{const q=X2(F(Sv),n2,F(FB),s2(F(Ep),F(FB)));D.seg(F(FB),q,'aux');D.seg(q,F(Sv),'aux');D.sq(q,F(Sv),F(FB),'aux');}
D.at(3);D.line(F(A),T2,'thin',0,6);D.pt(T2,'T″','aux');D.seg(T2,T1,'link');D.pt(T1,'T′','aux');
D.at(4);D.line(a,T1,'rot',8,22);D.lab(lp2(a,T1,1.2),'i′','rot',{pos:'auto'});D.seg(F(A),T2,'rot');
D.at(5);D.span([rS.o,rS.p,Sb],'tr');D.seg(a,a2(rS.o,m2(u2(s2(rS.o,a)),5)),'rot');D.sq(rS.o,rS.p,a,'aux');D.pt(rS.o,'O_S′','aux',{pos:'auto'});D.seg(rS.p,Sstar,'aux');D.sq(rS.p,Sstar,rS.o,'aux');D.lab(lp2(rS.p,Sstar,.5),'Δz = '+fm(rS.dz),'aux',{pos:'auto',sm:1});D.seg(rS.o,Sstar,'thin');D.lab(lp2(rS.o,Sstar,.55),'R_S','thin',{pos:'auto'});
D.at(6);D.arc(rS.o,rS.R,Sstar,Sb,'thin');D.pt(Sb,'~S′','bar');D.poly([a,Sb,T1],'fill');D.seg(Sb,a,'bar');D.seg(Sb,T1,'bar');
D.at(7);D.ang(Sb,a,psi0>90?a2(Sb,s2(Sb,T1)):T1,16,'ψ = '+fm(psi)+'°','res');
const R={id:'phi',n:4,sh:'Угол SA',t:'Угол ребра SA с основанием',m:'вращение вокруг горизонтали',D,ok:Math.abs(phi-phiT)<0.05,
cond:'Определить угол между ребром SA и основанием ABC способом вращения вокруг прямой уровня.',
A:['Угол прямой с плоскостью: φ = 90° − ψ, где ψ — угол между прямой и перпендикуляром n к плоскости.','Из S проводим n ⟂ (ABC): n′ ⟂ h′, n″ ⟂ f″.','На n берём точку T на высоте A — тогда AT горизонталь плоскости (S, A, T).','Вращаем S вокруг AT до положения ∥ π₁ — △AST в натуральную величину.','Измеряем ψ = ∠AS̄T, φ = 90° − ψ.'],
Bs:['n ⟂ (ABC)  ⇒  φ = 90° − ∠(SA, n)','T ∈ n,  z_T = z_A  ⇒  AT ∥ π₁ — ось вращения i','поворот вокруг i  ⇒  △AS̄T ∥ π₁  ⇒  ψ = ∠AS̄T без искажения'],
steps:[
{t:'Горизонталь h и фронталь f основания',v:`h′ = ${hP}′${hD}′ (как в задаче 1);  f′ ∥ x₁₂, ${fP}′ ∈ f′${fr.tie?'':`, E′ = f′ ∩ ${fr.Q}′${fr.R}′`};  f″ = ${fP}″${fE}″`,
s:'Они нужны, чтобы провести перпендикуляр к плоскости: на π₁ прямой угол виден с h, на π₂ — с f.'},
{t:'Перпендикуляр n из S',v:'n′ ∋ S′, n′ ⟂ h′;   n″ ∋ S″, n″ ⟂ f″',
s:'Не ищем, где n пересекает основание: для угла достаточно направления n.'},
{t:'Точка T на высоте A',v:`T″ = n″ ∩ (z = z_A = ${pz(A[2])});   T′ ∈ n′`,
s:'Проводим на π₂ уровень A (прямая ∥ x₁₂ через A″) до n″ — это T″. T′ — линией связи на n′.'},
{t:'Ось вращения i = AT',v:'A″T″ ∥ x₁₂  ⇒  AT ∥ π₁ — горизонталь плоскости (S, A, T)',
s:'A и T на оси — останутся на месте. Вращаем одну точку S.'},
{t:'Натуральный радиус S',v:`S′O_S′ ⟂ A′T′;   R_S = √(|O_S′S′|² + Δz²),  Δz = z_S − z_A = ${fm(rS.dz)}`,
s:'След плоскости вращения S — прямая через S′ ⟂ i′. Радиус — гипотенуза: катет |O_S′S′| и катет Δz.'},
{t:'S̄ после поворота',v:'|O_S′S̄′| = R_S;   △A′S̄′T′ — натуральная величина',
s:'Дугой R_S — на след. Треугольник AS̄T лежит ∥ π₁ — его углы видны без искажения.'},
{t:'Угол ψ и ответ',v:`ψ = ∠A′S̄′T′ = ${fm(psi)}°;   φ = 90° − ψ = ${fm(phi)}°`,
s:'ψ — угол при S̄ между S̄A и S̄T (это n). Угол с плоскостью дополняет его до 90°.'}],
ans:`φ = 90° − ${fm(psi)}° = ${fm(phi)}°`,
err:['Измеряют угол при A или при T — нужен угол при S̄ между S̄A и S̄T.','Забывают «90° −»: ψ — угол с перпендикуляром, а не с плоскостью.','На π₂ строят прямой угол с горизонталью — а сохраняется он только с фронталью: n″ ⟂ f″.']};const zS=[rS.o,rS.p,Sstar,Sb,a,T1];[4,5].forEach(i=>R.steps[i].f=zS);R.steps[6].f=[a,Sb,T1,rS.p];return R;})());
return T;
};
const ROT=(function(){
const{s3,a3,m3,d3,c3,l3,u3,lp3,s2,a2,m2,dt,l2,u2,pp,ds,lp2,ft,X2,DEG,fm,F,Hp,Dw,escH,mk,render}=EPX;
const PAL={main:['#111827',2.5],thin:['#374151',1.05],aux:['#374151',1.05],tr:['#4b5563',1],link:['#a9b6c8',.85],rot:['#111827',1.5],
bar:['#1d4ed8',2.5],bth:['#1d4ed8',1.1],res:['#dc2626',2.7],dim:['#374151',1],tk:['#111827',1.3],circ:['#6b7280',1],ax:['#111827',1.3],ctx:['#9ca3af',1.1],fill:['none',0]};
const LPAL={main:'#111827',thin:'#111827',aux:'#111827',tr:'#111827',rot:'#111827',dim:'#374151',bar:'#1d4ed8',bth:'#1d4ed8',res:'#dc2626',ax:'#111827'};
const FILL='rgba(29,78,216,.07)';
const rotAxis=(P,O,k,phi)=>{const r=s3(P,O),c=Math.cos(phi),s=Math.sin(phi);return a3(O,a3(a3(m3(r,c),m3(c3(k,r),s)),m3(k,d3(k,r)*(1-c))));};
const nrm=(A,B,C)=>u3(c3(s3(B,A),s3(C,A)));
const ang3=(u,v)=>Math.acos(Math.max(-1,Math.min(1,d3(u3(u),u3(v)))))*DEG;
const lnD=(P,A,d)=>l3(c3(s3(P,A),u3(d)));
const near=(a,b,e)=>Math.abs(a-b)<(e||.05);
function Dx(ax){const D=Dw();D.at(0);D.axes(ax[0],ax[1],ax[2],ax[3]);return D;}
const link=(D,P)=>D.seg(F(P),Hp(P),'link');
const both=(D,P,Q,c,o)=>{D.seg(F(P),F(Q),c,o);D.seg(Hp(P),Hp(Q),c,o);};
const pts=(D,P,n,c,o,o2)=>{D.pt(F(P),n+'″',c,o);D.pt(Hp(P),n+'′',c,o2||o);};
function LV(H0,H1,n,side){const k=u3(s3(H1,H0)),kn=c3(k,n),phi=Math.atan2(kn[2],n[2]),th=side?phi-Math.PI*Math.sign(phi||1):phi;
const rot=X=>rotAxis(X,H0,k,th),a=Hp(H0),ud=u2(s2(Hp(H1),a)),zh=H0[2];
const info=X=>{const p=Hp(X),o=ft(p,a,ud),r1=ds(p,o),dz=X[2]-zh,R=Math.hypot(r1,dz),b=Hp(rot(X));
return{p,o,r1,dz,R,b,ok:near(ds(o,b),R)&&Math.abs(dt(s2(b,o),ud))<.05&&near(rot(X)[2],zh)};};
return{k,th,rot,a,ud,zh,info};}
function radius(D,L,X,nm,st,o){o=o||{};const I=L.info(X),sg=o.sg||1,X0=a2(I.p,m2(L.ud,sg*Math.abs(I.dz)));
const td=u2(s2(I.b,I.o)),e0=a2(I.p,m2(u2(s2(I.p,I.o)),5)),e1=a2(I.b,m2(td,5));
D.at(st);D.seg(L.a,a2(I.o,m2(u2(s2(I.o,L.a)),6)),'rot');D.seg(I.o,e0,'tr');D.seg(I.o,e1,'tr');D.sq(I.o,I.p,a2(I.o,L.ud),'thin');D.pt(I.o,'O′','thin',{pos:o.opos||'auto'});
D.at(st+1);const xd=F(X)[0]+(o.dx||-9);const sx=Math.sign(o.dx||-9);D.seg(F(X),[xd+2*sx,F(X)[1]],'thin');D.seg([F(X)[0],-L.zh],[xd+2*sx,-L.zh],'thin');D.dim([xd,-X[2]],[xd,-L.zh],'Δz','dim',{pos:o.dzpos||'auto'});
D.seg(I.p,X0,'thin');D.sq(I.p,X0,I.o,'thin');D.tick(I.p,X0,2);D.tick([xd,-X[2]],lp2([xd,-X[2]],[xd,-L.zh],.45),2);D.seg(I.o,X0,'thin');D.lab(lp2(I.o,X0,.55),'R','thin',{pos:o.rpos||'auto'});
D.at(st+2);D.arc(I.o,I.R,X0,I.b,'thin');D.pt(I.b,'~'+nm+'′','bar',{pos:o.bpos||'auto'});
return I;}
const nick=(D,c,r,t,cl)=>{const a=Math.atan2(t[1]-c[1],t[0]-c[0]),w=Math.min(.35,9/r);D.arc(c,r,a2(c,[r*Math.cos(a-w),r*Math.sin(a-w)]),a2(c,[r*Math.cos(a+w),r*Math.sin(a+w)]),cl||'tr');};
const T=[];
T.push((()=>{const A=[105,20,15],B=[70,50,50],C=[40,10,30],P={A,B,C};
const Dp=lp3(A,B,(C[2]-A[2])/(B[2]-A[2]));
const n=nrm(A,B,C),alpha=Math.acos(Math.abs(n[2]))*DEG;
const c=Hp(C),hd=s2(Hp(Dp),c),psi=Math.atan2(1,0)-Math.atan2(hd[1],hd[0]);
const R=X=>rotAxis(X,C,[0,0,-1],psi);
const rp=X=>{const v=s2(Hp(X),c),cs=Math.cos(psi),sn=Math.sin(psi);return a2(c,[v[0]*cs-v[1]*sn,v[0]*sn+v[1]*cs]);};
const Ab=[-rp(A)[0],rp(A)[1],A[2]],Bb=[-rp(B)[0],rp(B)[1],B[2]],Db=[-rp(Dp)[0],rp(Dp)[1],Dp[2]];
const D=Dx([-118,12,-64,84]);
['A','B','C'].forEach(k=>link(D,P[k]));both(D,A,B,'main');both(D,B,C,'main');both(D,C,A,'main');pts(D,A,'A');pts(D,B,'B');pts(D,C,'C','main',{till:5},{till:3});
D.at(1);D.line(F(C),F(Dp),'thin',6,10);D.lab(a2(F(Dp),[-12,0]),'h″','thin',{pos:'nw'});D.seg(F(Dp),Hp(Dp),'link');D.pt(F(Dp),'1″','thin',{pos:'n'});D.pt(Hp(Dp),'1′','thin');
D.line(c,Hp(Dp),'thin',4,8);D.lab(a2(Hp(Dp),m2(u2(hd),10)),'h′','thin',{pos:'auto'});
D.at(2);D.lab(c,'i′','thin',{pos:'se',dx:4});D.line([F(C)[0],-C[2]-18],[F(C)[0],0],'thin',0,0);D.lab([F(C)[0],-C[2]-18],'i″','thin',{pos:'n'});
D.at(3);D.arc(c,ds(c,Hp(Dp)),Hp(Dp),Hp(Db),'tr');D.seg(c,Hp(Db),'bth');D.pt(Hp(Db),'~1′','bar');
D.lab(a2(Hp(Db),[0,-12]),'~h′ ⟂ x_{12}','bar',{pos:'e'});D.ang(c,Hp(Dp),Hp(Db),7,'φ','bar');
D.at(4);D.arc(c,ds(c,Hp(A)),Hp(A),Hp(Ab),'tr');D.arc(c,ds(c,Hp(B)),Hp(B),Hp(Bb),'tr');D.tick(Hp(A),c,1);D.tick(c,Hp(Ab),1);D.tick(Hp(B),c,2);D.tick(c,Hp(Bb),2);
D.seg(Hp(Dp),Hp(A),'thin');D.seg(Hp(Dp),Hp(B),'thin');nick(D,Hp(Db),ds(Hp(Dp),Hp(A)),Hp(Ab));nick(D,Hp(Db),ds(Hp(Dp),Hp(B)),Hp(Bb));
D.tick(Hp(Dp),Hp(A),3);D.tick(Hp(Db),Hp(Ab),3,'tk',{});D.seg(Hp(Db),Hp(Ab),'thin');D.seg(Hp(Db),Hp(Bb),'thin');
D.seg(Hp(Ab),Hp(Bb),'bar');D.seg(Hp(Bb),c,'bar');D.seg(c,Hp(Ab),'bar');D.pt(Hp(Ab),'~A′','bar');D.pt(Hp(Bb),'~B′','bar');D.pt(c,'C′ ≡ ~C′','bar');
D.at(5);D.line(F(A),[-Ab[0],-A[2]],'tr',2,2);D.line(F(B),[-Bb[0],-B[2]],'tr',2,2);
D.seg(Hp(Ab),F(Ab),'link');D.seg(Hp(Bb),F(Bb),'link');D.pt(F(Ab),'~A″','bar');D.pt(F(Bb),'~B″','bar');
D.at(6);D.line(F(Ab),F(Bb),'res',6,6);D.pt(F(C),'C″ ≡ ~C″','bar');
{const xA=X2(F(Ab),s2(F(Bb),F(Ab)),[0,0],[1,0]);D.line(xA,F(Ab),'res',0,0);D.ang(xA,[xA[0]+(F(Bb)[0]>xA[0]?20:-20),0],F(Bb),11,'α','res');}
const okRot=near(l3(s3(Ab,Bb)),l3(s3(A,B)))&&near(l3(s3(Ab,C)),l3(s3(A,C)))&&near(l3(s3(Bb,C)),l3(s3(B,C)));
const fl=F(Ab),fb=F(Bb),fc=F(C),col=Math.abs((fb[0]-fl[0])*(fc[1]-fl[1])-(fb[1]-fl[1])*(fc[0]-fl[0]))<.05;
const aDraw=Math.atan2(Math.abs(fb[1]-fl[1]),Math.abs(fb[0]-fl[0]))*DEG;
return{id:'incl1',n:1,sh:'Угол наклона к π₁',t:'Угол наклона плоскости ABC к π₁',m:'Вращение вокруг проецирующей прямой i ⟂ π₁',D,ok:okRot&&col&&near(aDraw,alpha,.05),
cond:'Определить угол наклона плоскости, заданной треугольником ABC, к горизонтальной плоскости проекций. Применить способ вращения вокруг проецирующей прямой.',
idea:'Угол с π₁ виден на π₂, если плоскость стала фронтально-проецирующей (⟂ π₂). Для этого её горизонталь должна встать ⟂ π₂, то есть h̄′ ⟂ x₁₂. Крутим вокруг оси i ⟂ π₁ — высоты точек при этом не меняются.',
steps:[
{t:'Горизонталь плоскости',s:'h″ ∥ x₁₂ через C″, до стороны A″B″ — точка 1″. По линии связи 1′ на A′B′. h′ = C′1′.'},
{t:'Ось вращения i ⟂ π₁ через C',s:'i′ — точка C′, i″ — вертикаль через C″. C на оси — не двигается.'},
{t:'Поворачиваем h до h̄′ ⟂ x₁₂',s:'Дуга радиуса |C′1′| из C′ до вертикали: 1̄′. Угол φ = ∠1′C′1̄′ — угол поворота, он один для всех точек. Это и есть «до какого момента» — горизонталь стала фронтально-проецирующей.'},
{t:'Поворачиваем A и B на тот же угол φ',s:'Угол транспортиром не меряем. Треугольник C1A на π₁ поворачивается целиком, без искажений, — переносим его засечками: Ā′ — пересечение дуги из C′ радиусом |C′A′| (путь точки A) и засечки из 1̄′ радиусом |1′A′|. Так же B̄′: |C′B̄′| = |C′B′|, |1̄′B̄′| = |1′B′|. Получилось — значит, A и B повернулись ровно на φ.'},
{t:'Фронтальные проекции',s:'Высоты не меняются: Ā″ — на прямой ∥ x₁₂ через A″ и линии связи из Ā′. Так же B̄″.'},
{t:'Угол α',s:'Ā″, C″, B̄″ — на одной прямой: плоскость стала ⟂ π₂. Угол этой прямой с x₁₂ — искомый.'}],
ans:`α = ${fm(alpha)}°`,
err:['Крутят без цели. Цель одна: h̄′ ⟂ x₁₂ (для угла с π₂ — f̄″ ⟂ x₁₂).','На π₂ ведут точки не по прямым ∥ x₁₂ — при оси ⟂ π₁ высота точки не меняется.','Ā″, B̄″, C̄″ не на одной прямой — значит, ошибка в засечках на π₁.']};})());
T.push((()=>{const K=[105,45,15],L=[60,15,45],A=[30,25,10];
const t1=(A[1]-K[1])/(L[1]-K[1]),P1=lp3(K,L,t1);
const n=nrm(A,K,L),beta=Math.acos(Math.abs(n[1]))*DEG;
const a=F(A),fd=s2(F(P1),a),psi=Math.atan2(-1,0)-Math.atan2(fd[1],fd[0]);
const rp=X=>{const v=s2(F(X),a),cs=Math.cos(psi),sn=Math.sin(psi);return a2(a,[v[0]*cs-v[1]*sn,v[0]*sn+v[1]*cs]);};
const rb=X=>{const q=rp(X);return[-q[0],X[1],-q[1]];};
const Kb=rb(K),Lb=rb(L),P1b=rb(P1);
const D=Dx([-118,12,-86,70]);
[K,L,A].forEach(X=>link(D,X));both(D,K,L,'main');D.lab(lp2(F(K),F(L),.12),'a″','main',{pos:'auto'});D.lab(lp2(Hp(K),Hp(L),.12),'a′','main',{pos:'auto'});pts(D,A,'A','main',{till:2},{till:4});
D.at(1);D.line(Hp(A),Hp(P1),'thin',6,8);D.lab(a2(Hp(P1),[-12,0]),'f′','thin',{pos:'n'});D.pt(Hp(P1),'1′','thin',{pos:'s'});D.seg(Hp(P1),F(P1),'link');D.pt(F(P1),'1″','thin');
D.line(a,F(P1),'thin',4,8);D.lab(a2(F(P1),m2(u2(fd),10)),'f″','thin',{pos:'auto'});
D.at(2);D.pt(a,'A″ ≡ i″','main');D.line([a[0],0],[a[0],A[1]+16],'thin',0,0);D.lab([a[0],A[1]+16],'i′','thin',{pos:'s'});
D.at(3);D.arc(a,ds(a,F(P1)),F(P1),F(P1b),'tr');D.seg(a,F(P1b),'bth');D.pt(F(P1b),'~1″','bar');D.lab(lp2(a,F(P1b),.4),'~f″ ⟂ x_{12}','bar',{pos:'w'});D.ang(a,F(P1),F(P1b),7,'φ','bar');
D.at(4);[[K,Kb,'K'],[L,Lb,'L']].forEach(([X,Xb,nm],j)=>{D.arc(a,ds(a,F(X)),F(X),F(Xb),'tr');nick(D,F(P1b),ds(F(P1),F(X)),F(Xb));D.pt(F(X),nm+'″','thin');D.pt(F(Xb),'~'+nm+'″','bar');});
D.line(F(Kb),F(Lb),'bar',4,4);D.lab(lp2(F(Kb),F(Lb),.2),'~a″','bar',{pos:'auto'});
D.at(5);[[K,Kb,'K'],[L,Lb,'L']].forEach(([X,Xb,nm])=>{D.pt(Hp(X),nm+'′','thin');D.line(Hp(X),Hp(Xb),'tr',2,2);D.seg(F(Xb),Hp(Xb),'link');D.pt(Hp(Xb),'~'+nm+'′','bar');});
D.pt(Hp(A),'A′ ≡ ~A′','bar');
D.at(6);D.line(Hp(Kb),Hp(Lb),'res',6,6);
{const x0=X2(Hp(Kb),s2(Hp(Lb),Hp(Kb)),[0,0],[1,0]),far=ds(x0,Hp(Kb))>ds(x0,Hp(Lb))?Hp(Kb):Hp(Lb);D.line(x0,far,'res',0,0);D.ang(x0,[x0[0]+(far[0]<x0[0]?-20:20),0],far,6,'β','res');}
const col=(()=>{const p=Hp(Kb),q=Hp(Lb),r=Hp(A);return Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))<.05;})();
const bDraw=Math.atan2(Math.abs(Hp(Lb)[1]-Hp(Kb)[1]),Math.abs(Hp(Lb)[0]-Hp(Kb)[0]))*DEG;
const okR=near(l3(s3(Kb,A)),l3(s3(K,A)))&&near(l3(s3(Lb,A)),l3(s3(L,A)))&&near(l3(s3(Kb,Lb)),l3(s3(K,L)));
return{id:'incl2',n:2,sh:'Угол наклона к π₂',t:'Угол наклона плоскости (a, A) к π₂',m:'Вращение вокруг проецирующей прямой i ⟂ π₂',D,ok:okR&&col&&near(bDraw,beta,.05),
cond:'Определить угол наклона плоскости, заданной прямой a и точкой A, к фронтальной плоскости проекций. Применить способ вращения вокруг проецирующей прямой.',
idea:'Всё зеркально задаче 1: угол с π₂ виден на π₁, если плоскость стала горизонтально-проецирующей. Для этого фронталь ставим ⟂ π₁: f̄″ ⟂ x₁₂. Ось i ⟂ π₂ — глубина (y) точек не меняется.',
steps:[
{t:'Фронталь плоскости',s:'f′ ∥ x₁₂ через A′, до a′ — точка 1′. По линии связи 1″ на a″. f″ = A″1″.'},
{t:'Ось i ⟂ π₂ через A',s:'i″ — точка A″, i′ — вертикаль через A′. A на оси — не двигается.'},
{t:'Поворачиваем f до f̄″ ⟂ x₁₂',s:'Дуга радиуса |A″1″| из A″ до вертикали — 1̄″. Угол φ = ∠1″A″1̄″ — угол поворота для всех точек. Фронталь стала горизонтально-проецирующей.'},
{t:'Прямая a — на тот же угол φ',s:'Берём на a две точки K и L. Угол не меряем — переносим засечками: K̄″ — пересечение дуги из A″ радиусом |A″K″| и засечки из 1̄″ радиусом |1″K″|. Так же L̄″. ā″ = K̄″L̄″, и она проходит через 1̄″ (1 лежит на a).'},
{t:'Горизонтальные проекции',s:'Глубина не меняется: K̄′ — на прямой ∥ x₁₂ через K′ и линии связи из K̄″. Так же L̄′.'},
{t:'Угол β',s:'Ā′ = A′, K̄′, L̄′ — на одной прямой: плоскость ⟂ π₁. Её угол с x₁₂ — угол наклона к π₂.'}],
ans:`β = ${fm(beta)}°`,
err:['Путают оси: для угла с π₂ ось ⟂ π₂, крутят на π₂, а ответ читают на π₁.','Поворачивают точки на π₂ на разные углы — нужно, чтобы K̄″, 1̄″, L̄″ остались на одной прямой.','По π₁ двигают точки не по прямым ∥ x₁₂.']};})());
T.push((()=>{const A=[100,34,32],B=[62,70,58],C=[22,44,10],P={A,B,C};
const Dp=lp3(B,C,(B[2]-A[2])/(B[2]-C[2]));
const L=LV(A,Dp,nrm(A,B,C),1);
const D=Dx([-118,12,-70,100]);
['A','B','C'].forEach(k=>link(D,P[k]));both(D,A,B,'main');both(D,B,C,'main');both(D,C,A,'main');pts(D,A,'A','main',null,{till:5});pts(D,B,'B');pts(D,C,'C');
D.at(1);D.line(F(A),F(Dp),'thin',6,12);D.lab(a2(F(Dp),[14,0]),'h″','thin',{pos:'n'});D.seg(F(Dp),Hp(Dp),'link');D.pt(F(Dp),'1″','thin',{pos:'n'});D.pt(Hp(Dp),'1′','thin',{pos:'auto'});
D.line(L.a,Hp(Dp),'rot',8,26);D.lab(a2(Hp(Dp),m2(L.ud,26)),'h′ ≡ i′','thin',{pos:'auto'});
const I=radius(D,L,B,'B',2,{sg:-1});
const oC=ft(Hp(C),L.a,L.ud),Cb=X2(I.b,s2(Hp(Dp),I.b),Hp(C),s2(Hp(C),oC));
D.at(5);D.span([oC,Hp(C),Cb],'tr');D.sq(oC,Hp(C),a2(oC,L.ud),'thin');D.line(I.b,Cb,'bth',0,4);D.pt(Cb,'~C′','bar');
D.at(6);D.poly([L.a,I.b,Cb],'fill',{fl:FILL});D.seg(L.a,I.b,'bar');D.seg(Cb,L.a,'bar');D.seg(I.b,Cb,'bar');D.pt(L.a,'A′ ≡ ~A′','bar');
const Cr=L.rot(C),ok=I.ok&&L.info(C).ok&&ds(Hp(Cr),Cb)<.05&&near(ds(L.a,I.b),l3(s3(A,B)))&&near(ds(I.b,Cb),l3(s3(B,C)))&&near(ds(Cb,L.a),l3(s3(C,A)));
const ab=l3(s3(A,B)),bc=l3(s3(B,C)),ca=l3(s3(C,A));
return{id:'nv',n:3,sh:'Натуральная величина',t:'Натуральная величина треугольника ABC',m:'Вращение вокруг линии уровня (горизонтали)',D,ok,
cond:'Определить натуральную величину треугольника ABC. Применить способ вращения вокруг линии уровня.',
idea:'Плоскость поворачиваем вокруг её же горизонтали, как дверь на петлях, пока она не станет ∥ π₁. Тогда на π₁ треугольник — в натуральную величину. Достаточно повернуть одну точку: остальные — через неподвижные точки оси.',
steps:[
{t:'Ось — горизонталь h',s:'h″ ∥ x₁₂ через A″ до B″C″ — точка 1″; 1′ на B′C′. h′ = A′1′ — это ось i. A и 1 лежат на оси и не двигаются.'},
{t:'След и центр вращения B',s:'B движется по окружности в плоскости ⟂ h. На π₁ эта окружность — прямая через B′ ⟂ h′ (след). Центр O′ — на h′.'},
{t:'Натуральный радиус R',s:'Радиус OB наклонён. Его длина — гипотенуза: катеты |O′B′| и Δz (разность высот B и h, берём с π₂). Δz откладываем от B′ вдоль h′.'},
{t:'Стоп: B̄′ на следе',s:'Дуга R из O′ до следа — B̄′. В этот момент радиус лёг ∥ π₁, а с ним и вся плоскость.'},
{t:'C̄′ — через неподвижную точку 1',s:'C лежит на прямой B1, а 1 на оси и не двигается. Значит после поворота C̄ лежит на прямой B̄1: C̄′ = (B̄′1′) ∩ (след C ⟂ h′). Радиус для C не нужен. Угол поворота при этом мерить не нужно: вся плоскость поворачивается как одно целое, поэтому прямая, проходящая через точку оси, и после поворота проходит через неё — этим и задаётся «тот же угол».'},
{t:'Натуральная величина',s:'△A′B̄′C̄′ — натуральная величина треугольника ABC.'}],
ans:`|AB| = ${fm(ab)},  |BC| = ${fm(bc)},  |CA| = ${fm(ca)} мм`,
err:['Откладывают по следу |O′B′| вместо R — плоскость не довернули.','Δz меряют от оси x₁₂, а не от h″: Δz = z_B − z_h.','Ищут радиус и для C — лишняя ошибка; C̄′ — через неподвижную точку оси.']};})());
T.push((()=>{const d=[-42,38,-36],M1=[106,8,66],N1=[60,6,60],M2=a3(M1,m3(d,1.05)),N2=a3(N1,m3(d,1.1));
const zh=34,ta=(zh-M1[2])/d[2],tb=(zh-N1[2])/d[2],P1=a3(M1,m3(d,ta)),P2=a3(N1,m3(d,tb));
const L=LV(P1,P2,nrm(M1,M2,N1),1),dist=lnD(N1,M1,d);
const D=Dx([-118,12,-74,96]);
both(D,M1,M2,'main');both(D,N1,N2,'main');
D.lab(lp2(F(M1),F(M2),.06),'a″','main',{pos:'auto'});D.lab(lp2(Hp(M1),Hp(M2),.06),'a′','main',{pos:'auto'});D.lab(lp2(F(N1),F(N2),.94),'b″','main',{pos:'auto'});D.lab(lp2(Hp(N1),Hp(N2),.94),'b′','main',{pos:'auto'});
D.at(1);D.line(F(P1),F(P2),'thin',8,10);D.lab(a2(F(P2),[12,0]),'h″','thin',{pos:'n'});[[P1,'1'],[P2,'2']].forEach(([X,nm])=>{D.seg(F(X),Hp(X),'link');D.pt(F(X),nm+'″','thin');D.pt(Hp(X),nm+'′','thin');});
D.line(L.a,Hp(P2),'rot',10,12);D.lab(a2(Hp(P2),m2(L.ud,12)),'h′ ≡ i′','thin',{pos:'auto'});
link(D,M1);D.pt(F(M1),'M″','thin');D.pt(Hp(M1),'M′','thin');
const I=radius(D,L,M1,'M',2,{sg:-1,dx:9});
D.at(5);D.line(I.b,Hp(P1),'bar',6,40);D.lab(lp2(I.b,Hp(P1),-.2),'~a′','bar',{pos:'auto'});
const db=u2(s2(Hp(P1),I.b));D.line(Hp(P2),a2(Hp(P2),db),'bar',40,10);D.lab(a2(Hp(P2),m2(db,-30)),'~b′','bar',{pos:'auto'});
const ft2=ft(Hp(P2),I.b,db);
D.at(6);D.seg(Hp(P2),ft2,'res');D.sq(ft2,Hp(P2),a2(ft2,db),'thin');D.lab(lp2(Hp(P2),ft2,.5),'d','res',{pos:'auto'});
const dDraw=ds(Hp(P2),ft2),ok=I.ok&&near(dDraw,dist)&&L.info(N1).ok&&Math.abs(dt(u2(s2(Hp(L.rot(N1)),Hp(P2))),pp(db)))<.01;
return{id:'dist',n:4,sh:'Расстояние между a ∥ b',t:'Расстояние между параллельными прямыми',m:'Вращение вокруг линии уровня (горизонтали)',D,ok,
cond:'Определить расстояние между параллельными прямыми a и b. Применить способ вращения вокруг линии уровня.',
idea:'Две параллельные прямые задают плоскость. Поворачиваем её вокруг горизонтали до положения ∥ π₁ — расстояние между ā′ и b̄′ станет натуральным. Поворачиваем одну точку M, всё остальное — через неподвижные точки 1 и 2.',
steps:[
{t:'Горизонталь плоскости (a ∥ b)',s:'h″ ∥ x₁₂ пересекает a″ и b″ в 1″ и 2″; по связи 1′ ∈ a′, 2′ ∈ b′. h′ = 1′2′ — ось. 1 и 2 не двигаются.'},
{t:'След и центр точки M ∈ a',s:'Через M′ — след ⟂ h′, центр O′ на h′.'},
{t:'Радиус R',s:'Гипотенуза из |O′M′| и Δz (разность высот M и h, с π₂).'},
{t:'Стоп: M̄′ на следе',s:'Дуга R из O′ до следа — M̄′. Плоскость легла ∥ π₁.'},
{t:'ā′ и b̄′',s:'ā′ = M̄′1′ (1 — на оси). b̄′ ∥ ā′ через 2′ — параллельность при повороте сохраняется.'},
{t:'Расстояние d',s:'Перпендикуляр из 2′ на ā′ — натуральная величина расстояния.'}],
ans:`d = ${fm(dist)} мм`,
err:['Меряют расстояние между a′ и b′ на исходном чертеже — оно искажено.','Поворачивают обе прямые по отдельности — достаточно одной точки M: b̄′ ∥ ā′ через неподвижную 2′.','Горизонталь берут не в плоскости (a, b): она должна пересечь обе прямые.']};})());
T.push((()=>{const K=[58,12,60],A=[104,44,14],B=[16,62,22];
const zh=34,P1=lp3(K,A,(K[2]-zh)/(K[2]-A[2])),P2=lp3(K,B,(K[2]-zh)/(K[2]-B[2]));
const L=LV(P1,P2,nrm(K,A,B),1);
const D=Dx([-118,12,-74,104]);
both(D,K,A,'main');both(D,K,B,'main');link(D,K);pts(D,K,'K');
D.lab(lp2(F(K),F(A),.9),'a″','main',{pos:'auto'});D.lab(lp2(Hp(K),Hp(A),.9),'a′','main',{pos:'auto'});D.lab(lp2(F(K),F(B),.9),'b″','main',{pos:'auto'});D.lab(lp2(Hp(K),Hp(B),.9),'b′','main',{pos:'auto'});
D.at(1);D.line(F(P1),F(P2),'thin',8,8);D.lab(a2(F(P1),[-10,0]),'h″','thin',{pos:'n'});[[P1,'1'],[P2,'2']].forEach(([X,nm])=>{D.seg(F(X),Hp(X),'link');D.pt(F(X),nm+'″','thin');D.pt(Hp(X),nm+'′','thin');});
D.line(Hp(P1),Hp(P2),'rot',10,10);D.lab(a2(Hp(P1),m2(L.ud,-10)),'h′ ≡ i′','thin',{pos:'auto'});
const I=radius(D,L,K,'K',2,{sg:1});
D.at(5);D.seg(I.b,Hp(P1),'bar');D.seg(I.b,Hp(P2),'bar');D.poly([I.b,Hp(P1),Hp(P2)],'fill',{fl:FILL});D.lab(lp2(I.b,Hp(P1),.45),'~a′','bar',{pos:'auto'});D.lab(lp2(I.b,Hp(P2),.45),'~b′','bar',{pos:'auto'});
const r1=ds(I.b,Hp(P1)),r2=ds(I.b,Hp(P2)),q3=lp2(Hp(P1),Hp(P2),r1/(r1+r2)),P3=lp3(P1,P2,r1/(r1+r2));
D.at(6);D.seg(I.b,q3,'res');D.ang(I.b,Hp(P1),q3,9,'','res');D.ang(I.b,q3,Hp(P2),10,'','res');D.pt(q3,'3′','res',{pos:'auto'});
D.at(7);D.seg(Hp(K),q3,'res');D.seg(q3,F(P3),'link');D.pt(F(P3),'3″','res');D.seg(F(K),F(P3),'res');D.lab(lp2(F(K),F(P3),.55),'ℓ″','res',{pos:'auto'});D.lab(lp2(Hp(K),q3,.55),'ℓ′','res',{pos:'auto'});
const a1=ang3(s3(P3,K),s3(A,K)),a2_=ang3(s3(P3,K),s3(B,K)),full=ang3(s3(A,K),s3(B,K));
const ok=I.ok&&near(a1,a2_,.01)&&near(a1*2,full,.02)&&near(P3[2],zh);
return{id:'bis',n:5,sh:'Биссектриса угла',t:'Биссектриса угла между прямыми a и b',m:'Вращение вокруг линии уровня + обратный поворот',D,ok,
cond:'Построить проекции биссектрисы угла между пересекающимися прямыми a и b. Применить способ вращения вокруг горизонтали.',
idea:'Угол виден в натуре, когда его плоскость ∥ π₁. Поворачиваем вокруг горизонтали, делим угол пополам в натуре — и возвращаем биссектрису назад. Возвращать почти нечего: биссектриса пересекает горизонталь в точке 3, а точки оси не двигаются.',
steps:[
{t:'Горизонталь h',s:'h″ ∥ x₁₂ пересекает a″, b″ в 1″, 2″; по связи 1′, 2′. h′ = 1′2′ — ось. 1 и 2 не двигаются.'},
{t:'След и центр вершины K',s:'Поворачиваем только вершину K: след ⟂ h′ через K′, центр O′ на h′.'},
{t:'Радиус R',s:'Гипотенуза из |O′K′| и Δz (высота K над h).'},
{t:'Стоп: K̄′',s:'Дуга R из O′ до следа — K̄′.'},
{t:'Угол в натуре',s:'ā′ = K̄′1′, b̄′ = K̄′2′ — угол между прямыми в натуральную величину.'},
{t:'Биссектриса в натуре',s:'Делим угол 1′K̄′2′ пополам (циркулем). Биссектриса пересекает ось h′ в точке 3′.'},
{t:'Обратный поворот',s:'3 лежит на оси — она не двигалась: 3″ на h″ по линии связи. Биссектриса ℓ: ℓ′ = K′3′, ℓ″ = K″3″.',back:1}],
ans:'ℓ′ = K′3′,  ℓ″ = K″3″',
err:['Делят пополам угол на исходном чертеже — проекция угла искажена, и биссектриса проекции ≠ проекция биссектрисы.','Возвращают биссектрису, поворачивая её точку «на глаз» — проще взять её точку 3 на оси.','Забывают, что после поворота все точки на π₂ лежат на h″.']};})());
T.push((()=>{const A=[26,26,44],K=[104,70,12],Lq=[44,16,74];
const zh=A[2],P1=lp3(K,Lq,(zh-K[2])/(Lq[2]-K[2])),dA=u3(s3(Lq,K));
const L=LV(A,P1,nrm(A,K,Lq),0);
const M=a3(K,m3(dA,d3(s3(A,K),dA))),hA=l3(s3(A,M)),sd=2*hA/Math.sqrt(3),B=a3(M,m3(dA,-sd/2)),C=a3(M,m3(dA,sd/2));
const D=Dx([-118,12,-86,96]);
both(D,K,Lq,'main');link(D,A);pts(D,A,'A','main',null,{till:5});D.lab(lp2(F(K),F(Lq),.05),'a″','main',{pos:'auto'});D.lab(lp2(Hp(K),Hp(Lq),.05),'a′','main',{pos:'auto'});
D.at(1);D.line(F(A),F(P1),'thin',6,8);D.lab(a2(F(P1),[-10,0]),'h″','thin',{pos:'n'});D.seg(F(P1),Hp(P1),'link');D.pt(F(P1),'1″','thin');D.pt(Hp(P1),'1′','thin');
D.line(L.a,Hp(P1),'rot',8,12);D.lab(a2(Hp(P1),m2(L.ud,12)),'h′ ≡ i′','thin',{pos:'auto'});
link(D,K);D.pt(F(K),'K″','thin');D.pt(Hp(K),'K′','thin');
const I=radius(D,L,K,'K',2,{sg:-1,dx:9});
const ab=u2(s2(Hp(P1),I.b));
D.at(5);D.line(I.b,Hp(P1),'bar',4,30);D.lab(lp2(I.b,Hp(P1),.3),'~a′','bar',{pos:'auto'});
const Mb=ft(L.a,I.b,ab),Bb=a2(Mb,m2(ab,-sd/2)),Cb=a2(Mb,m2(ab,sd/2));
D.at(6);D.seg(L.a,Mb,'thin');D.seg(I.b,a2(Mb,m2(ab,6)),'bar');D.sq(Mb,L.a,a2(Mb,ab),'thin');D.pt(Mb,'~M′','thin',{pos:'auto'});
D.at(7);D.seg(L.a,Bb,'bar');D.seg(L.a,Cb,'bar');D.seg(Bb,Cb,'bar');D.poly([L.a,Bb,Cb],'fill',{fl:FILL});
D.pt(Bb,'~B′','bar');D.pt(Cb,'~C′','bar');D.tick(L.a,Bb,1);D.tick(L.a,Cb,1);D.tick(Bb,Cb,1);D.pt(L.a,'A′ ≡ ~A′','bar');
const bk=Xb=>X2(Xb,pp(L.ud),Hp(K),s2(Hp(Lq),Hp(K)));
const Bh=bk(Bb),Ch=bk(Cb);
const extA=(st,Xs)=>{D.at(st);const d=dA,far=Xs.reduce((m,X)=>d3(s3(X,K),d)>d3(s3(m,K),d)?X:m,Lq),nr=Xs.reduce((m,X)=>d3(s3(X,K),d)<d3(s3(m,K),d)?X:m,K);
if(far!==Lq){D.line(Hp(Lq),Hp(far),'main',0,5);}if(nr!==K){D.line(Hp(K),Hp(nr),'main',0,5);}return[far,nr];};
D.at(8);[[Bb,Bh,'B'],[Cb,Ch,'C']].forEach(([Xb,Xh,nm])=>{const o=ft(Xb,L.a,L.ud);D.span([o,Xb,Xh],'tr');D.seg(L.a,a2(o,m2(u2(s2(o,L.a)),5)),'rot');D.sq(o,Xb,a2(o,L.ud),'thin');D.pt(Xh,nm+'′','res');});extA(8,[B,C]);
D.at(9);[[B,'B'],[C,'C']].forEach(([X,nm])=>{D.seg(Hp(X),F(X),'link');D.pt(F(X),nm+'″','res');});{const fr=[B,C].reduce((m,X)=>d3(s3(X,K),dA)>d3(s3(m,K),dA)?X:m,Lq);if(fr!==Lq)D.line(F(Lq),F(fr),'main',0,5);}
both(D,A,B,'res');both(D,A,C,'res');both(D,B,C,'res');
const ok=I.ok&&ds(Bh,Hp(B))<.05&&ds(Ch,Hp(C))<.05&&near(l3(s3(A,B)),sd)&&near(l3(s3(A,C)),sd)&&near(l3(s3(B,C)),sd)&&ds(Hp(L.rot(B)),Bb)<.05&&ds(Hp(L.rot(C)),Cb)<.05;
return{id:'tri',n:6,sh:'Треугольник на прямой',t:'Равносторонний треугольник ABC со стороной BC на прямой a',m:'Вращение вокруг линии уровня + обратный поворот',D,ok,
cond:'Построить проекции равностороннего треугольника ABC с вершиной в точке A и стороной BC на прямой a. Применить способ вращения вокруг линии уровня.',
idea:'Треугольник лежит в плоскости (A, a). Поворачиваем её ∥ π₁, строим треугольник в натуре и возвращаем вершины назад. Вершины B и C лежат на a — назад они идут по своим следам прямо до a′.',
steps:[
{t:'Горизонталь через A',s:'h″ ∥ x₁₂ через A″ до a″ — точка 1″; 1′ на a′. h′ = A′1′ — ось. A и 1 не двигаются.'},
{t:'След и центр точки K ∈ a',s:'Берём на a любую точку K: след ⟂ h′ через K′, центр O′ на h′.'},
{t:'Радиус R',s:'Гипотенуза из |O′K′| и Δz.'},
{t:'Стоп: K̄′',s:'Дуга R из O′ до следа — K̄′.'},
{t:'ā′ в натуре',s:'ā′ = K̄′1′. Теперь A′ и ā′ — в натуральную величину.'},
{t:'Высота треугольника',s:'Перпендикуляр из A′ на ā′ — точка M̄′. |A′M̄′| — высота h = s·√3/2.'},
{t:'Треугольник в натуре',s:'Из A′ — два луча под 30° к высоте A′M̄′ (угол при вершине 60°). Они пересекают ā′ в B̄′ и C̄′. Сторона s = 2h/√3.'},
{t:'B и C назад на π₁',s:'B̄′ и C̄′ возвращаются по своим следам ⟂ h′ до a′ — это B′ и C′.',back:1},
{t:'На π₂ и ответ',s:'B″, C″ — по линиям связи на a″. Треугольник ABC — в обеих проекциях.',back:1}],
ans:`|AB| = |BC| = |CA| = ${fm(sd)} мм`,
err:['Строят треугольник на исходном π₁ — там углы искажены.','Возвращают вершины не по следам ⟂ h′, а по линиям связи.','Точка K на a должна быть не на оси — иначе ā не построить.']};})());
T.push((()=>{const A=[30,28,40],K=[104,62,12],Lq=[46,20,70];
const zh=A[2],P1=lp3(K,Lq,(zh-K[2])/(Lq[2]-K[2])),dA=u3(s3(Lq,K));
const L=LV(A,P1,nrm(A,K,Lq),0);
const B=a3(K,m3(dA,d3(s3(A,K),dA))),sd=l3(s3(A,B)),C=a3(B,m3(dA,sd)),Dq=a3(A,s3(C,B));
const D=Dx([-120,12,-86,100]);
both(D,K,Lq,'main');link(D,A);pts(D,A,'A','main',null,{till:5});D.lab(lp2(F(K),F(Lq),.05),'a″','main',{pos:'auto'});D.lab(lp2(Hp(K),Hp(Lq),.05),'a′','main',{pos:'auto'});
D.at(1);D.line(F(A),F(P1),'thin',6,8);D.lab(a2(F(P1),[-10,0]),'h″','thin',{pos:'n'});D.seg(F(P1),Hp(P1),'link');D.pt(F(P1),'1″','thin');D.pt(Hp(P1),'1′','thin');
D.line(L.a,Hp(P1),'rot',8,12);D.lab(a2(Hp(P1),m2(L.ud,12)),'h′ ≡ i′','thin',{pos:'auto'});
link(D,K);D.pt(F(K),'K″','thin');D.pt(Hp(K),'K′','thin');
const I=radius(D,L,K,'K',2,{sg:-1,dx:9});
const ab=u2(s2(Hp(P1),I.b));
D.at(5);D.line(I.b,Hp(P1),'bar',4,30);D.lab(lp2(I.b,Hp(P1),.3),'~a′','bar',{pos:'auto'});
const Bb=ft(L.a,I.b,ab),Cb=Hp(L.rot(C)),Db=Hp(L.rot(Dq));
D.at(6);D.poly([L.a,Bb,Cb,Db],'fill',{fl:FILL});D.seg(L.a,Bb,'bar');D.sq(Bb,L.a,Cb,'thin');D.seg(Bb,Cb,'bar');D.seg(Cb,Db,'bar');D.seg(Db,L.a,'bar');
D.tick(L.a,Bb,1);D.tick(Bb,Cb,1);D.tick(Cb,Db,1);D.tick(Db,L.a,1);D.pt(Bb,'~B′','bar');D.pt(Cb,'~C′','bar');D.pt(Db,'~D′','bar');D.pt(L.a,'A′ ≡ ~A′','bar');
const bk=Xb=>X2(Xb,pp(L.ud),Hp(K),s2(Hp(Lq),Hp(K)));
const Bh=bk(Bb),Ch=bk(Cb);
D.at(7);[[Bb,Bh,'B'],[Cb,Ch,'C']].forEach(([Xb,Xh,nm])=>{const o=ft(Xb,L.a,L.ud);D.span([o,Xb,Xh],'tr');D.seg(L.a,a2(o,m2(u2(s2(o,L.a)),5)),'rot');D.sq(o,Xb,a2(o,L.ud),'thin');D.pt(Xh,nm+'′','res');});
{const fr=[B,C].reduce((m,X)=>d3(s3(X,K),dA)>d3(s3(m,K),dA)?X:m,Lq);if(fr!==Lq){D.line(Hp(Lq),Hp(fr),'main',0,5);D.at(9);D.line(F(Lq),F(fr),'main',0,5);}}
const Dh=X2(Db,pp(L.ud),Hp(A),s2(Hp(Lq),Hp(K)));
D.at(8);D.line(Hp(A),Dh,'thin',6,8);{const o=ft(Db,L.a,L.ud);D.span([o,Db,Dh],'tr');D.seg(L.a,a2(o,m2(u2(s2(o,L.a)),5)),'rot');D.sq(o,Db,a2(o,L.ud),'thin');}D.pt(Dh,'D′','res');
D.at(9);[[B,'B'],[C,'C'],[Dq,'D']].forEach(([X,nm])=>{D.seg(Hp(X),F(X),'link');D.pt(F(X),nm+'″','res');});D.line(F(A),F(Dq),'thin',6,8);
both(D,A,B,'res');both(D,B,C,'res');both(D,C,Dq,'res');both(D,Dq,A,'res');
const ok=I.ok&&ds(Bh,Hp(B))<.05&&ds(Ch,Hp(C))<.05&&ds(Dh,Hp(Dq))<.05&&near(ds(L.a,Bb),sd)&&near(ds(Bb,Cb),sd)&&near(ds(Cb,Db),sd)&&near(ds(Db,L.a),sd)&&Math.abs(d3(s3(A,B),dA))<.05;
return{id:'sq',n:7,sh:'Квадрат на прямой',t:'Квадрат ABCD со стороной BC на прямой a',m:'Вращение вокруг линии уровня + обратный поворот',D,ok,
cond:'Построить проекции квадрата ABCD со стороной BC на прямой a (A — заданная вершина). Применить способ вращения вокруг линии уровня.',
idea:'Как задача 6, но одна вершина (D) не лежит на прямой a. Её возвращаем через параллельность: AD ∥ BC ∥ a, а параллельность сохраняется на каждой проекции.',
steps:[
{t:'Горизонталь через A',s:'h″ ∥ x₁₂ через A″ до a″ — 1″; 1′ на a′. h′ = A′1′ — ось.'},
{t:'След и центр точки K ∈ a',s:'След ⟂ h′ через K′, центр O′ на h′.'},
{t:'Радиус R',s:'Гипотенуза из |O′K′| и Δz.'},
{t:'Стоп: K̄′',s:'Дуга R из O′ до следа — K̄′.'},
{t:'ā′ в натуре',s:'ā′ = K̄′1′.'},
{t:'Квадрат в натуре',s:'B̄′ — основание перпендикуляра из A′ на ā′ (сторона AB ⟂ BC). C̄′ на ā′ на расстоянии |A′B̄′|, D̄′ — четвёртая вершина.'},
{t:'B и C назад',s:'Они на a: по следам ⟂ h′ до a′ — B′, C′.',back:1},
{t:'D назад',s:'D не на a. Но AD ∥ a: проводим через A′ прямую ∥ a′ — D′ там, где её пересекает след D̄′.',back:1},
{t:'На π₂ и ответ',s:'B″, C″ на a″, D″ на прямой через A″ ∥ a″ — по линиям связи.',back:1}],
ans:`сторона квадрата ${fm(sd)} мм`,
err:['D возвращают «куда-нибудь на след» — место на следе даёт только вторая прямая (через A ∥ a или через неподвижную точку оси).','Проверка: на обеих проекциях ABCD — параллелограмм (параллельность сохраняется).']};})());
function art(cls){const t=T[2],it=t.D.it,bb=EPX.bbox(it),pad=4,f=v=>v.toFixed(1);
const sty={main:['#fff',1.6,1],bar:['#ffd34d',2,1],bth:['#ffd34d',1,.9],thin:['#fff',.8,.55],tr:['#fff',.7,.45],rot:['#fff',1,.75],link:['#fff',.5,.25],ax:['#fff',.9,.6],dim:['#fff',.7,.5],tk:['#fff',.8,.55]};
let g='';
it.forEach(o=>{const s=sty[o.c];if(o.k==='poly')g+=`<path d="M${o.ps.map(p=>f(p[0])+' '+f(p[1])).join('L')}Z" fill="#ffd34d" fill-opacity=".16"/>`;
if(!s)return;
if(o.k==='seg')g+=`<path d="M${f(o.p[0])} ${f(o.p[1])}L${f(o.q[0])} ${f(o.q[1])}" stroke="${s[0]}" stroke-opacity="${s[2]}" stroke-width="${s[1]}" stroke-linecap="round"/>`;
else if(o.k==='arc'){const a0=Math.atan2(o.p[1]-o.o[1],o.p[0]-o.o[0]),a1=Math.atan2(o.q[1]-o.o[1],o.q[0]-o.o[0]);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
const p0=a2(o.o,[o.r*Math.cos(a0),o.r*Math.sin(a0)]),q=a2(o.o,[o.r*Math.cos(a1),o.r*Math.sin(a1)]);g+=`<path d="M${f(p0[0])} ${f(p0[1])}A${f(o.r)} ${f(o.r)} 0 0 ${da>0?1:0} ${f(q[0])} ${f(q[1])}" fill="none" stroke="#ffd34d" stroke-opacity=".9" stroke-width="1.1" stroke-dasharray="3 2.5"/>`;}});
it.forEach(o=>{if(o.k==='pt'&&o.r!==0&&o.c!=='ax'&&(o.c==='main'||o.c==='bar'))g+=`<circle cx="${f(o.p[0])}" cy="${f(o.p[1])}" r="1.9" fill="#1f47d6" stroke="${o.c==='bar'?'#ffd34d':'#fff'}" stroke-width="1.1"/>`;});
return`<svg class="${cls||''}" viewBox="${f(bb[0]-pad)} ${f(bb[1]-pad)} ${f(bb[2]-bb[0]+2*pad)} ${f(bb[3]-bb[1]+2*pad)}" aria-hidden="true">${g}</svg>`;}
function schemeI(){const C=[50,35,20],X=[85,20,45],c=Hp(C),v=s2(Hp(X),c),psi=-2.2,xb=a2(c,[v[0]*Math.cos(psi)-v[1]*Math.sin(psi),v[0]*Math.sin(psi)+v[1]*Math.cos(psi)]),Xb=[-xb[0],xb[1],X[2]];
const D=Dx([-100,8,-52,84]);D.at(0);
D.line([-C[0],-C[2]-26],[-C[0],0],'thin',0,0);D.lab([-C[0],-C[2]-26],'i″','thin',{pos:'n'});D.lab(c,'i′','thin',{pos:'se',dx:3});
D.pt(F(X),'A″','main');D.pt(Hp(X),'A′','main');link(D,X);
D.circ(c,ds(c,Hp(X)),'circ');D.arc(c,ds(c,Hp(X)),Hp(X),xb,'res');D.seg(c,Hp(X),'thin');D.seg(c,xb,'thin');D.ang(c,Hp(X),xb,6,'φ','res');
D.line(F(X),F(Xb),'res',4,4);D.seg(xb,F(Xb),'link');D.pt(F(Xb),'~A″','bar');D.pt(xb,'~A′','bar');
return{t:'Вращение вокруг i ⟂ π₁',steps:[],D,pal:PAL,lpal:LPAL,fs:W=>Math.max(12,Math.min(15,W/30))};}
function schemeH(){const H0=[100,14,22],H1=[15,4,22],X=[64,24,66];
const k=u3(s3(H1,H0)),n=u3(c3(k,s3(X,H0))),L0=LV(H0,H1,n,0),L1=LV(H0,H1,n,1),L=Hp(L0.rot(X))[1]>Hp(L1.rot(X))[1]?L0:L1;
const D=Dx([-108,8,-74,74]);D.at(0);
D.line(F(H0),F(H1),'thin',0,0);D.lab(F(H0),'h″','thin',{pos:'w'});D.line(Hp(H0),Hp(H1),'rot',0,0);D.lab(Hp(H0),'h′ ≡ i′','thin',{pos:'w'});
link(D,X);D.pt(F(X),'A″','main');D.pt(Hp(X),'A′','main');
const I=radius(D,L,X,'A',0,{sg:1,dx:-9});D.it.forEach(o=>o.st=0);
return{t:'Вращение вокруг горизонтали',steps:[],D,pal:PAL,lpal:LPAL,fs:W=>Math.max(12,Math.min(15,W/30)),ok:I.ok};}
T.forEach(t=>{t.pal=PAL;t.lpal=LPAL;t.noglow=1;t.cur='#ea580c';t.curB='#7c3aed';});
function player(el){let ti=0,k=0,ro=null;
function side(t){const n=t.steps.length;
return`<p class="rt-m">${escH(t.m)}</p><h3 class="rt-h">${t.n}. ${escH(t.t)}</h3>
        <p class="rt-c">${mk(escH(t.cond))}</p>
        <p class="rt-i"><b>Идея.</b> ${mk(escH(t.idea))}</p>
        <ol class="rt-st">${t.steps.map((s,j)=>`<li class="${j<k-1||k>n?'on':''}${j===k-1?' now':''}${s.back?' bk':''}" data-rt-k="${j+1}"><b>${escH(s.t)}</b><span>${mk(escH(s.s))}</span></li>`).join('')}</ol>
        <div class="rt-ans${k>n?' show':''}" data-rt-k="${n+1}"><span>Ответ</span><b>${k>n?mk(escH(t.ans)):'— дойди до конца'}</b></div>
        ${k>n?`<ul class="rt-er">${t.err.map(x=>`<li>${mk(escH(x))}</li>`).join('')}</ul>`:''}`;}
function paint(){const t=T[ti],n=t.steps.length;
el.innerHTML=`<div class="rt-tabs" role="tablist">${T.map((x,j)=>`<button type="button" role="tab" aria-selected="${j===ti}" class="${j===ti?'on':''}" data-rt-t="${j}"><b>${x.n}</b>${escH(x.sh)}</button>`).join('')}</div>
        <div class="rt-g"><div class="rt-sheet"><div class="rt-ep" data-rt-ep></div>
          <div class="rt-nav"><button type="button" class="btn ghost" data-rt-go="-1"${k===0?' disabled':''}>← Назад</button><span>${k===0?'Дано':k>n?'Ответ':'Шаг '+k+' из '+n}</span><button type="button" class="btn" data-rt-go="1"${k>n?' disabled':''}>${k===0?'Решать →':k===n?'Ответ →':'Дальше →'}</button></div></div>
          <div class="rt-side">${side(t)}</div></div>`;
const box=el.querySelector('[data-rt-ep]');render(box,t,Math.min(k,n),k>n);
if(ro)ro.disconnect();if(window.ResizeObserver){ro=new ResizeObserver(()=>{if(box.isConnected)render(box,t,Math.min(k,n),k>n);});ro.observe(box);}}
const go=d=>{const n=T[ti].steps.length;k=Math.max(0,Math.min(n+1,k+d));paint();};
el.addEventListener('click',e=>{const b=e.target.closest('[data-rt-go],[data-rt-t],[data-rt-k]');if(!b)return;
if(b.dataset.rtT!=null){ti=+b.dataset.rtT;k=0;paint();return;}
if(b.dataset.rtK!=null){k=+b.dataset.rtK;paint();return;}
go(+b.dataset.rtGo);try{el.querySelector('[data-rt-go="'+(+b.dataset.rtGo>0?1:-1)+'"]').focus({preventScroll:true});}catch(err){}});
el.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1);}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1);}});
el.tabIndex=-1;paint();return{go,tab:j=>{ti=j;k=0;paint();},state:()=>({ti,k})};}
function view(v){
const row=(q,ax,stop,j)=>`<tr><td>${q}</td><td>${ax}</td><td>${stop}</td><td><button type="button" class="rt-to" data-rt-open="${j}">Задача ${j+1} →</button></td></tr>`;
v.innerHTML=`<div class="wrap page rot rt">
      <div class="ptop">${crumbHTML([['Начерт','#/ng'],['Способ вращения']])}</div>
      <div class="rt-hero"><div><p class="rt-kick">Тема РК2 · преобразование чертежа</p><h1>Способ вращения</h1>
        <p>Плоскость поворачивают вокруг оси, пока она не займёт удобное положение — ∥ или ⟂ плоскости проекций. Ниже — два способа, как они выглядят на чертеже, и все типы задач билета РК2 на вращение, решённые по шагам, как на листе.</p></div>
        <div class="rt-art">${art('rt-svg')}</div></div>

      <section class="rt-sec"><h2>Два способа</h2><div class="rt-two">
        <article class="rt-card"><div class="rt-mini" data-rt-mini="i"></div><div><h3>Вокруг проецирующей прямой</h3><ul>
          <li>Ось i ⟂ π₁: на π₁ точка идёт по <b>дуге</b> с центром i′, на π₂ — по прямой <b>∥ x₁₂</b> (высота не меняется).</li>
          <li>Все точки — на <b>один и тот же угол φ</b>: фигура на π₁ поворачивается без искажений.</li>
          <li>Нужен для <b>угла наклона плоскости</b>: крутим, пока h̄′ ⟂ x₁₂ (для π₂ — ось ⟂ π₂ и f̄″ ⟂ x₁₂).</li></ul></div></article>
        <article class="rt-card"><div class="rt-mini" data-rt-mini="h"></div><div><h3>Вокруг линии уровня</h3><ul>
          <li>Ось — горизонталь h самой плоскости. Точка идёт по <b>следу ⟂ h′</b>, центр O′ — на h′.</li>
          <li>Радиус R — <b>гипотенуза</b>: катеты |O′A′| и Δz (разность высот точки и h). Ā′ — на следе на расстоянии R.</li>
          <li>Одного поворота хватает: плоскость сразу <b>∥ π₁</b> — натуральная величина всего, что в ней лежит.</li></ul></div></article>
      </div></section>

      <section class="rt-sec"><h2>Задачи РК2 на вращение</h2><div class="rt-tw"><table class="rt-tb"><thead><tr><th>Что спрашивают</th><th>Вокруг чего</th><th>Крутим, пока</th><th></th></tr></thead><tbody>
        ${row('Угол наклона плоскости к π₁','i ⟂ π₁ через точку горизонтали','h̄′ ⟂ x₁₂; ответ — угол прямой Ā″B̄″C̄″ с x₁₂',0)}
        ${row('Угол наклона плоскости к π₂','i ⟂ π₂ через точку фронтали','f̄″ ⟂ x₁₂; ответ — на π₁',1)}
        ${row('Натуральная величина треугольника','горизонталь h (или фронталь f)','плоскость ∥ π₁: |O′B̄′| = R',2)}
        ${row('Расстояние между параллельными прямыми','горизонталь плоскости (a, b)','плоскость ∥ π₁; ответ — ⟂ между ā′ и b̄′',3)}
        ${row('Угол между прямыми, биссектриса','горизонталь плоскости угла','плоскость ∥ π₁; биссектрису — назад через точку оси',4)}
        ${row('Фигура на прямой: треугольник, окружность, касающаяся a','горизонталь через A','плоскость (A, a) ∥ π₁; вершины — назад по следам до a′',5)}
        ${row('Квадрат на прямой','горизонталь через A','то же; вершина не на a — назад через параллельную прямую',6)}
      </tbody></table></div></section>

      <section class="rt-sec" id="rotTasks"><h2>Разобранные задачи</h2><p class="rt-lead">Данные свои, типы — как в билетах. Нажми «Решать» или на любой шаг справа. Чёрным — данные и построения, <span class="rt-b">синим</span> — повёрнутое положение, <span class="rt-r">красным</span> — ответ, <span class="rt-o">оранжевым</span> — что чертим на этом шаге.</p>
        <div data-rot-pl></div></section>

      ${PROMO.askHTML('rot','Не получается повернуть?','Отвечу лично, прямо здесь. Можно с фото чертежа.')}
      <section class="rt-sec"><h2>Обратный поворот — три приёма</h2><ol class="rt-3">
        <li><b>Точка на оси</b><span>не двигается: Ā ≡ A. Прямая, пересекающая ось, возвращается через эту точку.</span></li>
        <li><b>Точка на заданной прямой a</b><span>идёт назад по своему следу ⟂ h′ до a′, потом по связи на a″.</span></li>
        <li><b>Точка вне прямой</b><span>место на следе даёт вторая прямая: через неподвижную точку оси или параллельная известной (AD ∥ a).</span></li></ol></section>
    </div>`;
const pl=player(v.querySelector('[data-rot-pl]'));
v.querySelectorAll('[data-rt-open]').forEach(b=>b.addEventListener('click',()=>{pl.tab(+b.dataset.rtOpen);try{v.querySelector('#rotTasks').scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}}));
const minis={i:schemeI(),h:schemeH()};
v.querySelectorAll('[data-rt-mini]').forEach(el=>{const t=minis[el.dataset.rtMini],f=()=>render(el,t,0,true);f();if(window.ResizeObserver)new ResizeObserver(()=>{if(el.isConnected)f();}).observe(el);});
return'Способ вращения';}
return{view,art,T,schemeH};
})();
const RK9=(function(){
const{s3,a3,m3,d3,c3,l3,u3,lp3,s2,a2,m2,dt,l2,u2,pp,ds,lp2,ft,X2,DEG,ang2,fm,F,Hp,Dw}=EPX;
const atZ=(Q,R,z)=>lp3(Q,R,(Q[2]-z)/(Q[2]-R[2])),atY=(Q,R,y)=>lp3(Q,R,(Q[1]-y)/(Q[1]-R[1]));
const ang3=(V,P,Q)=>Math.acos(Math.max(-1,Math.min(1,d3(u3(s3(P,V)),u3(s3(Q,V))))))*DEG;
const rotAxis=(P,O,k,phi)=>{const r=s3(P,O),c=Math.cos(phi),s=Math.sin(phi);return a3(O,a3(a3(m3(r,c),m3(c3(k,r),s)),m3(k,d3(k,r)*(1-c))));};
const near=(a,b,e)=>Math.abs(a-b)<(e||.05),near2=(p,q)=>ds(p,q)<.05;
function base(D,P,names,segs,o){o=o||{};D.at(0);D.axes(o.x0||-112,o.x1||14,o.y0||-72,o.y1||72);
names.forEach(n=>D.seg(F(P[n]),Hp(P[n]),'link'));
(segs||[]).forEach(([p,q,c,l])=>{D.seg(F(P[p]),F(P[q]),c||'main');D.seg(Hp(P[p]),Hp(P[q]),c||'main');
if(l){D.lab(lp2(F(P[p]),F(P[q]),.5),l+'″',c||'main',{pos:'auto'});D.lab(lp2(Hp(P[p]),Hp(P[q]),.5),l+'′',c||'main',{pos:'auto'});}});
const nm=n=>n.replace(/^Dd$/,'D').replace(/^Nn$/,'N');names.forEach(n=>{D.pt(F(P[n]),nm(n)+'″');D.pt(Hp(P[n]),nm(n)+'′');});}
function rotH(H1,H2,R0){const k=u3(s3(H2,H1)),zh=H1[2],o3=X=>a3(H1,m3(k,d3(s3(X,H1),k)));
const r=s3(R0,o3(R0)),hz=[r[0],r[1],0],t=m3(u3(hz),l3(r)),th=Math.atan2(d3(k,c3(r,t)),d3(r,t));
const rot=X=>rotAxis(X,H1,k,th),inv=X=>rotAxis(X,H1,k,-th),h1=Hp(H1),hd=u2(s2(Hp(H2),h1));
const info=X=>{const p=Hp(X),o=ft(p,h1,hd),dz=X[2]-zh;return{p,o,dz,r1:ds(p,o),R:Math.hypot(ds(p,o),dz),bar:Hp(rot(X))};};
return{k,th,zh,rot,inv,info,h1,hd,bar:X=>Hp(rot(X)),barF:X=>[Hp(rot(X))[0],-zh]};}
function axisAway(pts,dir,gap,side){dir=u2(dir);let n=pp(dir);if(side&&dt(n,side)<0)n=m2(n,-1);
const s=Math.max(...pts.map(p=>dt(p,n))),O=m2(n,s+gap),t=pts.map(p=>dt(p,dir));return{O:a2(O,m2(dir,0)),e:dir,n,t0:Math.min(...t),t1:Math.max(...t)};}
const footOn=(p,X)=>ft(p,X.O,X.e),img=(X,p,d)=>a2(footOn(p,X),m2(X.n,d)),distTo=(X,p)=>dt(s2(X.O,p),X.n);
function drawAxis(D,X,lab,pa,pb,ext,c,swap){const e0=Math.min(X.t0,...(ext||[]).map(p=>dt(p,X.e)))-10,e1=Math.max(X.t1,...(ext||[]).map(p=>dt(p,X.e)))+10;
const P0=a2(footOn([0,0],X),m2(X.e,e0)),P1=a2(footOn([0,0],X),m2(X.e,e1));
const La=swap?P1:P0,Pl=swap?P0:P1,sg=swap?1:-1;
D.seg(P0,P1,c||'ax2');D.lab(La,lab,c||'ax2',{pos:'auto'});
D.lab(a2(a2(Pl,m2(X.e,4*sg)),m2(X.n,-5)),pa,'pl',{pos:'c'});D.lab(a2(a2(Pl,m2(X.e,4*sg)),m2(X.n,5)),pb,'pl4',{pos:'c'});return[P0,P1];}
function drawH(D,P,E,names,c,ext){const[p,e]=names,sg=Math.sign(F(E)[0]-F(P)[0])||1;D.line(F(P),F(E),c||'aux',6,ext||10);D.lab(a2(F(E),[sg*((ext||10)+1),0]),'h″ ∥ x_{12}',c||'aux',{pos:sg>0?'e':'w'});
D.seg(F(E),Hp(E),'link');D.pt(F(E),e+'″','aux');D.pt(Hp(E),e+'′','aux');D.line(Hp(P),Hp(E),c||'aux',8,ext||12);D.lab(a2(Hp(E),m2(u2(s2(Hp(E),Hp(P))),ext||12)),c==='rot'?'h′ ≡ i′':'h′',c||'aux',{pos:'auto'});}
function drawRot(D,Rt,X,n,st,o){o=o||{};const I=Rt.info(X),w=u2(s2(I.p,I.o)),hd=Rt.hd,sg=o.legSide||1,Xs=a2(I.p,m2(hd,sg*Math.abs(I.dz)));
D.at(st);D.seg(Rt.h1,a2(I.o,m2(u2(s2(I.o,Rt.h1)),6)),'rot');D.line(I.o,ds(I.o,I.bar)>ds(I.o,I.p)?I.bar:I.p,'tr',0,6);D.sq(I.o,I.p,a2(I.o,hd),'thin');D.pt(I.o,'O_'+n+'′','aux',{pos:'auto'});
D.at(st+1);const xd=F(X)[0]+(o.dimDx||-9);D.dim([xd,-X[2]],[xd,-Rt.zh],'Δz','dim');D.seg(F(X),[xd-3*Math.sign(o.dimDx||-9),-X[2]],'link');
D.seg(I.p,Xs,'thin');D.sq(I.p,Xs,I.o,'thin');D.tick(I.p,Xs,2);D.tick([xd,-X[2]],lp2([xd,-X[2]],[xd,-Rt.zh],.45),2);D.seg(I.o,Xs,'thin');D.lab(lp2(I.o,Xs,.55),'R_'+n,'thin',{pos:'auto'});
D.at(st+2);D.arc(I.o,I.R,Xs,I.bar,'thin');D.pt(I.bar,'~'+n+'′','bar');D.seg(I.bar,[I.bar[0],-Rt.zh],'link');D.pt([I.bar[0],-Rt.zh],'~'+n+'″','bar',{pos:'n'});
return I;}
const rotSteps=(n,h,ax)=>[
{t:'След и центр вращения '+n,v:`${n}′O_${n}′ ⟂ ${h}′,  O_${n}′ ∈ ${h}′`,s:`${n} вращается по окружности в плоскости ⟂ ${h}. На π₁ эта плоскость — прямая через ${n}′ ⟂ ${h}′ (след), центр O_${n} — на оси.`},
{t:'Натуральный радиус R_'+n,v:`R_${n} = √(|O_${n}′${n}′|² + Δz²),  Δz = z_${n} − z_${h}`,s:`Радиус наклонён — на π₁ он укорочен. Натуральная длина — гипотенуза: катет |O_${n}′${n}′| и катет Δz (берём циркулем на π₂ — размер со стрелками, откладываем от ${n}′ под прямым углом).`},
{t:`Стоп: ${n}̄ на следе на расстоянии R_${n}`,v:`|O_${n}′${n}̄′| = R_${n};  ${n}̄″ ∈ ${h}″`,s:`Вот момент «хватит крутить»: радиус лёг горизонтально, плоскость ∥ π₁. На π₂ все повёрнутые точки — на ${h}″.`}];
const T=[];
T.push((()=>{const P={K:[54,44,2],L:[94,10,50],M:[14,12,46]},zh=38,E1=atZ(P.K,P.L,zh),E2=atZ(P.K,P.M,zh);
const D=Dw();base(D,P,['K'],[['K','L','main','a'],['K','M','main','b']]);
D.at(1);D.line(F(E1),F(E2),'rot',10,10);{const sg=Math.sign(F(E2)[0]-F(E1)[0])||1;D.lab(a2(F(E2),[sg*11,0]),'h″ ∥ x_{12}','rot',{pos:sg>0?'e':'w'});}[[E1,'1'],[E2,'2']].forEach(([X,n])=>{D.seg(F(X),Hp(X),'link');D.pt(F(X),n+'″','aux');D.pt(Hp(X),n+'′','aux');});
D.line(Hp(E1),Hp(E2),'rot',12,12);D.lab(a2(Hp(E2),m2(u2(s2(Hp(E2),Hp(E1))),12)),'h′ ≡ i′','rot',{pos:'auto'});
const Rt=rotH(E1,E2,P.K),I=drawRot(D,Rt,P.K,'K',2,{dimDx:9});
D.at(5);D.seg(Hp(E1),I.bar,'bar');D.seg(Hp(E2),I.bar,'bar');const phi=ang2(I.bar,Hp(E1),Hp(E2));D.ang(I.bar,Hp(E1),Hp(E2),12,'φ = '+fm(phi)+'°','res');
const ok=near(phi,ang3(P.K,P.L,P.M))&&near2(I.bar,Hp(Rt.rot(P.K)));
return{id:'ang',n:1,sh:'Угол прямых',t:'Угол между пересекающимися прямыми',m:'вращение вокруг горизонтали',D,ok,
cond:'Определить натуральную величину угла между пересекающимися прямыми a и b (a ∩ b = K).',
A:['Две прямые задают плоскость. Угол виден без искажения, когда плоскость ∥ π₁.','Проводим горизонталь h этой плоскости: она пересекает a в точке 1, b — в точке 2.','Крутим вокруг h: точки 1 и 2 на оси — стоят, движется одна вершина K.','K — по следу ⟂ h′, натуральный радиус — гипотенуза (проекция и Δz).','Угол 1K̄2 на π₁ — натуральная величина.'],
Bs:['a ∩ b = K  ⇒  (a, b) — плоскость','h ⊂ (a, b),  h ∥ π₁;  1 = h ∩ a,  2 = h ∩ b','поворот вокруг h до (a, b) ∥ π₁ ⇔ |O′K̄′| = R_K','φ = ∠1K̄2 без искажения'],
steps:[{t:'Горизонталь h = 12',v:'h″ ∥ x₁₂;  1″ = h″ ∩ a″,  2″ = h″ ∩ b″;  1′ ∈ a′,  2′ ∈ b′;  h′ = 1′2′',s:'Горизонталь — на любой высоте между вершиной и концами прямых, чтобы пересечь обе. Точки 1 и 2 опускаем линиями связи на a′ и b′.'},
...rotSteps('K','h'),
{t:'Угол — натуральная величина',v:`φ = ∠1′K̄′2′ = ${fm(phi)}°`,s:'Соединяем K̄′ с неподвижными 1′ и 2′ — это повёрнутые прямые a и b. Угол между ними без искажения. Если вышел тупой — угол между прямыми равен смежному.'}],
ans:`φ = ${fm(phi)}°`,
err:['Меряют угол на π₁ или π₂ без поворота — он искажён.','Откладывают по следу проекцию |O′K′| вместо натурального R.','Проводят горизонталь только через одну прямую — нужна точка на каждой.']};})());
T.push((()=>{const P={A:[92,12,12],B:[52,48,46],C:[18,14,28]},E=atZ(P.A,P.B,P.C[2]);
const D=Dw();base(D,P,['A','B','C'],[['A','B'],['B','C'],['C','A']],{x0:-100});
D.at(1);drawH(D,P.C,E,['C','1']);
const hd=u2(s2(Hp(E),Hp(P.C))),pts=['A','B','C'].map(n=>Hp(P[n])),X=axisAway(pts,pp(hd),24,hd);
const Q0={};['A','B','C'].forEach(n=>Q0[n]=img(X,Hp(P[n]),P[n][2]));
const far0=[['A','B'],['B','C'],['A','C']].sort((p,q)=>ds(Q0[q[0]],Q0[q[1]])-ds(Q0[p[0]],Q0[p[1]]))[0],Xp0=X2(Q0[far0[0]],s2(Q0[far0[1]],Q0[far0[0]]),X.O,X.e);
const ends=[X.t0,X.t1],swapA=Math.abs(dt(Xp0,X.e)-Math.min(...ends.map(t=>t)))<Math.abs(dt(Xp0,X.e)-Math.max(...ends));
D.at(2);drawAxis(D,X,'x_{14} ⟂ h′','π_1','π_4',[...['A','B','C'].map(n=>Q0[n]),Xp0],'ax2',swapA);D.seg(Hp(E),footOn(Hp(E),X),'thin');D.sq(footOn(Hp(E),X),Hp(E),a2(footOn(Hp(E),X),X.e),'ax2');
const Q={};['A','B','C'].forEach(n=>Q[n]=img(X,Hp(P[n]),P[n][2]));
D.at(3);['A','B','C'].forEach((n,i)=>{D.seg(Hp(P[n]),Q[n],'link');D.pt(Q[n],n+'_4','v4');D.tick([F(P[n])[0],0],F(P[n]),i+1,'tk',{till:3});D.tick(footOn(Hp(P[n]),X),Q[n],i+1,'tk',{till:3});});
const far=[['A','B'],['B','C'],['A','C']].sort((p,q)=>ds(Q[q[0]],Q[q[1]])-ds(Q[p[0]],Q[p[1]]))[0];D.line(Q[far[0]],Q[far[1]],'v4',6,6);D.lab(lp2(Q[far[0]],Q[far[1]],1.08),'(ABC)_4','v4',{pos:'auto'});
const L0=Q[far[0]],L1=Q[far[1]],Xp=X2(L0,s2(L1,L0),X.O,X.e),al=ang2(Xp,a2(Xp,u2(s2(L1,L0))),a2(Xp,X.e)),alpha=Math.min(al,180-al);
const tip=dt(s2(L1,Xp),u2(s2(L1,L0)))>0?L1:L0,axDir=dt(s2(footOn(tip,X),Xp),X.e)>=0?X.e:m2(X.e,-1);
D.at(4);{const near_=dt(s2(L0,Xp),u2(s2(L1,L0)))*dt(s2(L1,Xp),u2(s2(L1,L0)))>0?(ds(L0,Xp)<ds(L1,Xp)?L0:L1):null;if(near_)D.seg(near_,Xp,'v4');}
D.ang(Xp,tip,a2(Xp,m2(axDir,30)),16,'α','res');D.pt(Xp,'','res',{r:0});
const nrm=u3(c3(s3(P.B,P.A),s3(P.C,P.A))),ok=near(alpha,Math.acos(Math.abs(nrm[2]))*DEG);
return{id:'incl',n:2,sh:'Наклон плоскости',t:'Угол наклона плоскости ABC к π₁',m:'замена плоскостей проекций',D,ok,
cond:'Определить угол наклона плоскости треугольника ABC к горизонтальной плоскости проекций π₁.',
A:['Угол плоскости с π₁ виден, когда плоскость становится проецирующей для новой плоскости π₄ ⟂ π₁.','Проводим горизонталь h. Новую ось ставим x₁₄ ⟂ h′ — тогда h ⟂ π₄.','Переносим A, B, C на π₄ (сохраняется z) — треугольник становится прямой.','Угол между этой прямой и x₁₄ — искомый α.'],
Bs:['h ⊂ (ABC),  h ∥ π₁','π₄ ⟂ π₁,  π₄ ⟂ h  ⇒  (ABC) ⟂ π₄','(ABC)₄ — прямая;  α = ∠((ABC)₄, x₁₄)'],
steps:[{t:'Горизонталь h',v:'h″ ∥ x₁₂, C″ ∈ h″;  1″ = h″ ∩ A″B″;  1′ ∈ A′B′;  h′ = C′1′',s:'Через C — она средняя по высоте, поэтому h пересекает противоположную сторону AB внутри треугольника.'},
{t:'Новая ось x₁₄ ⟂ h′',v:'π₄ ⟂ π₁,  π₄ ⟂ h  ⇒  x₁₄ ⟂ h′',s:'Ось — в свободном месте. Прямой угол с h′ отмечаем.'},
{t:'Точки на π₄',v:'P′P₄ ⟂ x₁₄,  |P₄x₁₄| = |P″x₁₂| = z_P  (P = A, B, C)',s:'Заменили π₂ — сохраняется высота z: берём циркулем на π₂ (от точки до x₁₂) и откладываем от x₁₄ (штрихи — равные отрезки). Три точки легли на одну прямую — горизонталь видна точкой.'},
{t:'Угол наклона',v:`α = ∠((ABC)₄, x₁₄) = ${fm(alpha)}°  (продлеваем прямую до оси)`,s:'Ось x₁₄ — это след π₁ на π₄. Угол между прямой (ABC)₄ и x₁₄ — угол плоскости с π₁.'}],
ans:`α = ${fm(alpha)}°`,
err:['Ставят x₁₄ ∥ h′ — тогда плоскость не станет проецирующей.','Откладывают от x₁₄ y вместо z: при замене π₂ сохраняется высота.','Меряют угол не с осью x₁₄, а с x₁₂.']};})());
const EXTRA={};
EXTRA.incl=[(()=>{const P={A:[92,22,12],B:[54,58,50],C:[16,36,22]},E=atY(P.A,P.B,P.C[1]);
const D=Dw();base(D,P,['A','B','C'],[['A','B'],['B','C'],['C','A']],{x0:-100});
D.at(1);{const sg=Math.sign(Hp(E)[0]-Hp(P.C)[0])||1;D.line(Hp(P.C),Hp(E),'aux',6,10);D.lab(a2(Hp(E),[sg*11,0]),'f′ ∥ x_{12}','aux',{pos:sg>0?'e':'w'});
D.seg(F(E),Hp(E),'link');D.pt(Hp(E),'1′','aux');D.pt(F(E),'1″','aux');D.line(F(P.C),F(E),'aux',8,12);D.lab(a2(F(E),m2(u2(s2(F(E),F(P.C))),12)),'f″','aux',{pos:'auto'});}
const N=['A','B','C'],fd=u2(s2(F(E),F(P.C))),X=axisAway(N.map(n=>F(P[n])),pp(fd),24,fd),Q={};
N.forEach(n=>Q[n]=img(X,F(P[n]),P[n][1]));
const far=[['A','B'],['B','C'],['A','C']].sort((p,q)=>ds(Q[q[0]],Q[q[1]])-ds(Q[p[0]],Q[p[1]]))[0],L0=Q[far[0]],L1=Q[far[1]],Xp=X2(L0,s2(L1,L0),X.O,X.e);
const swapA=Math.abs(dt(Xp,X.e)-X.t0)<Math.abs(dt(Xp,X.e)-X.t1);
D.at(2);drawAxis(D,X,'x_{24} ⟂ f″','π_2','π_4',[...N.map(n=>Q[n]),Xp],'ax2',swapA);D.seg(F(E),footOn(F(E),X),'thin');D.sq(footOn(F(E),X),F(E),a2(footOn(F(E),X),X.e),'ax2');
D.at(3);N.forEach((n,i)=>{D.seg(F(P[n]),Q[n],'link');D.pt(Q[n],n+'_4','v4');D.tick([Hp(P[n])[0],0],Hp(P[n]),i+1,'tk',{till:3});D.tick(footOn(F(P[n]),X),Q[n],i+1,'tk',{till:3});});
D.line(L0,L1,'v4',6,6);D.lab(lp2(L0,L1,1.08),'(ABC)_4','v4',{pos:'auto'});
const al=ang2(Xp,a2(Xp,u2(s2(L1,L0))),a2(Xp,X.e)),beta=Math.min(al,180-al);
const tip=dt(s2(L1,Xp),u2(s2(L1,L0)))>0?L1:L0,axDir=dt(s2(footOn(tip,X),Xp),X.e)>=0?X.e:m2(X.e,-1);
D.at(4);{const near_=dt(s2(L0,Xp),u2(s2(L1,L0)))*dt(s2(L1,Xp),u2(s2(L1,L0)))>0?(ds(L0,Xp)<ds(L1,Xp)?L0:L1):null;if(near_)D.seg(near_,Xp,'v4');}
D.ang(Xp,tip,a2(Xp,m2(axDir,30)),16,'β','res');D.pt(Xp,'','res',{r:0});
const nrm=u3(c3(s3(P.B,P.A),s3(P.C,P.A))),ok=near(beta,Math.acos(Math.abs(nrm[1]))*DEG);
return{id:'incl',n:2,sh:'Наклон к π₂',t:'Угол наклона плоскости ABC к π₂',m:'замена плоскостей проекций',D,ok,
cond:'Определить угол наклона плоскости треугольника ABC к фронтальной плоскости проекций π₂.',
A:['Угол плоскости с π₂ виден, когда плоскость становится проецирующей для новой плоскости π₄ ⟂ π₂.','Проводим фронталь f. Новую ось ставим x₂₄ ⟂ f″ — тогда f ⟂ π₄.','Заменяем π₁ на π₄: переносим A, B, C (сохраняется глубина y) — треугольник становится прямой.','Угол между этой прямой и x₂₄ — искомый β.'],
Bs:['f ⊂ (ABC),  f ∥ π₂','π₄ ⟂ π₂,  π₄ ⟂ f  ⇒  (ABC) ⟂ π₄','(ABC)₄ — прямая;  β = ∠((ABC)₄, x₂₄)'],
steps:[{t:'Фронталь f',v:'f′ ∥ x₁₂, C′ ∈ f′;  1′ = f′ ∩ A′B′;  1″ ∈ A″B″;  f″ = C″1″',s:'Через C — она средняя по глубине y, поэтому f пересекает противоположную сторону AB внутри треугольника. Точку 1 поднимаем линией связи на A″B″.'},
{t:'Новая ось x₂₄ ⟂ f″',v:'π₄ ⟂ π₂,  π₄ ⟂ f  ⇒  x₂₄ ⟂ f″',s:'Остаётся фронтальная проекция, заменяем π₁. Ось — в свободном месте, перпендикулярно f″; прямой угол отмечаем.'},
{t:'Точки на π₄',v:'P″P₄ ⟂ x₂₄,  |P₄x₂₄| = |P′x₁₂| = y_P  (P = A, B, C)',s:'Заменили π₁ — сохраняется глубина y: берём циркулем на π₁ (от горизонтальной проекции до x₁₂) и откладываем от x₂₄ (штрихи — равные отрезки). Три точки легли на одну прямую — фронталь видна точкой.'},
{t:'Угол наклона',v:`β = ∠((ABC)₄, x₂₄) = ${fm(beta)}°  (продлеваем прямую до оси)`,s:'Ось x₂₄ — это след π₂ на π₄. Угол между прямой (ABC)₄ и x₂₄ — угол плоскости с π₂.'}],
ans:`β = ${fm(beta)}°`,
err:['Берут горизонталь вместо фронтали — получится угол с π₁, а не с π₂.','Ставят x₂₄ ∥ f″ — тогда плоскость не станет проецирующей.','Откладывают от x₂₄ высоты z вместо глубин y: при замене π₁ сохраняется y.','Меряют угол не с осью x₂₄, а с x₁₂.']};})()];
T.push((()=>{const P={A:[95,12,12],B:[55,52,48],C:[20,18,26]},E=atZ(P.A,P.B,P.C[2]);
const D=Dw();base(D,P,['A','B','C'],[['A','B'],['B','C'],['C','A']],{x0:-118});
D.at(1);drawH(D,P.C,E,['C','1']);
const hd=u2(s2(Hp(E),Hp(P.C))),N=['A','B','C'],X=axisAway(N.map(n=>Hp(P[n])),pp(hd),12,hd),Q={};
N.forEach(n=>Q[n]=img(X,Hp(P[n]),P[n][2]));
D.at(2);drawAxis(D,X,'x_{14} ⟂ h′','π_1','π_4',N.map(n=>Q[n]));D.seg(Hp(E),footOn(Hp(E),X),'thin');D.sq(footOn(Hp(E),X),Hp(E),a2(footOn(Hp(E),X),X.e),'ax2');
D.at(3);N.forEach(n=>{D.seg(Hp(P[n]),Q[n],'link');D.pt(Q[n],n+'_4','v4');});
const far=[['A','B'],['B','C'],['A','C']].sort((p,q)=>ds(Q[q[0]],Q[q[1]])-ds(Q[p[0]],Q[p[1]]))[0],ld=u2(s2(Q[far[1]],Q[far[0]]));D.line(Q[far[0]],Q[far[1]],'v4',5,5);
const Y=axisAway(N.map(n=>Q[n]),ld,14,X.n),R5={};N.forEach(n=>R5[n]=img(Y,Q[n],distTo(X,Hp(P[n]))));
D.at(4);drawAxis(D,Y,'x_{45} ∥ (ABC)_4','π_4','π_5',N.map(n=>R5[n]));
D.at(5);N.forEach((n,i)=>{D.seg(Q[n],R5[n],'link');D.pt(R5[n],n+'_5','v5');D.tick(Hp(P[n]),footOn(Hp(P[n]),X),i+1,'tk',{till:5});D.tick(footOn(Q[n],Y),R5[n],i+1,'tk',{till:5});});
D.poly([R5.A,R5.B,R5.C],'fill');D.seg(R5.A,R5.B,'v5');D.seg(R5.B,R5.C,'v5');D.seg(R5.C,R5.A,'v5');
const mAB=lp2(R5.A,R5.B,.5),mAC=lp2(R5.A,R5.C,.5),M5=X2(mAB,pp(s2(R5.B,R5.A)),mAC,pp(s2(R5.C,R5.A))),Rc=ds(M5,R5.A);
D.at(6);[[mAB,R5.B,1],[mAC,R5.C,2]].forEach(([m,q,t])=>{const w=u2(pp(s2(q,m))),sg=dt(s2(M5,m),w)>0?1:-1;D.line(a2(m,m2(w,-5*sg)),a2(m,m2(w,(ds(M5,m)+6)*sg)),'thin2',0,0);D.sq(m,a2(m,m2(w,9*sg)),q,'aux');});D.circ(M5,Rc,'circ');D.pt(M5,'M_5','res');
const M4=X2(M5,Y.n,Q[far[0]],ld),d45=-distTo(Y,M5),Mh=a2(footOn(M4,X),m2(X.n,-d45)),zM=dt(s2(M4,footOn(M4,X)),X.n),Mf=[Mh[0],-zM];
D.at(7);D.seg(M5,M4,'link');D.pt(M4,'M_4','res');
D.at(8);D.seg(M4,Mh,'link');D.pt(Mh,'M′','res');D.tick(footOn(M5,Y),M5,4);D.tick(footOn(Mh,X),Mh,4);
D.at(9);D.seg(Mh,Mf,'link');D.pt(Mf,'M″','res');D.tick(footOn(M4,X),M4,5);D.tick([Mf[0],0],Mf,5);
const M3=[-Mh[0],Mh[1],zM],ok=near(ds(R5.A,R5.B),l3(s3(P.A,P.B)))&&near(ds(R5.B,R5.C),l3(s3(P.B,P.C)))&&near(l3(s3(M3,P.A)),l3(s3(M3,P.B)))&&near(l3(s3(M3,P.A)),l3(s3(M3,P.C)))&&Math.abs(d3(s3(M3,P.A),u3(c3(s3(P.B,P.A),s3(P.C,P.A)))))<.05;
const R={id:'nv',n:3,sh:'Натуральная величина',t:'Натуральная величина треугольника и центр описанной окружности',m:'замена плоскостей — дважды',D,ok,
cond:'Определить натуральную величину треугольника ABC. Найти центр M описанной окружности и показать его на π₁ и π₂.',
A:['Первая замена: x₁₄ ⟂ h′ — плоскость становится проецирующей (прямая на π₄).','Вторая замена: x₄₅ ∥ этой прямой — плоскость становится ∥ π₅: натуральная величина.','В натуральной величине строим центр M₅.','<b>Обратный переход</b> — те же замены в обратном порядке: M₅ → M₄ → M′ → M″, каждый раз линия связи ⟂ оси и то же расстояние.'],
Bs:['π₄ ⟂ π₁,  π₄ ⟂ h  ⇒  (ABC) ⟂ π₄','π₅ ⟂ π₄,  π₅ ∥ (ABC)  ⇒  △A₅B₅C₅ = △ABC','M ∈ (ABC)  ⇒  M₄ ∈ (ABC)₄'],
steps:[{t:'Горизонталь h',v:'h″ ∥ x₁₂, C″ ∈ h″;  1″ = h″ ∩ A″B″;  h′ = C′1′',s:'Через вершину со средней высотой — C.'},
{t:'Первая ось: x₁₄ ⟂ h′',v:'π₄ ⟂ π₁,  π₄ ⟂ h  ⇒  x₁₄ ⟂ h′',s:'Новая плоскость смотрит вдоль горизонтали — треугольник увидим «с ребра».'},
{t:'Треугольник на π₄ — прямая',v:'P′P₄ ⟂ x₁₄,  |P₄x₁₄| = z_P',s:'Сохраняется высота z (заменили π₂). A₄, B₄, C₄ — на одной прямой.'},
{t:'Вторая ось: x₄₅ ∥ (ABC)₄',v:'π₅ ⟂ π₄,  π₅ ∥ (ABC)  ⇒  x₄₅ ∥ A₄B₄C₄',s:'Новая плоскость параллельна треугольнику — увидим его без искажений.'},
{t:'Натуральная величина',v:'P₄P₅ ⟂ x₄₅,  |P₅x₄₅| = |P′x₁₄|',s:'Теперь заменяем π₁: сохраняется расстояние до π₄, а его видно на π₁ — от P′ до x₁₄ (штрихи). △A₅B₅C₅ = △ABC.'},
{t:'Центр M₅',v:'M₅ = (серединный ⟂ к A₅B₅) ∩ (серединный ⟂ к A₅C₅)',s:'В натуральной величине середины и прямые углы верные — строим здесь.'},
{t:'M₄ — на прямой (ABC)₄',back:1,v:'M₅M₄ ⟂ x₄₅,  M₄ ∈ (ABC)₄',s:'Назад так же, как вперёд: линия связи ⟂ x₄₅. Где на ней? M лежит в плоскости, а плоскость на π₄ — прямая. Пересечение — M₄.'},
{t:'M′ — расстояние с π₅',back:1,v:'M₄M′ ⟂ x₁₄,  |M′x₁₄| = |M₅x₄₅|',s:'При второй замене сохранялось расстояние до π₄: на π₁ это |M′x₁₄|, на π₅ — |M₅x₄₅|. Берём циркулем на π₅ и откладываем от x₁₄ (штрихи ||||).'},
{t:'M″ — расстояние с π₄',back:1,v:'M′M″ ⟂ x₁₂,  |M″x₁₂| = |M₄x₁₄|',s:'При первой замене сохранялась высота z: на π₄ это |M₄x₁₄|. Откладываем её от x₁₂ (штрихи |||||). Готово.'}],
ans:`|AB| = ${fm(ds(R5.A,R5.B))},  |BC| = ${fm(ds(R5.B,R5.C))},  |CA| = ${fm(ds(R5.C,R5.A))} мм;  R = ${fm(Rc)} мм`,
back:['Возвращаемся теми же заменами в обратном порядке: π₅ → π₄ → π₁ → π₂.','Каждый шаг: линия связи ⟂ своей оси и то расстояние, которое сохранялось при этой замене.','Место на первой линии связи даёт плоскость: на π₄ она прямая (ABC)₄.'],
err:['Строят серединные перпендикуляры на π₁ или π₄ — там треугольник искажён.','При возврате на π₁ откладывают z — а сохранялось расстояние до π₄ (|M₅x₄₅|).','Ставят x₄₅ не параллельно прямой (ABC)₄.']};
return R;})());
T.push((()=>{const P={A:[94,20,22],B:[48,52,52],C:[22,10,6]},E=atZ(P.B,P.C,P.A[2]);
const D=Dw();base(D,P,['A','B','C'],[['A','B'],['B','C'],['C','A']]);
D.at(1);drawH(D,P.A,E,['A','1'],'rot');
const Rt=rotH(P.A,E,P.B),I=drawRot(D,Rt,P.B,'B',2,{dimDx:8}),e=Hp(E),oC=ft(Hp(P.C),Rt.h1,Rt.hd),Cb=X2(I.bar,s2(e,I.bar),Hp(P.C),s2(Hp(P.C),oC));
D.at(5);D.span([oC,Hp(P.C),Cb],'tr');D.seg(Rt.h1,a2(oC,m2(u2(s2(oC,Rt.h1)),5)),'rot');D.sq(oC,Hp(P.C),a2(oC,Rt.hd),'thin');D.line(I.bar,e,'bar',0,ds(e,Cb)+4);D.pt(Cb,'~C′','bar');
D.poly([Hp(P.A),I.bar,Cb],'fill');D.seg(Hp(P.A),I.bar,'bar');D.seg(Hp(P.A),Cb,'bar');
const a=Hp(P.A),lb=ds(a,I.bar),lc=ds(a,Cb),Db=lp2(I.bar,Cb,lb/(lb+lc));
D.at(6);D.seg(a,Db,'res');D.pt(Db,'~D′','res');D.ang(a,I.bar,Db,10,'','res');D.ang(a,Db,Cb,12,'','res');
const Dh=X2(Db,pp(Rt.hd),Hp(P.B),s2(Hp(P.C),Hp(P.B))),t=(Dh[0]-Hp(P.B)[0])/(Hp(P.C)[0]-Hp(P.B)[0]),D3=lp3(P.B,P.C,t);
D.at(7);{const o=ft(Dh,Rt.h1,Rt.hd);D.line(o,ds(o,Db)>ds(o,Dh)?Db:Dh,'tr',0,5);D.seg(Rt.h1,a2(o,m2(u2(s2(o,Rt.h1)),5)),'rot');D.sq(o,Dh,a2(o,Rt.hd),'thin');}D.pt(Dh,'D′','res');
D.at(8);D.seg(Dh,F(D3),'link');D.pt(F(D3),'D″','res');D.seg(F(P.A),F(D3),'res');D.seg(a,Dh,'res');
const ok=near(ang3(P.A,P.B,D3),ang3(P.A,D3,P.C))&&near2(Cb,Hp(Rt.rot(P.C)));
return{id:'bis',n:4,sh:'Биссектриса',t:'Биссектриса угла A треугольника ABC',m:'вращение вокруг горизонтали + точка назад',D,ok,
cond:'Построить проекции биссектрисы AD угла A треугольника ABC (D ∈ BC).',
A:['Биссектрису можно провести только в натуральной величине — повернём треугольник вокруг горизонтали h до ∥ π₁.','h — через A (средняя высота): A и точка 1 на оси стоят.','Поворачиваем B по радиусу, C̄ — через неподвижную 1.','В натуральной величине делим угол Ā пополам — точка D̄ на B̄C̄.','<b>Назад:</b> D лежит на ребре BC — возвращаем её по следу прямо на B′C′, потом на B″C″.'],
Bs:['h ⊂ (ABC),  A ∈ h;  поворот до (ABC) ∥ π₁','∠B̄ĀD̄ = ∠D̄ĀC̄ (в натуральной величине)','D ∈ BC:  D′ = след D̄ ∩ B′C′'],
steps:[{t:'Ось i ≡ h через A',v:'h″ ∥ x₁₂, A″ ∈ h″;  1″ = h″ ∩ B″C″;  h′ = A′1′ ≡ i′',s:'A средняя по высоте — горизонталь через неё пересекает BC в точке 1. A и 1 при повороте не двигаются.'},
...rotSteps('B','h'),
{t:'C̄ — через неподвижную 1',v:'C ∈ B1 ⇒ C̄′ = (B̄′1′) ∩ (след C ⟂ h′)',s:'Радиус для C не нужен: C лежит на прямой B1, а 1 на оси и стоит. Значит C̄ — на прямой B̄1, и на своём следе ⟂ h′; пересечение — C̄′. Угол поворота при этом мерить не нужно: вся плоскость поворачивается как одно целое, поэтому прямая, проходящая через точку оси, и после поворота проходит через неё — этим и задаётся «тот же угол».'},
{t:'Биссектриса в натуральной величине',v:'∠B̄′A′D̄′ = ∠D̄′A′C̄′,  D̄′ ∈ B̄′C̄′',s:'Делим угол при A пополам (циркулем или транспортиром) до стороны B̄C̄.'},
{t:'D′ — точка на ребре',back:1,v:'D̄′D′ ⟂ h′,  D′ ∈ B′C′',s:'D̄ возвращается по своему следу ⟂ h′ до B′C′ — ведь D лежит на ребре BC. Вторая линия не нужна: её даёт ребро.'},
{t:'D″ и биссектриса',back:1,v:'D′D″ ⟂ x₁₂,  D″ ∈ B″C″;  A′D′, A″D″',s:'Линия связи вверх до B″C″. Соединяем с A — проекции биссектрисы. На π₁ и π₂ она НЕ делит угол пополам — так и должно быть.'}],
ans:'A′D′ и A″D″ — проекции биссектрисы',back:['Точка на ребре возвращается сразу: след ⟂ h′ ∩ проекция ребра.','На π₂ — линией связи на ту же сторону.'],
err:['Делят пополам угол на π₁ — там угол искажён, биссектриса выйдет неверной.','Возвращают D̄ не по следу ⟂ h′, а по линии связи.']};})());
T.push((()=>{const P={A:[96,10,14],B:[40,42,44],C:[75,4,40],Dd:[15,40,14]};
const D=Dw();base(D,P,['A','B','C','Dd'],[['A','B','main','a'],['C','Dd','main','b']],{x0:-118});
const N=['A','B','C','Dd'],e=u2(s2(Hp(P.B),Hp(P.A))),X=axisAway(N.map(n=>Hp(P[n])),e,12,[0,1]),Q={};N.forEach(n=>Q[n]=img(X,Hp(P[n]),P[n][2]));
D.at(1);drawAxis(D,X,'x_{14} ∥ a′','π_1','π_4',N.map(n=>Q[n]));
D.at(2);N.forEach((n,i)=>{D.seg(Hp(P[n]),Q[n],'link');D.pt(Q[n],(n==='Dd'?'D':n)+'_4','v4');});D.seg(Q.A,Q.B,'v4');D.seg(Q.C,Q.Dd,'v4');D.lab(lp2(Q.A,Q.B,.5),'a_4 = |AB|','v4',{pos:'auto',sm:1});
const ld=u2(s2(Q.B,Q.A)),Y=(()=>{const s=Math.max(...N.map(n=>dt(Q[n],ld)))+14,O=m2(ld,s);return{O,e:pp(ld),n:ld,t0:Math.min(...N.map(n=>dt(Q[n],pp(ld)))),t1:Math.max(...N.map(n=>dt(Q[n],pp(ld))))};})();
D.at(3);drawAxis(D,Y,'x_{45} ⟂ a_4','π_4','π_5');D.seg(Q.B,footOn(Q.B,Y),'link');
const R5={};N.forEach(n=>R5[n]=img(Y,Q[n],distTo(X,Hp(P[n]))));
D.at(4);N.forEach(n=>D.seg(Q[n],R5[n],'link'));D.pt(R5.A,'a_5 = A_5 ≡ B_5','v5');D.pt(R5.C,'C_5','v5');D.pt(R5.Dd,'D_5','v5');D.line(R5.C,R5.Dd,'v5',6,6);D.lab(lp2(R5.C,R5.Dd,1.1),'b_5','v5',{pos:'auto'});
const N5=ft(R5.A,R5.C,s2(R5.Dd,R5.C)),dist=ds(R5.A,N5);
D.at(5);D.seg(R5.A,N5,'res');D.sq(N5,R5.A,R5.Dd,'res');D.pt(N5,'N_5','res');D.lab(lp2(R5.A,N5,.5),'d = '+fm(dist),'res',{pos:'auto',big:1});
const N4=X2(N5,Y.n,Q.C,s2(Q.Dd,Q.C)),M4=ft(N4,Q.A,ld);
D.at(6);D.seg(N5,N4,'link');D.pt(N4,'N_4','res');D.seg(N4,M4,'res');if(ds(N4,M4)>6)D.sq(M4,N4,Q.B,'res');D.pt(M4,'M_4','res');
const tN=dt(s2(N4,Q.C),u2(s2(Q.Dd,Q.C)))/ds(Q.C,Q.Dd),tM=dt(s2(M4,Q.A),ld)/ds(Q.A,Q.B),N3=lp3(P.C,P.Dd,tN),M3=lp3(P.A,P.B,tM);
D.at(7);D.seg(N4,Hp(N3),'link');D.seg(M4,Hp(M3),'link');D.pt(Hp(N3),'N′','res');D.pt(Hp(M3),'M′','res');D.seg(Hp(M3),Hp(N3),'res');
D.at(8);D.seg(Hp(N3),F(N3),'link');D.seg(Hp(M3),F(M3),'link');D.pt(F(N3),'N″','res');D.pt(F(M3),'M″','res');D.seg(F(M3),F(N3),'res');
const mn=s3(N3,M3),ok=near(dist,l3(mn))&&Math.abs(d3(mn,u3(s3(P.B,P.A))))<.05&&Math.abs(d3(mn,u3(s3(P.Dd,P.C))))<.05;
const R={id:'dll',n:5,sh:'Между прямыми',t:'Расстояние между скрещивающимися прямыми a и b',m:'замена плоскостей — дважды',D,ok,
cond:'Определить расстояние между скрещивающимися прямыми a (AB) и b (CD) и построить проекции общего перпендикуляра MN.',
A:['Расстояние видно, когда одна прямая стала точкой: тогда это перпендикуляр из точки на вторую прямую.','Первая замена: π₄ ∥ a — a₄ в натуральную величину.','Вторая замена: π₅ ⟂ a — a₅ стала точкой, b₅ — прямая.','Перпендикуляр из a₅ на b₅ — расстояние d.','<b>Назад:</b> N на b — по линиям связи; M на a, и MN ∥ π₅ ⇒ M₄N₄ ⟂ a₄. Дальше M, N — на свои прямые на π₁ и π₂.'],
Bs:['π₄ ⟂ π₁,  π₄ ∥ a  ⇒  a₄ = |AB|','π₅ ⟂ a  ⇒  a₅ — точка','MN ⟂ a, MN ⟂ b  ⇒  MN ∥ π₅,  d = |a₅N₅|'],
steps:[{t:'Ось x₁₄ ∥ a′',v:'π₄ ⟂ π₁,  π₄ ∥ a  ⇒  x₁₄ ∥ A′B′',s:'Сначала делаем a прямой уровня.'},
{t:'Прямые на π₄',v:'P′P₄ ⟂ x₁₄,  |P₄x₁₄| = z_P  (A, B, C, D)',s:'Заменили π₂ — сохраняется z. a₄ — в натуральную величину.'},
{t:'Ось x₄₅ ⟂ a₄',v:'π₅ ⟂ π₄,  π₅ ⟂ a  ⇒  x₄₅ ⟂ A₄B₄',s:'Плоскость, перпендикулярная прямой уровня, увидит её точкой.'},
{t:'Прямые на π₅',v:'P₄P₅ ⟂ x₄₅,  |P₅x₄₅| = |P′x₁₄|;  A₅ ≡ B₅',s:'Сохраняется расстояние до π₄ — его видно на π₁ от P′ до x₁₄. a стала точкой.'},
{t:'Расстояние d',v:`a₅N₅ ⟂ b₅  ⇒  d = |a₅N₅| = ${fm(dist)} мм`,s:'Перпендикуляр из точки на прямую — и есть кратчайшее расстояние, без искажения.'},
{t:'M₄, N₄',back:1,v:'N₅N₄ ⟂ x₄₅, N₄ ∈ b₄;   M₄N₄ ⟂ a₄, M₄ ∈ a₄',s:'N на b — линия связи до b₄. А M? MN ∥ π₅, значит, на π₄ M₄N₄ ∥ x₄₅, то есть ⟂ a₄. Опускаем перпендикуляр из N₄ на a₄ — это M₄.'},
{t:'M′, N′',back:1,v:'N₄N′ ⟂ x₁₄, N′ ∈ b′;   M₄M′ ⟂ x₁₄, M′ ∈ a′',s:'Точки на прямых: линии связи ⟂ x₁₄ до своих прямых на π₁.'},
{t:'M″, N″',back:1,v:'M′M″ ⟂ x₁₂, M″ ∈ a″;   N′N″ ⟂ x₁₂, N″ ∈ b″',s:'Так же на π₂. MN — общий перпендикуляр: на всех видах он соединяет a и b.'}],
ans:`d = ${fm(dist)} мм`,back:['Точка на прямой возвращается линией связи до этой прямой.','Вторая точка — по свойству: MN ∥ π₅ ⇒ M₄N₄ ⟂ a₄.'],
err:['Сводят в точку не ту прямую или ставят x₄₅ не ⟂ a₄.','На π₅ откладывают z — при второй замене сохраняется расстояние с π₁ до x₁₄.','M₄ ставят на глаз — нужен перпендикуляр из N₄ к a₄.']};
return R;})());
T.push((()=>{const P={A:[92,40,12],B:[54,8,36],C:[16,30,18],S:[46,52,58]},E=atY(P.B,P.C,P.A[1]);
const D=Dw();base(D,P,['A','B','C','S'],[['A','B'],['B','C'],['C','A']]);
D.at(1);D.line(Hp(P.A),Hp(E),'aux',6,10);{const sg=Math.sign(Hp(E)[0]-Hp(P.A)[0])||1;D.lab(a2(Hp(E),[sg*11,0]),'f′ ∥ x_{12}','aux',{pos:sg>0?'e':'w'});}D.seg(Hp(E),F(E),'link');D.pt(Hp(E),'1′','aux');D.pt(F(E),'1″','aux');
D.line(F(P.A),F(E),'aux',8,12);D.lab(a2(F(E),m2(u2(s2(F(E),F(P.A))),12)),'f″','aux',{pos:'auto'});
const fd=u2(s2(F(E),F(P.A))),N=['A','B','C','S'],X=axisAway(N.map(n=>F(P[n])),pp(fd),12,[-fd[1]*0,-1]),Q={};N.forEach(n=>Q[n]=img(X,F(P[n]),P[n][1]));
D.at(2);drawAxis(D,X,'x_{24} ⟂ f″','π_2','π_4',N.map(n=>Q[n]));D.seg(F(E),footOn(F(E),X),'thin');D.sq(footOn(F(E),X),F(E),a2(footOn(F(E),X),X.e),'ax2');
D.at(3);['A','B','C'].forEach((n,i)=>{D.seg(F(P[n]),Q[n],'link');D.pt(Q[n],n+'_4','v4');D.tick([F(P[n])[0],0],Hp(P[n]),i+1,'tk',{till:3});D.tick(footOn(F(P[n]),X),Q[n],i+1,'tk',{till:3});});
const far=[['A','B'],['B','C'],['A','C']].sort((p,q)=>ds(Q[q[0]],Q[q[1]])-ds(Q[p[0]],Q[p[1]]))[0];D.line(Q[far[0]],Q[far[1]],'v4',6,6);
D.at(4);D.seg(F(P.S),Q.S,'link');D.pt(Q.S,'S_4','v4');D.tick([F(P.S)[0],0],Hp(P.S),4);D.tick(footOn(F(P.S),X),Q.S,4);
const K4=ft(Q.S,Q[far[0]],s2(Q[far[1]],Q[far[0]])),dist=ds(Q.S,K4);
D.at(5);D.seg(Q.S,K4,'res');D.sq(K4,Q.S,Q[far[1]],'res');D.pt(K4,'K_4','res');D.lab(lp2(Q.S,K4,.5),'d = '+fm(dist),'res',{pos:'auto',big:1});
const Kf=X2(K4,X.n,F(P.S),X.e),yK=dt(s2(K4,footOn(K4,X)),X.n),Kh=[Kf[0],yK];
D.at(6);D.seg(K4,Kf,'link');D.line(F(P.S),Kf,'res',0,0);D.pt(Kf,'K″','res');D.lab(lp2(F(P.S),Kf,.5),'S″K″ ∥ x_{24}','res',{pos:'auto',sm:1});
D.at(7);D.seg(Kf,Kh,'link');D.pt(Kh,'K′','res');D.seg(Hp(P.S),Kh,'res');D.tick(footOn(K4,X),K4,5);D.tick([Kh[0],0],Kh,5);
const K3=[-Kf[0],yK,-Kf[1]],nrm=u3(c3(s3(P.B,P.A),s3(P.C,P.A))),dT=Math.abs(d3(s3(P.S,P.A),nrm));
const ok=near(dist,dT)&&Math.abs(d3(s3(K3,P.A),nrm))<.05&&near(l3(s3(P.S,K3)),dT);
return{id:'dpp',n:6,sh:'До плоскости',t:'Расстояние от точки S до плоскости ABC',m:'замена плоскостей (вдоль фронтали)',D,ok,
cond:'Определить расстояние от точки S до плоскости треугольника ABC и построить проекции основания перпендикуляра K.',
A:['Плоскость делаем проецирующей: новая плоскость π₄ ⟂ π₂, ось x₂₄ ⟂ f″ (фронталь).','Переносим A, B, C (сохраняется y) — плоскость на π₄ прямая; переносим S.','Перпендикуляр из S₄ к этой прямой — расстояние d, его основание K₄.','<b>Назад:</b> SK ∥ π₄ ⇒ S″K″ ∥ x₂₄; K″ — на линии связи из K₄. K′ — по линии связи с расстоянием |K₄x₂₄|.'],
Bs:['f ⊂ (ABC),  f ∥ π₂','π₄ ⟂ π₂,  π₄ ⟂ f  ⇒  (ABC) ⟂ π₄','SK ⟂ (ABC)  ⇒  SK ∥ π₄  ⇒  d = |S₄K₄|'],
steps:[{t:'Фронталь f',v:'f′ ∥ x₁₂, A′ ∈ f′;  1′ = f′ ∩ B′C′;  f″ = A″1″',s:'Через вершину со средней глубиной y — A.'},
{t:'Ось x₂₄ ⟂ f″',v:'π₄ ⟂ π₂,  π₄ ⟂ f  ⇒  x₂₄ ⟂ f″',s:'На этот раз заменяем π₁: новая плоскость стоит ⟂ π₂.'},
{t:'Плоскость на π₄ — прямая',v:'P″P₄ ⟂ x₂₄,  |P₄x₂₄| = |P′x₁₂| = y_P',s:'Заменили π₁ — сохраняется глубина y: берём на π₁ (от точки до x₁₂), откладываем от x₂₄.'},
{t:'Точка S₄',v:'S″S₄ ⟂ x₂₄,  |S₄x₂₄| = y_S',s:'Так же.'},
{t:'Расстояние d',v:`S₄K₄ ⟂ (ABC)₄  ⇒  d = |S₄K₄| = ${fm(dist)} мм`,s:'Плоскость проецирующая — перпендикуляр к ней виден в натуральную величину.'},
{t:'K″ — по свойству прямой',back:1,v:'K₄K″ ⟂ x₂₄;  SK ∥ π₄ ⇒ S″K″ ∥ x₂₄',s:'Линия связи из K₄. Второе место — S″K″ ∥ x₂₄ (прямая, параллельная π₄, на π₂ идёт параллельно оси x₂₄).'},
{t:'K′ — расстояние с π₄',back:1,v:'K″K′ ⟂ x₁₂,  |K′x₁₂| = |K₄x₂₄|',s:'Сохранялась глубина y — на π₄ это |K₄x₂₄|. Откладываем от x₁₂ вниз (штрихи).'}],
ans:`d = ${fm(dist)} мм`,back:['Линия связи ⟂ новой оси и то расстояние, что сохранялось при замене.','Место на линии связи — по свойству: SK ∥ π₄ ⇒ S″K″ ∥ x₂₄.'],
err:['Ставят x₂₄ ⟂ h″ — на π₂ нужна фронталь.','Откладывают от x₂₄ z — при замене π₁ сохраняется y.','Перпендикуляр опускают на ось, а не на прямую плоскости.']};})());
T.push((()=>{const P={A:[94,14,12],B:[30,36,40],C:[70,52,48],Dd:[48,4,52]};
const D=Dw();base(D,P,['A','B','C','Dd'],[['A','B'],['A','C'],['B','C'],['A','Dd'],['B','Dd']],{x0:-118});
const N=['A','B','C','Dd'],e=u2(s2(Hp(P.B),Hp(P.A))),X=axisAway(N.map(n=>Hp(P[n])),e,12,[0,1]),Q={};N.forEach(n=>Q[n]=img(X,Hp(P[n]),P[n][2]));
D.at(1);drawAxis(D,X,'x_{14} ∥ A′B′','π_1','π_4',N.map(n=>Q[n]));
D.at(2);N.forEach(n=>{D.seg(Hp(P[n]),Q[n],'link');D.pt(Q[n],(n==='Dd'?'D':n)+'_4','v4');});[['A','B'],['A','C'],['B','C'],['A','Dd'],['B','Dd']].forEach(([p,q])=>D.seg(Q[p],Q[q],p+q==='AB'?'res':'v4'));
const ld=u2(s2(Q.B,Q.A)),Y=(()=>{const s=Math.max(...N.map(n=>dt(Q[n],ld)))+14,O=m2(ld,s);return{O,e:pp(ld),n:ld,t0:Math.min(...N.map(n=>dt(Q[n],pp(ld)))),t1:Math.max(...N.map(n=>dt(Q[n],pp(ld))))};})();
D.at(3);drawAxis(D,Y,'x_{45} ⟂ A_4B_4','π_4','π_5');D.seg(Q.B,footOn(Q.B,Y),'link');
const R5={};N.forEach(n=>R5[n]=img(Y,Q[n],distTo(X,Hp(P[n]))));
D.at(4);N.forEach(n=>D.seg(Q[n],R5[n],'link'));D.pt(R5.A,'A_5 ≡ B_5','v5');D.pt(R5.C,'C_5','v5');D.pt(R5.Dd,'D_5','v5');D.seg(R5.A,R5.C,'v5');D.seg(R5.A,R5.Dd,'v5');
const phi=ang2(R5.A,R5.C,R5.Dd);
D.at(5);D.ang(R5.A,R5.C,R5.Dd,12,'φ = '+fm(phi)+'°','res');
const ab=u3(s3(P.B,P.A)),pr=Xp=>{const w=s3(Xp,P.A);return u3(s3(w,m3(ab,d3(w,ab))));},ok=near(phi,Math.acos(d3(pr(P.C),pr(P.Dd)))*DEG);
return{id:'dih',n:7,sh:'Угол плоскостей',t:'Угол между плоскостями ABC и ABD',m:'замена плоскостей — дважды',D,ok,
cond:'Определить угол между плоскостями треугольников ABC и ABD (общее ребро AB).',
A:['Угол между плоскостями виден, когда их общее ребро — точка: тогда обе плоскости — прямые.','Первая замена: π₄ ∥ AB.','Вторая замена: π₅ ⟂ AB — ребро точкой.','Угол между прямыми A₅C₅ и A₅D₅ — искомый.'],
Bs:['π₄ ⟂ π₁,  π₄ ∥ AB','π₅ ⟂ AB  ⇒  A₅ ≡ B₅,  (ABC) и (ABD) ⟂ π₅','φ = ∠C₅A₅D₅'],
steps:[{t:'Ось x₁₄ ∥ A′B′',v:'π₄ ⟂ π₁,  π₄ ∥ AB  ⇒  x₁₄ ∥ A′B′',s:'Ребро делаем прямой уровня.'},
{t:'Точки на π₄',v:'P′P₄ ⟂ x₁₄,  |P₄x₁₄| = z_P',s:'Сохраняется z. A₄B₄ = |AB|.'},
{t:'Ось x₄₅ ⟂ A₄B₄',v:'π₅ ⟂ π₄,  π₅ ⟂ AB  ⇒  x₄₅ ⟂ A₄B₄',s:'Ребро увидим точкой.'},
{t:'Точки на π₅',v:'P₄P₅ ⟂ x₄₅,  |P₅x₄₅| = |P′x₁₄|;  A₅ ≡ B₅',s:'Сохраняется расстояние до π₄ — его видно на π₁.'},
{t:'Угол между плоскостями',v:`φ = ∠C₅A₅D₅ = ${fm(phi)}°`,s:'Обе плоскости проходят через ребро-точку — видны прямыми. Угол между ними без искажения.'}],
ans:`φ = ${fm(phi)}°`,
err:['A₅ и B₅ не совпали — ошибка в x₄₅ или в отложенных расстояниях.','На π₅ откладывают z вместо |P′x₁₄|.']};})());
T.push((()=>{const P={A:[80,10,60],M:[92,36,4],Nn:[24,56,48]},E=atZ(P.M,P.Nn,P.A[2]);
const D=Dw();base(D,P,['A','M'],[['M','Nn','main','a']]);
D.at(0);D.line(F(P.Nn),F(E),'main',0,8);D.line(Hp(P.Nn),Hp(E),'main',0,8);
D.at(1);D.line(F(P.A),F(E),'rot',8,12);{const sg=Math.sign(F(E)[0]-F(P.A)[0])||1;D.lab(a2(F(E),[sg*13,0]),'h″ ∥ x_{12}','rot',{pos:sg>0?'e':'w'});}D.seg(F(E),Hp(E),'link');D.pt(F(E),'1″','aux');D.pt(Hp(E),'1′','aux');
D.line(Hp(P.A),Hp(E),'rot',8,14);D.lab(a2(Hp(E),m2(u2(s2(Hp(E),Hp(P.A))),14)),'h′ ≡ i′','rot',{pos:'auto'});
const Rt=rotH(P.A,E,P.M),I=drawRot(D,Rt,P.M,'M',2,{dimDx:-8}),e=Hp(E),a=Hp(P.A);
D.at(5);D.line(I.bar,e,'bar',4,30);D.lab(lp2(I.bar,e,1.35),'~a′','bar',{pos:'auto'});
const ad=u2(s2(e,I.bar)),Pb=ft(a,I.bar,ad),hgt=ds(a,Pb),sd=hgt/Math.sqrt(3),Bb=a2(Pb,m2(ad,-sd)),Cb=a2(Pb,m2(ad,sd));
D.at(6);D.seg(a,Pb,'thin2');D.sq(Pb,a,Cb,'aux');D.poly([a,Bb,Cb],'fill');D.seg(a,Bb,'bar');D.seg(a,Cb,'bar');D.seg(Bb,Cb,'bar');D.pt(Bb,'~B′','bar');D.pt(Cb,'~C′','bar');
const back=(Xb,n)=>{const Xh=X2(Xb,pp(Rt.hd),Hp(P.M),s2(Hp(P.Nn),Hp(P.M))),t=(Xh[0]-Hp(P.M)[0])/(Hp(P.Nn)[0]-Hp(P.M)[0]),X3=lp3(P.M,P.Nn,t);return{Xh,X3};};
const Bk=back(Bb),Ck=back(Cb);
const tOf=K=>(K.Xh[0]-Hp(P.M)[0])/(Hp(P.Nn)[0]-Hp(P.M)[0]);
const extA=(K,st)=>{const t=tOf(K);if(t>1){D.at(st);D.line(Hp(P.Nn),K.Xh,'main',0,6);}if(t<0){D.at(st);D.line(Hp(P.M),K.Xh,'main',0,6);}};
const backPt=(Xb,K,n,st)=>{const o=ft(Xb,Rt.h1,Rt.hd);D.at(st);D.line(o,ds(o,Xb)>ds(o,K.Xh)?Xb:K.Xh,'tr',0,5);D.seg(Rt.h1,a2(o,m2(u2(s2(o,Rt.h1)),5)),'rot');D.sq(o,Xb,a2(o,Rt.hd),'thin');D.pt(K.Xh,n+'′','res');extA(K,st);};
backPt(Bb,Bk,'B',7);backPt(Cb,Ck,'C',8);
D.at(9);[[Bk,'B'],[Ck,'C']].forEach(([K,n])=>{D.seg(K.Xh,F(K.X3),'link');D.pt(F(K.X3),n+'″','res');const t=tOf(K);if(t>1)D.line(F(P.Nn),F(K.X3),'main',0,6);if(t<0)D.line(F(P.M),F(K.X3),'main',0,6);});
D.at(10);[[P.A,Bk.X3],[P.A,Ck.X3],[Bk.X3,Ck.X3]].forEach(([p,q])=>{D.seg(F(p),F(q),'res');D.seg(Hp(p),Hp(q),'res');});
const s1=l3(s3(P.A,Bk.X3)),s2_=l3(s3(P.A,Ck.X3)),s3_=l3(s3(Bk.X3,Ck.X3)),ok=near(s1,s2_)&&near(s1,s3_);
return{id:'tri',n:8,sh:'Треугольник на прямой',t:'Равносторонний треугольник ABC: вершина A, сторона BC на прямой a',m:'вращение вокруг горизонтали + точки назад',D,ok,
cond:'Построить проекции равностороннего треугольника ABC с вершиной в точке A, сторона BC лежит на прямой a.',
A:['A и a задают плоскость. Фигуру строим в натуральной величине — поворачиваем плоскость вокруг горизонтали до ∥ π₁.','Горизонталь h — через A до прямой a (точка 1). A и 1 стоят.','Поворачиваем одну точку прямой a (M) — ā проходит через M̄ и неподвижную 1.','Строим треугольник в натуральную величину: высота — перпендикуляр из A на ā, сторона = 2·высота / √3.','<b>Назад:</b> B и C лежат на a — возвращаются по следам ⟂ h′ прямо на a′, потом на a″.'],
Bs:['(A, a) — плоскость;  h ⊂ (A, a),  A ∈ h','поворот до ∥ π₁ ⇒ △AB̄C̄ строим в натуральную величину','B, C ∈ a ⇒ B′ = след B̄ ∩ a′'],
steps:[{t:'Ось i ≡ h через A',v:'h″ ∥ x₁₂, A″ ∈ h″;  1″ = h″ ∩ a″;  1′ ∈ a′;  h′ = A′1′',s:'Горизонталь плоскости (A, a): через A до прямой a.'},
...rotSteps('M','h'),
{t:'Прямая a после поворота',v:'1 ∈ i ⇒ 1̄ ≡ 1;  ā′ = M̄′1′',s:'Прямая a проходит через точку 1 на оси — 1 не двигается. Значит повёрнутая прямая ā проходит через M̄ и 1: ā′ = M̄′1′. Угол поворота при этом мерить не нужно: вся плоскость поворачивается как одно целое, поэтому прямая, проходящая через точку оси, и после поворота проходит через неё — этим и задаётся «тот же угол».'},
{t:'Треугольник в натуральную величину',v:'A′P̄ ⟂ ā′;  |B̄′C̄′| = 2|A′P̄| / √3,  P̄ — середина B̄′C̄′',s:'Высота равностороннего треугольника — перпендикуляр из A на ā. Сторону откладываем от основания высоты в обе стороны.'},
{t:'B′ — назад по следу до a′',back:1,v:'B̄′B′ ⟂ h′ (след B);   B′ = след ∩ a′',
s:'Как B попала в B̄? При повороте вокруг h она шла по окружности в плоскости ⟂ h, а на π₁ эта окружность — отрезок ⟂ h′ (след). Назад — по тому же следу: из B̄′ проводим прямую ⟂ h′ (до h′ — там центр поворота, отмечен прямой угол). Где остановиться? B лежит на прямой a, значит B′ — там, где след пересёк a′.'},
{t:'C′ — так же',back:1,v:'C̄′C′ ⟂ h′ (след C);   C′ = след ∩ a′',
s:'Тот же приём: прямая из C̄′ ⟂ h′ — след C, её пересечение с a′ — это C′. Оба следа параллельны: все точки вращаются в плоскостях ⟂ одной оси.'},
{t:'B″, C″ — по линиям связи на a″',back:1,v:'B′B″ ⟂ x₁₂, B″ ∈ a″;   C′C″ ⟂ x₁₂, C″ ∈ a″',
s:'Точки на прямой: из B′ и C′ — линии связи вверх до a″. Высоту считать не нужно — её даёт сама прямая a″.'},
{t:'Треугольник на π₁ и π₂',back:1,v:'△A′B′C′,  △A″B″C″',s:'Соединяем B и C с A на обеих проекциях. На π₁ и π₂ треугольник не равносторонний — так и должно быть: равносторонний он только в натуральной величине.'}],
ans:'△A′B′C′, △A″B″C″ — проекции равностороннего треугольника',back:['Точки на прямой a возвращаются сразу: след ⟂ h′ ∩ a′.','На π₂ — линией связи на a″.'],
err:['Строят треугольник прямо на π₁ — там углы и длины искажены.','Поворачивают a без неподвижной точки 1 — нужна точка на оси.']};})());
T.push((()=>{const P={A:[68,42,48],M:[104,68,14],Nn:[14,30,46]},E=atZ(P.M,P.Nn,P.A[2]);
const D=Dw();base(D,P,['A','M'],[['M','Nn','main','a']]);
D.at(0);D.line(F(P.Nn),F(E),'main',0,8);D.line(Hp(P.Nn),Hp(E),'main',0,8);
D.at(1);D.line(F(P.A),F(E),'rot',8,12);{const sg=Math.sign(F(E)[0]-F(P.A)[0])||1;D.lab(a2(F(E),[sg*13,0]),'h″ ∥ x_{12}','rot',{pos:sg>0?'e':'w'});}D.seg(F(E),Hp(E),'link');D.pt(F(E),'1″','aux');D.pt(Hp(E),'1′','aux');
D.line(Hp(P.A),Hp(E),'rot',8,14);D.lab(a2(Hp(E),m2(u2(s2(Hp(E),Hp(P.A))),14)),'h′ ≡ i′','rot',{pos:'auto'});
const Rt=rotH(P.A,E,P.M),I=drawRot(D,Rt,P.M,'M',2,{dimDx:-8}),e=Hp(E),a=Hp(P.A);
D.at(5);D.line(I.bar,e,'bar',4,30);D.lab(lp2(I.bar,e,1.35),'~a′','bar',{pos:'auto'});
const ad=u2(s2(e,I.bar)),Pb=ft(a,I.bar,ad),hv=s2(a,Pb),d=l2(hv),Bb=a2(Pb,m2(ad,-d)),Cb=a2(Pb,m2(ad,d)),Db=a2(Cb,m2(hv,2)),Eb=a2(Bb,m2(hv,2));
D.at(6);D.seg(a,Pb,'thin2');D.sq(Pb,a,Cb,'aux');D.poly([Bb,Cb,Db,Eb],'fill');[[Bb,Cb],[Cb,Db],[Db,Eb],[Eb,Bb]].forEach(([p,q])=>D.seg(p,q,'bar'));D.circ(a,d,'circ');
D.pt(Bb,'~B′','bar');D.pt(Cb,'~C′','bar');D.pt(Db,'~D′','bar');D.pt(Eb,'~E′','bar');
const onA=(Xb)=>{const Xh=X2(Xb,pp(Rt.hd),Hp(P.M),s2(Hp(P.Nn),Hp(P.M))),t=(Xh[0]-Hp(P.M)[0])/(Hp(P.Nn)[0]-Hp(P.M)[0]);return{Xh,X3:lp3(P.M,P.Nn,t)};};
const Bk=onA(Bb),Ck=onA(Cb);
D.at(7);[[Bb,Bk,'B'],[Cb,Ck,'C']].forEach(([Xb,K,n])=>{const o=ft(Xb,Rt.h1,Rt.hd);D.span([o,Xb,K.Xh],'tr');D.seg(Rt.h1,a2(o,m2(u2(s2(o,Rt.h1)),5)),'rot');D.sq(o,Xb,a2(o,Rt.hd),'thin');D.pt(K.Xh,n+'′','res');D.seg(K.Xh,F(K.X3),'link');D.pt(F(K.X3),n+'″','res');});
const diag=(Xb,K)=>{const Xh=X2(Xb,pp(Rt.hd),K.Xh,s2(a,K.Xh)),t=ds(Xh,K.Xh)/ds(a,K.Xh)*(dt(s2(Xh,K.Xh),s2(a,K.Xh))>0?1:-1);return{Xh,X3:lp3(K.X3,P.A,t)};};
const Dk=diag(Db,Bk),Ek=diag(Eb,Ck);
D.at(8);D.line(Bb,Db,'thin2',0,0);D.line(Cb,Eb,'thin2',0,0);D.line(Bk.Xh,Dk.Xh,'aux',0,4);D.line(Ck.Xh,Ek.Xh,'aux',0,4);[[Db,Dk,'D'],[Eb,Ek,'E']].forEach(([Xb,K,n])=>{const o=ft(Xb,Rt.h1,Rt.hd);D.span([o,Xb,K.Xh],'tr');D.seg(Rt.h1,a2(o,m2(u2(s2(o,Rt.h1)),5)),'rot');D.sq(o,Xb,a2(o,Rt.hd),'thin');D.pt(K.Xh,n+'′','res');});
D.at(9);D.line(F(Bk.X3),F(Dk.X3),'aux',0,4);D.line(F(Ck.X3),F(Ek.X3),'aux',0,4);[Dk,Ek].forEach((K,i)=>{D.seg(K.Xh,F(K.X3),'link');D.pt(F(K.X3),(i?'E':'D')+'″','res');});
[[Bk,Ck],[Ck,Dk],[Dk,Ek],[Ek,Bk]].forEach(([p,q])=>{D.seg(F(p.X3),F(q.X3),'res');D.seg(p.Xh,q.Xh,'res');});
const sides=[[Bk,Ck],[Ck,Dk],[Dk,Ek],[Ek,Bk]].map(([p,q])=>l3(s3(p.X3,q.X3))),ok=sides.every(x=>near(x,sides[0]))&&near(l3(s3(Bk.X3,Dk.X3)),l3(s3(Ck.X3,Ek.X3)))&&near(l3(s3(Bk.X3,P.A)),l3(s3(Dk.X3,P.A)));
return{id:'sq',n:9,sh:'Квадрат',t:'Квадрат BCDE: A — центр, сторона BC на прямой a',m:'вращение вокруг горизонтали + точки назад через центр',D,ok,
cond:'Построить проекции квадрата BCDE: A — центр вписанной окружности, сторона BC лежит на прямой a.',
A:['Плоскость (A, a) поворачиваем вокруг горизонтали h до ∥ π₁ (как в задаче 8).','В натуральной величине: перпендикуляр из A на ā — половина стороны d. Строим квадрат.','<b>Назад:</b> B и C — на прямой a: по следам ⟂ h′ до a′.','D и E не на a. Их место даёт диагональ: D̄ на прямой B̄Ā, а A неподвижна ⇒ D на прямой BA. D′ = след D̄ ∩ B′A′.'],
Bs:['h ⊂ (A, a),  A ∈ h;  поворот до ∥ π₁','d = |ĀP̄|,  |B̄C̄| = 2d','B, C ∈ a;   D ∈ BA,  E ∈ CA (диагонали через центр)'],
steps:[{t:'Ось i ≡ h через A',v:'h″ ∥ x₁₂, A″ ∈ h″;  1″ = h″ ∩ a″;  h′ = A′1′',s:'Горизонталь плоскости (A, a).'},
...rotSteps('M','h'),
{t:'Прямая a после поворота',v:'ā′ = M̄′1′  (1 — на оси)',s:'Прямая a проходит через точку 1 на оси — она не двигается. Повёрнутая ā′ — через M̄′ и 1′. Угол поворота при этом мерить не нужно: вся плоскость поворачивается как одно целое, поэтому прямая, проходящая через точку оси, и после поворота проходит через неё — этим и задаётся «тот же угол».'},
{t:'Квадрат в натуральную величину',v:'A′P̄ ⟂ ā′,  d = |A′P̄|;  |P̄B̄′| = |P̄C̄′| = d',s:'A — центр: расстояние до стороны — половина стороны. Достраиваем квадрат B̄C̄D̄Ē.'},
{t:'B, C — на прямой a',back:1,v:'B̄′B′ ⟂ h′, B′ ∈ a′;  C′ так же;  B″, C″ ∈ a″',s:'Точки на прямой возвращаются сразу: след ∩ a′, потом линия связи до a″.'},
{t:'D′, E′ — через неподвижный центр',back:1,v:'D̄ ∈ B̄Ā ⇒ D′ = (D̄′ ⟂ h′) ∩ B′A′;  E′ = (Ē′ ⟂ h′) ∩ C′A′',s:'Диагональ BD проходит через центр A, а A на оси — значит, после обратного поворота D лежит на прямой BA. Пересечение её со следом D̄ — это D′.'},
{t:'D″, E″ и квадрат',back:1,v:'D″ ∈ B″A″,  E″ ∈ C″A″ (линии связи)',s:'Линии связи до B″A″ и C″A″. Проекции квадрата — параллелограммы: так и должно быть.'}],
ans:'B′C′D′E′, B″C″D″E″ — проекции квадрата',back:['Точка на прямой — сразу на её проекцию.','Точка вне прямой — по прямой через неподвижную точку оси (здесь диагональ через центр A).'],
err:['Возвращают D̄ «на глаз» по следу — без диагонали через A место не определено.','Берут сторону = |ĀP̄|, а это половина стороны.']};})());
return{T,EXTRA,byId:id=>T.find(t=>t.id===id),all:id=>{const t=T.find(x=>x.id===id);if(!t)return[];const ex=EXTRA[id]||[];return ex.length?[t].concat(ex).map((x,i)=>Object.assign({},x,{n:null,sh:i?x.sh:(id==='incl'?'Наклон к π₁':x.sh)})):[t];}};
})();
const LIVESHOW=(function(){
let S=null;
const{escH,mk,render,fm}=EPX;
const T=RK9.T;
const SECT=[{n:0,id:'start',t:'Начало'}].concat(T.map((t,i)=>({n:i+1,id:t.id,t:String(t.n),title:t.t})),[{n:T.length+1,id:'end',t:'Итог'}]);
function build(){const out=[{kind:'cover',sec:0},{kind:'legend',sec:0}];
T.forEach((t,i)=>out.push({kind:'task',sec:i+1,task:t,n:t.steps.length+1}));
out.push({kind:'back',sec:T.length+1},{kind:'end',sec:T.length+1});return out;}
const table=()=>`<table class="lx-tb"><thead><tr><th></th><th>x</th><th>y</th><th>z</th></tr></thead><tbody>${['A','B','C','S'].map(k=>`<tr><th>${k}</th>${P3[k].map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function slideHTML(sl,k){
if(sl.kind==='cover')return`<div class="lx-cover"><div class="lx-cv1"><p class="lx-kick">Онлайн-разбор · РК2</p><h1>РК2 за&nbsp;9&nbsp;шагов</h1>
      <p class="lx-lead">Любая задача билета — один из девяти типов. Решаем каждый как на листе: <b>А</b> — алгоритм словами, <b>Б</b> — в пространстве, <b>В</b> — на чертеже, шаг за шагом. И отдельно — как <b>возвращать точки назад</b>.</p>
      <p class="lx-paper">✏️ Лист в клетку, карандаш, линейка, циркуль — чертим вместе</p></div>
      <div class="lx-cv2"><h3>План</h3><ol class="lx-plan">${T.map(t=>`<li><b>${t.n}</b><span>${escH(t.t)}<small>${escH(t.m)}</small></span></li>`).join('')}</ol></div></div>`;
if(sl.kind==='legend')return`<div class="lx-leg"><p class="lx-kick">Перед началом</p><h2>Обозначения</h2><div class="lx-lg">
      <section><h3>Проекции точки</h3><dl>
        <dt>A′</dt><dd>на π₁ — горизонтальная (вид сверху)</dd><dt>A″</dt><dd>на π₂ — фронтальная (вид спереди)</dd>
        <dt>A<sub>4</sub>, A<sub>5</sub></dt><dd>на новых плоскостях π₄, π₅</dd><dt><span class="lx-ov">A</span>′</dt><dd>точка после поворота</dd>
        <dt>x<sub>12</sub>, x<sub>14</sub>, x<sub>45</sub></dt><dd>оси: между π₁ и π₂, π₁ и π₄, π₄ и π₅</dd></dl></section>
      <section><h3>Прямые</h3><dl><dt>h</dt><dd>горизонталь: h ∥ π₁, h″ ∥ x₁₂</dd><dt>f</dt><dd>фронталь: f ∥ π₂, f′ ∥ x₁₂</dd><dt>n</dt><dd>перпендикуляр к плоскости</dd><dt>i</dt><dd>ось вращения</dd></dl></section>
      <section><h3>Знаки</h3><dl><dt>∈ ⊂</dt><dd>принадлежит (точка, прямая)</dd><dt>∩</dt><dd>пересечение</dd><dt>⟂ ∥</dt><dd>перпендикулярно, параллельно</dd><dt>≡</dt><dd>совпадают</dd><dt>|AB|</dt><dd>натуральная величина</dd><dt>⇒</dt><dd>следовательно</dd></dl></section>
      <section><h3>Цвета на чертеже</h3><ul class="lx-cl">
        <li><i style="background:#111827"></i>данные — толсто</li><li><i class="ln" style="background:#a9b6c8"></i>линии связи</li><li><i class="ln" style="background:#374151"></i>построения — тонко (h, f, оси, следы)</li>
        <li><i style="background:#1d4ed8"></i>новые проекции и повёрнутое</li><li><i style="background:#ea580c"></i>то, что чертим на этом шаге</li><li><i style="background:#7c3aed"></i>шаг обратного перехода</li>
        <li><i style="background:#dc2626"></i>ответ</li><li><b class="lx-tks">| ||</b>равные отрезки (переносим циркулем)</li><li><b class="lx-bk">↩</b>обратный переход</li></ul></section></div></div>`;
if(sl.kind==='back')return`<div class="lx-leg"><p class="lx-kick">Главное за эфир</p><h2>Как возвращать точку назад</h2><div class="lx-bkg">
      <section><h3>После замены плоскостей</h3><ol>
        <li>Из точки на новой плоскости — <b>линия связи ⟂ новой оси</b> обратно.</li>
        <li>Где именно на ней — по свойству: точка в плоскости — на её прямой (задача 3), <b>SK ∥ π₄ ⇒ S″K″ ∥ x₂₄</b> (задача 6), <b>M₄N₄ ⟂ a₄</b> (задача 5).</li>
        <li>На следующую проекцию — линия связи и <b>то же расстояние</b>, что сохранялось при этой замене.</li></ol>
        <p class="lx-f">M₅ → M₄ ∈ (ABC)₄ &nbsp;·&nbsp; |M′x₁₄| = |M₅x₄₅| &nbsp;·&nbsp; |M″x₁₂| = |M₄x₁₄|</p></section>
      <section><h3>После вращения</h3><ol>
        <li>Точка возвращается <b>по своему следу ⟂ оси</b> (на π₁ — ⟂ h′).</li>
        <li>Точка на прямой — сразу: <b>след ∩ проекция прямой</b> (B, C на a — задача 8; D на BC — задача 4).</li>
        <li>Точка вне прямых — <b>через прямую через неподвижную точку оси</b>: D̄ ∈ B̄Ā ⇒ D ∈ BA (задача 9).</li></ol>
        <p class="lx-f">B′ = (B̄′ ⟂ h′) ∩ a′ &nbsp;·&nbsp; D′ = (D̄′ ⟂ h′) ∩ B′A′</p></section></div></div>`;
if(sl.kind==='end')return`<div class="lx-leg"><p class="lx-kick">Итог</p><h2>9 типов — 9 ответов</h2>
      <ol class="lx-ans2">${T.map(t=>`<li><b>${t.n}</b><span>${escH(t.t)}<small>${escH(t.m)}</small></span><em>${mk(t.ans)}</em></li>`).join('')}</ol>
      <p class="lx-lead">Вопросы — в чат или голосом. Закрепи сам: <b>nachert1830.ru → РК → РК2 за 9 шагов</b> и <b>Начерт → Способ вращения</b>.</p></div>`;
const t=sl.task,n=t.steps.length;
const head=`<p class="lx-kick">Задача ${t.n} · ${escH(t.m)}</p><h2>${escH(t.t)}</h2>`;
if(k===0)return`<div class="lx-pn">${head}<div class="lx-cond"><span>Условие</span>${escH(t.cond)}</div>
      <section class="lx-al"><h3><b>А</b>Алгоритм словами</h3><ol>${t.A.map(x=>`<li>${mk(x)}</li>`).join('')}</ol></section>
      <section class="lx-al lx-sym"><h3><b>Б</b>В пространстве</h3><ol>${t.Bs.map(x=>`<li>${mk(x)}</li>`).join('')}</ol></section></div>`;
if(k>n)return`<div class="lx-pn">${head}<div class="lx-ans"><span>Ответ</span><b>${mk(t.ans)}</b>${t.ok===false?'<i>⚠ проверка не сошлась</i>':''}</div>
      ${t.back?`<section class="lx-al lx-bks"><h3><b>↩</b>Обратный переход</h3><ul>${t.back.map(x=>`<li>${mk(x)}</li>`).join('')}</ul></section>`:''}
      <section class="lx-al lx-er"><h3><b>!</b>Где ошибаются</h3><ul>${t.err.map(x=>`<li>${mk(x)}</li>`).join('')}</ul></section></div>`;
const st=t.steps[k-1];
return`<div class="lx-pn">${head}
      <div class="lx-now${st.back?' bk':''}"><span class="lx-sn">${st.back?'↩ Обратный переход · ':''}Шаг ${k} из ${n}</span><h3>${mk(st.t)}</h3><p>${mk(st.s)}</p></div>
      <section class="lx-al lx-sym lx-v"><h3><b>В</b>На чертеже</h3><ol>${t.steps.map((x,j)=>`<li class="${j<k-1?'on':''}${j===k-1?' now':''}${x.back?' bk':''}"${j>k-1?' hidden':''}><span>${mk(x.v)}</span></li>`).join('')}</ol></section></div>`;}
const where=sl=>sl.kind==='task'?`Задача ${sl.task.n} · ${sl.task.t}`:sl.kind==='cover'?'РК2 за 9 шагов':sl.kind==='legend'?'Обозначения':sl.kind==='back'?'Как возвращать точку назад':'Итог';
function paint(){const R=S.root,sl=S.slides[S.i],main=R.querySelector('[data-lx-main]');
const same=S.cur===S.i&&sl.kind==='task';
if(!same){main.innerHTML=sl.kind==='task'?`<div class="lx-split"><div class="lx-ep" data-lx-ep></div><div class="lx-side" data-lx-side></div></div>`:`<div class="lx-full" data-lx-side></div>`;S.cur=S.i;
const ep=main.querySelector('[data-lx-ep]');if(S.ro)S.ro.disconnect();S.ro=null;if(ep&&window.ResizeObserver){S.ro=new ResizeObserver(()=>onResize());S.ro.observe(ep);}}
R.querySelector('[data-lx-side]').innerHTML=slideHTML(sl,S.k);
if(sl.kind==='task'){const box=R.querySelector('[data-lx-ep]'),n=sl.task.steps.length;render(box,sl.task,Math.min(S.k,n),S.k>n);
const now=R.querySelector('.lx-v li.now');if(now)try{now.scrollIntoView({block:'nearest'});}catch(e){}}
R.querySelector('[data-lx-where]').textContent=where(sl);
R.querySelectorAll('[data-lx-sec]').forEach(b=>{const j=+b.dataset.lxSec;b.classList.toggle('now',j===sl.sec);b.classList.toggle('done',j<sl.sec);});
R.querySelector('[data-lx-n]').textContent=sl.kind==='task'?(S.k===0?'условие':S.k>sl.n-1?'ответ':'шаг '+S.k+'/'+(sl.n-1)):(S.i+1)+'/'+S.slides.length;
clearPen();}
function go(d){const sl=S.slides[S.i],max=sl.n||0;
if(d>0){if(S.k<max)S.k++;else if(S.i<S.slides.length-1){S.i++;S.k=0;}}
else{if(S.k>0)S.k--;else if(S.i>0){S.i--;S.k=S.slides[S.i].n||0;}}
paint();}
function jump(sec){const j=S.slides.findIndex(s=>s.sec===sec);if(j>=0){S.i=j;S.k=0;paint();}}
function jumpTask(n){const j=S.slides.findIndex(s=>s.task&&s.task.n===n);if(j>=0){S.i=j;S.k=0;paint();}}
let cv=null,ctx=null,drawing=false,color='#e5232b';
function sizePen(){if(!cv)return;const r=devicePixelRatio||1;cv.width=innerWidth*r;cv.height=innerHeight*r;ctx=cv.getContext('2d');ctx.scale(r,r);ctx.lineCap='round';ctx.lineJoin='round';}
function clearPen(){if(ctx)ctx.clearRect(0,0,innerWidth,innerHeight);}
function setPen(on){S.pen=on;S.root.classList.toggle('pen',on);S.root.querySelector('[data-lx-pen]').classList.toggle('on',on);}
function setBoard(on){S.board=on;S.root.classList.toggle('board',on);S.root.querySelector('[data-lx-board]').classList.toggle('on',on);if(on)setPen(true);clearPen();}
function fs(){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen();}catch(e){}}
const tim=()=>{const s=Math.floor((Date.now()-S.t0)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function onResize(){sizePen();if(S){const sl=S.slides[S.i];if(sl.kind==='task'){const box=S.root.querySelector('[data-lx-ep]'),n=sl.task.steps.length;if(box)render(box,sl.task,Math.min(S.k,n),S.k>n);}}}
function view(v,start){
stop();const prevTheme=document.documentElement.dataset.theme||'';
try{if(prevTheme!=='light')applyTheme('light',false);}catch(e){}
v.innerHTML=`<div class="lx" data-lx>
      <div class="lx-bar" role="banner"><b class="lx-brand">Начерт · эфир</b>
       <nav class="lx-secs" aria-label="Задачи">${SECT.map(s=>`<button type="button" data-lx-sec="${s.n}"${s.title?` title="${escH(s.title)}"`:''}>${escH(s.t)}</button>`).join('')}</nav>
       <span class="lx-where" data-lx-where></span>
       <span class="lx-ctl"><button type="button" data-lx-act="prev" title="Назад (←)">‹</button><span data-lx-n></span><button type="button" data-lx-act="next" title="Дальше (→, пробел)">›</button>
        <button type="button" data-lx-pen data-lx-act="pen" title="Перо (P)">✎</button>${['#e5232b','#1a66cc','#0e1c33'].map(c=>`<button type="button" class="lx-col" data-lx-col="${c}" style="background:${c}" title="Цвет пера"></button>`).join('')}
        <button type="button" data-lx-act="clear" title="Стереть (C)">⌫</button><button type="button" data-lx-board data-lx-act="board" title="Белая доска (B)">▢</button>
        <button type="button" data-lx-act="fs" title="Полный экран (F)">⛶</button><a href="#/live" title="Выйти (Esc)">✕</a></span>
       <span class="lx-tm" data-lx-tm>0:00</span></div>
      <main class="lx-main" data-lx-main></main>
      <canvas class="lx-pen" data-lx-cv></canvas>
    </div>`;
const root=v.querySelector('[data-lx]');
S={slides:build(),i:0,k:0,cur:-1,pen:false,board:false,t0:Date.now(),prevTheme,root};
document.body.classList.add('liveshow');
cv=root.querySelector('[data-lx-cv]');sizePen();
const pos=e=>[e.clientX,e.clientY];
cv.addEventListener('pointerdown',e=>{if(!S||!S.pen)return;drawing=true;cv.setPointerCapture(e.pointerId);const[x,y]=pos(e);ctx.strokeStyle=color;ctx.lineWidth=e.pointerType==='pen'?3.5:4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke();});
cv.addEventListener('pointermove',e=>{if(!drawing)return;const[x,y]=pos(e);ctx.lineTo(x,y);ctx.stroke();});
const up=()=>{drawing=false;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
root.addEventListener('click',e=>{const b=e.target.closest('[data-lx-act],[data-lx-col],[data-lx-sec]');if(!b)return;
if(b.dataset.lxSec!=null){jump(+b.dataset.lxSec);return;}
if(b.dataset.lxCol){color=b.dataset.lxCol;setPen(true);return;}
const a=b.dataset.lxAct;if(a==='prev')go(-1);else if(a==='next')go(1);else if(a==='pen')setPen(!S.pen);else if(a==='clear')clearPen();else if(a==='board')setBoard(!S.board);else if(a==='fs')fs();});
S.keys=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;
if(k==='ArrowRight'||k===' '||k==='PageDown'){e.preventDefault();go(1);}
else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();go(-1);}
else if(k==='0')jump(0);else if(/^[1-9]$/.test(k))jumpTask(+k);
else if(k==='Home')jump(0);else if(k==='End')jump(SECT.length-1);
else if(k==='p'||k==='P'||k==='з'||k==='З')setPen(!S.pen);
else if(k==='c'||k==='C'||k==='с'||k==='С')clearPen();
else if(k==='b'||k==='B'||k==='и'||k==='И')setBoard(!S.board);
else if(k==='f'||k==='F'||k==='а'||k==='А')fs();
else if(k==='Escape'){if(S.board)setBoard(false);else if(S.pen)setPen(false);else if(!document.fullscreenElement)location.hash='#/live';}};
document.addEventListener('keydown',S.keys);addEventListener('resize',onResize);
S.timer=setInterval(()=>{const t=root.querySelector('[data-lx-tm]');if(t)t.textContent=tim();},1000);
paint();
if(/^[0-9]$/.test(start||''))jumpTask(+start);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(S&&S.root===root){T.forEach(t=>t._u=null);onResize();}});
return'Режим эфира';
}
function stop(){if(!S)return;if(S.ro)S.ro.disconnect();document.removeEventListener('keydown',S.keys);removeEventListener('resize',onResize);clearInterval(S.timer);
document.body.classList.remove('liveshow');try{if(S.prevTheme&&S.prevTheme!=='light')applyTheme(S.prevTheme,false);}catch(e){}S=null;cv=null;ctx=null;}
return{view,stop,_state:()=>S,_tasks:T};
})();
function viewLive(v,id){
id=/^q[\w]{4,40}$/.test(id||'')?id:'';
v.innerHTML=`<div data-ask-root="${id}"></div>`;
try{const c=JSON.parse(sessionStorage.getItem('ask_ctx')||'null');if(c&&!id){sessionStorage.removeItem('ask_ctx');let n=0;
const t=setInterval(()=>{const ta=v.querySelector('textarea');if(!ta&&++n<40)return;clearInterval(t);
if(ta&&!ta.value){ta.value=(c.q?c.q+'\n\n':'')+'(Мармелад не знал ответа · '+c.where+')';ta.dispatchEvent(new Event('input',{bubbles:true}));}},100);}}catch(e){}
return id?'Мой вопрос':'Задать вопрос';
}
function viewMethod(v){
const step=(n,t,p,h,l)=>`<li><span class="mt-n">${n}</span><div><b>${t}</b><p>${p}</p>${h?`<a href="${h}">${l} →</a>`:''}</div></li>`;
const pr=(t,p,src)=>`<div class="mt-pr"><b>${t}</b><p>${p}</p><small>${src}</small></div>`;
v.innerHTML=`<div class="wrap page mt"><div class="ptop">${crumbHTML([['Как мы учим']])}</div>
    <h1>Как мы учим</h1>
    <p class="mt-lead">Начерт — методический сервис по начертательной геометрии и инженерной графике. Его задача — чтобы ты построил своё задание сам и понимал каждый шаг, а не переписал готовый лист.</p>
    <h2>Путь к заданию</h2>
    <ol class="mt-st">
      ${step(1,'Подготовка уровнями','К каждому ДЗ и РК — навыки, из которых складывается решение. Уровень: условие → разбор по шагам на маленькой задаче → тест «где верно»: верный чертёж рядом с типичной ошибкой.','#/prep','Карта подготовки')}
      ${step(2,'Метод','«Как решать» у каждого задания: порядок построений и правила, на которые опирается каждый шаг.','#/dz','Задания')}
      ${step(3,'Свой вариант — сначала сам','Свой вариант открывается в режиме «Решаю сам»: построение шага скрыто, есть подсказка. Разбор по шагам — когда он нужен.')}
      ${step(4,'Самопроверка','«Типичные ошибки» у каждого задания; лист по инженерной графике — нормоконтроль по ГОСТ.')}
      ${step(5,'Повтор','Пройденная тема возвращается через 1 → 3 → 7 → 16 → 35 дней — так она не забудется к РК.')}
    </ol>
    <h2>Почему так</h2>
    <div class="mt-prs">
      ${pr('Сначала попытка, потом готовое','То, что додумал сам — даже с подсказкой, — помнится лучше увиденного.','Slamecka, Graf, 1978; Bjork, 1994')}
      ${pr('Проверка вместо перечитывания','Каждая попытка вспомнить укрепляет память сильнее, чем ещё один просмотр разбора.','Roediger, Karpicke, 2006')}
      ${pr('Разобранный пример для начала','Новичку сначала нужен полный пример, потом — задача целиком. Поэтому в уровне разбор идёт перед тестом.','Sweller, Cooper, 1985; Renkl, Atkinson, 2003')}
      ${pr('Верное рядом с ошибкой','Сравнение верного чертежа с типичной ошибкой учит замечать то, на что смотрят преподаватели.','Durkin, Rittle-Johnson, 2012')}
      ${pr('Интервальное повторение','Тот же материал через растущие промежутки, а не много раз за вечер.','Cepeda и др., 2006')}
      ${pr('Перечитывание не работает','Перечитывание и выделение маркером создают иллюзию знания — поэтому на сайте вместо них проверка себя.','Dunlosky и др., 2013')}
    </div>
    <h2>Откуда содержание</h2>
    <p>Условия задач, теория и методика — по учебным изданиям МГТУ им. Н.Э. Баумана (список — на странице <a href="#/about">«О проекте»</a>). Каждый чертёж — вычисленное построение, и каждое изменение сайта проходит автоматическую проверку.</p>
    <p class="mt-note">Разбор открыт всегда и бесплатно. Сайт лишь предлагает сначала разобраться — решать, как учиться, тебе.</p>
  </div>`;
NEXT=null;
return'Как мы учим';
}
function viewAbout(v){
v.innerHTML=`<div class="wrap page"><div class="ptop">${crumbHTML([['О проекте']])}</div><div id="w-about"></div></div>`;
NEXT=null;
if(PANES.about&&PANES.about.render)PANES.about.render($('w-about'));
return'О проекте';
}
const AUTHOR=(()=>{
let el=null,back=null;
const slide=(src,w,h,pos,alt)=>`<div class="aus-sl"><div class="aus-ph"><img src="${src}" width="${w}" height="${h}" style="object-position:${pos}" alt="${alt}" decoding="async"></div></div>`;
function build(){
el=document.createElement('div');el.className='aus';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Об авторе');
el.innerHTML=`<div class="aus-bg" data-x></div><div class="aus-sh">
      <div class="aus-grab" aria-hidden="true"><i></i></div>
      <div class="aus-hd"><div><b>Андрей Матханов</b></div>
        <button type="button" class="aus-x" data-x aria-label="Закрыть"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
      <div class="aus-vp"><div class="aus-tr">
        ${slide('../img/author-1.webp',1738,905,'49% 30%','Андрей Матханов и Лионель Месси')}
        ${slide('../img/author-2.webp',1254,1254,'50% 30%','Андрей Матханов и Илон Маск')}
      </div></div>
      <div class="aus-ft"><span class="aus-dots" aria-hidden="true"><i class="on"></i><i></i></span>
        <button type="button" class="aus-b gh" data-back hidden>Назад</button>
        <button type="button" class="aus-b pri" data-next>Далее<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></button></div>
    </div>`;
document.body.appendChild(el);
el.addEventListener('click',e=>{if(e.target.closest('[data-x]'))close();else if(e.target.closest('[data-next]'))stage(2);else if(e.target.closest('[data-back]'))stage(1);});
const sh=el.querySelector('.aus-sh');let y0=null,dy=0,t0=0;
const zone=e=>e.target.closest('.aus-grab,.aus-hd')&&!e.target.closest('button');
sh.addEventListener('pointerdown',e=>{if(!zone(e))return;y0=e.clientY;dy=0;t0=performance.now();el.classList.add('drag');sh.setPointerCapture(e.pointerId);});
sh.addEventListener('pointermove',e=>{if(y0==null)return;dy=e.clientY-y0;sh.style.setProperty('--dy',(dy>0?dy:dy/4)+'px');});
const up=()=>{if(y0==null)return;y0=null;el.classList.remove('drag');sh.style.removeProperty('--dy');
const fast=Math.abs(dy)/(performance.now()-t0)>.6;
if(dy>110||(fast&&dy>30))(el.classList.contains('full')?stage(1):close());
else if(dy<-60||(fast&&dy<-20))stage(2);};
sh.addEventListener('pointerup',up);sh.addEventListener('pointercancel',up);
document.addEventListener('keydown',e=>{if(!el.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')stage(2);if(e.key==='ArrowLeft')stage(1);});
}
function stage(n){const f=n===2;el.classList.toggle('full',f);
el.querySelectorAll('.aus-sl').forEach((x,i)=>x.classList.toggle('cur',i===n-1));
el.querySelectorAll('.aus-dots i').forEach((x,i)=>x.classList.toggle('on',i===n-1));
el.querySelector('[data-back]').hidden=!f;
el.querySelector('[data-next]').hidden=f;}
function open(){if(!el)build();back=document.activeElement;stage(1);document.documentElement.style.overflow='hidden';
requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('on');el.querySelector('[data-next]').focus({preventScroll:true});}));}
function close(){if(!el)return;el.classList.remove('on');document.documentElement.style.overflow='';
if(/^#\/author\b/.test(location.hash))try{history.replaceState(history.state,'','#/');}catch(e){}
try{back&&back.focus({preventScroll:true});}catch(e){}}
document.addEventListener('click',e=>{if(e.target.closest('[data-author]')){e.preventDefault();open();}});
return{open,close};
})();
function viewDoc(v,id){
const P=PANES[id];
v.innerHTML=`<div class="wrap page"><div class="ptop">${crumbHTML([['О проекте','#/about'],[P.title]])}</div><div id="w-doc"></div></div>`;
NEXT=null;
P.render($('w-doc'));
return P.title;
}
(function(){
const seen=new Set();
const mix=q=>{if(!q||!Array.isArray(q.o)||q.o.length<2||typeof q.c!=='number'||seen.has(q))return;seen.add(q);
let h=2166136261;for(const ch of String(q.q)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}
const idx=q.o.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){h=Math.imul(h^(h>>>15),2246822507)>>>0;const j=h%(i+1);[idx[i],idx[j]]=[idx[j],idx[i]];}
const o=idx.map(i=>q.o[i]);q.c=idx.indexOf(q.c);q.o=o;};
try{(typeof QUIZ!=='undefined'?QUIZ:[]).forEach(mix);}catch(e){}
try{COURSE.forEach(l=>(l.blocks||[]).forEach(b=>{if(b.t==='check')b.q.forEach(mix);}));}catch(e){}
try{if(window.IG)IG.lessons().forEach(l=>(l.blocks||[]).forEach(b=>{if(b.t==='check')b.q.forEach(mix);}));}catch(e){}
})();
function applyTheme(t,save){document.documentElement.dataset.theme=t;if(save)ST.set('theme',t);
document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content',t==='dark'?'#0b1424':'#ffffff'));}
(function(){
const th=ST.get('theme',null),mq=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)');
if(th==='light'||th==='dark')applyTheme(th);
else applyTheme('dark');
$('theme').onclick=()=>{const h=document.documentElement;h.classList.add('thm');applyTheme(h.dataset.theme==='dark'?'light':'dark',true);FX.buzz(10);setTimeout(()=>h.classList.remove('thm'),450);};
buildNav();
let h=location.hash;
try{const fv=$('footViews');if(fv)fv.innerHTML=FX.viewsHTML();}catch(e){}
route();
if(window.SEARCH&&SEARCH.warm)SEARCH.warm();
})();
