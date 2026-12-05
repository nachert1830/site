(function(){
'use strict';
const root=document.documentElement;
const vv=window.visualViewport;
function kb(){const nb=document.querySelector('.nav-bot');root.style.setProperty('--nbh',nb&&getComputedStyle(nb).display!=='none'?Math.round(nb.getBoundingClientRect().height)+'px':'0px');
if(!vv)return;const h=Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop));root.style.setProperty('--kb',h+'px');
const t=document.activeElement,typing=t&&/^(INPUT|TEXTAREA)$/.test(t.tagName)&&t.type!=='range'&&t.type!=='checkbox';
document.body&&document.body.classList.toggle('kb-open',h>80||(typing&&matchMedia('(pointer:coarse)').matches));}
if(vv){vv.addEventListener('resize',kb);vv.addEventListener('scroll',kb);}
document.addEventListener('focusin',()=>setTimeout(kb,60));document.addEventListener('focusout',()=>setTimeout(kb,120));
const isTxt=t=>t&&(t.tagName==='TEXTAREA'||(t.tagName==='INPUT'&&!/^(range|checkbox|radio|button|submit|file|color|hidden)$/.test(t.type)));
const LOCKED=new Set();let y0=null;
function lockOn(){document.querySelectorAll('.rkp-one .rk3-sol,.rkp-one .epx').forEach(el=>{if(LOCKED.has(el)||getComputedStyle(el).position!=='fixed')return;
const r=el.getBoundingClientRect(),pr=document.createElement('i');pr.style.cssText='position:absolute;visibility:hidden;width:0;height:var(--txh,0px)';el.appendChild(pr);
const txh=Math.round(pr.getBoundingClientRect().height);pr.remove();
el.style.setProperty('height',Math.round(r.height)+'px','important');el.style.setProperty('bottom','auto','important');
if(txh>0)el.style.setProperty('--txh',txh+'px');
LOCKED.add(el);});}
function lockOff(){LOCKED.forEach(el=>{el.style.removeProperty('height');el.style.removeProperty('bottom');el.style.removeProperty('--txh');});LOCKED.clear();try{window.liftAll&&liftAll();}catch(e){}}
document.addEventListener('focusin',e=>{const t=e.target;if(!isTxt(t)||!matchMedia('(pointer:coarse)').matches)return;
if(y0==null)y0=window.scrollY;lockOn();
if(t.tagName==='INPUT'&&!t.hasAttribute('enterkeyhint')&&t.closest('form,.lk-in,.aif-in,.sr-form'))t.setAttribute('enterkeyhint','send');
if(!t.hasAttribute('autocapitalize')&&t.type!=='search'&&t.type!=='email'&&t.type!=='url')t.setAttribute('autocapitalize','sentences');},true);
document.addEventListener('focusout',()=>setTimeout(()=>{if(isTxt(document.activeElement))return;lockOff();
if(y0!=null&&Math.abs(window.scrollY-y0)>2&&document.querySelector('.rkp-one'))window.scrollTo(0,y0);y0=null;},160),true);
window.addEventListener('hashchange',()=>{lockOff();y0=null;});
const LS={get(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const SEL='.lk-b,.mmg-b';
function place(el){const p=LS.get('mm_pos');if(!p||p.h!==location.hash)return;const w=el.offsetWidth||64,h=el.offsetHeight||64;
const x=Math.max(6,Math.min(innerWidth-w-6,p.x*innerWidth)),y=Math.max(60,Math.min(innerHeight-h-6,p.y*innerHeight));
el.classList.add('mm-free');el.style.setProperty('--mmx',x+'px');el.style.setProperty('--mmy',y+'px');}
function all(){document.querySelectorAll(SEL).forEach(place);}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.matches&&n.matches(SEL))place(n);else if(n.querySelectorAll)n.querySelectorAll(SEL).forEach(place);}})
.observe(document.documentElement,{childList:true,subtree:true});
window.addEventListener('resize',all);
window.addEventListener('hashchange',()=>{document.querySelectorAll(SEL).forEach(el=>{const p=LS.get('mm_pos');if(!p||p.h!==location.hash)el.classList.remove('mm-free');});});
let D=null;
document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest(SEL);if(!el||e.button>0)return;
const r=el.getBoundingClientRect();D={el,id:e.pointerId,x0:e.clientX,y0:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,on:false};},true);
document.addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;const mx=e.clientX-D.x0,my=e.clientY-D.y0;
if(!D.on){if(Math.hypot(mx,my)<10)return;D.on=true;D.el.classList.add('mm-free','mm-drag');try{D.el.setPointerCapture(e.pointerId);}catch(_){}}
const w=D.el.offsetWidth,h=D.el.offsetHeight,x=Math.max(6,Math.min(innerWidth-w-6,e.clientX-D.dx)),y=Math.max(60,Math.min(innerHeight-h-6,e.clientY-D.dy));
D.el.style.setProperty('--mmx',x+'px');D.el.style.setProperty('--mmy',y+'px');e.preventDefault();},{passive:false,capture:true});
function up(e){if(!D||(e&&e.pointerId!==D.id))return;const d=D;D=null;if(!d.on)return;d.el.classList.remove('mm-drag');
const r=d.el.getBoundingClientRect();LS.set('mm_pos',{x:r.left/innerWidth,y:r.top/innerHeight,h:location.hash});all();
const stop=ev=>{ev.stopPropagation();ev.preventDefault();};d.el.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>d.el.removeEventListener('click',stop,{capture:true}),400);
try{window.FX&&FX.buzz&&FX.buzz('light');}catch(_){}}
document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
window.addEventListener('hashchange',()=>setTimeout(kb,80));setTimeout(kb,400);
window.MMPANEL={kb,place:all};
})();
