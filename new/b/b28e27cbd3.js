const DRAW=(function(){
const PAL={
ink:'#15161a',
thin:'#15161a',
aux:'#3567b5',
res:'#c9302c',
grn:'#1f7a4f',
dim:'#3567b5',
conn:'#9dbbe0',
ghost:'#cfd2d8',
halo:'#ffd23f'
};
const W={main:2.3,thin:0.85,aux:1.1,res:2.5,conn:0.7,dim:0.8};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function el(tag,attrs,inner){
let s='<'+tag;
for(const k in attrs){if(attrs[k]!==undefined&&attrs[k]!==null)s+=' '+k+'="'+attrs[k]+'"';}
return inner!==undefined?s+'>'+inner+'</'+tag+'>':s+'/>';
}
const N=v=>Math.round(v*100)/100;
function measure(items){
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,any=false;
const add=(p,mx,my)=>{if(!p||!isFinite(p[0])||!isFinite(p[1]))return;any=true;
x0=Math.min(x0,p[0]-(mx||0));x1=Math.max(x1,p[0]+(mx||0));
y0=Math.min(y0,p[1]-(my||0));y1=Math.max(y1,p[1]+(my||0));};
let hasAxis=false,has3=false;
(items||[]).forEach(it=>{
switch(it.t){
case'axis':hasAxis=true;break;
case'axis3':hasAxis=true;has3=true;add([0,0],30,30);break;
case'zaxis':case'k45':break;
case'pt':add(it.at,it.l?22+String(it.l).length*5:5,it.l?28:6);break;
case'txt':add(it.at,String(it.s).length*3.6+8,11);break;
case'note':add(it.at,String(it.s).length*3.2+14,14);break;
case'circ':add([it.c[0]-it.r,it.c[1]-it.r]);add([it.c[0]+it.r,it.c[1]+it.r]);
if(it.l)add([it.c[0]+it.r*.7,it.c[1]-it.r*.7],20,14);break;
case'arc':arcPts(it).forEach(p=>add(p));break;
case'ell':{const R=Math.max(it.rx,it.ry);ellPts(it,24).forEach(p=>add(p));if(it.l)add([it.c[0]+R,it.c[1]-it.ry],20,12);break;}
case'poly':case'curve':(it.p||[]).forEach(p=>add(p,4,4));
if(it.l&&it.p)add(it.p[it.p.length-1],it.l.length*4+14,12);break;
case'hatch':(it.p||[]).forEach(p=>add(p));break;
case'ang':add(it.at,(it.r||20)+18,(it.r||20)+18);break;
case'line':case'ray':{const[a,b]=extend(it.a,it.b,it.e0===undefined?14:it.e0,it.e1===undefined?14:it.e1);
add(a,5,5);add(b,it.l?String(it.l).length*4+12:5,12);break;}
default:
if(it.a)add(it.a,it.l?12:5,it.l?12:5);
if(it.b)add(it.b,it.l?String(it.l).length*4+12:5,12);
if(it.at)add(it.at,10,10);
}
});
if(!any)return null;
if(hasAxis){y0=Math.min(y0,-16);y1=Math.max(y1,16);}
if(has3){x0=Math.min(x0,-20);x1=Math.max(x1,20);}
return{x0:x0-(hasAxis?34:14),y0:y0-(has3?22:12),x1:x1+(hasAxis?26:14),y1:y1+(has3?22:12)};
}
function svg(scene){
const pad=scene.pad===undefined?10:scene.pad;
let W0=scene.w,H0=scene.h,ox=scene.ox||0,oy=scene.oy||0;
if(scene.fit!==false){
const m=measure(scene.fitTo||scene.items);
if(m){W0=m.x1-m.x0;H0=m.y1-m.y0;ox= -m.x0;oy= -m.y0;}
}
const T=p=>[N(p[0]+ox+pad),N(p[1]+oy+pad)];
const items=(function(src){src=src||[];const last={},at=it=>'@'+Math.round(it.at[0]*2)+','+Math.round(it.at[1]*2);
src.forEach((it,i)=>{if(it&&it.t==='pt'&&it.l&&it.at){last[it.l+at(it)]=i;String(it.l).split('≡').slice(0,-1).reduce((p,s)=>{p+=(p?'≡':'')+s;last[p+at(it)]=i;return p;},'');}});
src=src.filter((it,i)=>!(it&&it.t==='pt'&&it.l&&it.at)||last[it.l+at(it)]===i);
const u=src.filter(it=>it&&it.under);if(!u.length)return src;
const rest=src.filter(it=>!(it&&it.under));let k=-1;rest.forEach((it,i)=>{if(it&&it.k==='thin'&&(it._g||'given')==='given')k=i;});
return k<0?src:[...rest.slice(0,k+1),...u,...rest.slice(k+1)];})(scene.items);
const scn={w:W0,h:H0,ox,oy,rom:scene.rom!==undefined?scene.rom:romScene(scene.fitTo||scene.items)};
const back=[],out=[];
const ctxB={T,out:back,scene:scn};
items.forEach(it=>{if(it.t==='hatch'||(it.t==='poly'&&it.fill))BACK(it,ctxB);});
const halo=[];
const ctxH={T,out:halo,scene:scn,halo:true};
if(scene.halo)items.forEach(it=>{if(it._g==='new'&& !it.col&&it.t!=='hatch'&&it.t!=='txt'&&it.t!=='note'&&it.t!=='axis'&&it.t!=='axis3'&&it.t!=='conn'&&it.t!=='hconn'&&it.t!=='ext'){
const f=RENDER[it.t];if(f)f(it,ctxH);}});
let cur=null;
const ctx={T,out,scene:scn};
items.forEach(it=>{
const g=it._g||'given';
if(g!==cur){if(cur!==null)out.push('</g>');out.push('<g class="g-'+g+'">');cur=g;}
if(it.t==='hatch')return;
const f=RENDER[it.t];if(!f)return;
if(it.col){out.push('<g class="mc" style="--mc:'+esc(it.col)+'">');f(it,ctx);out.push('</g>');}else f(it,ctx);
});
if(cur!==null)out.push('</g>');
const VW=W0+pad*2,VH=H0+pad*2;
const maxw=scene.max||Math.min(Math.round(VW*1.5),760);
return`<svg class="dwg" style="max-width:${maxw}px" viewBox="0 0 ${N(VW)} ${N(VH)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(scene.alt||'чертёж')}">
<defs>
 <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 z" fill="${PAL.dim}"/></marker>
 <marker id="ahr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 z" fill="${PAL.res}"/></marker>
 <marker id="ahk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 z" fill="${PAL.ink}"/></marker>
</defs>
<g class="back">${back.join('')}</g><g class="halo">${halo.join('')}</g>${out.join('')}</svg>`;
}
function line(ctx,a,b,style,dash,width,extra){
const A=ctx.T(a),B=ctx.T(b);
if(ctx.halo){ctx.out.push(el('line',{x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:PAL.halo,'stroke-width':6,'stroke-linecap':'round','stroke-opacity':.45}));return;}
const at={x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:style,'stroke-width':width,'stroke-dasharray':dash,'stroke-linecap':'round'};
if(extra)Object.assign(at,extra);
ctx.out.push(el('line',at));
}
function path(ctx,d,style,dash,width,fill){
if(ctx.halo){ctx.out.push(el('path',{d,fill:'none',stroke:PAL.halo,'stroke-width':7,'stroke-linecap':'round','stroke-linejoin':'round','stroke-opacity':.55}));return;}
ctx.out.push(el('path',{d,fill:fill||'none',stroke:style,'stroke-width':width,'stroke-dasharray':dash,'stroke-linecap':'round','stroke-linejoin':'round'}));
}
const SUBD='₀₁₂₃₄₅₆₇₈₉',ROMI={'₄':'IV','₅':'V','₆':'VI'};
function romIdx(s){return String(s).replace(/([A-Za-zА-Яа-яЁё0-9])([₄₅₆])(?![₀-₉])/g,(m,a,d)=>a+'\u0001'+ROMI[d]+'\u0002');}
function lblMarkup(s,rom){
s=String(s);if(rom)s=romIdx(s);
if(!/[\u0001₀-₉]/.test(s))return esc(s);
let out='',back=0;
s.split(/(\u0001[IVX]+\u0002|[₀-₉]+)/).forEach(part=>{if(!part)return;
if(part[0]==='\u0001'){out+='<tspan class="ri" font-size="68%" dy="'+N(-0.62-back/0.68)+'em">'+part.slice(1,-1)+'</tspan>';back=-0.42;return;}
if(SUBD.indexOf(part[0])>=0){out+='<tspan class="si" font-size="70%" dy="'+N(0.46-back/0.7)+'em">'+[...part].map(c=>SUBD.indexOf(c)).join('')+'</tspan>';back=0.32;return;}
out+=back?'<tspan dy="'+N(-back)+'em">'+esc(part)+'</tspan>':esc(part);back=0;});
return out;
}
function romScene(items){return(items||[]).some(it=>it&&/π[₄₅₆]|x[₁₂₃₄₅₆][₄₅₆]|[₄₅₆]\/π|π[₁₂₃]\/π[₄₅₆]/.test(String(it.l||'')+' '+String(it.s||'')));}
function text(ctx,p,s,cls,dx,dy,anchor){
if(ctx.halo)return;
const P=ctx.T(p);
ctx.out.push(el('text',{x:N(P[0]+(dx||0)),y:N(P[1]+(dy||0)),class:cls||'lbl',
'text-anchor':anchor||'start','data-ax':N(P[0]),'data-ay':N(P[1])},lblMarkup(s,ctx.scene&&ctx.scene.rom)));
}
const K={main:[PAL.ink,null,W.main],thin:[PAL.thin,null,W.thin],
aux:[PAL.aux,null,W.aux],auxd:[PAL.aux,'5 3',W.aux],res:[PAL.res,null,W.res],
resd:[PAL.res,'5 3',W.res],grn:[PAL.grn,null,W.res],grnd:[PAL.grn,'5 3',W.res],
ghost:[PAL.ghost,null,1.3],dash:[PAL.ink,'6 3',W.thin],hid:[PAL.ink,'6 3.5',1.35],
axis:[PAL.ink,'14 3 2 3',W.thin],conn:[PAL.conn,null,W.conn],
paper:['#ffffff',null,W.main+1.8]};
const LC={res:'r',resd:'r',aux:'a',auxd:'a',grn:'g',grnd:'g'};
function kk(k){return K[k||'main']||K.main;}
const ANC={
ne:[6,-6,'start'],nw:[-6,-6,'end'],se:[6,13,'start'],sw:[-6,13,'end'],
n:[0,-9,'middle'],s:[0,16,'middle'],e:[9,4,'start'],w:[-9,4,'end']
};
function anc(la){return Array.isArray(la)?[la[0],la[1],la[2]||'middle']:(ANC[la||'ne']||ANC.ne);}
function BACK(it,ctx){
const pts=it.p.map(q=>ctx.T(q).join(',')).join(' ');
ctx.out.push(el('polygon',{points:pts,fill:it.fill||'rgba(44,95,217,.08)',stroke:it.stroke||'none'}));
}
const RENDER={
axis(it,ctx){
const w=ctx.scene.w,ox=ctx.scene.ox||0;
const x1=-ox+2,x2=w-ox-2;
line(ctx,[x1,0],[x2,0],PAL.ink,null,W.main);
text(ctx,[x1,0],'x','lbl',2,-7,'start');
if(it.o)text(ctx,[x2,0],'0','lbl',-4,-7,'end');
if(it.pi){text(ctx,[x1,0],'π₂','lbl s',2,-22,'start');text(ctx,[x1,0],'π₁','lbl s',2,20,'start');}
},
axis3(it,ctx){
const s=ctx.scene,ox=s.ox||0,oy=s.oy||0;
const L=-ox+2,R=s.w-ox-2,Tp=-oy+2,B=s.h-oy-2;
line(ctx,[L,0],[R,0],PAL.ink,null,W.main);
line(ctx,[0,Tp],[0,B],PAL.ink,null,W.main);
text(ctx,[L,0],'x','lbl',2,-7,'start');
text(ctx,[0,Tp],'z','lbl',6,10,'start');
text(ctx,[R,0],'y','lbl',-4,14,'end');
text(ctx,[0,B],'y','lbl',6,-2,'start');
text(ctx,[0,0],'O','lbl',-5,-6,'end');
if(it.k45!==false){const d=Math.min(R,B)*0.92;line(ctx,[0,0],[d,d],PAL.conn,'2 3',W.thin);}
},
zaxis(it,ctx){
const h=ctx.scene.h,oy=ctx.scene.oy||0;
line(ctx,[it.u||0,-oy+2],[it.u||0,h-oy-2],PAL.ink,null,W.main);
text(ctx,[it.u||0,-oy+2],'z','lbl',5,8,'start');
},
k45(it,ctx){const d=it.len||120;line(ctx,[0,0],[d,d],PAL.conn,'2 3',W.thin);},
seg(it,ctx){const k=kk(it.k);
line(ctx,it.a,it.b,k[0],k[1],it.w||k[2]);
if(it.l){if(it.la===undefined||it.la==='auto'||it.la==='auto2'){const d=unit(sub(it.b,it.a));let n=[d[1],-d[0]];if(n[1]>0||(n[1]===0&&n[0]<0))n=[-n[0],-n[1]];if(it.la==='auto2')n=[-n[0],-n[1]];
const m=it.lat||mid(it.a,it.b);const P=[m[0]+n[0]*9,m[1]+n[1]*9+4];
text(ctx,P,it.l,'lbl '+(it.lc||LC[it.k]||''),0,0,Math.abs(n[0])<0.25?'middle':(n[0]>0?'start':'end'));}
else text(ctx,it.lat||mid(it.a,it.b),it.l,'lbl '+(it.lc||LC[it.k]||''),...anc(it.la));}},
line(it,ctx){const k=kk(it.k);
const[a,b]=extend(it.a,it.b,it.e0===undefined?14:it.e0,it.e1===undefined?14:it.e1);
line(ctx,a,b,k[0],k[1],it.w||k[2]);
if(it.l)text(ctx,b,it.l,'lbl '+(it.lc||LC[it.k]||''),...anc(it.la));},
vec(it,ctx){const k=kk(it.k||'aux');
line(ctx,it.a,it.b,k[0],k[1],it.w||k[2],ctx.halo?null:{'marker-end':'url(#'+(it.k==='res'?'ahr':it.k==='main'?'ahk':'ah')+')'});
if(it.l)text(ctx,mid(it.a,it.b),it.l,'lbl '+(it.lc||LC[it.k||'aux']||''),...anc(it.la));},
poly(it,ctx){const k=kk(it.k),p=it.p;
let d='M'+p.map(q=>ctx.T(q).join(',')).join(' L');if(it.close)d+=' Z';
path(ctx,d,k[0],k[1],it.w||k[2]);
if(it.l)text(ctx,p[p.length-1],it.l,'lbl '+(it.lc||LC[it.k]||''),...anc(it.la));},
curve(it,ctx){const k=kk(it.k);const p=it.p.map(q=>ctx.T(q));
path(ctx,crPath(p,it.close),k[0],k[1],it.w||k[2]);
if(it.l)text(ctx,it.p[it.p.length-1],it.l,'lbl '+(it.lc||LC[it.k]||''),...anc(it.la));},
pt(it,ctx){const P=ctx.T(it.at);
const c=it.k==='res'?PAL.res:it.k==='aux'?PAL.aux:it.k==='grn'?PAL.grn:PAL.ink;
if(ctx.halo){ctx.out.push(el('circle',{cx:P[0],cy:P[1],r:7,fill:PAL.halo,'fill-opacity':.6}));return;}
if(!it.nodot)ctx.out.push(el('circle',{class:'pd','data-pr':N((it.r||2.6)/2.6),cx:P[0],cy:P[1],r:it.r||2.6,fill:it.hollow?'#fff':c,stroke:c,'stroke-width':1.3}));
if(it.l)text(ctx,it.at,it.l,'lbl pt '+(LC[it.k]||''),...anc(it.la));},
conn(it,ctx){if(it.p){const d='M'+it.p.map(q=>ctx.T(q).join(',')).join(' L');path(ctx,d,PAL.conn,null,W.conn);return;}
line(ctx,it.a,it.b,PAL.conn,null,W.conn);},
hconn(it,ctx){line(ctx,it.a,it.b,PAL.conn,null,W.conn);},
dim(it,ctx){
const col=it.k==='res'?PAL.res:PAL.dim;
if(ctx.halo){line(ctx,it.a,it.b);return;}
const A=ctx.T(it.a),B=ctx.T(it.b);
ctx.out.push(el('line',{x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:col,'stroke-width':W.dim,
'marker-start':'url(#'+(it.k==='res'?'ahr':'ah')+')','marker-end':'url(#'+(it.k==='res'?'ahr':'ah')+')'}));
if(it.l){const m=mid(it.a,it.b);text(ctx,m,it.l,'lbl dim'+(it.k==='res'?' r':''),...anc(it.la));}},
ext(it,ctx){line(ctx,it.a,it.b,PAL.dim,'3 2',W.dim);},
sq(it,ctx){const v=it.at,d1=unit(sub(it.p1,v)),d2=unit(sub(it.p2,v)),s=it.s||7;
const p1=[v[0]+d1[0]*s,v[1]+d1[1]*s],p3=[v[0]+d2[0]*s,v[1]+d2[1]*s];
const p2=[v[0]+(d1[0]+d2[0])*s,v[1]+(d1[1]+d2[1])*s];
const k=it.k==='res'?PAL.res:it.k==='aux'?PAL.aux:PAL.ink;
line(ctx,p1,p2,k,null,W.thin);line(ctx,p2,p3,k,null,W.thin);},
ang(it,ctx){const v=ctx.T(it.at),r=it.r||20;
const a1=Math.atan2(...revsub(it.p1,it.at)),a2=Math.atan2(...revsub(it.p2,it.at));
const P1=[v[0]+Math.cos(a1)*r,v[1]+Math.sin(a1)*r];
const P2=[v[0]+Math.cos(a2)*r,v[1]+Math.sin(a2)*r];
let d=a2-a1;while(d<-Math.PI)d+=2*Math.PI;while(d>Math.PI)d-=2*Math.PI;
const col=it.k==='aux'?PAL.aux:it.k==='grn'?PAL.grn:PAL.res;
if(!ctx.halo){const L=r+14;[a1,a2].forEach(a=>ctx.out.push(el('line',{x1:N(v[0]),y1:N(v[1]),x2:N(v[0]+Math.cos(a)*L),y2:N(v[1]+Math.sin(a)*L),stroke:col,'stroke-width':W.thin,'stroke-linecap':'round'})));}
if(!ctx.halo)ctx.out.push(el('path',{d:`M${N(v[0])},${N(v[1])} L${N(P1[0])},${N(P1[1])} A${r},${r} 0 0 ${d>0?1:0} ${N(P2[0])},${N(P2[1])} Z`,fill:col,'fill-opacity':.16,stroke:'none'}));
path(ctx,`M${N(P1[0])},${N(P1[1])} A${r},${r} 0 0 ${d>0?1:0} ${N(P2[0])},${N(P2[1])}`,col,null,1.6);
if(it.l&& !ctx.halo){const am=a1+d/2,R=r+12;
ctx.out.push(el('text',{x:N(v[0]+Math.cos(am)*R),y:N(v[1]+Math.sin(am)*R+4),
class:'lbl ang'+(it.k==='aux'?' a':it.k==='grn'?' g':''),'text-anchor':'middle'},esc(it.l)));}},
tick(it,ctx){const m=mid(it.a,it.b),d=unit(sub(it.b,it.a)),n=[-d[1],d[0]];
const cnt=it.n||1,gap=3.4,col=it.k==='res'?PAL.res:it.k==='aux'?PAL.aux:PAL.ink;
for(let i=0;i<cnt;i++){const o=(i-(cnt-1)/2)*gap;
const c=[m[0]+d[0]*o,m[1]+d[1]*o];
line(ctx,[c[0]-n[0]*4,c[1]-n[1]*4],[c[0]+n[0]*4,c[1]+n[1]*4],col,null,W.thin);}},
circ(it,ctx){const C=ctx.T(it.c);const k=kk(it.k||'main');
if(ctx.halo){ctx.out.push(el('circle',{cx:C[0],cy:C[1],r:N(it.r),fill:'none',stroke:PAL.halo,'stroke-width':7,'stroke-opacity':.55}));return;}
ctx.out.push(el('circle',{cx:C[0],cy:C[1],r:N(it.r),fill:'none',
stroke:k[0],'stroke-width':it.w||k[2],'stroke-dasharray':k[1]}));
if(it.l)text(ctx,[it.c[0]+it.r*.72,it.c[1]-it.r*.72],it.l,'lbl '+(LC[it.k]||''),...anc(it.la||'ne'));},
arc(it,ctx){const k=kk(it.k||'main');const p=arcPts(it).map(q=>ctx.T(q));
path(ctx,'M'+p.map(q=>q.join(',')).join(' L'),k[0],k[1],it.w||k[2]);
if(it.l){const q=arcPts(it);text(ctx,q[q.length>>1],it.l,'lbl '+(LC[it.k]||''),...anc(it.la));}},
ell(it,ctx){const k=kk(it.k||'main');const p=ellPts(it,72).map(q=>ctx.T(q));
const full=it.a1===undefined;
path(ctx,'M'+p.map(q=>q.join(',')).join(' L')+(full?' Z':''),k[0],k[1],it.w||k[2]);
if(it.l)text(ctx,[it.c[0]+Math.max(it.rx,it.ry)*.75,it.c[1]-it.ry*.8],it.l,'lbl '+(LC[it.k]||''),...anc(it.la));},
txt(it,ctx){text(ctx,it.at,it.s,'lbl '+(LC[it.k]||it.k||''),it.dx||0,it.dy||0,it.anchor||'start');},
note(it,ctx){if(ctx.halo)return;const P=ctx.T(it.at);
const w=(String(it.s).length*6.0)+14,h=19;
ctx.out.push(el('rect',{x:N(P[0]-w/2),y:N(P[1]-h/2),width:N(w),height:h,rx:5,
fill:'#fff',stroke:PAL.aux,'stroke-width':0.8}));
ctx.out.push(el('text',{x:N(P[0]),y:N(P[1]+4),class:'lbl note','text-anchor':'middle'},lblMarkup(it.s,ctx.scene&&ctx.scene.rom)));},
hatch(){}
};
function arcPts(it){const n=Math.max(8,Math.ceil(Math.abs(it.a2-it.a1)/4));const out=[];
for(let i=0;i<=n;i++){const a=(it.a1+(it.a2-it.a1)*i/n)*Math.PI/180;
out.push([it.c[0]+Math.cos(a)*it.r,it.c[1]-Math.sin(a)*it.r]);}return out;}
function ellPts(it,n){const r=(it.rot||0)*Math.PI/180,cr=Math.cos(r),sr=Math.sin(r);
const a1=it.a1===undefined?0:it.a1,a2=it.a2===undefined?360:it.a2;const out=[];
const m=it.a1===undefined?n:Math.max(8,Math.ceil(Math.abs(a2-a1)/4));
for(let i=0;i<=m;i++){if(it.a1===undefined&&i===m)break;const t=(a1+(a2-a1)*i/m)*Math.PI/180;
const x=Math.cos(t)*it.rx,y=Math.sin(t)*it.ry;
out.push([it.c[0]+x*cr-y*sr,it.c[1]-(x*sr+y*cr)]);}return out;}
function crPath(p,close){
if(p.length<3)return'M'+p.map(q=>q.join(',')).join(' L');
const P=close?[p[p.length-1],...p,p[0],p[1]]:[p[0],...p,p[p.length-1]];
let d='M'+N(P[1][0])+','+N(P[1][1]);
for(let i=1;i<P.length-2;i++){
const p0=P[i-1],p1=P[i],p2=P[i+1],p3=P[i+2];
const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6];
const c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];
d+=` C${N(c1[0])},${N(c1[1])} ${N(c2[0])},${N(c2[1])} ${N(p2[0])},${N(p2[1])}`;
}
return d;
}
function mid(a,b){return[(a[0]+b[0])/2,(a[1]+b[1])/2];}
function sub(a,b){return[a[0]-b[0],a[1]-b[1]];}
function revsub(a,b){const d=sub(a,b);return[d[1],d[0]];}
function unit(d){const L=Math.hypot(d[0],d[1])||1;return[d[0]/L,d[1]/L];}
function extend(a,b,e0,e1){const d=unit(sub(b,a));
return[[a[0]-d[0]*e0,a[1]-d[1]*e0],[b[0]+d[0]*e1,b[1]+d[1]*e1]];}
const G={
mid,sub,unit,
add:(a,b)=>[a[0]+b[0],a[1]+b[1]],
mul:(a,k)=>[a[0]*k,a[1]*k],
lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],
cross(a1,a2,b1,b2){
const d1=sub(a2,a1),d2=sub(b2,b1);
const den=d1[0]*d2[1]-d1[1]*d2[0];if(Math.abs(den)<1e-9)return null;
const t=((b1[0]-a1[0])*d2[1]-(b1[1]-a1[1])*d2[0])/den;
return[a1[0]+d1[0]*t,a1[1]+d1[1]*t];
},
atV(a,b,y){const t=(y-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,y];},
atU(a,b,x){const t=(x-a[0])/(b[0]-a[0]);return[x,a[1]+(b[1]-a[1])*t];},
perp(at,p,q,len){const d=unit(sub(q,p));return[at[0]+d[1]*len,at[1]-d[0]*len];},
along(at,p,q,len){const d=unit(sub(q,p));return[at[0]+d[0]*len,at[1]+d[1]*len];},
dist:(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),
foot(p,a,b){const d=unit(sub(b,a));const t=(p[0]-a[0])*d[0]+(p[1]-a[1])*d[1];
return[a[0]+d[0]*t,a[1]+d[1]*t];},
rot(p,c,deg){const a=-deg*Math.PI/180,s=Math.sin(a),co=Math.cos(a),x=p[0]-c[0],y=p[1]-c[1];
return[c[0]+x*co-y*s,c[1]+x*s+y*co];},
angDeg(a,b){let d=Math.atan2(-(b[1]-a[1]),b[0]-a[0])*180/Math.PI;if(d<0)d+=180;return d;},
lineCirc(a,b,c,r){const d=sub(b,a),f=sub(a,c);const A=d[0]*d[0]+d[1]*d[1],B=2*(f[0]*d[0]+f[1]*d[1]),C=f[0]*f[0]+f[1]*f[1]-r*r;
const D=B*B-4*A*C;if(D<0)return[];const s=Math.sqrt(D);
return[(-B-s)/(2*A),(-B+s)/(2*A)].map(t=>[a[0]+d[0]*t,a[1]+d[1]*t]);}
};
function romHTML(html){return String(html).split(/(<[^>]*>)/).map(t=>t[0]==='<'?t:t.replace(/([A-Za-zА-Яа-яЁё0-9])([₄₅₆])(?![₀-₉])/g,(m,a,d)=>a+'<sup class="ri">'+ROMI[d]+'</sup>')).join('');}
return{svg,measure,G,PAL,arcPts,ellPts,romScene,romHTML};
})();
const SC=(function(){
const G=DRAW.G;
function epure(pts,o){
o=o||{};
const s=o.s||2.6,ou=o.ou===undefined?230:o.ou;
const P2={},P1={},P3={};
pts.forEach(q=>{
const[x,y,z]=q.p;
P2[q.n]=[ou-x*s,-z*s];
P1[q.n]=[ou-x*s,y*s];
P3[q.n]=[ou+y*s,-z*s];
});
const it=[];
if(o.pi3)it.push({t:'zaxis',u:ou});
it.push({t:'axis',o:false});
it.push({t:'pt',at:[ou,0],l:'O',la:'sw',r:1.8});
(o.edges||[]).forEach(e=>{
it.push({t:'seg',a:P2[e[0]],b:P2[e[1]],k:e[2]||'main'});
it.push({t:'seg',a:P1[e[0]],b:P1[e[1]],k:e[2]||'main'});
if(o.pi3)it.push({t:'seg',a:P3[e[0]],b:P3[e[1]],k:e[2]||'main'});
});
pts.forEach(q=>{
if(o.conn!==false){
it.push({t:'conn',a:P2[q.n],b:P1[q.n]});
if(o.pi3)it.push({t:'hconn',a:P2[q.n],b:P3[q.n]});
}
it.push({t:'pt',at:P2[q.n],l:q.n+'″',la:q.l2||'nw',k:q.k});
it.push({t:'pt',at:P1[q.n],l:q.n+'′',la:q.l1||'sw',k:q.k});
if(o.pi3)it.push({t:'pt',at:P3[q.n],l:q.n+'‴',la:q.l3||'ne',k:q.k});
});
(o.extra||[]).forEach(e=>it.push(e));
const all=[...Object.values(P2),...Object.values(P1)].concat(o.pi3?Object.values(P3):[]);
const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
const minx=Math.min(...xs),maxx=Math.max(...xs);
const miny=Math.min(...ys,-20),maxy=Math.max(...ys,20);
return{w:(maxx-minx)+90,h:(maxy-miny)+64,ox:-minx+45,oy:-miny+32,items:it,
_P2:P2,_P1:P1,_P3:P3};
}
return{epure};
})();
window.SURF3=(function(){
const ok=p=>p&&isFinite(p[0])&&isFinite(p[1])&&isFinite(p[2]);
const r1=p=>[Math.round(p[0]*100)/100,Math.round(p[1]*100)/100,Math.round(p[2]*100)/100];
function grid(P,u0,u1,nu,v0,v1,nv){const G=[],out=[];
for(let i=0;i<=nu;i++){const row=[];for(let j=0;j<=nv;j++){let p=null;try{p=P(u0+(u1-u0)*i/nu,v0+(v1-v0)*j/nv);}catch(e){}row.push(ok(p)?r1(p):null);}G.push(row);}
for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=G[i][j],b=G[i+1][j],c=G[i+1][j+1],d=G[i][j+1];
if(a&&b&&c)out.push([a,b,c]);if(a&&c&&d)out.push([a,c,d]);}
return out;}
const curve=(f,a,b,n)=>{const o=[];for(let i=0;i<=n;i++){const p=f(a+(b-a)*i/n);if(ok(p))o.push(r1(p));}return o;};
const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const circle=(c,r,ax,a0,a1,n)=>curve(t=>ax==='y'?[c[0]+r*Math.cos(t),c[1],c[2]+r*Math.sin(t)]:ax==='x'?[c[0],c[1]+r*Math.cos(t),c[2]+r*Math.sin(t)]:[c[0]+r*Math.cos(t),c[1]+r*Math.sin(t),c[2]],a0==null?0:a0,a1==null?2*Math.PI:a1,n||64);
const rev=(O,mer,t0,t1,nt,a0,a1,na)=>grid((t,a)=>{const m=mer(t);return[O[0]+m[0]*Math.cos(a),O[1]+m[0]*Math.sin(a),m[1]];},t0,t1,nt,a0==null?0:a0,a1==null?2*Math.PI:a1,na||48);
const ruled=(a,b,t0,t1,nt,s0,s1,ns)=>grid((t,s)=>lerp3(a(t),b(t),s),t0,t1,nt,s0==null?0:s0,s1==null?1:s1,ns||8);
const cone=(S,base,t0,t1,nt,ns)=>ruled(()=>S,base,t0,t1,nt||48,0,1,ns||10);
const cyl=(base,d,t0,t1,nt,ns)=>ruled(base,t=>{const p=base(t);return[p[0]+d[0],p[1]+d[1],p[2]+d[2]];},t0,t1,nt||48,0,1,ns||8);
const sphere=(O,R,nu,nv)=>grid((u,v)=>[O[0]+R*Math.cos(v)*Math.cos(u),O[1]+R*Math.cos(v)*Math.sin(u),O[2]+R*Math.sin(v)],0,2*Math.PI,nu||48,-Math.PI/2,Math.PI/2,nv||24);
const quad=(a,b,c,d)=>[[r1(a),r1(b),r1(c)],[r1(a),r1(c),r1(d)]];
const clip=(tris,keep)=>tris.filter(t=>keep([(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3,(t[0][2]+t[1][2]+t[2][2])/3]));
const COL={body:'#c9b07a',alt:'#8fb0cf',third:'#c99a8a',plane:'#9fb7d9'};
return{grid,curve,circle,rev,ruled,cone,cyl,sphere,quad,clip,lerp3,COL};
})();
const WB3={_t:[],_q:[],
get tasks(){if(this._q.length&&!this._fl)this.flush();return this._t;},set tasks(v){this._t=v;},
later(f){this._q.push(f);},
flush(){this._fl=true;try{while(this._q.length){const f=this._q.shift();try{f();}catch(e){console.error(e);}}}finally{this._fl=false;}},
add(t){this.tasks.push(t);this.tasks.sort((a,b)=>(typeof a.n==='number'&&typeof b.n==='number')?a.n-b.n:0);return t;},
get(n){return this.tasks.find(t=>String(t.n)===String(n));}};
const L=(function(){
const G=DRAW.G;
const S=3.2;
const tag3=(r,p,pl)=>{try{Object.defineProperty(r,'_3',{value:[+p[0],+p[1],+p[2]]});Object.defineProperty(r,'_pl',{value:pl});}catch(e){}return r;};
const F=p=>tag3([-p[0]*S,-p[2]*S],p,2);
const H=p=>tag3([-p[0]*S,p[1]*S],p,1);
const P=p=>[p[1]*S,-p[2]*S];
const mm=d=>Math.round(d/S*10)/10;
const len2=(a,b)=>G.dist(a,b)/S;
const v3={
add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
len:a=>Math.hypot(a[0],a[1],a[2]),
unit:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},
lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),
mid:(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],
linePlane(p,q,o,n){const d=v3.sub(q,p);const den=v3.dot(n,d);if(Math.abs(den)<1e-12)return null;
const t=v3.dot(n,v3.sub(o,p))/den;return v3.add(p,v3.mul(d,t));},
normal(a,b,c){return v3.cross(v3.sub(b,a),v3.sub(c,a));},
foot(p,a,b){const d=v3.unit(v3.sub(b,a));return v3.add(a,v3.mul(d,v3.dot(v3.sub(p,a),d)));},
onPlane(p,o,n){const u=v3.unit(n);return v3.sub(p,v3.mul(u,v3.dot(v3.sub(p,o),u)));},
deg:r=>r*180/Math.PI,
angles(a,b){const d=v3.unit(v3.sub(b,a));
return{a1:Math.asin(Math.abs(d[2]))*180/Math.PI,a2:Math.asin(Math.abs(d[1]))*180/Math.PI,a3:Math.asin(Math.abs(d[0]))*180/Math.PI};}
};
const pt=(at,l,la,k,o)=>Object.assign({t:'pt',at,l,la,k},o||{});
const seg=(a,b,k,l,la,o)=>Object.assign({t:'seg',a,b,k,l,la},o||{});
const ln=(a,b,k,l,la,e0,e1,o)=>Object.assign({t:'line',a,b,k,l,la,e0,e1},o||{});
const conn=(a,b)=>({t:'conn',a,b});
const txt=(at,s,k,o)=>Object.assign({t:'txt',at,s,k},o||{});
const note=(at,s)=>({t:'note',at,s});
const dim=(a,b,l,k,la)=>({t:'dim',a,b,l,k,la});
const sq=(at,p1,p2,k)=>({t:'sq',at,p1,p2,k});
const ang=(at,p1,p2,l,k,r)=>({t:'ang',at,p1,p2,l,k,r});
const tick=(a,b,n,k)=>({t:'tick',a,b,n,k});
const circ=(c,r,k,l,o)=>Object.assign({t:'circ',c,r,k,l},o||{});
const arc=(c,r,a1,a2,k,o)=>Object.assign({t:'arc',c,r,a1,a2,k},o||{});
const ell=(c,rx,ry,rot,k,o)=>Object.assign({t:'ell',c,rx,ry,rot,k},o||{});
const poly=(p,k,close,o)=>Object.assign({t:'poly',p,k,close},o||{});
const curve=(p,k,o)=>Object.assign({t:'curve',p,k},o||{});
const vec=(a,b,k,l,la)=>({t:'vec',a,b,k,l,la});
const hatch=(p,fill)=>({t:'hatch',p,fill});
const axis=o=>Object.assign({t:'axis'},o||{});
const axis3=o=>Object.assign({t:'axis3'},o||{});
function point(n,p,o){o=o||{};const out=[];const f=F(p),h=H(p),w=P(p);
const only=o.only||(o.pi3?'123':'12');
if(o.conn!==false){
if(only.includes('1')&&only.includes('2'))out.push(conn(f,h));
if(only.includes('3')&&only.includes('2'))out.push(conn(f,w));
if(only.includes('3')&&only.includes('1')&&o.link13)out.push(link13(p));
}
if(only.includes('2'))out.push(pt(f,n+'″',o.l2||'nw',o.k,o.hollow?{hollow:true}:null));
if(only.includes('1'))out.push(pt(h,n+'′',o.l1||'sw',o.k,o.hollow?{hollow:true}:null));
if(only.includes('3'))out.push(pt(w,n+'‴',o.l3||'ne',o.k,o.hollow?{hollow:true}:null));
return out;
}
function link13(p){const h=H(p),w=P(p);const c=[w[0],h[1]];return{t:'conn',p:[h,c,w]};}
function seg3(a,b,k,o){o=o||{};const out=[];const only=o.only||(o.pi3?'123':'12');
if(only.includes('2'))out.push(seg(F(a),F(b),k,o.l2,o.la2));
if(only.includes('1'))out.push(seg(H(a),H(b),k,o.l1,o.la1));
if(only.includes('3'))out.push(seg(P(a),P(b),k,o.l3,o.la3));
return out;}
function poly3(ps,k,o){o=o||{};const out=[];const only=o.only||(o.pi3?'123':'12');
if(only.includes('2'))out.push(poly(ps.map(F),k,true));
if(only.includes('1'))out.push(poly(ps.map(H),k,true));
if(only.includes('3'))out.push(poly(ps.map(P),k,true));
return out;}
function dMark(P,Q,B,B0,l){if(Math.abs(P[1]-Q[1])<2)return[];
const x=Q[0]+(Q[0]>=P[0]?12:-12);
return[{t:'ext',a:P,b:[x,P[1]]},{t:'ext',a:Q,b:[x,Q[1]]},dim([x,P[1]],[x,Q[1]],l,'aux',Q[0]>=P[0]?'e':'w'),dim(B,B0,l,'aux','auto')];}
function nvOnH(a,b,o){o=o||{};const A=H(a),B=H(b),dz=(b[2]-a[2])*S,side=o.side||1;
const B0=G.perp(B,A,B,Math.abs(dz)*side);
const nv=v3.dist(a,b),al=Math.atan2(Math.abs(b[2]-a[2]),Math.hypot(b[0]-a[0],b[1]-a[1]))*180/Math.PI;
const nb=o.B||'B';
return{nv,alpha:al,B0,items:[
seg(B,B0,'aux',null),
pt(B0,nb+'₀',o.la||'e','aux'),
seg(A,B0,'res','|'+(o.A||'A')+nb+'| '+(Math.abs(nv-Math.round(nv))<0.05?'=':'≈')+' '+Math.round(nv)+' мм',o.lla||'nw'),
sq(B,A,B0,'aux'),
ang(A,B,B0,'α','res',o.r||22),
...dMark(F(a),F(b),B,B0,'Δz')
]};}
function nvOnF(a,b,o){o=o||{};const A=F(a),B=F(b),dy=(b[1]-a[1])*S,side=o.side||1;
const B0=G.perp(B,A,B,Math.abs(dy)*side);
const nv=v3.dist(a,b),be=Math.atan2(Math.abs(b[1]-a[1]),Math.hypot(b[0]-a[0],b[2]-a[2]))*180/Math.PI;
const nb=o.B||'B';
return{nv,beta:be,B0,items:[
seg(B,B0,'aux',null),
pt(B0,nb+'₀',o.la||'e','aux'),
seg(A,B0,'res','|'+(o.A||'A')+nb+'| '+(Math.abs(nv-Math.round(nv))<0.05?'=':'≈')+' '+Math.round(nv)+' мм',o.lla||'nw'),
sq(B,A,B0,'aux'),
ang(A,B,B0,'β','res',o.r||22),
...dMark(H(a),H(b),B,B0,'Δy')
]};}
function table(head,rows){return'<table class="wbt"><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+
rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>';}
return{S,F,H,P,mm,len2,v3,G,pt,seg,ln,conn,txt,note,dim,sq,ang,tick,circ,arc,ell,poly,curve,vec,hatch,axis,axis3,
point,link13,seg3,poly3,nvOnH,nvOnF,table};
})();
(function(){
const S=L.S,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const proj=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;if(l2<1e-9)return null;const t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l2;return{t,d:dist(p,[a[0]+dx*t,a[1]+dy*t]),len:Math.sqrt(l2)};};
function snap(t){
const parts=(t.parts&&t.parts.length)?t.parts:[t],done=new Set();
parts.forEach(part=>{
const given=part.given||t.given||[];const steps=part.steps||t.steps||[];
const stages=[{arr:given,i:0}].concat(steps.map((s,i)=>({arr:s.add||(s.add=[]),i:i+1,s})));
const all=[];stages.forEach(st=>st.arr.slice().forEach(it=>all.push({it,st})));
const segs=all.filter(o=>o.it.t==='seg'&&o.it.a&&o.it.b&&(/^(main|res|grn)$/.test(o.it.k)||(/^(aux|thin)$/.test(o.it.k)&&o.it.l&&!/^z[A-Z]/.test(o.it.l)))&&dist(o.it.a,o.it.b)>1);
const pts=all.filter(o=>o.it.t==='pt'&&o.it.at&&o.it.l);
const allseg=all.filter(o=>(o.it.t==='seg'||o.it.t==='ln')&&o.it.a&&o.it.b);
const tied=(e,self)=>pts.some(q=>dist(q.it.at,e)<1.2)||allseg.some(o=>{if(o.it===self)return false;const r=proj(e,o.it.a,o.it.b);return r&&r.d<0.8&&r.t>-0.02&&r.t<1.02;})
||all.some(o=>(o.it.t==='circ'||o.it.t==='arc')&&o.it.c&&Math.abs(dist(e,o.it.c)-o.it.r)<1);
pts.forEach(pp=>segs.forEach(sg=>{const r=proj(pp.it.at,sg.it.a,sg.it.b);if(!r||r.d>0.3*S)return;
const end=r.t<0?sg.it.a:sg.it.b,ex=r.t<0?-r.t*r.len:(r.t-1)*r.len;
if(!(ex>0.3*S&&ex<14*S)||tied(end,sg.it))return;
const key=sg.it.a.join()+'|'+sg.it.b.join()+'|'+(r.t<0?'a':'b');if(done.has(key))return;done.add(key);
const st=stages[Math.max(sg.st.i,pp.st.i)];st.arr.push({t:'seg',a:end.slice(),b:pp.it.at.slice(),k:sg.it.k});
}));
});
}
WB3.snap=snap;
const DEC=s=>typeof s!=='string'?s:s.split(/(<\/?[A-Za-z][^<>]*>)/).map((x,i)=>i%2?x:x.replace(/(^|[^\d.,A-Za-zА-Яа-яЁё])(\d+)\.(\d+)(?![\d.]|,\d)/g,'$1$2,$3')).join('');
const ruDec=t=>{['q','intro','note','ans'].forEach(k=>{if(t[k])t[k]=DEC(t[k]);});
[t,...(t.parts||[])].forEach(p=>{['q','intro','note','ans','t'].forEach(k=>{if(p[k])p[k]=DEC(p[k]);});
[].concat(p.given||[],...(p.steps||[]).map(st=>{['t','d','why','tbl'].forEach(k=>{if(st[k])st[k]=DEC(st[k]);});return st.add||[];})).forEach(it=>{if(it&&typeof it.l==='string')it.l=DEC(it.l);});});};
WB3.ruDec=ruDec;
WB3.add=function(t){try{ruDec(t);}catch(e){}try{snap(t);}catch(e){}this.tasks.push(t);this.tasks.sort((a,b)=>(typeof a.n==='number'&&typeof b.n==='number')?a.n-b.n:0);return t;};
})();
const escH=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
window.DOTPX=function(svg,zs){try{if(!svg||!svg.viewBox)return;const vb=svg.viewBox.baseVal;if(!vb||!vb.width)return;
const u=Math.min(svg.clientWidth/vb.width,svg.clientHeight/vb.height);if(!(u>0))return;
const R=(window.innerWidth<900?2.4:2.7)/(u*(zs||1));
svg.querySelectorAll('circle.pd').forEach(c=>c.setAttribute('r',(R*(+c.dataset.pr||1)).toFixed(3)));}catch(e){}};
(function(){if(!window.ResizeObserver||!window.MutationObserver)return;
const seen=new WeakSet();
const fit=svg=>{try{const vb=svg.viewBox.baseVal;if(!vb||!vb.width||!svg.clientWidth)return;const u=Math.min(svg.clientWidth/vb.width,svg.clientHeight/vb.height);if(!(u>0))return;
const lf=Math.max(7,Math.min(40,(innerWidth<900?13:14)/u));svg.style.setProperty('--lf',lf.toFixed(2)+'px');window.DOTPX(svg,1);
if(svg._lf&&Math.abs(lf/svg._lf-1)>0.06&&window.DECLUTTER){clearTimeout(svg._lft);svg._lft=setTimeout(()=>{svg._lf=lf;delete svg.dataset.dc;try{DECLUTTER(svg);}catch(e){}},120);}
else if(!svg._lf){svg._lf=lf;if(window.DECLUTTER&&!svg.dataset.dc)setTimeout(()=>{try{DECLUTTER(svg);}catch(e){}},0);}}catch(e){}};
const ro=new ResizeObserver(es=>es.forEach(e=>fit(e.target)));
const Z={s:1,cx:.5,cy:.5},P=new Map();let g0=null,key=location.hash;
const b0=svg=>svg._vb0||(svg._vb0=(()=>{const b=svg.viewBox.baseVal;return[b.x,b.y,b.width,b.height];})());
const clampZ=()=>{Z.s=Math.max(1,Math.min(6,Z.s));const m=.5/Z.s;Z.cx=Math.max(m-.15,Math.min(1-m+.15,Z.cx));Z.cy=Math.max(m-.15,Math.min(1-m+.15,Z.cy));if(Z.s===1){Z.cx=.5;Z.cy=.5;}};
const view=svg=>{if(!svg||!svg.viewBox)return;const[x,y,w,h]=b0(svg),W=w/Z.s,H=h/Z.s;
svg.setAttribute('viewBox',[x+Z.cx*w-W/2,y+Z.cy*h-H/2,W,H].map(n=>n.toFixed(2)).join(' '));fit(svg);};
const cur=()=>document.querySelector('#rk3Sol .rk3-fig svg.dwg');
const PAN=window.RK3PAN={on:false,view,reset(){Z.s=1;Z.cx=.5;Z.cy=.5;const v=cur();if(v)view(v);}};
addEventListener('hashchange',()=>{const k=location.hash.replace(/\/\d+$/,'');if(k!==key){key=k;Z.s=1;Z.cx=.5;Z.cy=.5;}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rk3pan]');if(!b)return;e.preventDefault();e.stopPropagation();PAN.on=!PAN.on;
const f=b.closest('.rk3-fig');if(f)f.classList.toggle('pan',PAN.on);b.setAttribute('aria-pressed',PAN.on);if(!PAN.on)PAN.reset();try{FX.buzz(8);}catch(_){}},true);
document.addEventListener('pointerdown',e=>{const f=e.target.closest&&e.target.closest('.rk3-fig.pan');if(!f||e.target.closest('button'))return;const svg=f.querySelector('svg.dwg');if(!svg)return;
P.set(e.pointerId,[e.clientX,e.clientY]);try{f.setPointerCapture(e.pointerId);}catch(_){}g0={svg,s:Z.s,cx:Z.cx,cy:Z.cy,P:new Map(P)};e.preventDefault();});
document.addEventListener('pointermove',e=>{if(!g0||!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);const svg=g0.svg,[,,w,h]=b0(svg);
const u0=Math.min(svg.clientWidth/w,svg.clientHeight/h);
const pts=[...P.values()],st=[...g0.P.values()];
if(pts.length>=2&&st.length>=2){const d=Math.hypot(pts[0][0]-pts[1][0],pts[0][1]-pts[1][1]),d0=Math.hypot(st[0][0]-st[1][0],st[0][1]-st[1][1])||1;Z.s=g0.s*d/d0;}
else{const a=pts[0],b=st[0];Z.s=g0.s;Z.cx=g0.cx-(a[0]-b[0])/(u0*g0.s*w);Z.cy=g0.cy-(a[1]-b[1])/(u0*g0.s*h);}
clampZ();const v=svg.isConnected?svg:cur();if(v)view(v);});
const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);g0=P.size&&g0?{svg:g0.svg,s:Z.s,cx:Z.cx,cy:Z.cy,P:new Map(P)}:null;};
document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
document.addEventListener('wheel',e=>{const f=e.target.closest&&e.target.closest('.rk3-fig.pan');if(!f)return;e.preventDefault();Z.s*=Math.exp(-e.deltaY*.002);clampZ();const v=f.querySelector('svg.dwg');if(v)view(v);},{passive:false});
document.addEventListener('dblclick',e=>{if(e.target.closest&&e.target.closest('.rk3-fig.pan'))PAN.reset();});
let tm=0;const scan=()=>{tm=0;document.querySelectorAll('.rk3-fig svg.dwg,.rkp-fig svg.dwg').forEach(svg=>{if(seen.has(svg))return;seen.add(svg);ro.observe(svg);
if(Z.s!==1&&svg.closest('#rk3Sol'))view(svg);else fit(svg);});};
const go=()=>{if(!tm)tm=requestAnimationFrame(scan);};
if(document.body)new MutationObserver(go).observe(document.body,{childList:true,subtree:true});else addEventListener('DOMContentLoaded',()=>new MutationObserver(go).observe(document.body,{childList:true,subtree:true}));
})();
function DRAWIN(els,stagger){
[...els].slice(0,40).forEach((e,i)=>{try{
const t=e.tagName,d=i*(stagger||100);
if((t==='line'||t==='path'||t==='polyline')&&!e.getAttribute('stroke-dasharray')){let L=e.getTotalLength?e.getTotalLength():0;if(!(L>0))return;
const m=e.getScreenCTM&&e.getScreenCTM();L*=Math.max(1,m?Math.hypot(m.a,m.b):1);
e.animate([{strokeDasharray:L+' '+L,strokeDashoffset:L},{strokeDasharray:L+' '+L,strokeDashoffset:0}],{duration:1000,delay:d,easing:'cubic-bezier(.3,.7,.2,1)',fill:'backwards'});}
else if(t==='circle'){e.animate([{opacity:0},{opacity:1}],{duration:500,delay:d,fill:'backwards'});}
else e.animate([{opacity:0},{opacity:1}],{duration:700,delay:d,fill:'backwards'});
}catch(_){}});
}
const PLAYER=(function(){
const NOTE_SKIP=/увеличен|уменьшен|масштаб|пропорци|произвольн|погрешност|^Размеры на чертеже|^Координаты|^Ход:|^Построения:|По расчёту|Ответ:|Проверка вторым|^Для различия|обозначают|введена для|взят[аоы]? по точкам|чтобы (её|их) точки не|на ответ (это )?не влияет|практически не влияет|^Размеры|условн|вычислен|расчёт|^Контроль|^Пункты обозначены|^Задание того же типа|^Положение точек|рассчитан|выбраны так|не запрашивал|расписаны подробно|по правилам кафедры|для наглядности|приближённо|в пределах чертежа|не рассматривается|^Решение единственное|^Всё проверено|^Показаны|^Принцип:|^Опорные факты|^Ключевая точка|^Ключ:|^Правило:|^Метод:|иногда называют|кафедр|^Построение:|^Ход решения|^Замечание|^Условие выпуклости|очень близко|^Точки A на|^Положение D|проведена горизонтально|^Прямая a —|обозначена h|не разделены|построено \d+ образующих|^Фронталь проведена|^Натуральный вид построен|^Новая плоскость|^Видимость рёбер показана|^Плоскость [αβ] задана|^Кривые \(|в п\.$|^Точки 1–6|^Геометрическое место|^В чертеже 1|^Натуральная величина AB|^Точка N — конец|^а\) Даны|^а\) Фронталь можно|^б\) можно|^б\) b — нормаль|^В г\) посредники|обратным переносом|^Задача разобрана|^Точка K на|^В в\) показаны|^В в\) прямая|^В б\) ось|^Точки A″, C″, B″|^Отрезок BC можно|^У сферы:|посчитан/i;
window.noteShort=noteShort;
function noteShort(h){if(!h)return'';const parts=String(h).split(/(?<=[.!?])\s+(?=[А-ЯЁA-Z(«а-в]\)?)/).filter(x=>x.trim()&&!NOTE_SKIP.test(x.replace(/<[^>]+>/g,'').trim()));
const err=parts.filter(x=>/Частая ошибка|Не путайте/.test(x)),rest=parts.filter(x=>!/Частая ошибка|Не путайте/.test(x));
return(err.length?err.concat(rest.slice(0,err.length>1?0:1)):rest.slice(0,1)).slice(0,2).join(' ');}
const H3D={};window.has3D=has3D;function has3D(t){const k=t.n||t.key;if(k in H3D)return H3D[k];let r=false;try{r=!!(window.TASK3D&&partsOf(t).some(p=>TASK3D.has(p)));}catch(e){}return H3D[k]=r;}
function partsOf(t){
if(t.parts&&t.parts.length)return t.parts.map((p,i)=>Object.assign({given:t.given||[],l:p.l||String.fromCharCode(1072+i)+')'},p));
return[{given:t.given||[],steps:t.steps||[],ans:t.ans,q:null,l:'',_fig:t._fig,surf3:t.surf3,form:t.form}];
}
function tag(items,g){return(items||[]).map(it=>Object.assign({},it,{_g:g}));}
const LINEFIX_DONE=new WeakSet();
window.LINEFIX=function(part){
const st=part.steps||[];if(LINEFIX_DONE.has(st))return;LINEFIX_DONE.add(st);
const all=(part.given||[]).concat(...st.map(s=>s.add||[])).filter(Boolean);
const RX=/^[a-zα-ω][₀-₉0-9]*[αβγδ]?(′|″)$/,strip=x=>String(x==null?'':x).replace(/<[^>]+>/g,'').trim();
const pts={};all.forEach(it=>{if(it.t==='pt'&&it.at&&it.l)strip(it.l).split(/\s*[≡=]\s*/).forEach(n=>{if(/(′|″)$/.test(n))(pts[n]=pts[n]||[]).push(it.at);});});
const one=n=>{const a=pts[n];return a&&a.every(p=>Math.hypot(p[0]-a[0][0],p[1]-a[0][1])<1.25)?a[0]:null;};
const lines={};all.forEach(it=>{if(it.t==='seg'&&it.a&&it.b){const l=strip(it.l);if(RX.test(l))(lines[l]=lines[l]||[]).push(it);}});
const T=(q,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;return L<1e-9?0:((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L;};
const D=(q,a,b)=>{const t=T(q,a,b);return Math.hypot(q[0]-a[0]-t*(b[0]-a[0]),q[1]-a[1]-t*(b[1]-a[1]));};
Object.keys(lines).forEach(l=>{const mk=l.slice(-1),om=mk==='″'?'′':'″',other=lines[l.slice(0,-1)+om];
lines[l].forEach(sg=>{const a=sg.a,b=sg.b,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<8)return;let t0=0,t1=1;
Object.keys(pts).forEach(n=>{if(!n.endsWith(mk))return;const q=one(n);if(!q||D(q,a,b)>0.6)return;
const oq=one(n.slice(0,-1)+om);if(oq&&other&&!other.some(o=>D(oq,o.a,o.b)<0.8))return;
const t=T(q,a,b),over=t<0?-t*L:t>1?(t-1)*L:0;if(over<=2||over>=L*1.5)return;
const m=6/L;if(t<0)t0=Math.min(t0,t-m);else t1=Math.max(t1,t+m);});
if(t0<0||t1>1){sg.a=[a[0]+t0*(b[0]-a[0]),a[1]+t0*(b[1]-a[1])];sg.b=[a[0]+t1*(b[0]-a[0]),a[1]+t1*(b[1]-a[1])];}});});
const G0=(part.given||[]).filter(it=>it&&it.t==='seg'&&it.a&&it.b&&RX.test(strip(it.l)));
G0.forEach(s2=>{const l=strip(s2.l);if(!l.endsWith('″'))return;const s1=G0.find(o=>strip(o.l)===l.slice(0,-1)+'′');if(!s1)return;
if(G0.filter(o=>strip(o.l)===l).length!==1||G0.filter(o=>strip(o.l)===strip(s1.l)).length!==1)return;
if(Math.abs(s2.b[0]-s2.a[0])<4||Math.abs(s1.b[0]-s1.a[0])<4)return;
const lo=Math.min(s2.a[0],s2.b[0],s1.a[0],s1.b[0]),hi=Math.max(s2.a[0],s2.b[0],s1.a[0],s1.b[0]);
[s2,s1].forEach(sg=>{const a=sg.a,b=sg.b,at=x=>[x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])],sgn=Math.sign((a[1]+b[1])/2);
const P=[at(lo),at(hi)].map((q,i)=>Math.sign(q[1])===sgn&&Math.abs(q[1])>14?q:null);
const L=a[0]<b[0]?[a,b]:[b,a];sg.a=P[0]||L[0];sg.b=P[1]||L[1];});});
};
const DMARK_DONE=new WeakSet();
window.DMARK=function(part){
const st=part.steps||[];if(DMARK_DONE.has(st))return;DMARK_DONE.add(st);
const strip=x=>String(x==null?'':x).replace(/<[^>]+>/g,'').trim(),near=(p,q)=>p&&q&&Math.hypot(p[0]-q[0],p[1]-q[1])<1.25;
const pos={};const reg=it=>{if(it&&it.t==='pt'&&it.at&&it.l)strip(it.l).split(/\s*[≡=]\s*/).forEach(n=>{if(!pos[n])pos[n]=it.at;});};
(part.given||[]).forEach(reg);
const has=[];(part.given||[]).forEach(it=>has.push(it));
st.forEach(s=>{const add=s.add||[];add.forEach(reg);add.forEach(it=>has.push(it));
add.forEach(it=>{if(!it||it.t!=='pt'||!/₀$/.test(strip(it.l)))return;const X=strip(it.l).slice(0,-1),X0=it.at;
for(const[mk,om,dl]of[['″','′','Δy'],['′','″','Δz']]){const P=pos[X+mk];if(!P)continue;
const cat=has.find(q=>q&&q.t==='seg'&&((near(q.a,P)&&near(q.b,X0))||(near(q.b,P)&&near(q.a,X0))));if(!cat)continue;if(!has.concat(st.flatMap(z=>z.add||[])).some(q=>q&&q.t==='sq'&&near(q.at||q.v||q.a,P)))continue;
if(has.some(q=>q&&(q.t==='dim'||q.t==='tick')&&((near(q.a,P)&&near(q.b,X0))||(near(q.b,P)&&near(q.a,X0)))))break;
const hyp=has.find(q=>q&&q.t==='seg'&&q!==cat&&(near(q.a,X0)||near(q.b,X0)));
const Yp=hyp&&(near(hyp.a,X0)?hyp.b:hyp.a),Y=Yp&&Object.keys(pos).find(n=>n.endsWith(mk)&&near(pos[n],Yp));
const Xo=pos[X+om],Yo=Y&&pos[Y.slice(0,-1)+om];
const D3=(a,b,l,la)=>({t:'dim',a,b,l,k:'aux',la});if(!/Δ/.test(strip(cat.l)))add.push(D3(P,X0,dl,'auto'));
if(Xo&&Yo&&Math.abs(Xo[1]-Yo[1])>=2){const x=Xo[0]+(Xo[0]>=Yo[0]?12:-12);
if(!has.some(q=>q&&q.t==='dim'&&/Δ/.test(strip(q.l))&&Math.abs(q.a[0]-q.b[0])<0.5&&Math.abs(Math.abs(q.a[1]-q.b[1])-Math.abs(Xo[1]-Yo[1]))<1.5))add.push({t:'ext',a:Yo,b:[x,Yo[1]]},{t:'ext',a:Xo,b:[x,Xo[1]]},D3([x,Yo[1]],[x,Xo[1]],dl,Xo[0]>=Yo[0]?'e':'w'));}
break;}});});
};
function scene(part,k){
try{LINEFIX(part);DMARK(part);}catch(e){}
const given=part.given||[],st=part.steps||[];
let items=tag(given,'given');
for(let i=0;i<k;i++)items=items.concat(tag(st[i].add,i===k-1?'new':'old'));
if(PASTHIDE()){const keepK=/^(main|res|resd|hid|grn|grnd|thin|ghost|axis|paper|dash)$/;
items=items.filter(it=>it._g!=='old'||(!it.col&&it.t!=='conn'&&it.t!=='hconn'&&it.t!=='ext'&&(it.t==='axis'||it.t==='hatch'||keepK.test(it.k||'main'))));}
const lineOn=(u,v)=>{const dx=u.b[0]-u.a[0],dy=u.b[1]-u.a[1],L=Math.hypot(dx,dy)||1,d=p=>Math.abs((p[0]-u.a[0])*dy-(p[1]-u.a[1])*dx)/L;return d(v.a)<1&&d(v.b)<1;};
items.forEach((it,i)=>{if(it.t!=='seg'||!it.l||!it.a)return;if(items.some((o,j)=>j>i&&o.t==='seg'&&o.l===it.l&&o.a&&lineOn(it,o)))it.l=undefined;});
let all=given.slice();st.forEach(s=>{all=all.concat(s.add||[]);});
return{items,fitTo:all,alt:'Чертёж: шаг '+k};
}
function PASTHIDE(){try{return localStorage.getItem('nch_past')==='hide';}catch(e){return false;}}
function drawingHTML(part,k){
if(part._fig)return part._fig(k);
const hasDraw=(part.given&&part.given.length)||(part.steps||[]).some(s=>s.add&&s.add.length);
return hasDraw?DRAW.svg(scene(part,k)):'';
}
const KCOL={main:'#14181f',thin:'#14181f',aux:'#3f74b8',res:'#9b2335',grn:'#3a7a55',dim:'#3f74b8'};
function chipify(html,items){
if(!html)return html;
const col={};(items||[]).forEach(it=>{if(!it||!it.l||typeof it.l!=='string')return;
const c=it.col||KCOL[it.k]||(it._g==='new'?'#9b2335':'#14181f');
it.l.split(/≡|\s+/).map(x=>x.trim()).filter(x=>x.length>=2&&/[″′‴]/.test(x)||x.length>=2&&/^[a-zA-Z][a-zA-Z0-9₀-₉ₐ-ₜ]*$/.test(x)).forEach(x=>{if(!col[x]||it._g==='new')col[x]=c;});});
const keys=Object.keys(col).sort((a,b)=>b.length-a.length);if(!keys.length)return html;
const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
let re;try{re=new RegExp('(?<![\\p{L}\\p{N}\u2032\u2033\u2034])('+keys.map(esc).join('|')+')(?![\\p{L}\\p{N}])','gu');}catch(e){return html;}
return html.split(/(<[^>]*>)/).map(t=>t[0]==='<'?t:t.replace(re,(m)=>'<span class="lchip" style="--c:'+col[m]+'">'+m+'</span>')).join('');
}
function allStepsHTML(t){
let h='';
partsOf(t).forEach(p=>{
if(p.q)h+=`<div class="pp-q"><b>${p.l}</b> ${p.q}</div>`;
h+=`<div class="pp-step"><div class="pp-h">Дано</div>${drawingHTML(p,0)}</div>`;
(p.steps||[]).forEach((s,i)=>{
h+=`<div class="pp-step"><div class="pp-h">Шаг ${i+1}. ${s.t||''}</div><div class="pp-d">${s.d||''}</div>${s.why?'<div class="pp-why">'+s.why+'</div>':''}${s.tbl||''}${(s.add&&s.add.length)?drawingHTML(p,i+1):''}</div>`;
});
h+=`<div class="pp-ans"><b>Ответ.</b> ${p.ans||''}</div>`;
});
return h;
}
function mount(root,t,opt){
opt=opt||{};
const parts=partsOf(t);
const track=ev=>{try{window.TRACK&&TRACK(ev,{mode:S.mode,task:String(t.n),src:location.hash.replace(/^#\/?/,'').split('/').slice(0,2).join('/')});}catch(e){}};
if(opt.luka===undefined)opt.luka={task:t.n};
const S={pi:0,k:0,mode:opt.noModes?'watch':(opt.mode||'watch'),shown:{},hint:{},rated:null,h:0,cond:false,full:false,ftext:false,z:{s:1,x:0,y:0},done:false,peek:window.innerWidth<900&&!opt.drag,sh:(()=>{try{return+localStorage.getItem('nch_plsh')||0;}catch(e){return 0;}})()};
const PK='plpos',posKey=opt.posKey||location.hash.replace(/\/(?:p\d+)?s\d+$/,'');
const posGet=()=>{try{return(JSON.parse(localStorage.getItem(PK)||'{}')||{})[posKey];}catch(e){return null;}};
const posSet=()=>{try{const o=JSON.parse(localStorage.getItem(PK)||'{}')||{};const ks=Object.keys(o);if(ks.length>60)delete o[ks[0]];o[posKey]={pi:S.pi,k:S.k,t:Date.now()};localStorage.setItem(PK,JSON.stringify(o));}catch(e){}};
if(!opt.noResume){const r=posGet();if(r&&parts[r.pi]&&r.k>0&&r.k<(parts[r.pi].steps||[]).length){S.pi=r.pi;S.k=r.k;}}
if(opt.start==='end'){S.pi=parts.length-1;S.k=(parts[S.pi].steps||[]).length;}
{const m=/^(?:p(\d+))?s(\d+)$/.exec(opt.start||'');if(m){const pi=m[1]?+m[1]-1:0;if(parts[pi]){S.pi=pi;S.k=Math.min(+m[2],(parts[pi].steps||[]).length);}}}
function stepUrl(){return location.href.split('#')[0]+posKey+(S.k>0?'/'+(S.pi?'p'+(S.pi+1):'')+'s'+S.k:'');}
function shareNow(btn){const p=part(),n=N(),lbl=(/^\d/.test(String(t.n))?'Задача №':'')+t.n,st=S.k>0?(p.steps[S.k-1]||{}).t||'':'';
const cap=lbl+(S.done?' · ответ':S.k>0?' · шаг '+S.k+' из '+n:' · условие'),svg=root.querySelector('.pl-paper svg.dwg');
let pv='';try{if(svg){const c=svg.cloneNode(true);c.removeAttribute('style');c.removeAttribute('width');c.removeAttribute('height');c.setAttribute('preserveAspectRatio','xMidYMid meet');pv=c.outerHTML;}}catch(e){}
FX.shareMenu({heading:S.done?'Поделиться задачей':S.k>0?'Поделиться этим шагом':'Поделиться задачей',note:S.k>0&&!S.done?'Ссылка откроет разбор сразу на шаге '+S.k:'',preview:pv,title:cap+(st?' — '+st:''),url:S.done?location.href.split('#')[0]+posKey:stepUrl(),back:btn,file:'zadacha-'+t.n+(S.k?'-shag-'+S.k:'')+'.png',
png:svg?()=>FX.svgPng(svg,cap,st||String(t.q||'').replace(/<[^>]+>/g,'')):null});}
(function(){let e=root;while(e&&e.id!=='view'&&e.parentElement){e.classList.add('pl-anc');e=e.parentElement;}})();
function part(){return parts[S.pi];}
function N(){return(part().steps||[]).length;}
const hidden=(k)=>S.mode==='try'&&k>0&& !S.shown[S.pi+':'+k];
function stepWhat(st){if(!st)return'';if(/hw-ladder/.test(st.tbl||'')){const d=document.createElement('div');d.innerHTML=st.tbl;const e=d.querySelector('details.l3>div');return e?e.innerHTML.trim():'';}return st.d||'';}
function brief(html){html=String(html||'').replace(/<div class="hw-rec">[\s\S]*$/,'').trim();if(!html)return'';
const vis=html.replace(/<[^>]*>/g,'');if(vis.length<=170)return html;
let inTag=false,n=0,cut=-1;
for(let i=0;i<html.length;i++){const c=html[i];if(c==='<'){inTag=true;continue;}if(c==='>'){inTag=false;continue;}if(inTag)continue;n++;
if((c==='.'||c==='!'||c==='?')&&/^\s+[А-ЯЁA-Z0-9«(Α-Ω]/.test(html.slice(i+1,i+4))&&n>=60){cut=i+1;break;}}
if(cut<0||n>260)return vis.slice(0,240).replace(/\s+\S*$/,'')+'…';
let out=html.slice(0,cut);const open=[];out.replace(/<(\/?)([a-z0-9]+)[^>]*?(\/?)>/gi,(m,cl,tg,self)=>{tg=tg.toLowerCase();if(self||/^(br|img|hr|input)$/.test(tg))return m;if(cl){const j=open.lastIndexOf(tg);if(j>=0)open.splice(j,1);}else open.push(tg);return m;});
return out+open.reverse().map(t=>'</'+t+'>').join('');}
function cardInner(p,k,tryHid,pi){
if(p._rom===undefined){let all=(p.given||[]).slice();(p.steps||[]).forEach(s=>{all=all.concat(s.add||[]);});p._rom=DRAW.romScene(all);}
const h=cardInner0(p,k,tryHid,pi);return p._rom?DRAW.romHTML(h):h;}
function cardInner0(p,k,tryHid,pi){
const n=(p.steps||[]).length,st=k>0?p.steps[k-1]:null;
let card;
if(opt.lean&&!tryHid&&k===0){
card=`<div class="pl-kicker">Дано</div>
        <div class="pl-lean"><div class="pl-title">Условие варианта</div></div>${p.intro||t.intro?`<div class="pl-text">${brief(p.intro||t.intro)}</div>`:''}`;
}else if(k===0){
card=`<div class="pl-kicker">Дано</div>
        <div class="pl-title">${S.mode==='try'?'Попробуй решить сам':'Разбираем условие'}</div>
        <div class="pl-text">${p.intro||t.intro?brief(p.intro||t.intro):(S.mode==='try'?'Перерисуй чертёж в тетрадь и строй решение сам. На каждом шаге сначала подумай, что делать; не выходит — возьми подсказку, потом сверься с построением.':'Посмотри на исходный чертёж: что задано и что нужно найти. Дальше — '+n+' '+plural(n,'шаг','шага','шагов')+' построения.')}</div>${S.mode==='try'?'<div class="pl-sp"><b>Сначала — пространство</b>Набросай от руки, как это выглядит в пространстве (30 секунд), и скажи одной фразой план: что ищем и через что. Только потом — чертёж.</div>':''}${noteShort(t.note)&&pi===0?`<div class="pl-note"><b>Заметка</b>${noteShort(t.note)}</div>`:''}`;
}else if(tryHid){
const hon=!!S.hint[pi+':'+k];
card=`<div class="pl-kicker">Шаг ${k} из ${n} · твой ход</div>
        <div class="pl-title">${hon?(st.t||''):'Что сделать на этом шаге?'}</div>
        <div class="pl-text muted">${hon?'Это подсказка: что делаем. Дострой шаг на бумаге, потом сверься.':'Подумай и сделай шаг на бумаге сам. Не выходит — возьми подсказку.'}</div>
        <div class="pl-tryb">${hon?'':'<button class="btn ghost pl-hint" type="button">Подсказка</button>'}<button class="btn pl-reveal" type="button">Показать построение</button></div>`;
}else{
const sh=brief(stepWhat(st));
card=`<div class="pl-kicker">Шаг ${k} из ${n}</div>
        <div class="pl-title">${st.t||''}</div>
        ${sh?`<div class="pl-text">${chipify(sh,scene(p,k).items)}</div>`:''}`;
}
const last=k===n&& !tryHid;
let ans='';
if(last){
const more=pi<parts.length-1?'Дальше — пункт '+parts[pi+1].l:(opt.afterText||'');
ans=more?`<div class="pl-after">${more}</div>`:'';
}
const fin=last?`<div class="pl-fin" role="status"><b>✓ Финальный чертёж</b><span>${pi<parts.length-1?'конец пункта '+escH(p.l)+' — дальше следующий пункт':'это ответ, дальше построений нет'}</span></div>`:'';
return`<div class="pl-card" aria-live="polite">${card}</div>${ans}${opt.lean&&!last?'':opt.foot||''}`;
}
const lukaApi={
ctx(){const p=part(),k=S.k,n=N(),st=k>0?p.steps[k-1]:null,add=st&&st.add||[];let g=0;for(let i=0;i<S.pi;i++)g+=(parts[i].steps||[]).length;
let mistakes=[];try{const L=opt.luka||{};if(L.dz&&window.DZR){const d=DZR.get(L.dz),m=d&&d.method||{},ty=DZR.typeOf(L.dz,L.n)||{},T=(m.types||{})[ty.code]||{};
mistakes=[].concat(T.mistakes||[],m.mistakes||[]).map(x=>typeof x==='string'?x:(x.t||x.d||'')).filter(Boolean);}}catch(e){}
let idea='',plan=[];try{const L=opt.luka||{};if(L.dz&&window.DZR){const d=DZR.get(L.dz),m=d&&d.method||{},ty=DZR.typeOf(L.dz,L.n)||{},T=(m.types||{})[ty.code]||{};
idea=[m.idea,T.idea].filter(Boolean).join(' ');plan=(T.plan||[]).map(x=>x.t).filter(Boolean);}}catch(e){}
return{k,steps:n,st,idea,plan,labels:[...new Set(add.map(i=>i.l).filter(Boolean).map(String))],newCount:add.length,nextT:k<n?((p.steps[k]||{}).t||''):'',first:((p.steps[0]||{}).t||''),
intro:p.intro||t.intro||'',mistakes,has3d:!!root.querySelector('.pl-paper [data-z="3d"]'),dz:(opt.luka||{}).dz,v:(opt.luka||{}).n,gstep:k?g+k:null,src:(opt.luka||{}).dz?(opt.luka.dz+':'+opt.luka.n+':'+(g+k)):('task:'+((opt.luka||{}).task||t.n)+':'+k)};},
objects(){try{return window.TASK3D&&TASK3D.objectsOf&&TASK3D.has(part())?TASK3D.objectsOf(t,S.pi):[];}catch(e){return[];}},
task(){return{title:String(t.title||t.l||'').replace(/<[^>]+>/g,''),part:S.pi,parts:parts.length};},
open3d(o){if(window.TASK3D&&TASK3D.has(part())){S.saw3d=1;TASK3D.open(t,S.pi,S.k);
if(o)setTimeout(()=>{try{if(o.view)TASK3D.view(o.view);if(o.points&&o.points.length)TASK3D.highlight(o.points);if(o.focus)setTimeout(()=>TASK3D.focus(o.focus),560);if(o.tour)TASK3D.tour();}catch(e){console.error(e);}},140);return;}
const b=root.querySelector('.pl-paper [data-z="3d"]');if(b)b.click();},
show(){const svg=root.querySelector('.pl-paper svg');if(!svg)return;svg.classList.remove('lk-pulse');void svg.getBoundingClientRect();svg.classList.add('lk-pulse');setTimeout(()=>svg.classList.remove('lk-pulse'),2600);},
goGlobal(id,step){const m=/^p(\d+)s(\d+)$/.exec(id||'');if(m){S.pi=Math.min(parts.length-1,+m[1]-1);go(+m[2]);return;}
let k=+step||0;for(let i=0;i<parts.length;i++){const L=(parts[i].steps||[]).length;if(k<=L){S.pi=i;go(k);return;}k-=L;}}};
function render(){
let lkWas=false;try{const O=window.LUKA&&LUKA._open();lkWas=!!(O&&O.paper&&root.contains(O.paper));window.LUKA&&LUKA.close();}catch(e){}
const y=window.scrollY,ae=document.activeElement;let fk=null;
if(ae&&root.contains(ae)){
const c=ae.classList;
fk=c.contains('pl-main')?'.pl-main':c.contains('pl-prev')?'.pl-prev':c.contains('pl-reveal')||c.contains('pl-hint')?'.pl-reveal':c.contains('pl-dot')?'.pl-dot[data-k="'+ae.dataset.k+'"]':c.contains('pl-part')?'.pl-part[data-p="'+ae.dataset.p+'"]':c.contains('pl-mode')?'.pl-mode[data-m="'+ae.dataset.m+'"]':null;
}
const p=part(),n=N(),k=S.k;
const tryHid=hidden(k);
const drawK=tryHid?k-1:k;
const dots=Array.from({length:n+1},(_,i)=>`<button class="pl-dot${i===k?' on':''}${i<k?' done':''}" data-k="${i}" aria-label="${i?'Шаг '+i:'Дано'}"${i===k?' aria-current="step"':''}></button>`).join('');
const tabs=parts.length>1?`<div class="pl-parts" role="group" aria-label="Пункты задачи">${parts.map((q,i)=>`<button class="pl-part${i===S.pi?' on':''}" data-p="${i}">${q.l}</button>`).join('')}</div>`:'';
const last=k===n&& !tryHid;
const mainCls=last?(S.pi<parts.length-1?'pl-nextpart':'pl-done'):'pl-next';
const coachOn=()=>{try{return(window.ST?ST.get('coach',0):0)<3;}catch(e){return false;}};
const mainTxt=k===0?'Начать →':last?(S.pi<parts.length-1?'Дальше: пункт '+parts[S.pi+1].l+' →':'Готово ✓'):(k===n-1?'К ответу →':'Дальше →');
const segs=Array.from({length:n+1},(_,i)=>`<i class="${i<k?'d':i===k?'c':''}${i===n?' ans':''}"></i>`).join('');
const stepTxt=k===0?'Дано':'Шаг '+k+' из '+n;
const top=`<div class="pl-top"><a class="pl-back" href="${opt.backHref||'#/ng/tasks'}" aria-label="${opt.backLabel||'К списку задач'}"><span aria-hidden="true">←</span><b>${opt.backLabel||'К задачам'}</b></a><div class="pl-meter" role="group" aria-label="${stepTxt}"><span class="pl-mt${last?' fin':''}">${stepTxt}</span><div class="pl-segs">${segs}</div></div><button class="pl-sh" type="button" aria-label="Поделиться этим шагом" title="Поделиться шагом или чертежом">↗</button></div>`;
root.innerHTML=`
      <div class="pl${opt.drag?' drag':''}${last?' is-last':''}${k===0?' k0':''}${S.cond?' cond-open':''}${S.peek?' peek':''}${S.full?' isfull':''}${S.full&&S.ftext?' ftext':''}">
        ${top}
        <div class="pl-cond" role="button" tabindex="0" aria-expanded="${S.cond?'true':'false'}">
          <div class="pl-meta"><span class="pl-num">${/^\d/.test(String(t.n))?"№ ":""}${t.n}</span>${t.conf==='approx'?'<span class="pl-tag soft" title="Размеров в тетради нет: исходные точки сняты с рисунка тетради, все построения от них выполнены точно и проверены вычислением">данные по рисунку</span>':t.conf==='wb'?'<span class="pl-tag soft" title="Исходные точки сверены с рисунком рабочей тетради; все построения от них выполнены точно и проверены вычислением">сверено с тетрадью</span>':''}</div>
          <div class="pl-q">${t.q}</div>${t.data||''}
          ${p.q?`<div class="pl-pq"><b>${p.l}</b> ${p.q}</div>`:''}
        </div>
        <div class="pl-bar">${tabs}
          ${opt.noModes?'':`<div class="pl-modes" role="group" aria-label="Режим">
            <button class="pl-mode${S.mode==='watch'?' on':''}" data-m="watch">Смотрю</button>
            <button class="pl-mode${S.mode==='try'?' on':''}" data-m="try">Решаю сам</button>
          </div>`}
        </div>
        <div class="pl-stage">
          <div class="pl-paper">${drawingHTML(p,drawK)?drawingHTML(p,drawK)+`<div class="pl-cap">${k===0?'Дано':'Шаг '+k+' из '+n+' · '+((p.steps[k-1]||{}).t||'')}</div><div class="pl-zoom" role="group" aria-label="Масштаб чертежа">${window.TASK3D&&TASK3D.has(p)?'<button class="pl-zb wide t3btn" data-z="3d" aria-label="Открыть этот шаг в 3D" title="Этот шаг в 3D"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 20 7.3v9.4l-8 4.5-8-4.5V7.3z"/><path d="M4 7.3l8 4.5 8-4.5M12 11.8v9.4"/></svg><b>3D</b></button>':''}${window.METHANIM&&METHANIM.has(t)?'<button class="pl-zb wide t3btn" data-z="meth" aria-label="Показать способ в пространстве (анимация)" title="Способ в пространстве"><b>▶ Способ</b></button>':''}${!opt.noForm&&window.SURFLAB&&SURFLAB.has(p)?'<button class="pl-zb wide t3btn" data-z="form" aria-label="Как образуется эта поверхность (анимация)" title="Как образуется поверхность"><b>▶<span class="lbx"> Поверхность</span></b></button>':''}${k>1&&!p._fig?`<button class="pl-zb past${PASTHIDE()?'':' on'}" data-z="past" aria-pressed="${!PASTHIDE()}" title="${PASTHIDE()?'Показать построения прошлых шагов':'Оставить от прошлых шагов только результат'}"><i aria-hidden="true"></i>Прошлые<b>&nbsp;шаги</b></button>`:''}<button class="pl-zb" data-z="full" aria-label="${S.full?'Выйти из полноэкранного режима':'Чертёж на весь экран'}" title="${S.full?'Свернуть (Esc)':'На весь экран'}">${S.full?'✕':'⛶'}</button>${S.full?`<button class="pl-zb wide${S.ftext?' on':''}" data-z="text" aria-pressed="${S.ftext}">${S.ftext?'Скрыть текст':'Пояснение'}</button>`:''}<button class="pl-zb zin" data-z="in" aria-label="Приблизить">＋</button><button class="pl-zb zin" data-z="out" aria-label="Отдалить">－</button><button class="pl-zb zreset" data-z="reset" aria-label="Вернуть масштаб: весь чертёж" title="Весь чертёж"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg></button></div>`:'<div class="pl-nodraw">В этой задаче работаем с таблицей и рассуждением.</div>'}</div>
          <div class="pl-side">${opt.drag?'<div class="pl-grip" role="slider" tabindex="0" aria-label="Высота пояснения: тяни вверх или вниз" aria-valuemin="0" aria-valuemax="100"><i></i></div>':''}<button class="pl-peek" aria-label="${S.peek?'Показать пояснение':'Скрыть пояснение'}" aria-expanded="${S.peek?'false':'true'}">${S.peek?'▴ пояснение':'▾ скрыть'}</button><div class="pl-scroll" tabindex="-1">${cardInner(p,k,tryHid,S.pi)}</div></div>
        </div>
        <div class="pl-ctrl"><div class="pl-ctrl-in">
          ${k===0&&S.pi===0&&opt.prev?`<button class="btn ghost pl-prev pl-prevt" aria-label="Предыдущая: ${escH(opt.prev.label)}">← <span>${escH(opt.prev.short||opt.prev.label)}</span></button>`:`<button class="btn ghost pl-prev" ${k===0&&S.pi===0?'disabled':''} aria-label="Назад">← <span>Назад</span></button>`}
          <div class="pl-dots">${dots}</div>
          ${k===0&&coachOn()?'<span class="pl-coach" aria-hidden="true">Жми — разбор пойдёт по шагам</span>':''}<button class="btn pri pl-main ${mainCls}${k===0||last?' hl':''}">${mainTxt}</button>
        </div></div>
      </div>`;
bind();zoomBind();posSet();try{glowNew();FX.touch();}catch(e){}document.body.classList.toggle('plfull',S.full);
finClose();if(S.done)finOpen();
if(opt.luka){const pp=root.querySelector('.pl-paper');if(pp){pp.__lk=lukaApi;if(window.LUKA)try{LUKA.attach(pp,lukaApi);if(lkWas&&!S.done)LUKA.explain(pp,lukaApi);}catch(e){console.error(e);}}}
if(opt.onPart&&S.pi!==S.lastPi){S.lastPi=S.pi;try{opt.onPart(S.pi);}catch(e){console.error(e);}}
if(S.h)applyH();else measure();
if(fk){const el=root.querySelector(fk)||root.querySelector('.pl-main');if(el&&!el.disabled)try{el.focus({preventScroll:true});}catch(e){el.focus();}}
if(window.scrollY!==y)window.scrollTo(0,y);
if(last&&opt.onLast&&S.pi===parts.length-1)opt.onLast(S.mode);
}
function applyH(){measure();}
function measure(){try{
const paper=root.querySelector('.pl-paper'),sc=root.querySelector('.pl-scroll'),side=root.querySelector('.pl-side');if(!paper||!sc||!side)return;
const mob=window.innerWidth<900&&document.body.classList.contains('inplayer')&&!S.full&&!S.peek;
if(mob&&opt.drag){const H=paper.clientHeight+side.clientHeight,lo=58,hi=Math.max(lo,H-140),def=Math.round(H*0.3),h=opt.lean?Math.round(Math.max(lo,Math.min(hi,side.offsetHeight-sc.clientHeight+sc.scrollHeight+2))):Math.round(Math.max(lo,Math.min(hi,S.sh||def)));
side.style.maxHeight=h+'px';side.style.height=h+'px';}
else if(mob){side.style.maxHeight='';const H=paper.clientHeight+side.clientHeight;if(H>200){const need=sc.scrollHeight+2,tx=Math.round(Math.max(Math.min(96,need),Math.min(H*(S.sheet?0.62:0.24),need)));side.style.maxHeight=tx+'px';side.style.height=tx+'px';}}
else{side.style.maxHeight='';side.style.height='';}
const more=()=>{if(side)side.classList.toggle('more',sc.scrollHeight-sc.clientHeight-sc.scrollTop>6);};
more();if(!sc._more){sc._more=1;sc.addEventListener('scroll',more,{passive:true});}
}catch(e){}}
function finClose(){document.querySelectorAll('body>.pl-svw').forEach(x=>x.remove());}
function finOpen(){const w=document.createElement('div');w.className='pl-svw';w.innerHTML=doneView();document.body.appendChild(w);try{FX.win(posKey);}catch(e){}
const q=x=>w.querySelector(x),back=()=>{S.done=false;render();};
q('.pl-fscrim').addEventListener('click',back);q('.pl-svback').addEventListener('click',back);
q('.pl-redo').addEventListener('click',()=>{finClose();S.done=false;S.pi=0;S.k=0;S.shown={};S.hint={};S.rated=null;S.z={s:1,x:0,y:0};render();});
q('.pl-share').addEventListener('click',e=>shareNow(e.currentTarget));
const nx=q('.pl-nextt');if(nx)nx.addEventListener('click',()=>{finClose();if(opt.onDone)opt.onDone(S.mode);});
q('.pl-sv a').addEventListener('click',finClose);
w.querySelectorAll('.pl-rate[data-v]').forEach(b=>b.addEventListener('click',()=>{S.rated=+b.dataset.v;try{opt.rep.rate(S.rated,{hints:Object.keys(S.hint).length});FX.buzz(S.rated===2?'success':8);}catch(e){}const r=q('.pl-rep');if(r)r.outerHTML=repHTML();}));
const fb=nx||q('.pl-share');if(fb)setTimeout(()=>{try{fb.focus({preventScroll:true});}catch(e){}},650);}
function doneView(){
try{if(window.FX)FX.buzz('success');}catch(e){}setTimeout(()=>{const b=document.querySelector('body>.pl-svw .pl-nextt');if(b){b.disabled=false;b.classList.remove('wait');}},600);
const tl=(/^\d/.test(String(t.n))?'Задача №':'')+t.n,nxt=opt.afterText&&opt.onDone?opt.afterText.replace(/^Дальше:\s*/,''):'';
return`<div class="pl-fscrim" aria-hidden="true"></div><div class="pl-sv" role="dialog" aria-modal="true" aria-labelledby="plFinH">
      <div class="pl-sv-hd"><span class="pl-sv-ok" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
        <div><h2 id="plFinH">Задача решена</h2><p>${escH(tl)}</p></div></div>
      ${opt.rep?repHTML():''}
      ${nxt?`<button class="btn pri pl-nextt wait" disabled>${/задач|№/i.test(nxt)?`<span>Следующая задача</span><small>${escH(nxt.replace(/^задача\s*/i,''))}</small>`:`<span>${escH(nxt.charAt(0).toUpperCase()+nxt.slice(1))}</span>`}<b aria-hidden="true">→</b></button>`:''}
      <button class="pl-share pl-sv-share" type="button"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14V3"/><path d="m8 7 4-4 4 4"/><path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5H16"/></svg>Поделиться</button>
      <div class="pl-sv-row"><button type="button" class="pl-svback">← Назад</button><button type="button" class="pl-redo">↺ Сначала</button><a href="${opt.backHref||'#/ng/tasks'}">${opt.backLabel||'К списку задач'}</a></div>
    </div>`;
}
function repHTML(){
if(!opt.rep)return'';
if(S.mode==='try'&&S.rated==null){const nh=Object.keys(S.hint).length;
return`<div class="pl-rep ask"><b>Как получилось?</b>${nh?'<span>Подсказок взято: '+nh+'.</span>':''}
        <div class="pl-rates">${[[2,'Решил сам'],[1,'С подсказкой'],[0,'Не смог']].map(([v,l])=>`<button type="button" class="pl-rate v${v}" data-v="${v}">${l}</button>`).join('')}</div></div>`;}
let info='';try{info=opt.rep.info();}catch(e){}
return'';
}
let lastK=-1;
function glowNew(){
const fwd=S.k>lastK&&lastK>=0;lastK=S.k;if(!fwd)return;
if(matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const svg=root.querySelector('.pl-paper svg');if(!svg)return;
DRAWIN(svg.querySelectorAll('.g-new :is(line,path,polyline), .g-new circle'),110);
}
function helpHTML(st,k,p){
let g=[];try{g=GLOSS.find((st.t||'')+' '+(st.d||'')+' '+(st.why||''),3);}catch(e){}
const prev=k>1?((p.steps[k-2]||{}).t||''):'';
return`<div class="pl-help" role="region" aria-label="Пояснение к шагу">`+
(g.length?g.map(x=>`<div class="hl-t"><b>${x.t}.</b> ${x.d}</div>`).join(''):`<div class="hl-t">Посмотри на чертёж: цветом и толщиной выделено то, что добавилось на этом шаге. Если непонятно, откуда оно взялось, вернись на шаг назад.</div>`)+
`<div class="hl-b">${k>0?'<button type="button" class="btn ghost hl-back">← Шаг назад'+(prev?': '+prev:'')+'</button>':''}<button type="button" class="btn ghost hl-find">Найти объяснение</button></div></div>`;
}
function go(k){S.help=false;try{if(window.FX&&k!==S.k)FX.buzz(8);}catch(e){}S.k=Math.max(0,Math.min(N(),k));S.done=false;posSet();render();if(opt.onStep)opt.onStep(S);}
function bind(){
const grip=root.querySelector('.pl-grip');
if(grip){const side=root.querySelector('.pl-side'),paper=root.querySelector('.pl-paper');let d=null;
const lim=()=>{const H=paper.clientHeight+side.clientHeight;return[58,Math.max(58,H-140),H];};
const setH=h=>{const[lo,hi]=lim();h=Math.round(Math.max(lo,Math.min(hi,h)));side.style.height=side.style.maxHeight=h+'px';S.sh=h;return h;};
const save=()=>{try{localStorage.setItem('nch_plsh',String(S.sh));}catch(e){}};
grip.addEventListener('pointerdown',e=>{d={y:e.clientY,h:side.clientHeight,m:false};try{grip.setPointerCapture(e.pointerId);}catch(x){}side.classList.add('dragging');e.preventDefault();});
grip.addEventListener('pointermove',e=>{if(!d)return;const dy=e.clientY-d.y;if(Math.abs(dy)>3)d.m=true;if(d.m)setH(d.h-dy);});
const up=()=>{if(!d)return;const[lo,hi,H]=lim();
if(!d.m)setH(side.clientHeight<H*0.4?H*0.55:lo);
d=null;side.classList.remove('dragging');save();};
grip.addEventListener('pointerup',up);grip.addEventListener('pointercancel',up);
grip.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();setH(side.clientHeight+(e.key==='ArrowUp'?40:-40));save();}});}
const q=s=>root.querySelector(s);
q('.pl-prev')&&q('.pl-prev').addEventListener('click',()=>{if(q('.pl-prevt')){if(opt.onPrev)opt.onPrev();return;}if(S.k===0&&S.pi>0){S.pi--;S.k=(part().steps||[]).length;render();return;}go(S.k-1);});
q('.pl-next')&&S.k===0&&q('.pl-next').addEventListener('click',()=>{try{if(window.ST)ST.set('coach',ST.get('coach',0)+1);}catch(e){}});
q('.pl-next')&&q('.pl-next').addEventListener('click',()=>{if(hidden(S.k)){S.shown[S.pi+':'+S.k]=1;render();}else go(S.k+1);});
q('.pl-ask')&&q('.pl-ask').addEventListener('click',e=>{e.stopPropagation();const pp=root.querySelector('.pl-paper');try{if(window.LUKA&&pp)LUKA.explain(pp,lukaApi);}catch(err){console.error(err);}});
q('.pl-stuckbtn')&&q('.pl-stuckbtn').addEventListener('click',()=>{S.help=!S.help;if(S.help){try{const m=ST.get('stuck',{});m[posKey]=(m[posKey]||0)+1;ST.set('stuck',m);}catch(e){}}render();});
q('.hl-back')&&q('.hl-back').addEventListener('click',()=>go(S.k-1));
q('.hl-find')&&q('.hl-find').addEventListener('click',()=>{const st=part().steps[S.k-1]||{};if(window.SEARCH)SEARCH.open(st.t||'');});
q('.pl-reveal')&&q('.pl-reveal').addEventListener('click',()=>{S.shown[S.pi+':'+S.k]=1;render();});
q('.pl-hint')&&q('.pl-hint').addEventListener('click',()=>{S.hint[S.pi+':'+S.k]=1;render();});
root.querySelectorAll('.pl-rate[data-v]').forEach(b=>b.addEventListener('click',()=>{S.rated=+b.dataset.v;try{opt.rep.rate(S.rated,{hints:Object.keys(S.hint).length});FX.buzz(S.rated===2?'success':8);}catch(e){}const w=root.querySelector('.pl-rep');if(w)w.outerHTML=repHTML();}));
q('.pl-nextpart')&&q('.pl-nextpart').addEventListener('click',()=>{S.pi++;S.k=0;S.z={s:1,x:0,y:0};render();});
q('.pl-done')&&q('.pl-done').addEventListener('click',()=>{if(!S.done)track('task_done');S.done=true;S.z={s:1,x:0,y:0};render();});
q('.pl-nextt')&&q('.pl-nextt').addEventListener('click',()=>{if(opt.onDone)opt.onDone(S.mode);});
q('.pl-redo')&&q('.pl-redo').addEventListener('click',()=>{S.done=false;S.pi=0;S.k=0;S.shown={};S.hint={};S.rated=null;S.z={s:1,x:0,y:0};render();});
q('.pl-sh')&&q('.pl-sh').addEventListener('click',e=>shareNow(e.currentTarget));
q('.pl-share')&&q('.pl-share').addEventListener('click',e=>shareNow(e.currentTarget));
q('.pl-peek')&&q('.pl-peek').addEventListener('click',()=>{if(S.sheet){S.sheet=false;render();return;}S.peek=!S.peek;render();});
q('.pl-side')&&q('.pl-side').addEventListener('click',e=>{const sd=e.currentTarget;if(window.innerWidth>=900||S.peek||S.sheet||!sd.classList.contains('more'))return;const r=sd.getBoundingClientRect();if(e.clientY<r.bottom-44||e.target.closest('button,a,input,summary,details'))return;S.sheet=true;measure();sd.classList.add('up');});
root.querySelectorAll('.pl-dot').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.k)));
root.querySelectorAll('.pl-part').forEach(b=>b.addEventListener('click',()=>{S.pi=+b.dataset.p;S.k=0;S.z={s:1,x:0,y:0};render();}));
root.querySelectorAll('.pl-mode[data-m]').forEach(b=>b.addEventListener('click',()=>{S.mode=b.dataset.m;S.shown={};S.hint={};S.rated=null;S.saw3d=0;render();track('task_mode');if(opt.onMode)opt.onMode(S.mode);}));
const cd=q('.pl-cond');if(cd){const tg=v=>{S.cond=typeof v==='boolean'?v:!S.cond;q('.pl').classList.toggle('cond-open',S.cond);cd.setAttribute('aria-expanded',S.cond?'true':'false');
let sc=root.querySelector('.pl-cscrim');if(S.cond&&!sc){sc=document.createElement('div');sc.className='pl-cscrim';sc.setAttribute('aria-hidden','true');
sc.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tg(false);});q('.pl').appendChild(sc);}else if(!S.cond&&sc)sc.remove();};
S.condTg=tg;if(S.cond){S.cond=false;tg(true);}
cd.addEventListener('click',()=>tg());cd.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tg();}});}
const pr=q('.pl-pres');if(pr)pr.addEventListener('click',()=>{document.body.classList.toggle('present');if(document.body.classList.contains('present')&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen();});
}
function zoomBind(){
const paper=root.querySelector('.pl-paper'),svg=paper&&paper.querySelector('svg.dwg');if(!svg)return;
const Z=S.z,MAXS=8;
const clamp=()=>{Z.s=Math.max(1,Math.min(MAXS,Z.s));const r=paper.getBoundingClientRect(),mx=(Z.s-1)*r.width/2,my=(Z.s-1)*r.height/2;
if(Z.s===1){Z.x=0;Z.y=0;}else{Z.x=Math.max(-mx,Math.min(mx,Z.x));Z.y=Math.max(-my,Math.min(my,Z.y));}};
const lblScale=()=>{try{const vb=svg.viewBox.baseVal;if(!vb||!vb.width)return;const u=Math.min(svg.clientWidth/vb.width,svg.clientHeight/vb.height)||1;const px=window.innerWidth<900?11:12;const lf=Math.min(px/(u*Z.s),11.5*2.3);svg.style.setProperty('--lf',lf+'px');DOTPX(svg,Z.s);
if(svg._lf&&Math.abs(lf/svg._lf-1)>0.08&&window.DECLUTTER){clearTimeout(svg._lft);svg._lft=setTimeout(()=>{svg._lf=lf;delete svg.dataset.dc;DECLUTTER(svg);},160);}else if(!svg._lf)svg._lf=lf;}catch(e){}};
const apply=()=>{clamp();lblScale();svg.style.transformOrigin='50% 50%';svg.style.transform=Z.s===1?'':'translate('+Z.x+'px,'+Z.y+'px) scale('+Z.s+')';paper.classList.toggle('zoomed',Z.s>1);};
const at=(ns,cx,cy)=>{const r=paper.getBoundingClientRect(),px=cx-r.left-r.width/2,py=cy-r.top-r.height/2;ns=Math.max(1,Math.min(MAXS,ns));const f=ns/Z.s;Z.x=px-f*(px-Z.x);Z.y=py-f*(py-Z.y);Z.s=ns;apply();};
apply();
if(window.ResizeObserver){if(S._dro)S._dro.disconnect();S._dro=new ResizeObserver(()=>DOTPX(svg,Z.s));S._dro.observe(svg);}
paper.style.touchAction='none';
paper.addEventListener('wheel',e=>{if(e.target.closest('.lk-w'))return;e.preventDefault();at(Z.s*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),e.clientX,e.clientY);},{passive:false});
const P=new Map();let d0=0,s0=1,lastTap=0,moved=false;
paper.addEventListener('pointerdown',e=>{if(e.target.closest('.pl-zoom,.lk-b,.lk-w'))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;try{paper.setPointerCapture(e.pointerId);}catch(_){}
if(P.size===2){const a=[...P.values()];d0=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);s0=Z.s;}});
paper.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;
if(P.size===2){P.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=[...P.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(d0>0)at(s0*d/d0,(a[0].x+a[1].x)/2,(a[0].y+a[1].y)/2);moved=true;return;}
const dx=e.clientX-o.x,dy=e.clientY-o.y;if(Z.s===1&&P.size===1){o.sx=(o.sx||0)+dx;o.sy=(o.sy||0)+dy;}if(Math.abs(dx)+Math.abs(dy)>2)moved=true;P.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:o.sx,sy:o.sy});
if(Z.s>1){Z.x+=dx;Z.y+=dy;apply();}});
const up=e=>{const o0=P.get(e.pointerId);const had=P.delete(e.pointerId);if(!had)return;
if(o0&&Z.s===1&&e.pointerType!=='mouse'&&Math.abs(o0.sx||0)>56&&Math.abs(o0.sy||0)<46&&P.size===0){const dir=(o0.sx<0)?1:-1;if(dir>0&&S.k>=N()){paper.classList.add('bump');setTimeout(()=>paper.classList.remove('bump'),260);}else if(dir<0&&S.k===0){paper.classList.add('bump');setTimeout(()=>paper.classList.remove('bump'),260);}else{if(dir>0&&hidden(S.k)){S.shown[S.pi+':'+S.k]=1;render();}else go(S.k+dir);}return;}
if(!moved&&P.size===0&&e.pointerType!=='mouse'||(!moved&&e.type==='pointerup'&&e.pointerType==='mouse'&&false)){const t=Date.now();if(t-lastTap<320){at(Z.s>1.2?1:2.6,e.clientX,e.clientY);lastTap=0;}else lastTap=t;}};
paper.addEventListener('pointerup',up);paper.addEventListener('pointercancel',e=>{P.delete(e.pointerId);});
paper.addEventListener('dblclick',e=>{if(e.target.closest('.pl-zoom'))return;at(Z.s>1.2?1:2.6,e.clientX,e.clientY);});
paper.querySelectorAll('.pl-zb').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const z=b.dataset.z,r=paper.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
if(z==='in')at(Z.s*1.5,cx,cy);else if(z==='out')at(Z.s/1.5,cx,cy);else if(z==='reset'){Z.s=1;Z.x=0;Z.y=0;apply();}else if(z==='full'){S.full=!S.full;S.ftext=false;Z.s=1;Z.x=0;Z.y=0;render();}else if(z==='text'){S.ftext=!S.ftext;render();}else if(z==='past'){try{localStorage.setItem('nch_past',PASTHIDE()?'show':'hide');}catch(_){}render();}else if((z==='3d'||z==='meth')&&S.mode==='try'&&!S.saw3d)ask3d(paper,z);else if(z==='3d'&&window.TASK3D)TASK3D.open(t,S.pi,S.k);else if(z==='meth'&&window.METHANIM)METHANIM.open(t);else if(z==='form'&&window.SURFLAB)SURFLAB.open((partsOf(t)[S.pi]||{}).form);}));
}
function ask3d(paper,z){const old=paper.querySelector('.pl-ask3d');if(old)old.remove();
const d=document.createElement('div');d.className='pl-ask3d';d.setAttribute('role','dialog');d.setAttribute('aria-label','Сначала представь сам');
d.innerHTML='<b>Сначала представь сам</b>Набросай на листе, как это выглядит в пространстве. Модель — чтобы сверить, а не вместо воображения: так навык и растёт.<div><button type="button" class="btn pri sm" data-a="go">Нарисовал — сверить</button><button type="button" class="btn ghost sm" data-a="no">Ещё подумаю</button></div>';
['pointerdown','dblclick','wheel'].forEach(ev=>d.addEventListener(ev,e=>e.stopPropagation()));
d.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-a]');if(!b)return;d.remove();
if(b.dataset.a==='go'){S.saw3d=1;if(z==='3d'&&window.TASK3D)TASK3D.open(t,S.pi,S.k);else if(z==='meth'&&window.METHANIM)METHANIM.open(t);}});
paper.appendChild(d);try{d.querySelector('[data-a="go"]').focus({preventScroll:true});}catch(e){}}
function key(e){
if(e.key==='Escape'&&S.cond&&S.condTg){S.condTg(false);return;}
if(e.key==='Escape'&&S.done){S.done=false;render();return;}
if(e.key==='Escape'&&S.full){S.full=false;S.ftext=false;S.z.s=1;S.z.x=0;S.z.y=0;render();return;}
if(e.key==='Escape'&&document.body.classList.contains('present')){document.body.classList.remove('present');if(document.fullscreenElement)document.exitFullscreen();}
if(!document.body.contains(root)){destroy();return;}
if(e.altKey||e.ctrlKey||e.metaKey)return;
if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
if(root.offsetParent===null)return;
if(e.key==='ArrowRight'){e.preventDefault();
if(hidden(S.k)){S.shown[S.pi+':'+S.k]=1;render();}
else if(S.k<N())go(S.k+1);}
if(e.key==='ArrowLeft'){e.preventDefault();if(S.k>0)go(S.k-1);else if(S.pi>0){S.pi--;S.k=(part().steps||[]).length;render();}}
}
let ro=null,lastW=0;
function destroy(){finClose();document.removeEventListener('keydown',key);if(ro)ro.disconnect();document.body.classList.remove('present');document.body.classList.remove('plfull');}
document.addEventListener('keydown',key);
if(window.ResizeObserver){ro=new ResizeObserver(()=>{const w=root.clientWidth;if(w&&w!==lastW){const first=!lastW;lastW=w;if(!first){S.h=0;measure();}}});ro.observe(root);}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(document.body.contains(root))measure();});
render();
track('task_open');
return{go,state:S,destroy};
}
function plural(n,a,b,c){const m=n%10,h=n%100;return(m===1&&h!==11)?a:(m>=2&&m<=4&&(h<12||h>14))?b:c;}
return{mount,allStepsHTML,scene,partsOf};
})();
window.PANES=window.PANES||{};
window.LABS=window.LABS||[];
window.GLOSS=(function(){
const G=[
['эпюр|комплексн\\S* чертёж','Эпюр (комплексный чертёж)','Чертёж, на котором плоскости проекций совмещены в одну плоскость листа. Проекции одной точки на нём всегда лежат на одной линии связи.'],
['линии? связи|линия связи','Линия связи','Тонкая линия, соединяющая проекции одной точки. Она перпендикулярна оси проекций: между горизонтальной и фронтальной проекциями — вертикальная, между фронтальной и профильной — горизонтальная.'],
['проекци[яюи] точки|проецир','Проекция точки','Основание перпендикуляра, опущенного из точки на плоскость проекций. Двух проекций (горизонтальной и фронтальной) достаточно, чтобы определить положение точки в пространстве; профильная строится по ним.'],
['ось проекций|оси проекций|ось x|ось х','Ось проекций','Линия пересечения двух плоскостей проекций. От неё откладывают координаты: x — влево/вправо, y — глубина, z — высота.'],
['фронтальн','Фронтальная плоскость (π₂)','Плоскость проекций, стоящая перед наблюдателем. На ней видны высота (z) и ширина (x). Проекцию на неё называют фронтальной (вид спереди).'],
['горизонтальн','Горизонтальная плоскость (π₁)','Плоскость проекций, лежащая «на земле». На ней видны ширина (x) и глубина (y). Проекция на неё — горизонтальная (вид сверху).'],
['профильн','Профильная плоскость (π₃)','Плоскость проекций, перпендикулярная первым двум. На ней видны глубина (y) и высота (z). Проекция на неё — вид слева.'],
['(^|[^а-яё])след(?!у|ов|ст)','След плоскости','Линия, по которой плоскость пересекает плоскость проекций. Плоскость общего положения имеет три следа, они сходятся на осях проекций.'],
['натуральн\\S* величин','Натуральная величина','Истинная длина отрезка или истинный размер фигуры. Проекция равна оригиналу только тогда, когда объект параллелен плоскости проекций.'],
['конкурир','Конкурирующие точки','Две точки на одном проецирующем луче: на одной плоскости проекций их проекции совпадают. Видимость определяют по другой проекции: видна точка выше (на плане) или ближе к наблюдателю (на фронтальной проекции).'],
['видимост|невидим','Видимость','Часть линии или фигуры закрыта другим телом — её рисуют штриховой линией. Для пары конкурирующих точек видимость решает вторая проекция: на плане видна та, что выше; на фронтальной — та, что ближе к зрителю.'],
['горизонталь(?!н)','Горизонталь','Прямая, параллельная горизонтальной плоскости проекций (все её точки на одной высоте z). Её фронтальная проекция горизонтальна, а длина на плане — истинная.'],
['фронталь(?!н)','Фронталь','Прямая, параллельная фронтальной плоскости проекций (все точки на одном расстоянии y). Её горизонтальная проекция параллельна оси x, а длина на фронтальной проекции — истинная.'],
['общего положения','Прямая общего положения','Прямая, не параллельная ни одной плоскости проекций. Её проекции короче оригинала и наклонены к осям.'],
['прямоугольн\\S* треугольник','Способ прямоугольного треугольника','Истинная длина отрезка — гипотенуза треугольника: один катет — проекция отрезка на плоскость, другой — разность расстояний его концов от этой плоскости.'],
['секущ','Секущая плоскость','Воображаемая плоскость, которой мысленно рассекают предмет. Её положение показывают разомкнутой линией со стрелками и буквами (А–А).'],
['разрез','Разрез','Изображение предмета, мысленно рассечённого плоскостью: показывают и то, что лежит в секущей плоскости, и то, что находится за ней. Штрихуют только фигуру самого сечения (материал, попавший в плоскость).'],
['(^|[^а-яё])сечени','Сечение','Изображение только того, что лежит в секущей плоскости (без того, что за ней). Фигуру сечения штрихуют.'],
['штриховк','Штриховка','Тонкие параллельные линии под 45° к контуру или оси (допускается 30° и 60°) на фигуре сечения. У одной детали во всех сечениях штриховка одинаковая.'],
['местный разрез','Местный разрез','Разрез небольшой части детали. Границу с видом проводят сплошной волнистой тонкой линией.'],
['осев|штрихпунктир','Осевая линия','Тонкая штрихпунктирная линия. Показывает ось симметрии или центр окружности; центр отмечают пересечением длинных штрихов.'],
['невидимого контура|штрихов\\S* лини','Штриховая линия','Линия невидимого контура: короткие штрихи с малыми промежутками, толщина S/3…S/2.'],
['(^|[^а-яё])формат','Формат','Размер листа по ГОСТ 2.301: А4 — 210×297 мм, А3 — 297×420, А2 — 420×594, А1 — 594×841, А0 — 841×1189. Каждый следующий получают делением предыдущего пополам.'],
['масштаб','Масштаб','Отношение размеров на чертеже к размерам предмета: 1:1 — натуральный, 1:2 — уменьшение, 2:1 — увеличение. Размерные числа всегда ставят действительные, независимо от масштаба.'],
['размерн\\S* лини|выносн','Размерная и выносная линии','Размерная линия со стрелками проводится между выносными линиями; выносные линии выступают за стрелки на 1–5 мм. Размерную линию не проводят ближе 10 мм от контура и 7 мм друг от друга.'],
['шаг резьб','Шаг резьбы','Расстояние между соседними витками вдоль оси. Обозначают P. В метрической резьбе M12 крупный шаг не пишут, мелкий пишут: M12×1,5.'],
['болт','Болт','Стержень с головкой и резьбой, который вставляют в сквозные отверстия и затягивают гайкой.'],
['(^|[^а-яё])винт','Винт','Стержень с головкой, который ввинчивают в резьбовое отверстие одной из деталей (гайка не нужна).'],
['шпильк','Шпилька','Стержень с резьбой на обоих концах: одним концом её ввинчивают в деталь, на другой надевают гайку (с шайбой).'],
['фаск','Фаска','Скошенная кромка детали, обычно 45°. На виде вдоль оси резьбы фаску не изображают.'],
['аксонометр','Аксонометрическая проекция','Наглядное изображение предмета на одной плоскости. Стандартные: прямоугольная изометрия (оси под 120°, приведённый коэффициент искажения 1, точный — 0,82) и диметрия.'],
['сопряжен','Сопряжение','Плавный переход одной линии в другую (дуги, окружности, прямая) через точку касания. Радиус дуги в точке касания перпендикулярен касательной.'],
['вид\\S* слева|профильн\\S* вид','Вид слева','Изображение предмета на профильной плоскости π₃. На чертеже стоит справа от главного вида, на одной высоте с ним; на нём видны высота и глубина.'],
['главн\\S* вид|вид\\S* спереди','Главный вид','Изображение на фронтальной плоскости π₂ — вид спереди. Его выбирают так, чтобы он давал наиболее полное представление о форме и размерах предмета (ГОСТ 2.305).'],
['проекционн\\S* связ','Проекционная связь','Расположение видов, при котором проекции каждой точки лежат на общих линиях связи: вид сверху — под главным видом, вид слева — справа от него.'],
['вырожденн','Вырожденная проекция','Проекция проецирующего объекта: прямая ⟂ плоскости проекций проецируется в точку, проецирующая плоскость или цилиндр — в линию. Всё, что лежит на объекте, попадает на эту точку или линию.'],
['плоскост\\S* уровня','Плоскость уровня','Плоскость, параллельная плоскости проекций: горизонтальная (z = const), фронтальная (y = const) или профильная (x = const). Всё, что в ней лежит, проецируется на эту плоскость проекций без искажения.'],
['замен\\S* плоскост','Способ замены плоскостей проекций','Вводят новую плоскость проекций, перпендикулярную одной из старых, так, чтобы объект занял частное положение. Расстояние от новой проекции точки до новой оси равно расстоянию от заменяемой проекции до старой оси.'],
['вращени','Способ вращения','Объект поворачивают вокруг проецирующей оси, пока он не займёт удобное положение, например не станет параллелен плоскости проекций. Каждая точка движется по окружности в плоскости, перпендикулярной оси.'],
['очерк','Очерк','Линия, ограничивающая проекцию поверхности: проекция линии, вдоль которой проецирующие лучи касаются поверхности. На очерке точки поверхности меняют видимость.'],
['образующ','Образующая','Линия, движение которой образует поверхность. У конуса и цилиндра образующие — прямые: через каждую точку их поверхности (кроме вершины конуса) проходит одна образующая.'],
['меридиан','Меридиан','Сечение поверхности вращения плоскостью, проходящей через её ось. Главный меридиан лежит в плоскости, параллельной плоскости проекций, — его проекция и есть очерк поверхности.'],
['(^|[^а-яё])параллел[ьия](?![нь])','Параллель','Окружность на поверхности вращения — сечение плоскостью, перпендикулярной оси. Точку на поверхности вращения находят через параллель, на которой она лежит.'],
['лини\\S* пересечени','Линия пересечения поверхностей','Линия, все точки которой лежат на обеих поверхностях. Её строят по точкам: поверхность-посредник режет обе поверхности, и общие точки полученных линий лежат на линии пересечения.'],
['опорн\\S* точ','Опорные точки','Особые точки линии пересечения, с которых начинают построение: точки на очерках (там меняется видимость), самые высокие и низкие, крайние слева и справа.'],
['сфер\\S*[- ]посредник|концентрическ\\S* сфер|эксцентрическ\\S* сфер','Способ сфер-посредников','Сфера с центром на оси поверхности вращения пересекает её по параллелям. Если оси двух поверхностей вращения пересекаются, сфера с центром в точке пересечения осей даёт окружности на обеих поверхностях — их общие точки лежат на линии пересечения.'],
['посредник','Посредник','Вспомогательная поверхность — плоскость или сфера, — которой режут обе поверхности сразу. Её выбирают так, чтобы линии сечения были простыми: прямыми или окружностями.'],
['точк\\S* (входа|выхода)|вход\\S* и выход','Точки входа и выхода','Точки пересечения прямой с поверхностью. Прямую заключают во вспомогательную плоскость, строят сечение поверхности этой плоскостью; где прямая пересекает линию сечения — там искомые точки.'],
['касательн\\S* плоскост','Касательная плоскость','Плоскость, в которой лежат касательные ко всем линиям поверхности, проходящим через точку касания. Её задают двумя касательными прямыми; конуса и цилиндра она касается вдоль всей образующей.'],
['нормал','Нормаль','Прямая, перпендикулярная касательной плоскости в точке касания. На эпюре её горизонтальная проекция ⟂ горизонтали плоскости, фронтальная ⟂ фронтали.'],
['соосн','Соосные поверхности','Поверхности вращения с общей осью. Они пересекаются по окружностям-параллелям, плоскости которых перпендикулярны общей оси, — на этом основан способ сфер-посредников.'],
['монж','Теорема Монжа','Если две поверхности второго порядка описаны вокруг одной сферы, они пересекаются по двум плоским кривым. Пример: два цилиндра одного диаметра с пересекающимися осями пересекаются по двум эллипсам.'],
['(^|[^а-яё])конус','Конус','Поверхность из прямых-образующих, проходящих через одну точку — вершину — и через точки направляющей линии. У прямого кругового конуса направляющая — окружность, ось ⟂ её плоскости.'],
['цилиндр','Цилиндр','Поверхность из параллельных прямых-образующих, проходящих через точки направляющей линии. Если образующие ⟂ плоскости проекций, цилиндр проецируется на неё в линию — вырожденную проекцию.'],
['(^|[^а-яё])тор(?![а-яё])|полутор','Тор','Поверхность, образованная вращением окружности вокруг оси, которая лежит в её плоскости и не проходит через центр. Параллели тора — окружности, меридианы — две окружности образующей.'],
['(^|[^а-яё])сфер','Сфера','Поверхность, все точки которой удалены от центра на радиус. Любая её проекция — окружность того же радиуса, любое плоское сечение — окружность.'],
['призм','Призма','Многогранник: два равных параллельных основания и боковые грани-параллелограммы. У прямой призмы, стоящей на основании, боковые грани на виде сверху вырождаются в отрезки.'],
['пирамид','Пирамида','Многогранник: основание — многоугольник, боковые грани — треугольники с общей вершиной. Точку на грани находят по прямой через вершину или по прямой, параллельной стороне основания.'],
['эллипс','Эллипс','Замкнутая кривая второго порядка: сечение конуса или цилиндра плоскостью, пересекающей все образующие. Окружность, наклонённая к плоскости проекций, проецируется в эллипс.'],
['парабол','Парабола','Кривая второго порядка: сечение конуса плоскостью, параллельной одной его образующей.'],
['гипербол','Гипербола','Кривая второго порядка из двух ветвей: сечение конуса плоскостью, параллельной двум его образующим (например, плоскостью, параллельной оси).'],
['развёртк|развертк','Развёртка','Плоская фигура, в которую поверхность совмещается с плоскостью без растяжений и разрывов (кроме линии разреза). Длины линий и углы на развёртке — натуральные.'],
['сквозн\\S* отверсти','Сквозное отверстие','Отверстие, проходящее через деталь насквозь. На видах, где его не видно, контур проводят штриховой линией; на разрезе он становится видимым.'],
['основн\\S* надпис','Основная надпись','Таблица в правом нижнем углу листа (ГОСТ 2.104): название изделия, обозначение чертежа, масштаб, материал, фамилии и подписи.'],
].map(a=>({re:new RegExp(a[0],'i'),t:a[1],d:a[2]}));
function find(text,max){text=String(text||'').replace(/<[^>]+>/g,' ');const out=[];for(const g of G){if(g.re.test(text))out.push(g);if(out.length>=(max||3))break;}return out;}
return{find,all:G};
})();
(function(){
const NAMES='ABCDEFGH'.split(''),MAXP=8;
const LIM={x:[-40,110],y:[-40,70],z:[-40,70]};
const ROM=['I','II','III','IV','V','VI','VII','VIII'];
const PRE={
one:{g:'Точка',t:'Одна точка',p:[['A',60,30,35]],s:[],t3:[],
n:'Точка задана координатами (x; y; z). Каждая проекция показывает две из них.',
w:['A′ (вид сверху) — x и y: глубина y откладывается от оси x вниз','A″ (вид спереди) — x и z: высота z откладывается от оси x вверх','A′ и A″ лежат на одной вертикальной линии связи; A‴ строится по ним через прямую k']},
onpl:{g:'Точка',t:'На плоскости',tt:'Точка на плоскости проекций',p:[['A',70,0,40],['B',35,25,0],['C',0,25,20]],s:[],t3:[],
n:'Если одна координата равна нулю, точка лежит в плоскости проекций, а одна из её проекций попадает на ось.',
w:['A на π₂ (y = 0): A′ лежит на оси x','B на π₁ (z = 0): B″ лежит на оси x','C на π₃ (x = 0): C′ лежит на оси y, C″ — на оси z']},
comp:{g:'Точка',t:'Конкурирующие',tt:'Конкурирующие точки',p:[['A',55,40,30],['B',55,10,30],['C',20,20,50],['D',20,20,15]],s:[],t3:[],
n:'Конкурирующие точки лежат на одном проецирующем луче: на одной плоскости их проекции совпадают. Какая из них видна — решает другая проекция.',
w:['A″ ≡ B″: на π₁ точка A′ дальше от оси x (y больше) — A ближе к нам и видна, B″ в скобках','C′ ≡ D′: на π₂ точка C″ выше (z больше) — сверху видна C, D′ в скобках']},
oct:{g:'Точка',t:'Октанты',tt:'Точки в октантах I–IV',p:[['A',80,30,40],['B',60,-35,20],['C',45,-20,-30],['D',20,35,-10]],s:[],t3:[],
n:'Знаки координат определяют октант. При y < 0 горизонтальная проекция оказывается выше оси x, при z < 0 фронтальная — ниже.',
w:['I (y > 0, z > 0): горизонтальная проекция ниже оси x, фронтальная — выше','II (y < 0, z > 0): обе проекции выше оси x','III (y < 0, z < 0): горизонтальная выше оси, фронтальная ниже','IV (y > 0, z < 0): обе проекции ниже оси x','Октанты V–VIII — то же при x < 0: проекции уходят правее точки O']},
seg:{g:'Прямая',t:'Общего положения',tt:'Прямая общего положения',p:[['A',75,12,48],['B',28,52,14]],s:['AB'],t3:[],
n:'Прямая не параллельна ни одной плоскости проекций: все проекции отрезка короче его самого. Длину и углы находят способом прямоугольного треугольника.',
w:['На π₁: катеты A′B′ и Δz (разность высот, берётся с π₂) → гипотенуза |AB| и угол α с π₁','На π₂: катеты A″B″ и Δy (разность глубин, берётся с π₁) → та же |AB| и угол β с π₂','Одинаковые засечки показывают, откуда перенесён катет']},
hor:{g:'Прямая',t:'Горизонталь',p:[['A',80,10,30],['B',25,45,30]],s:['AB'],t3:[],
n:'Горизонталь параллельна π₁: все её точки на одной высоте z.',
w:['A″B″ ∥ оси x','A′B′ — натуральная величина отрезка','Угол между A′B′ и осью x — угол β наклона к π₂']},
fr:{g:'Прямая',t:'Фронталь',p:[['A',80,25,50],['B',25,25,12]],s:['AB'],t3:[],
n:'Фронталь параллельна π₂: все её точки на одной глубине y.',
w:['A′B′ ∥ оси x','A″B″ — натуральная величина отрезка','Угол между A″B″ и осью x — угол α наклона к π₁']},
prof:{g:'Прямая',t:'Профильная',tt:'Профильная прямая',p:[['A',50,10,50],['B',50,50,12]],s:['AB'],t3:[],
n:'Профильная прямая параллельна π₃: у всех её точек одна и та же координата x.',
w:['A′B′ и A″B″ лежат на одной линии связи, перпендикулярной оси x','A‴B‴ — натуральная величина отрезка','Углы с π₁ и π₂ видны на π₃: между A‴B‴ и осями y и z']},
hpr:{g:'Прямая',t:'Проецирующая ⊥ π₁',tt:'Горизонтально-проецирующая прямая',p:[['A',50,30,50],['B',50,30,10]],s:['AB'],t3:[],
n:'Прямая перпендикулярна π₁ — на виде сверху она вырождается в точку.',
w:['A′ ≡ B′; сверху видна верхняя точка A, B′ — в скобках','A″B″ и A‴B‴ перпендикулярны оси x и оси y и равны натуральной величине']},
fpr:{g:'Прямая',t:'Проецирующая ⊥ π₂',tt:'Фронтально-проецирующая прямая',p:[['A',55,10,35],['B',55,50,35]],s:['AB'],t3:[],
n:'Прямая перпендикулярна π₂ — на виде спереди она вырождается в точку.',
w:['A″ ≡ B″; спереди видна B — она ближе к нам (y больше), A″ в скобках','A′B′ и A‴B‴ равны натуральной величине']},
tri:{g:'Плоскость',nv:false,t:'Общего положения',tt:'Плоскость общего положения',p:[['A',82,14,52],['B',34,54,16],['C',14,10,58]],s:['AB','BC','CA'],t3:['ABC'],
n:'Плоскость общего положения: ни одна проекция треугольника не равна ему и не вырождается в отрезок.',
w:['Каждая проекция — треугольник, искажённый по размеру и форме','Натуральную величину находят заменой плоскостей проекций или вращением','Ниже — длины сторон и площадь, посчитанные по координатам']},
lvl:{g:'Плоскость',nv:false,t:'Уровня ∥ π₁',tt:'Горизонтальная плоскость уровня',p:[['A',85,10,35],['B',35,50,35],['C',15,25,35]],s:['AB','BC','CA'],t3:['ABC'],
n:'Горизонтальная плоскость уровня параллельна π₁: все точки на одной высоте z = 35.',
w:['A″B″C″ — отрезок, параллельный оси x','A′B′C′ — натуральная величина треугольника','A‴B‴C‴ — тоже отрезок, параллельный оси y']},
ppr:{g:'Плоскость',nv:false,t:'Проецирующая ⊥ π₁',tt:'Горизонтально-проецирующая плоскость',p:[['A',80,10,50],['B',20,40,20],['C',50,25,10]],s:['AB','BC','CA'],t3:['ABC'],
n:'Горизонтально-проецирующая плоскость перпендикулярна π₁: на виде сверху треугольник вырождается в отрезок.',
w:['A′, B′, C′ лежат на одной прямой — в неё проецируется вся плоскость (это её горизонтальный след)','Угол между этой прямой и осью x — угол наклона плоскости к π₂','A″B″C″ и A‴B‴C‴ — искажённые треугольники']}
};
const S={p:[],segs:[],tris:[],sel:[],act:0,yaw:.6,pit:.42,zoom:1,t:0,u:1.3,u3:1.2,play:0,pre:'seg',nv:true};
try{S.opq=localStorage.getItem('nch2_e3_opq')==='true';}catch(e){S.opq=false;}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),r1=v=>Math.round(v*10)/10,f1=v=>Math.round(v*10)/10,deg=r=>r*180/Math.PI;
const f=v=>Math.round(v*10)/10;
const MONO="'IBM Plex Mono',ui-monospace,Menlo,monospace";
const LIGHT={ink:'#0f1420',ink2:'#3b4354',mut:'#5d6577',mut2:'#8b93a5',line:'#e3e6ed',line2:'#cdd2dd',surf:'#ffffff',surf2:'#eef0f5','blue-s':'#eaeeff',blue:'#2340c8',red:'#b93a10',green:'#0d7a3e',amber:'#a15a05'};
const PCL=['#2340c8','#b93a10','#0d7a3e','#a15a05','#7a2bbf','#0b7f8f','#c2185b','#555f73'];
const PCD=['#8ba7ff','#f59268','#5fd191','#e6ac52','#c79bff','#5fd0dd','#ff8fb8','#aab3c5'];
let EXP=false;
const V=n=>EXP?LIGHT[n]:'var(--'+n+')';
const LITE=()=>!EXP&&window.matchMedia&&matchMedia('(max-width:820px),(pointer:coarse)').matches;
const dark=()=>!EXP&&document.documentElement.getAttribute('data-theme')==='dark';
const pc=n=>(dark()?PCD:PCL)[Math.max(0,NAMES.indexOf(n))%8];
const P=n=>S.p.find(q=>q.n===n);
const PLN=()=>dark()?{1:{f:'rgba(245,158,11,.16)',b:'rgba(251,191,36,.75)',g:'rgba(251,191,36,.22)',t:'#fbbf24',e:'rgba(245,158,11,.10)'},2:{f:'rgba(96,140,255,.16)',b:'rgba(147,178,255,.8)',g:'rgba(147,178,255,.22)',t:'#93b2ff',e:'rgba(96,140,255,.10)'},3:{f:'rgba(52,211,153,.14)',b:'rgba(110,231,183,.75)',g:'rgba(110,231,183,.22)',t:'#6ee7b7',e:'rgba(52,211,153,.09)'}}
:{1:{f:'rgba(245,158,11,.17)',b:'rgba(217,119,6,.8)',g:'rgba(217,119,6,.22)',t:'#b45309',e:'#fff4e2'},2:{f:'rgba(59,110,246,.15)',b:'rgba(37,99,235,.8)',g:'rgba(37,99,235,.2)',t:'#1d4ed8',e:'#ebf1ff'},3:{f:'rgba(16,185,129,.15)',b:'rgba(5,150,105,.8)',g:'rgba(5,150,105,.2)',t:'#047857',e:'#e7f7ef'}};
function oct(q){
const z=[q.x===0,q.y===0,q.z===0],nz=z.filter(Boolean).length;
if(nz===3)return'в начале координат O';
if(nz===2)return'на оси '+(!z[0]?'x':!z[1]?'y':'z');
if(nz===1)return'на плоскости '+(z[2]?'π₁':z[1]?'π₂':'π₃');
const k=(q.x>0?0:4)+(q.y>0?(q.z>0?0:3):(q.z>0?1:2));
return ROM[k]+' октант';
}
const octShort=q=>{const s=oct(q);return s.endsWith('октант')?s.split(' ')[0]:'—';};
function calc(a,b){
const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l1=Math.hypot(dx,dy),l2=Math.hypot(dx,dz),l3=Math.hypot(dy,dz),L=Math.hypot(dx,dy,dz);
const al=deg(Math.atan2(Math.abs(dz),l1)),be=deg(Math.atan2(Math.abs(dy),l2)),ga=deg(Math.atan2(Math.abs(dx),l3));
const z0=dz===0,y0=dy===0,x0=dx===0;let kind='прямая общего положения';
if(L===0)kind='точки совпали';
else if(z0&&y0)kind='профильно-проецирующая прямая (⊥ π₃)';else if(z0&&x0)kind='фронтально-проецирующая прямая (⊥ π₂)';else if(y0&&x0)kind='горизонтально-проецирующая прямая (⊥ π₁)';
else if(z0)kind='горизонталь (∥ π₁)';else if(y0)kind='фронталь (∥ π₂)';else if(x0)kind='профильная прямая (∥ π₃)';
return{dx,dy,dz,l1,l2,l3,L,al,be,ga,kind};
}
function fp(pl,p,t){t=t==null?S.t:t;const a=t*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
if(pl===1)return[p[0],p[1]*c,-p[1]*s];
if(pl===3)return[-p[1]*s,p[1]*c,p[2]];
return p;}
const EW=780,EH=640,X0=470,Y0=320,K=4;
const ex=x=>X0-x*K,ey1=y=>Y0+y*K,ey2=z=>Y0-z*K,e3x=y=>X0+y*K;
const ln=(x1,y1,x2,y2,st,w,d,op)=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${st}" stroke-width="${f(w)}"${d?` stroke-dasharray="${d}"`:''}${op!=null?` stroke-opacity="${op}"`:''} stroke-linecap="round"/>`;
const tx=(x,y,s,sz,fill,ex_)=>`<text x="${f(x)}" y="${f(y)}" font-family="${MONO}" font-size="${f(sz)}" fill="${fill}"${ex_?' '+ex_:''}>${s}</text>`;
const circ=(x,y,r,fill,st,w)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${st?` stroke="${st}" stroke-width="${f(w||1)}"`:''}/>`;
function arcP(cx,cy,a1,a2,r,st,w){let d=((a2-a1+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1),x2=cx+r*Math.cos(a1+d),y2=cy+r*Math.sin(a1+d);
return{s:`<path d="M${f(x1)} ${f(y1)}A${f(r)} ${f(r)} 0 0 ${d>0?1:0} ${f(x2)} ${f(y2)}" fill="none" stroke="${st}" stroke-width="${f(w)}"/>`,mid:a1+d/2};}
function epure(){
const u=EXP?1.15:S.u;let s='';
s+=`<rect x="0" y="0" width="${EW}" height="${EH}" fill="${V('surf')}"/>`;
const PC=EXP?{1:{e:'#fff4e2',t:'#b45309'},2:{e:'#ebf1ff',t:'#1d4ed8'},3:{e:'#e7f7ef',t:'#047857'}}:PLN();
s+=`<rect x="0" y="0" width="${X0}" height="${Y0}" fill="${PC[2].e}"/><rect x="0" y="${Y0}" width="${X0}" height="${EH-Y0}" fill="${PC[1].e}"/><rect x="${X0}" y="0" width="${EW-X0}" height="${Y0}" fill="${PC[3].e}"/>`;
s+=tx(10,22*u/1.3+4,'π₂',15*u,PC[2].t,'font-weight="700"')+tx(10,EH-10,'π₁',15*u,PC[1].t,'font-weight="700"')+tx(EW-34*u,22*u/1.3+4,'π₃',15*u,PC[3].t,'font-weight="700"');
s+=ln(0,Y0,EW,Y0,V('ink'),1.6*u)+ln(X0,8,X0,EH-8,V('ink'),1.6*u);
s+=ln(X0,Y0,X0+(EH-18-Y0),EH-18,V('mut2'),1.2*u,`${7*u} ${4*u} ${1.5*u} ${4*u}`)+ln(X0,Y0,X0-(Y0-18),18,V('mut2'),1.2*u,`${7*u} ${4*u} ${1.5*u} ${4*u}`,.5);
s+=tx(X0+(EH-18-Y0)-14*u,EH-24*u,'k',12*u,V('mut'),'font-style="italic"');
const PJ=[];S.p.forEach(q=>PJ.push([ex(q.x),ey1(q.y)],[ex(q.x),ey2(q.z)],[e3x(q.y),ey2(q.z)]));
const fr=(x,y)=>PJ.every(p=>Math.abs(p[0]-x)>22*u||Math.abs(p[1]-y)>16*u);
const tn=(x,y,v)=>fr(x+6*u,y-4*u)?tx(x,y,v,9.5*u,V('mut2')):'';
for(let v=-40;v<=110;v+=10){const big=v%20===0;s+=ln(ex(v),Y0-(big?4:2.5)*u,ex(v),Y0+(big?4:2.5)*u,V('mut2'),1*u);if(v>0&&big&&v<=100)s+=tn(ex(v)-7*u,Y0+15*u,v);}
for(let v=-40;v<=70;v+=10){const big=v%20===0;s+=ln(X0-(big?4:2.5)*u,ey1(v),X0+(big?4:2.5)*u,ey1(v),V('mut2'),1*u);s+=ln(e3x(v),Y0-(big?4:2.5)*u,e3x(v),Y0+(big?4:2.5)*u,V('mut2'),1*u);
if(v>0&&big){s+=tn(X0+7*u,ey1(v)+3.5*u,v);s+=tn(X0+7*u,ey2(v)+3.5*u,v);s+=tn(e3x(v)-5*u,Y0+15*u,v);}}
s+=tx(10*u,Y0-8,'x',14*u,V('ink'),'font-style="italic"')+tx(EW-16*u,Y0-8,'y',14*u,V('ink'),'font-style="italic"')+tx(X0+8*u,18*u,'z',14*u,V('ink'),'font-style="italic"')+tx(X0+8*u,EH-14*u*.6,'y',14*u,V('ink'),'font-style="italic"')+tx(X0-16*u,Y0+16*u,'O',12*u,V('ink'));
S.p.forEach(q=>{const c=pc(q.n),a=[ex(q.x),ey1(q.y)],b=[ex(q.x),ey2(q.z)],c3=[e3x(q.y),ey2(q.z)],k=[e3x(q.y),ey1(q.y)];
s+=ln(b[0],b[1],a[0],a[1],c,1*u,`${4*u} ${3*u}`,.6)+ln(b[0],b[1],c3[0],c3[1],c,1*u,`${4*u} ${3*u}`,.6)+ln(a[0],a[1],k[0],k[1],c,1*u,`${4*u} ${3*u}`,.6)+ln(k[0],k[1],c3[0],c3[1],c,1*u,`${4*u} ${3*u}`,.6)+circ(k[0],k[1],2.4*u,c);
s+=circ(ex(q.x),Y0,2.6*u,V('surf'),c,1.2*u)+circ(X0,ey2(q.z),2.6*u,V('surf'),c,1.2*u);});
const pr=(q)=>[[ex(q.x),ey1(q.y)],[ex(q.x),ey2(q.z)],[e3x(q.y),ey2(q.z)]];
S.tris.forEach(t=>{const Q=t.map(P);if(Q.some(v=>!v))return;for(let k=0;k<3;k++)s+=`<polygon points="${Q.map(q=>pr(q)[k].map(f).join(',')).join(' ')}" fill="${pc(t[0])}" fill-opacity=".12" stroke="none"/>`;});
const act=S.segs[S.act];
S.segs.forEach((g,i)=>{const a=P(g[0]),b=P(g[1]);if(!a||!b)return;const on=i===S.act,col=on?V('ink'):V('ink2'),w=(on?2.8:2)*u;
for(let k=0;k<3;k++){const p=pr(a)[k],q=pr(b)[k];s+=ln(p[0],p[1],q[0],q[1],col,w,null,on?1:.75);}});
const SANS="'Golos Text',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
const HL=`stroke="${V('surf')}" stroke-width="${f(3.2*u)}" paint-order="stroke" stroke-linejoin="round"`;
const BOX=[],tw=(t,sz)=>String(t).replace(/[′″‴₀]/g,'').length*sz*.6+String(t).replace(/[^′″‴₀]/g,'').length*sz*.3;
const lbox=(x,y,t,sz,anc)=>{const w=tw(t,sz),x0=anc==='start'?x:anc==='end'?x-w:x-w/2;return[x0,y-sz*.8,x0+w,y+sz*.15];};
const hit=(b,pad)=>BOX.some(c_=>b[0]<c_[2]+pad&&b[2]>c_[0]-pad&&b[1]<c_[3]+pad&&b[3]>c_[1]-pad);
const lab=(x,y,t,sz,col,anc,w)=>{anc=anc||'middle';let b=lbox(x,y,t,sz,anc);if(b[0]<4){x+=4-b[0];}else if(b[2]>EW-4){x-=b[2]-(EW-4);}BOX.push(lbox(x,y,t,sz,anc));
return`<text x="${f(x)}" y="${f(y)}" font-family="${SANS}" font-size="${f(sz)}" fill="${col}" text-anchor="${anc}" font-weight="${w||600}" ${HL}>${t}</text>`;};
const ticks=(x1,y1,x2,y2,n,col)=>{const l=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/l,uy=(y2-y1)/l,mx=(x1+x2)/2,my=(y1+y2)/2;let o='';
for(let i=0;i<n;i++){const k=(i-(n-1)/2)*4.5*u,cx=mx+ux*k,cy=my+uy*k;o+=ln(cx-uy*6*u-ux*2*u,cy+ux*6*u-uy*2*u,cx+uy*6*u+ux*2*u,cy-ux*6*u+uy*2*u,col,1.8*u);}return o;};
const busy={},addDir=(n,k,dx,dy)=>{if(Math.hypot(dx,dy)<1)return;(busy[n+k]=busy[n+k]||[]).push(Math.atan2(dy,dx));};
S.p.forEach(q=>{addDir(q.n,0,0,-1);addDir(q.n,0,1,0);addDir(q.n,1,0,1);addDir(q.n,1,1,0);addDir(q.n,2,-1,0);addDir(q.n,2,0,1);});
S.segs.forEach(g=>{const a=P(g[0]),b=P(g[1]);if(!a||!b)return;for(let k=0;k<3;k++){const p=pr(a)[k],q=pr(b)[k];addDir(a.n,k,q[0]-p[0],q[1]-p[1]);addDir(b.n,k,p[0]-q[0],p[1]-q[1]);}});
let cons='';
if(act&&P(act[0])&&P(act[1])&&S.nv){const a=P(act[0]),b=P(act[1]),c=calc(a,b),nm=act.join(''),Lt=fd(c.L);
const tri=(ax,ay,bx,by,leg,col,lo,hi,legLab,angLab,nt,b0,k)=>{const vx=bx-ax,vy=by-ay,l=Math.hypot(vx,vy);if(l<2)return null;
const ux=vx/l,uy=vy/l;
if(leg*K<1.5){const px=-uy,py=ux,sg=py>0?-1:1;return{s:lab((ax+bx)/2+px*14*u*sg,(ay+by)/2+py*14*u*sg+4*u,'НВ = '+Lt,11.5*u,col)};}
const nx=-vy/l,ny=vx/l,ok=sd=>{const yy=by+ny*leg*K*sd,xx=bx+nx*leg*K*sd;return yy>=lo&&yy<=hi&&xx>=6&&xx<=EW-6;},side=ok(1)?1:ok(-1)?-1:1;
const cx=bx+nx*leg*K*side,cy=by+ny*leg*K*side;
addDir(b.n,k,cx-bx,cy-by);addDir(a.n,k,cx-ax,cy-ay);
const obs=[];[[ax,ay,bx,by],[bx,by,cx,cy],[ax,ay,cx,cy]].forEach(([x1,y1,x2,y2])=>{for(let i=0;i<=12;i++)obs.push([x1+(x2-x1)*i/12,y1+(y2-y1)*i/12]);});
const lb_=(x,y,t,sz,anc)=>{const w=String(t).length*sz*.58,x0=anc==='start'?x:anc==='end'?x-w:x-w/2;for(let i=0;i<=6;i++)obs.push([x0+w*i/6,y-sz*.35]);};
let o=`<polygon points="${f(ax)},${f(ay)} ${f(bx)},${f(by)} ${f(cx)},${f(cy)}" fill="${col}" fill-opacity=".09" stroke="none"/>`;
o+=ln(bx,by,cx,cy,col,2*u,`${5*u} ${3*u}`)+ln(ax,ay,cx,cy,col,2.6*u)+circ(cx,cy,3.6*u,col)+ticks(bx,by,cx,cy,nt,col);
{const q=6*u;o+=`<polyline points="${f(bx-ux*q)},${f(by-uy*q)} ${f(bx-ux*q+nx*side*q)},${f(by-uy*q+ny*side*q)} ${f(bx+nx*side*q)},${f(by+ny*side*q)}" fill="none" stroke="${col}" stroke-width="${f(1.3*u)}"/>`;}
{const t=.62,px=bx+(cx-bx)*t,py=by+(cy-by)*t,ox=ux,oy=uy;const an=ox>.35?'start':ox<-.35?'end':'middle';o+=lab(px+ox*14*u,py+oy*14*u+4*u,legLab+' = '+fd(leg),11*u,col,an);lb_(px+ox*14*u,py+oy*14*u+4*u,legLab+' = '+fd(leg),11*u,an);}
{const hx=cx-ax,hy=cy-ay,hl_=Math.hypot(hx,hy)||1,mx=(ax+cx)/2,my=(ay+cy)/2;let px=-hy/hl_,py=hx/hl_;if(px*(bx-mx)+py*(by-my)>0){px=-px;py=-py;}
const an=px>.5?'start':px<-.5?'end':'middle';o+=lab(mx+px*13*u,my+py*13*u+4*u,'|'+nm+'| = '+Lt,12*u,col,an,700);lb_(mx+px*13*u,my+py*13*u+4*u,'|'+nm+'| = '+Lt,12*u,an);
o+=lab(cx+hx/hl_*11*u,cy+hy/hl_*11*u+4*u,b0,11*u,col);}
const a1=Math.atan2(vy,vx),a2=Math.atan2(cy-ay,cx-ax),ar=arcP(ax,ay,a1,a2,Math.min(28*u,l*.5),col,1.6*u);o+=ar.s;
const rr=Math.min(28*u,l*.5)+11*u;o+=lab(ax+rr*Math.cos(ar.mid),ay+rr*Math.sin(ar.mid)+4.5*u,angLab,13*u,col,'middle',700);return{s:o,cx,cy,obs};};
const bar=(xa,xb,y1,y2,col,t,nt,obs)=>{if(Math.abs(y2-y1)<1.5)return'';
const L_=Math.min(xa,xb)-24*u,R_=Math.max(xa,xb)+24*u,okL=L_>=14*u,okR=R_<=X0-14*u,ya=Math.min(y1,y2)-8*u,yb=Math.max(y1,y2)+8*u;
const clr=(x,lf)=>{if(!obs||!obs.length)return 1e9;const lw=lf&&x>=34*u,x1=lw?x-34*u:x-6*u,x2=lw?x+6*u:x+34*u;return Math.min(...obs.map(([px,py])=>{const dx=px<x1?x1-px:px>x2?px-x2:0,dy=py<ya?ya-py:py>yb?py-yb:0;return Math.hypot(dx,dy);}));};
let x=okL&&okR?(clr(L_,1)>=clr(R_,0)?L_:R_):okL?L_:okR?R_:X0-14*u;const left=x<Math.min(xa,xb),lw=left&&x>=34*u;
const ext=(xp,y)=>ln(xp,y,x+(left?-5:5)*u,y,col,1*u,`${3*u} ${3*u}`,.75);BOX.push([x-6*u,Math.min(y1,y2),x+6*u,Math.max(y1,y2)]);
return ext(xa,y1)+ext(xb,y2)+ln(x,y1,x,y2,col,2.2*u)+ln(x-5*u,y1,x+5*u,y1,col,2*u)+ln(x-5*u,y2,x+5*u,y2,col,2*u)+ticks(x,y1,x,y2,nt,col)+lab(x+(lw?-9:9)*u,(y1+y2)/2+4*u,t,12*u,col,lw?'end':'start',700);};
const B0=b.n+'₀';
const t1=c.l1>.5?tri(ex(a.x),ey1(a.y),ex(b.x),ey1(b.y),Math.abs(c.dz),V('red'),Y0+6,EH-8,'Δz','α',1,B0,0):null;
const t2=c.l2>.5?tri(ex(a.x),ey2(a.z),ex(b.x),ey2(b.z),Math.abs(c.dy),V('green'),8,Y0-6,'Δy','β',2,B0,1):null;
if(t1){cons+=t1.s;if(t1.cx!=null)cons+=bar(ex(a.x),ex(b.x),ey2(a.z),ey2(b.z),V('red'),'Δz',1,t2&&t2.obs);}
if(t2){cons+=t2.s;if(t2.cx!=null)cons+=bar(ex(a.x),ex(b.x),ey1(a.y),ey1(b.y),V('green'),'Δy',2,t1&&t1.obs);}}
s+=cons;
const VIS=[q=>q.z,q=>q.y,q=>q.x],key=(q,k)=>{const p=pr(q)[k];return Math.round(p[0]/(K*.5))+','+Math.round(p[1]/(K*.5));};
const rank={};[0,1,2].forEach(k=>{const g={};S.p.forEach(q=>(g[key(q,k)]=g[key(q,k)]||[]).push(q));Object.values(g).forEach(L=>{L.sort((p_,q_)=>VIS[k](q_)-VIS[k](p_));L.forEach((q,i)=>rank[q.n+k]=[i,L.length,L[0].n,L.map(o=>o.n)]);});});
S.p.forEach(q=>pr(q).forEach(([x,y])=>BOX.push([x-6*u,y-6*u,x+6*u,y+6*u])));
const CAND=[-Math.PI/4,-3*Math.PI/4,Math.PI/4,3*Math.PI/4,-Math.PI/2,Math.PI/2,0,Math.PI];
const angD=(x,y)=>{const d=Math.abs(((x-y)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);return d;};
const order=key_=>{const B=busy[key_]||[];return CAND.map((c_,i)=>({c:c_,sc:(B.length?Math.min(...B.map(b_=>angD(c_,b_))):Math.PI)-i*0.01})).sort((p_,q_)=>q_.sc-p_.sc).map(o=>o.c);};
S.p.forEach(q=>{const c=pc(q.n),on=S.sel.includes(q.n),sp=pr(q);[[0,'′'],[1,'″'],[2,'‴']].forEach(([k,m])=>{const[x,y]=sp[k],[i,nn,top,grp]=rank[q.n+k]||[0,1,q.n,[q.n]];
if(on)s+=circ(x,y,10*u,'none',c,1.6*u);
if(i===0)s+=circ(x,y,5.2*u,c,V('surf'),1.4*u);
if(i>0)return;const t=grp.map((n_,j)=>j?'('+n_+m+')':n_+m).join(''),od=order(top+k);
const at=(a_,r)=>{const cs=Math.cos(a_),sn=Math.sin(a_);return[x+cs*r*u,y+sn*r*u+(sn>.3?11:sn<-.3?0:5)*u,cs>.3?'start':cs<-.3?'end':'middle'];};
const ovl=b=>BOX.reduce((m_,c_)=>m_+Math.max(0,Math.min(b[2],c_[2])-Math.max(b[0],c_[0])+2*u)*Math.max(0,Math.min(b[3],c_[3])-Math.max(b[1],c_[1])+2*u),0);
let best=null;[12,20].forEach((r,ri)=>od.forEach((a_,j)=>{const P_=at(a_,r),sc=ovl(lbox(P_[0],P_[1],t,14*u,P_[2]))+(j+ri*3)*u*u*1.5;if(!best||sc<best.sc)best={P_,sc};}));
const[lx,ly,an]=best.P_;s+=lab(lx,ly,t,14*u,c,an,700);});});
return s;
}
const VW=600,VH=500,C0=[40,10,15];
function cam(){const k=S.t,yaw=S.yaw*(1-k),pit=S.pit*(1-k),cp=Math.cos(pit),sp=Math.sin(pit),cy=Math.cos(yaw),sy=Math.sin(yaw);
return{t:[sy*cp,cy*cp,sp],r:[-cy,sy,0],u:[-sp*sy,-sp*cy,cp],s:2.75*S.zoom*(1-.2*k)};}
function space(){
const u=EXP?1.0:S.u3,cm=cam(),T=S.t,dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const pj=(pl,p)=>{const w=fp(pl,p),d=[w[0]-(C0[0]-20*T),w[1]-C0[1],w[2]-C0[2]];return{x:VW/2+cm.s*dt(d,cm.r),y:VH/2+8-cm.s*dt(d,cm.u),z:dt(d,cm.t)};};
const XR=LIM.x,YR=LIM.y,ZR=LIM.z;let s=`<rect x="0" y="0" width="${VW}" height="${VH}" fill="${V('surf')}"/>`;
const L=(pl,p,q,st,w,d,op)=>{const a=pj(pl,p),b=pj(pl,q);return ln(a.x,a.y,b.x,b.y,st,w*u,d,op);};
const GS=20,range=(a,b)=>{const r=[];for(let v=Math.ceil(a/GS)*GS;v<=b;v+=GS)r.push(v);return r;};
const PLC=EXP?{1:{f:'rgba(245,158,11,.17)',b:'rgba(217,119,6,.8)',g:'rgba(217,119,6,.22)',t:'#b45309'},2:{f:'rgba(59,110,246,.15)',b:'rgba(37,99,235,.8)',g:'rgba(37,99,235,.2)',t:'#1d4ed8'},3:{f:'rgba(16,185,129,.15)',b:'rgba(5,150,105,.8)',g:'rgba(5,150,105,.2)',t:'#047857'}}:PLN();
const panels=[
{pl:1,fill:PLC[1].f,bd:PLC[1].b,gc:PLC[1].g,tc:PLC[1].t,c:[[XR[0],YR[0],0],[XR[1],YR[0],0],[XR[1],YR[1],0],[XR[0],YR[1],0]],lab:[XR[1]-6,YR[1]-6,0,'π₁'],
g:range(XR[0],XR[1]).map(x=>[[x,YR[0],0],[x,YR[1],0]]).concat(range(YR[0],YR[1]).map(y=>[[XR[0],y,0],[XR[1],y,0]]))},
{pl:2,fill:PLC[2].f,bd:PLC[2].b,gc:PLC[2].g,tc:PLC[2].t,c:[[XR[0],0,ZR[0]],[XR[1],0,ZR[0]],[XR[1],0,ZR[1]],[XR[0],0,ZR[1]]],lab:[XR[1]-6,0,ZR[1]-8,'π₂'],
g:range(XR[0],XR[1]).map(x=>[[x,0,ZR[0]],[x,0,ZR[1]]]).concat(range(ZR[0],ZR[1]).map(z=>[[XR[0],0,z],[XR[1],0,z]]))},
{pl:3,fill:PLC[3].f,bd:PLC[3].b,gc:PLC[3].g,tc:PLC[3].t,c:[[0,YR[0],ZR[0]],[0,YR[1],ZR[0]],[0,YR[1],ZR[1]],[0,YR[0],ZR[1]]],lab:[0,YR[1]-6,ZR[1]-8,'π₃'],
g:range(YR[0],YR[1]).map(y=>[[0,y,ZR[0]],[0,y,ZR[1]]]).concat(range(ZR[0],ZR[1]).map(z=>[[0,YR[0],z],[0,YR[1],z]]))}];
if(S.opq&&!EXP&&T<.02)return s+spaceOpaque(u,cm,pj,panels);
panels.forEach(p=>{p.d=p.c.reduce((a,q)=>a+pj(p.pl,q).z,0);});
panels.sort((a,b)=>a.d-b.d).forEach(p=>{
s+=`<polygon points="${p.c.map(q=>{const a=pj(p.pl,q);return f(a.x)+','+f(a.y);}).join(' ')}" fill="${p.fill}" stroke="${p.bd}" stroke-width="${f(1.5*u)}"/>`;
const a=pj(p.pl,p.lab);s+=tx(a.x-14*u,a.y,p.lab[3],15*u,p.tc,'font-weight="700"');});
s+=L(2,[XR[0],0,0],[XR[1],0,0],V('ink'),1.6)+L(2,[0,0,ZR[0]],[0,0,ZR[1]],V('ink'),1.6)+L(1,[0,YR[0],0],[0,YR[1],0],V('ink'),1.6);
if(T>.02)s+=L(3,[0,YR[0],0],[0,YR[1],0],V('ink'),1.6);
const lb=(pl,p,t,dx,dy)=>{const a=pj(pl,p);return tx(a.x+dx*u,a.y+dy*u,t,14*u,V('ink'),'font-style="italic" font-weight="600"');};
s+=lb(2,[XR[1],0,0],'x',-4,16)+lb(2,[0,0,ZR[1]],'z',6,4)+lb(1,[0,YR[1],0],'y',6,14)+(T>.02?lb(3,[0,YR[1],0],'y',6,14):'')+lb(2,[0,0,0],'O',-14,14);
S.p.forEach(q=>{const c=pc(q.n),A=[q.x,q.y,q.z],A1=[q.x,q.y,0],A3=[0,q.y,q.z],Ax=[q.x,0,0],Az=[0,0,q.z],Ay=[0,q.y,0],A2=[q.x,0,q.z];
const rays=1-T;if(rays>.02)s+=[[1,A1],[2,A2],[3,A3]].map(([pl,B])=>{const a=pj(2,A),b=pj(pl,B);return ln(a.x,a.y,b.x,b.y,c,1.4*u,`${4*u} ${3*u}`,.95*rays);}).join('');
const cl=(pl,p1,p2)=>L(pl,p1,p2,c,1.1,`${4*u} ${3*u}`,.7);
s+=cl(1,A1,Ax)+cl(2,Ax,A2)+cl(2,A2,Az)+cl(3,Az,A3)+cl(1,A1,Ay)+cl(3,A3,Ay);});
const tri=S.tris.map(t=>t.map(P)).filter(t=>t.every(Boolean));
const poly=(pl,pts,c,op)=>`<polygon points="${pts.map(p=>{const a=pj(pl,p);return f(a.x)+','+f(a.y);}).join(' ')}" fill="${c}" fill-opacity="${op}" stroke="none"/>`;
tri.forEach(Q=>{const c=pc(Q[0].n);s+=poly(1,Q.map(q=>[q.x,q.y,0]),c,.14)+poly(2,Q.map(q=>[q.x,0,q.z]),c,.14)+poly(3,Q.map(q=>[0,q.y,q.z]),c,.14)+poly(2,Q.map(q=>[q.x,q.y,q.z]),c,.2);});
const act=S.segs[S.act];
if(act&&P(act[0])&&P(act[1])&&T<.6){const a=P(act[0]),b=P(act[1]),M=[b.x,b.y,a.z];s+=`<polygon points="${[[a.x,a.y,a.z],M,[b.x,b.y,b.z]].map(p=>{const q=pj(2,p);return f(q.x)+','+f(q.y);}).join(' ')}" fill="${V('red')}" fill-opacity="${f(.18*(1-T/.6))}" stroke="${V('red')}" stroke-opacity="${f(.8*(1-T/.6))}" stroke-width="${f(1.2*u)}"/>`;}
S.segs.forEach((g,i)=>{const a=P(g[0]),b=P(g[1]);if(!a||!b)return;const on=i===S.act,col=on?V('ink'):V('ink2');
s+=L(1,[a.x,a.y,0],[b.x,b.y,0],col,1.8,null,.7)+L(2,[a.x,0,a.z],[b.x,0,b.z],col,1.8,null,.7)+L(3,[0,a.y,a.z],[0,b.y,b.z],col,1.8,null,.7);
s+=L(2,[a.x,a.y,a.z],[b.x,b.y,b.z],col,on?3.6:2.6,null,1-T*.9);});
tri.forEach(Q=>{s+=`<polygon points="${Q.map(q=>{const a=pj(2,[q.x,q.y,q.z]);return f(a.x)+','+f(a.y);}).join(' ')}" fill="none" stroke="${V('ink')}" stroke-opacity="${f(1-T*.9)}" stroke-width="${f(2*u)}" stroke-linejoin="round"/>`;});
S.p.forEach(q=>{const c=pc(q.n),on=S.sel.includes(q.n);
[[1,[q.x,q.y,0],'′'],[2,[q.x,0,q.z],'″'],[3,[0,q.y,q.z],'‴']].forEach(([pl,B,m])=>{const a=pj(pl,B);s+=circ(a.x,a.y,3.2*u,c,V('surf'),1*u)+tx(a.x+6*u,a.y-5*u,q.n+m,11.5*u,c,'font-weight="700"');});
const a=pj(2,[q.x,q.y,q.z]);if(1-T>.02){if(on)s+=circ(a.x,a.y,9*u,'none',c,1.5*u);s+=`<g opacity="${f(1-T)}">`+circ(a.x,a.y,8.5*u,c,'none',0)+circ(a.x,a.y,6.5*u,c,V('surf'),2*u)+tx(a.x+10*u,a.y-10*u,q.n,15*u,c,'font-weight="800"')+'</g>';}});
return s;
}
function spaceOpaque(u,cm,pj,panels){
const XR=LIM.x,YR=LIM.y,ZR=LIM.z,dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const near=[Math.sign(cm.t[0])||1,Math.sign(cm.t[1])||1,Math.sign(cm.t[2])||1];
const sg=(v,i)=>Math.abs(v)<1e-9?near[i]:Math.sign(v);
const P2=p=>pj(2,p),pts=a=>a.map(p=>{const q=P2(p);return f(q.x)+','+f(q.y);}).join(' ');
const L3=(p,q,st,w,d,op)=>{const a=P2(p),b=P2(q);return ln(a.x,a.y,b.x,b.y,st,w*u,d,op);};
const oct={},on1=[],on2={},on3={},put=(o,k,v)=>{(o[k]=o[k]||[]).push(v);};
const inOct=(p,v)=>put(oct,[0,1,2].map(i=>sg(p[i],i)).join(','),v);
const cut=(a,b)=>{const ts=[0,1];for(let i=0;i<3;i++){const d=b[i]-a[i];if(Math.abs(d)>1e-9){const t=-a[i]/d;if(t>1e-6&&t<1-1e-6)ts.push(t);}}
ts.sort((x,y)=>x-y);const out=[];for(let k=0;k+1<ts.length;k++){const p=a.map((v,i)=>v+(b[i]-v)*ts[k]),q=a.map((v,i)=>v+(b[i]-v)*ts[k+1]);out.push([p,q]);}return out;};
const seg3=(a,b,st,w,d,op)=>cut(a,b).forEach(([p,q])=>inOct(p.map((v,i)=>(v+q[i])/2),L3(p,q,st,w,d,op)));
const segOn=(pl,a,b,st,w,d,op)=>cut(a,b).forEach(([p,q])=>{const m=p.map((v,i)=>(v+q[i])/2),sv=L3(p,q,st,w,d,op);
if(pl===1)on1.push(sv);else if(pl===2)put(on2,sg(m[2],2),sv);else put(on3,sg(m[1],1)+','+sg(m[2],2),sv);});
const onPl=(pl,m,sv)=>{if(pl===1)on1.push(sv);else if(pl===2)put(on2,sg(m[2],2),sv);else put(on3,sg(m[1],1)+','+sg(m[2],2),sv);};
const pnl=(pl,c,key)=>{const P=panels.find(o=>o.pl===pl);const sv=`<polygon points="${pts(c)}" fill="${V('surf')}" stroke="none"/><polygon points="${pts(c)}" fill="${P.fill}" stroke="${P.bd}" stroke-width="${f(1.3*u)}" stroke-linejoin="round"/>`;
if(pl===1)on1.unshift(sv);else if(pl===2)(on2[key]=on2[key]||[]).unshift(sv);else(on3[key]=on3[key]||[]).unshift(sv);};
pnl(1,[[XR[0],YR[0],0],[XR[1],YR[0],0],[XR[1],YR[1],0],[XR[0],YR[1],0]]);
[-1,1].forEach(z=>{const z0=z>0?0:ZR[0],z1=z>0?ZR[1]:0;if(z1>z0)pnl(2,[[XR[0],0,z0],[XR[1],0,z0],[XR[1],0,z1],[XR[0],0,z1]],z);});
[-1,1].forEach(y=>[-1,1].forEach(z=>{const y0=y>0?0:YR[0],y1=y>0?YR[1]:0,z0=z>0?0:ZR[0],z1=z>0?ZR[1]:0;if(y1>y0&&z1>z0)pnl(3,[[0,y0,z0],[0,y1,z0],[0,y1,z1],[0,y0,z1]],y+','+z);}));
panels.forEach(P=>{const a=P2(P.lab);onPl(P.pl,P.lab,tx(a.x-14*u,a.y,P.lab[3],15*u,P.tc,'font-weight="700"'));});
[[[XR[0],0,0],[0,0,0]],[[0,0,0],[XR[1],0,0]],[[0,YR[0],0],[0,0,0]],[[0,0,0],[0,YR[1],0]],[[0,0,ZR[0]],[0,0,0]],[[0,0,0],[0,0,ZR[1]]]].forEach(([a,b])=>{
const m=a.map((v,i)=>(v+b[i])/2);if(Math.abs(m[0])+Math.abs(m[1])+Math.abs(m[2])<1e-9)return;inOct(m,L3(a,b,V('ink'),1.6));});
S.p.forEach(q=>{const c=pc(q.n),A=[q.x,q.y,q.z],A1=[q.x,q.y,0],A2=[q.x,0,q.z],A3=[0,q.y,q.z],Ax=[q.x,0,0],Ay=[0,q.y,0],Az=[0,0,q.z],on=S.sel.includes(q.n);
[A1,A2,A3].forEach(B=>seg3(A,B,c,1.4,`${4*u} ${3*u}`,.95));
const cl=(pl,p1,p2)=>segOn(pl,p1,p2,c,1.1,`${4*u} ${3*u}`,.7);
cl(1,A1,Ax);cl(2,Ax,A2);cl(2,A2,Az);cl(3,Az,A3);cl(1,A1,Ay);cl(3,A3,Ay);
[[1,A1,'′'],[2,A2,'″'],[3,A3,'‴']].forEach(([pl,B,m])=>{const a=P2(B);onPl(pl,B,circ(a.x,a.y,3.2*u,c,V('surf'),1*u)+tx(a.x+6*u,a.y-5*u,q.n+m,11.5*u,c,'font-weight="700"'));});
const a=P2(A);inOct(A,(on?circ(a.x,a.y,9*u,'none',c,1.5*u):'')+circ(a.x,a.y,8.5*u,c,'none',0)+circ(a.x,a.y,6.5*u,c,V('surf'),2*u)+tx(a.x+10*u,a.y-10*u,q.n,15*u,c,'font-weight="800"'));});
const tri=S.tris.map(t=>t.map(P)).filter(t=>t.every(Boolean)),cen=Q=>[0,1,2].map(i=>Q.reduce((s_,p)=>s_+p[i],0)/Q.length);
tri.forEach(Q=>{const c=pc(Q[0].n),q3=Q.map(o=>[o.x,o.y,o.z]);
[[1,Q.map(o=>[o.x,o.y,0])],[2,Q.map(o=>[o.x,0,o.z])],[3,Q.map(o=>[0,o.y,o.z])]].forEach(([pl,R])=>onPl(pl,cen(R),`<polygon points="${pts(R)}" fill="${c}" fill-opacity=".14" stroke="none"/>`));
inOct(cen(q3),`<polygon points="${pts(q3)}" fill="${c}" fill-opacity=".2" stroke="${V('ink')}" stroke-width="${f(2*u)}" stroke-linejoin="round"/>`);});
const act=S.segs[S.act];
if(act&&P(act[0])&&P(act[1])){const a=P(act[0]),b=P(act[1]),R=[[a.x,a.y,a.z],[b.x,b.y,a.z],[b.x,b.y,b.z]];
inOct(cen(R),`<polygon points="${pts(R)}" fill="${V('red')}" fill-opacity=".18" stroke="${V('red')}" stroke-opacity=".8" stroke-width="${f(1.2*u)}"/>`);}
S.segs.forEach((g,i)=>{const a=P(g[0]),b=P(g[1]);if(!a||!b)return;const on_=i===S.act,col=on_?V('ink'):V('ink2');
segOn(1,[a.x,a.y,0],[b.x,b.y,0],col,1.8,null,.7);segOn(2,[a.x,0,a.z],[b.x,0,b.z],col,1.8,null,.7);segOn(3,[0,a.y,a.z],[0,b.y,b.z],col,1.8,null,.7);
seg3([a.x,a.y,a.z],[b.x,b.y,b.z],col,on_?3.6:2.6,null,1);});
let o='';
const order=i=>[-near[i],near[i]];
order(2).forEach((sz,kz)=>{if(kz===1)o+=on1.join('');
order(1).forEach((sy,ky)=>{if(ky===1)o+=(on2[sz]||[]).join('');
order(0).forEach((sx,kx)=>{if(kx===1)o+=(on3[sy+','+sz]||[]).join('');o+=(oct[sx+','+sy+','+sz]||[]).join('');});});});
const lb=(p,t,dx,dy)=>{const a=P2(p);return tx(a.x+dx*u,a.y+dy*u,t,14*u,V('ink'),'font-style="italic" font-weight="600"');};
return o+lb([XR[1],0,0],'x',-4,16)+lb([0,0,ZR[1]],'z',6,4)+lb([0,YR[1],0],'y',6,14)+lb([0,0,0],'O',-14,14);
}
const fd=v=>{const r=f1(v);return(r<0?'−':'')+String(Math.abs(r)).replace('.',',');};
function facts(){
let h='';const act=S.segs[S.act],a=act&&P(act[0]),b=act&&P(act[1]);
if(a&&b){const c=calc(a,b),n=act.join('');
h+=`<div class="lb-verdict par"><div class="lb-vh"><i></i>|${n}| = ${fd(c.L)} <span class="e3-kind">— ${c.kind}</span></div>
    <div class="e3-num"><div><b>α ≈ ${fd(c.al)}°</b><span>наклон к π₁: tg α = |Δz| / |${a.n}′${b.n}′| = ${fd(Math.abs(c.dz))} / ${fd(c.l1)}</span></div>
    <div><b>β ≈ ${fd(c.be)}°</b><span>наклон к π₂: tg β = |Δy| / |${a.n}″${b.n}″| = ${fd(Math.abs(c.dy))} / ${fd(c.l2)}</span></div>
    <div><b>γ ≈ ${fd(c.ga)}°</b><span>наклон к π₃: tg γ = |Δx| / |${a.n}‴${b.n}‴| = ${fd(Math.abs(c.dx))} / ${fd(c.l3)}</span></div></div>
    </div>`;
}else h+=`<div class="lb-verdict"><div class="lb-vh"><i></i>Натуральная величина отрезка</div><p class="lb-vt">Нажми на две точки (на эпюре, в 3D или по букве в таблице) и кнопку «Отрезок». Здесь появятся длина |AB| и углы α, β, γ, а на эпюре — прямоугольный треугольник, по которому их находят.</p></div>`;
S.tris.forEach(t=>{const Q=t.map(P);if(Q.some(v=>!v))return;const ab=calc(Q[0],Q[1]),bc=calc(Q[1],Q[2]),ca=calc(Q[2],Q[0]);
const u=[Q[1].x-Q[0].x,Q[1].y-Q[0].y,Q[1].z-Q[0].z],w=[Q[2].x-Q[0].x,Q[2].y-Q[0].y,Q[2].z-Q[0].z],cr=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],A=Math.hypot(...cr)/2;
const ar2=(i,j)=>Math.abs((Q[1][i]-Q[0][i])*(Q[2][j]-Q[0][j])-(Q[2][i]-Q[0][i])*(Q[1][j]-Q[0][j]))<1e-6,eq=k=>Q.every(o=>o[k]===Q[0][k]);
const pk=A<1e-6?'':eq('z')?'горизонтальная плоскость уровня (∥ π₁): на π₁ — натуральная величина':eq('y')?'фронтальная плоскость уровня (∥ π₂): на π₂ — натуральная величина':eq('x')?'профильная плоскость уровня (∥ π₃): на π₃ — натуральная величина'
:ar2('x','y')?'горизонтально-проецирующая плоскость (⊥ π₁): на π₁ — отрезок':ar2('x','z')?'фронтально-проецирующая плоскость (⊥ π₂): на π₂ — отрезок':ar2('y','z')?'профильно-проецирующая плоскость (⊥ π₃): на π₃ — отрезок':'плоскость общего положения';
h+=`<div class="lb-verdict"><div class="lb-vh" style="font-size:18px"><i style="background:${pc(t[0])}"></i>△${t.join('')}: площадь ≈ ${fd(A)}</div>${pk?`<p class="lb-vt"><b>${pk[0].toUpperCase()+pk.slice(1)}.</b></p>`:''}<p class="lb-vt">Стороны (натуральные величины): |${t[0]}${t[1]}| = ${fd(ab.L)}, |${t[1]}${t[2]}| = ${fd(bc.L)}, |${t[2]}${t[0]}| = ${fd(ca.L)}. ${A<1e-6?'Точки лежат на одной прямой — треугольник вырожден.':''}</p></div>`;});
const cp=[];S.p.forEach((a,i)=>S.p.slice(i+1).forEach(b=>{
if(a.x===b.x&&a.y===b.y&&a.z!==b.z){const v=a.z>b.z?a:b,w=v===a?b:a;cp.push(`${a.n}′ ≡ ${b.n}′ — горизонтально конкурирующие: сверху видна ${v.n} (z = ${fd(v.z)} больше), ${w.n}′ в скобках`);}
if(a.x===b.x&&a.z===b.z&&a.y!==b.y){const v=a.y>b.y?a:b,w=v===a?b:a;cp.push(`${a.n}″ ≡ ${b.n}″ — фронтально конкурирующие: спереди видна ${v.n} (y = ${fd(v.y)} больше — ближе к нам), ${w.n}″ в скобках`);}
if(a.y===b.y&&a.z===b.z&&a.x!==b.x){const v=a.x>b.x?a:b,w=v===a?b:a;cp.push(`${a.n}‴ ≡ ${b.n}‴ — профильно конкурирующие: слева видна ${v.n} (x = ${fd(v.x)} больше), ${w.n}‴ в скобках`);}}));
if(cp.length)h+=`<div class="lb-verdict"><div class="lb-vh" style="font-size:18px"><i></i>Конкурирующие точки</div>${cp.map(x=>`<p class="lb-vt">${x}.</p>`).join('')}</div>`;
return h;
}
function enc(){return'p='+S.p.map(q=>q.n+':'+q.x+','+q.y+','+q.z).join(';')+'&s='+S.segs.map(g=>g.join('')).join(',')+'&t='+S.tris.map(g=>g.join('')).join(',')+'&v='+[S.yaw,S.pit,S.zoom].map(v=>Math.round(v*100)/100).join(',');}
function link(){return location.href.split('#')[0]+'#e3='+enc();}
function dec(str){
try{const o={};str.split('&').forEach(kv=>{const i=kv.indexOf('=');if(i>0)o[kv.slice(0,i)]=kv.slice(i+1);});
const p=[];(o.p||'').split(';').forEach(it=>{const m=/^([A-H]):(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(it);if(m&&p.length<MAXP&&!p.find(q=>q.n===m[1]))p.push({n:m[1],x:clamp(r1(+m[2]),...LIM.x),y:clamp(r1(+m[3]),...LIM.y),z:clamp(r1(+m[4]),...LIM.z)});});
if(!p.length&&!o.p)return false;const has=n=>p.find(q=>q.n===n);
const segs=(o.s||'').split(',').filter(x=>/^[A-H]{2}$/.test(x)&&x[0]!==x[1]&&has(x[0])&&has(x[1])).map(x=>x.split(''));
const tris=(o.t||'').split(',').filter(x=>/^[A-H]{3}$/.test(x)&&new Set(x).size===3&&x.split('').every(has)).map(x=>x.split(''));
const v=(o.v||'').split(',').map(Number);S.p=p;S.segs=segs.slice(0,12);S.tris=tris.slice(0,4);S.sel=[];S.act=0;S.pre='';
if(v.length===3&&v.every(isFinite)){S.yaw=v[0];S.pit=clamp(v[1],-1.45,1.45);S.zoom=clamp(v[2],.5,4);}
return true;}catch(e){return false;}
}
function loadPre(k){const d=PRE[k];S.nv=d.nv!==false;S.p=d.p.map(a=>({n:a[0],x:a[1],y:a[2],z:a[3]}));S.segs=d.s.map(x=>x.split(''));S.tris=d.t3.map(x=>x.split(''));S.sel=[];S.act=0;S.pre=k;}
let host=null,ro=null,hashT=0,msgT=0;
const q$=s=>host&&host.querySelector(s);
function fit(){const a=q$('#e3E'),b=q$('#e3S');if(!a||!b)return;const wa=a.getBoundingClientRect().width,wb=b.getBoundingClientRect().width;
S.u=wa>60?clamp(EW/wa,.9,3):1.4;S.u3=wb>60?clamp(VW/wb,.9,3):1.2;}
function msg(t){const m=q$('#e3M');if(!m)return;m.textContent=t;m.classList.add('on');clearTimeout(msgT);msgT=setTimeout(()=>m.classList.remove('on'),2600);}
function saveHash(){clearTimeout(hashT);hashT=setTimeout(()=>{try{history.replaceState(null,'',link());}catch(e){}},250);}
let rqW=null,rqId=0;
function redrawSoon(what){rqW=rqW?Object.assign(rqW,what||{e:1,s:1,f:1}):Object.assign({},what||{e:1,s:1,f:1});if(rqId)return;rqId=requestAnimationFrame(()=>{rqId=0;const w=rqW;rqW=null;redraw(w);});}
let cvs=null,cvK='',cvC={},cvDirty=1;
function col(v){if(!v||v==='none')return null;const m=/^var\(--([a-z0-9-]+)\)$/.exec(v);if(!m)return v;
const th=document.documentElement.getAttribute('data-theme')||'';if(th!==cvK){cvK=th;cvC={};}
return cvC[m[1]]||(cvC[m[1]]=(getComputedStyle(document.documentElement).getPropertyValue('--'+m[1]).trim()||'#000'));}
function paint(str){
const svg=q$('#e3S');if(!svg)return false;
if(!cvs||!cvs.isConnected){cvs=document.createElement('canvas');cvs.className='e3-cv';cvs.setAttribute('aria-hidden','true');svg.parentNode.insertBefore(cvs,svg.nextSibling);}
if(cvDirty||!cvs.width){const r=svg.getBoundingClientRect();if(r.width<10)return false;cvDirty=0;
const dpr=Math.min(2.5,window.devicePixelRatio||1),W=Math.round(r.width*dpr),Hh=Math.round(r.height*dpr);
if(cvs.width!==W||cvs.height!==Hh){cvs.width=W;cvs.height=Hh;}
const pr=svg.parentNode.getBoundingClientRect(),pn=svg.parentNode;
cvs.style.cssText='position:absolute;pointer-events:none;left:'+(r.left-pr.left-pn.clientLeft)+'px;top:'+(r.top-pr.top-pn.clientTop)+'px;width:'+r.width+'px;height:'+r.height+'px';}
const W=cvs.width,Hh=cvs.height;
const g=cvs.getContext('2d');g.setTransform(W/VW,0,0,Hh/VH,0,0);g.clearRect(0,0,VW,VH);
const st=[1];let op=1;const re=/<(\/?)(\w+)([^>]*?)\/?>([^<]*)/g;let m;
const A=a=>{const o={};a.replace(/([\w-]+)="([^"]*)"/g,(_,k,v)=>{o[k]=v;return'';});return o;};
while((m=re.exec(str))){const tag=m[2];
if(m[1]){if(tag==='g'){st.pop();op=st[st.length-1];}continue;}
const a=A(m[3]);
if(tag==='g'){op=op*(+a.opacity||1);st.push(op);continue;}
if(tag==='text'){const c=col(a.fill);if(!c)continue;g.globalAlpha=op;g.fillStyle=c;
g.font=(a['font-style']==='italic'?'italic ':'')+(a['font-weight']||'400')+' '+a['font-size']+"px 'IBM Plex Mono',ui-monospace,Menlo,monospace";g.fillText(m[4],+a.x,+a.y);continue;}
const fill=col(a.fill),stroke=col(a.stroke),sw=+a['stroke-width']||1;
g.beginPath();
if(tag==='line'){g.moveTo(+a.x1,+a.y1);g.lineTo(+a.x2,+a.y2);}
else if(tag==='polygon'){const pts=a.points.trim().split(/\s+/).map(q=>q.split(',').map(Number));pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();}
else if(tag==='circle'){g.arc(+a.cx,+a.cy,+a.r,0,Math.PI*2);}
else if(tag==='rect'){g.rect(+a.x,+a.y,+a.width,+a.height);}
else continue;
if(fill&&tag!=='line'){g.globalAlpha=op*(a['fill-opacity']!=null?+a['fill-opacity']:1);g.fillStyle=fill;g.fill();}
if(stroke){g.globalAlpha=op*(a['stroke-opacity']!=null?+a['stroke-opacity']:1);g.strokeStyle=stroke;g.lineWidth=sw;g.lineCap='round';g.lineJoin='round';
g.setLineDash(a['stroke-dasharray']?a['stroke-dasharray'].split(/[\s,]+/).map(Number):[]);g.stroke();}}
g.globalAlpha=1;g.setLineDash([]);return true;}
function fvT(){return S.t<.005?'':S.t>.995?'эпюр':Math.round(S.t*90)+'°';}
function playTxt(){const b=q$('#e3Play');if(!b)return;const k=S.play?'p':S.t>=.999?'b':'f';if(b.dataset.k===k)return;b.dataset.k=k;
b.innerHTML=k==='p'?'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>':k==='b'?'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5"/><path d="M4 3.5v5h5"/></svg>':'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>';
const l=k==='p'?'Пауза':k==='b'?'Свернуть обратно в пространство':'Развернуть в эпюр';b.setAttribute('aria-label',l);b.title=l;}
function redraw(what){if(!host)return;
if(!what||what.e)q$('#e3E').innerHTML=epure();
if(!what||what.s){const sv=space();if(paint(sv)){const S_=q$('#e3S');if(S_.firstChild)S_.innerHTML='';}else q$('#e3S').innerHTML=sv;}
if(!what||what.f)q$('#e3F').innerHTML=facts();}
function tableHTML(){
if(!S.p.length)return'<div class="e3-empty">Точек нет. Нажми «+ Точка».</div>';
return S.p.map(q=>`<div class="e3-row" data-n="${q.n}"><button class="e3-badge${S.sel.includes(q.n)?' on':''}" data-sel="${q.n}" style="--pc:${pc(q.n)}" aria-pressed="${S.sel.includes(q.n)}" aria-label="Выбрать точку ${q.n}">${q.n}</button>`+
['x','y','z'].map(a=>`<label class="e3-f"><span>${a}</span><input type="number" step="1" min="${LIM[a][0]}" max="${LIM[a][1]}" value="${q[a]}" data-f="${a}" data-n="${q.n}" aria-label="${a} точки ${q.n}"></label>`).join('')+
`<button class="e3-x" data-del="${q.n}" aria-label="Удалить точку ${q.n}">×</button><div class="e3-oc" data-oc="${q.n}">${oct(q)}</div></div>`).join('');}
const AX={x:'x — влево',y:'y — к нам',z:'z — вверх'};
function cur(){const n=S.sel[S.sel.length-1];return P(n)||S.p[0]||null;}
function edHTML(){const q=cur();
const add=`<button class="e3-chip e3-add" data-act="add" aria-label="Добавить точку"${S.p.length>=MAXP?' disabled':''}>＋</button>`;
if(!q)return`<div class="e3-edh"><div class="e3-edp">${add}</div><span class="e3-edo">Точек нет — добавь первую</span></div>`;
return`<div class="e3-edh"><div class="e3-edp" role="group" aria-label="Точки">${S.p.map(o=>`<button class="e3-chip${o===q?' on':''}" data-cur="${o.n}" style="--pc:${pc(o.n)}" aria-pressed="${o===q}">${o.n}</button>`).join('')}${add}</div><button class="e3-del" data-del="${q.n}" aria-label="Удалить точку ${q.n}" title="Удалить точку ${q.n}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></div><div class="e3-edo" id="e3EdO">${q.n}(${q.x}; ${q.y}; ${q.z}) · ${oct(q)}</div>`+
['x','y','z'].map(a=>`<div class="e3-ax" style="--pc:${pc(q.n)}"><span class="e3-axn"><i>${a}</i><small>${AX[a].split(' — ')[1]}</small></span>
     <button class="e3-st" data-st="-1" data-a="${a}" aria-label="${a} минус 1">−</button>
     <input type="range" min="${LIM[a][0]}" max="${LIM[a][1]}" step="1" value="${Math.round(q[a])}" data-ed="${a}" aria-label="${AX[a]} точки ${q.n}">
     <button class="e3-st" data-st="1" data-a="${a}" aria-label="${a} плюс 1">+</button>
     <input type="number" class="e3-edv" step="1" min="${LIM[a][0]}" max="${LIM[a][1]}" value="${q[a]}" data-edv="${a}" aria-label="${a} точки ${q.n} числом"></div>`).join('');}
function edSync(){const q=cur();if(!q)return;['x','y','z'].forEach(a=>{const r=q$(`[data-ed="${a}"]`),v=q$(`[data-edv="${a}"]`);if(r)r.value=Math.round(q[a]);if(v&&document.activeElement!==v)v.value=q[a];});
const o=q$('#e3EdO');if(o)o.textContent=`${q.n}(${q.x}; ${q.y}; ${q.z}) · ${oct(q)}`;}
function setC(a,v){const q=cur();if(!q||!isFinite(v))return;const nv=clamp(r1(v),...LIM[a]);if(nv===q[a])return;q[a]=nv;S.pre='';
host.querySelectorAll('[data-pre]').forEach(b=>b.classList.remove('on'));caseCard();redrawSoon();syncTbl();saveHash();}
function pillsHTML(){
const a=S.segs.map((g,i)=>`<span class="e3-pill${i===S.act?' on':''}"><button data-seg="${i}" aria-label="Отрезок ${g.join('')}">${g.join('')}</button><button data-segdel="${i}" aria-label="Удалить отрезок ${g.join('')}">×</button></span>`).join('');
const b=S.tris.map((g,i)=>`<span class="e3-pill"><button disabled>△${g.join('')}</button><button data-tridel="${i}" aria-label="Удалить треугольник ${g.join('')}">×</button></span>`).join('');
return(a||b)?'<span class="e3-pl">Отрезки и треугольники:</span>'+a+b:'<span class="e3-none">Отрезков и треугольников пока нет</span>';}
function octsHTML(){return S.p.map(q=>`<span class="e3-oct" style="--pc:${pc(q.n)}"><i></i>${q.n}: ${oct(q)}</span>`).join('');}
function syncTbl(){
S.p.forEach(q=>{['x','y','z'].forEach(a=>{const i=q$(`input[data-f="${a}"][data-n="${q.n}"]`);if(i&&document.activeElement!==i)i.value=q[a];});const o=q$(`[data-oc="${q.n}"]`);if(o)o.textContent=oct(q);});
q$('#e3O').innerHTML=octsHTML();edSync();}
function struct(){cvDirty=1;q$('#e3Ed').innerHTML=edHTML();q$('#e3P').innerHTML=pillsHTML();q$('#e3O').innerHTML=octsHTML();
const h=q$('#e3H');h.textContent=S.sel.length?'Выбрано: '+S.sel.join(', '):'';
q$('[data-act="seg"]').disabled=S.sel.length<2;q$('[data-act="tri"]').disabled=S.sel.length<3;
q$('#e3Fold').value=Math.round(S.t*1000);playTxt();q$('#e3Fv').textContent=fvT();
host.querySelectorAll('[data-pre]').forEach(b=>b.classList.toggle('on',b.dataset.pre===S.pre));
{const sw=q$('[data-nv]');if(sw)sw.setAttribute('aria-checked',S.nv?'true':'false');}
caseCard();redraw();}
function catHTML(){const g=S.grp||(PRE[S.pre]&&PRE[S.pre].g)||'Прямая';
return`<div class="e3-tabs" role="tablist"><span class="e3-lb">Типовые случаи</span>${['Точка','Прямая','Плоскость'].map(x=>`<button role="tab" aria-selected="${x===g}" class="e3-tab${x===g?' on':''}" data-grp="${x}">${x}</button>`).join('')}</div>
   <div class="e3-pre">${Object.keys(PRE).filter(k=>PRE[k].g===g).map(k=>`<button class="chip${S.pre===k?' on':''}" data-pre="${k}">${PRE[k].t}</button>`).join('')}</div>`;}
function caseCard(){const el=q$('#e3C');if(!el)return;const d=PRE[S.pre];
el.innerHTML=d?`<div class="e3-cs-h"><span>${d.g}</span>${d.tt||d.t}</div><p>${d.n}</p><ul>${d.w.map(x=>`<li>${x}</li>`).join('')}</ul>`
:`<div class="e3-cs-h"><span>Своя сцена</span>Меняй точки как хочешь</div><p>Тип прямой и плоскости, видимость совпавших проекций и натуральная величина пересчитываются сами — смотри под чертежом.</p>`;}
function changed(){S.segs=S.segs.filter(g=>P(g[0])&&P(g[1]));S.tris=S.tris.filter(g=>g.every(P));S.sel=S.sel.filter(P);if(S.act>=S.segs.length)S.act=Math.max(0,S.segs.length-1);S.pre=S.pre;struct();saveHash();}
function select(n){const i=S.sel.indexOf(n);if(i>=0)S.sel.splice(i,1);else{S.sel.push(n);if(S.sel.length>3)S.sel.shift();}struct();}
function addPoint(){if(S.p.length>=MAXP)return;const n=NAMES.find(c=>!P(c));const k=S.p.length+1;
S.p.push({n,x:20+(k*37)%70,y:5+(k*23)%50,z:10+(k*31)%50});S.sel=[n];S.pre='';changed();}
function delPoint(n){const del=n?[n]:(S.sel.length?S.sel.slice():[S.p[S.p.length-1].n]);const i=S.p.findIndex(q=>q.n===del[0]);S.p=S.p.filter(q=>!del.includes(q.n));S.sel=S.p.length?[S.p[Math.max(0,Math.min(i,S.p.length)-1)].n]:[];S.pre='';if(window.FX)FX.buzz(8);changed();}
function addSeg(){if(S.sel.length<2){msg('Выбери две точки');return;}const g=S.sel.slice(-2);const ex_=S.segs.findIndex(s=>s.includes(g[0])&&s.includes(g[1]));
if(ex_>=0)S.act=ex_;else{S.segs.push(g);S.act=S.segs.length-1;}S.pre='';changed();}
function addTri(){if(S.sel.length<3){msg('Выбери три точки');return;}const g=S.sel.slice(-3);
if(!S.tris.find(t=>g.every(n=>t.includes(n))))S.tris.push(g);
[[0,1],[1,2],[2,0]].forEach(([i,j])=>{if(!S.segs.find(s=>s.includes(g[i])&&s.includes(g[j])))S.segs.push([g[i],g[j]]);});S.pre='';changed();}
function copyLink(){const u=link();const ok=()=>msg('Ссылка на сцену скопирована');try{history.replaceState(null,'',u);}catch(e){}
const fb=()=>{const t=document.createElement('textarea');t.value=u;t.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(t);t.select();try{document.execCommand('copy');ok();}catch(e){msg('Ссылка в адресной строке — скопируй её оттуда');}t.remove();};
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,fb);else fb();}
function exportPNG(asBlob){
EXP=true;let e,sp;try{e=epure();sp=space();}finally{EXP=false;}
const pack=(inn,w,h)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+inn+'</svg>';
const fix=s=>s.replace(/var\(--([a-z0-9-]+)\)/g,(m,n)=>LIGHT[n]||'#000');
const imgs=[pack(fix(e),EW,EH),pack(fix(sp),VW,VH)].map(svg=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));}));
return Promise.all(imgs).then(([a,b])=>new Promise((res,rej)=>{const M=24,W=M*3+EW+VW,H=M*3+EH+20,c=document.createElement('canvas'),k=2;c.width=W*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);
g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#0f1420';g.font='600 15px '+MONO;g.textBaseline='top';
g.fillText('3D-модель и эпюр    '+S.p.map(q=>q.n+'('+q.x+', '+q.y+', '+q.z+')').join('   '),M,8);
g.drawImage(a,M,M+20,EW,EH);g.drawImage(b,M*2+EW,M+20+(EH-VH)/2,VW,VH);
g.strokeStyle='#cdd2dd';g.strokeRect(M,M+20,EW,EH);g.strokeRect(M*2+EW,M+20+(EH-VH)/2,VW,VH);
c.toBlob(bl=>{if(!bl)return rej();if(asBlob)return res(bl);const a_=document.createElement('a');a_.href=URL.createObjectURL(bl);a_.download='epure3d.png';document.body.appendChild(a_);a_.click();setTimeout(()=>{a_.remove();URL.revokeObjectURL(a_.href);},1500);msg('PNG сохранён');res(bl);},'image/png');})).catch(e=>{msg('Не удалось собрать PNG');if(asBlob)throw e;});
}
function play(){if(S.play){S.play=0;struct();return;}const from=S.t>=.999?1:S.t,to=from>=.999?0:1,dur=Math.max(700,Math.abs(to-from)*5200),t0=performance.now();S.play=1;
const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let lastF=0;const step=now=>{if(!S.play||!host||!host.isConnected){S.play=0;return;}lastF=now;let k=rm?1:Math.min(1,(now-t0)/dur);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;S.t=from+(to-from)*e;
q$('#e3Fold').value=Math.round(S.t*1000);q$('#e3Fv').textContent=fvT();redraw({s:1});
if(k<1)requestAnimationFrame(step);else{S.play=0;S.t=to;struct();redraw({s:1});}};
struct();requestAnimationFrame(step);}
function html(){
return`<div class="eyebrow">Эпюр Монжа · интерактив</div>
  <h1 style="margin-bottom:6px">3D-модель и эпюр</h1>
  <p class="lead e3-lead">Двигай точки — 3D повторяет эпюр.</p>
  <div class="e3-cat" id="e3Cat" role="group" aria-label="Типовые случаи">${catHTML()}</div>
  <div class="e3-case" id="e3C" aria-live="polite"></div>
  <div class="e3-bar"><div class="e3-tools"><button class="btn sm" data-act="seg" title="Соединить две выбранные точки">＋ Отрезок</button><button class="btn sm" data-act="tri" title="Три выбранные точки">＋ Треугольник</button><button class="btn sm juicy e3-share" data-act="share" title="Отправить ссылку именно на эту сцену"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>Поделиться сценой</button></div></div>
  <div class="e3-hint"><span id="e3H"></span><span id="e3M" class="e3-msg" role="status" aria-live="polite"></span></div>
  <div class="e3-grid">
    <div class="lb-card"><div class="lb-cap e3-cap3">Эпюр <span>тяни проекции точек</span><button class="e3-sw" role="switch" aria-checked="${S.nv?'true':'false'}" data-nv="1" title="Прямоугольные треугольники для длины и углов активного отрезка"><span class="e3-swl">Длина и углы</span><i aria-hidden="true"></i></button></div><svg id="e3E" viewBox="0 0 ${EW} ${EH}" class="lb-svg e3-svg e3-ep" role="img" aria-label="Эпюр точек в системе Монжа"></svg><div class="e3-octs" id="e3O"></div></div>
    <div class="lb-card e3-ed" id="e3Ed"></div>
    <div class="lb-card e3-c3"><div class="lb-cap e3-cap3">Пространство <span>крути пальцем · щипок — зум</span><button class="e3-sw" role="switch" aria-checked="${S.opq?'true':'false'}" data-opq="1" title="Непрозрачные плоскости закрывают всё, что за ними"><span class="e3-swl">Непрозрачные плоскости</span><i aria-hidden="true"></i></button></div><svg id="e3S" viewBox="0 0 ${VW} ${VH}" class="lb-svg e3-svg e3-sp3" role="img" aria-label="Точки в пространстве"></svg>
      <span class="e3-deg" id="e3Fv" aria-live="off"></span>
      <span class="e3-zm"><button class="e3-zb" data-zoom="1" aria-label="Увеличить">+</button><button class="e3-zb" data-zoom="-1" aria-label="Уменьшить">−</button></span>
      <div class="e3-fold"><button class="btn sm pri e3-pb" id="e3Play"></button><div class="e3-rng"><input type="range" id="e3Fold" min="0" max="1000" value="0" aria-label="Разворот плоскостей: от пространства к эпюру"><div class="e3-rl" aria-hidden="true"><span>пространство</span><span>эпюр</span></div></div></div></div>
  </div>
  <div class="e3-pills" id="e3P"></div>
  <div id="e3F"></div>`;}
function bind(){
const E=q$('#e3E'),SP=q$('#e3S');
host.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t||!host.contains(t))return;const d=t.dataset;
if(d.grp){S.grp=d.grp;q$('#e3Cat').innerHTML=catHTML();}
else if(d.pre){S.t=0;S.play=0;S.grp=PRE[d.pre].g;loadPre(d.pre);q$('#e3Cat').innerHTML=catHTML();struct();saveHash();}
else if(d.act==='add')addPoint();else if(d.act==='del')delPoint();else if(d.act==='seg')addSeg();else if(d.act==='tri')addTri();else if(d.act==='link')copyLink();else if(d.act==='png')exportPNG();
else if(d.act==='share'&&window.FX&&FX.shareMenu){try{history.replaceState(null,'',link());}catch(e){}let pv='';EXP=true;try{pv=`<svg viewBox="0 0 ${EW} ${EH}" preserveAspectRatio="xMidYMid slice">${epure().replace(/var\(--([a-z0-9-]+)\)/g,(m,n)=>LIGHT[n]||'#000')}</svg>`;}catch(e){}finally{EXP=false;}
FX.shareMenu({heading:'Поделиться этой сценой',title:(S.p.map(q=>q.n+'('+q.x+'; '+q.y+'; '+q.z+')').join(' ')||'пустая сцена')+(S.segs.length?' · '+S.segs.map(g=>g.join('')).join(', '):''),note:'По ссылке откроются ровно эти точки и отрезки',preview:pv,url:link(),back:t,file:'epure3d.png',pngLabel:'Эта сцена картинкой',png:()=>exportPNG(true)});}
else if(d.cur){S.sel=[d.cur];struct();}
else if(d.sel)select(d.sel);else if(d.del)delPoint(d.del);
else if(d.seg!=null){S.act=+d.seg;struct();}else if(d.segdel!=null){S.segs.splice(+d.segdel,1);changed();}else if(d.tridel!=null){S.tris.splice(+d.tridel,1);changed();}
else if(d.zoom){S.zoom=clamp(S.zoom*(d.zoom>0?1.25:.8),.5,4);redraw({s:1});saveHash();}
else if(d.nv){S.nv=!S.nv;t.setAttribute('aria-checked',S.nv?'true':'false');redraw({e:1});}
else if(d.opq){S.opq=!S.opq;t.setAttribute('aria-checked',S.opq?'true':'false');try{ST.set('e3_opq',S.opq);}catch(e){}try{FX.buzz&&FX.buzz('tick');}catch(e){}redraw({s:1});}
else if(t.id==='e3Play')play();});
host.addEventListener('input',ev=>{const e_=ev.target;if(e_.dataset&&(e_.dataset.ed||e_.dataset.edv)){const v=parseFloat(e_.value);if(isFinite(v))setC(e_.dataset.ed||e_.dataset.edv,v);if(e_.dataset.ed&&window.FX)FX.buzz(3);}});
host.addEventListener('change',ev=>{const e_=ev.target;if(e_.dataset&&e_.dataset.edv){const q=cur();if(q)e_.value=q[e_.dataset.edv];}});
let rep_=0,repT=0;const stop=()=>{clearTimeout(repT);clearInterval(rep_);rep_=0;};
host.addEventListener('pointerdown',ev=>{const b=ev.target.closest('[data-st]');if(!b)return;ev.preventDefault();const a=b.dataset.a,d=+b.dataset.st;
const go=()=>{const q=cur();if(q)setC(a,Math.round(q[a])+d);};go();if(window.FX)FX.buzz(5);stop();repT=setTimeout(()=>{rep_=setInterval(go,60);},380);});
['pointerup','pointercancel','pointerleave'].forEach(t=>host.addEventListener(t,stop));
host.addEventListener('input',ev=>{const i=ev.target;if(i.id==='e3Fold'){S.play=0;S.t=i.value/1000;q$('#e3Fv').textContent=fvT();playTxt();redrawSoon({s:1});return;}
if(!i.dataset.f)return;const q=P(i.dataset.n),v=parseFloat(i.value);if(!q||!isFinite(v))return;q[i.dataset.f]=clamp(r1(v),...LIM[i.dataset.f]);S.pre='';redraw();const o=q$(`[data-oc="${q.n}"]`);if(o)o.textContent=oct(q);q$('#e3O').innerHTML=octsHTML();edSync();saveHash();});
host.addEventListener('change',ev=>{const i=ev.target;if(!i.dataset||!i.dataset.f)return;const q=P(i.dataset.n);if(q)i.value=q[i.dataset.f];});
const toU=ev=>{const r=E.getBoundingClientRect();return[(ev.clientX-r.left)*EW/r.width,(ev.clientY-r.top)*EH/r.height];};
const pick=(X,Y,touch)=>{const R=(touch?32:18)*S.u;let best=null,bd=R*R;
S.p.forEach(q=>[[1,ex(q.x),ey1(q.y)],[2,ex(q.x),ey2(q.z)],[3,e3x(q.y),ey2(q.z)]].forEach(([pl,x,y])=>{const d=(x-X)*(x-X)+(y-Y)*(y-Y);if(d<bd||(d===bd&&best&&S.sel.includes(q.n))){bd=d;best={n:q.n,pl};}}));return best;};
E.addEventListener('touchstart',ev=>{const t=ev.touches[0];if(!t||ev.touches.length>1)return;const[X,Y]=toU(t);if(pick(X,Y,true))ev.preventDefault();},{passive:false});
let drag=null;
E.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse'&&ev.button!==0)return;const[X,Y]=toU(ev),h=pick(X,Y,ev.pointerType!=='mouse');
drag={h,x:ev.clientX,y:ev.clientY,moved:false,id:ev.pointerId};if(h){E.setPointerCapture(ev.pointerId);ev.preventDefault();E.classList.add('drag');}});
E.addEventListener('pointermove',ev=>{if(!drag||!drag.h||ev.pointerId!==drag.id)return;if(!drag.moved&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<4)return;drag.moved=true;
const[X,Y]=toU(ev),q=P(drag.h.n),pl=drag.h.pl;if(!q)return;
if(pl===1){q.x=clamp(Math.round((X0-X)/K),...LIM.x);q.y=clamp(Math.round((Y-Y0)/K),...LIM.y);}
else if(pl===2){q.x=clamp(Math.round((X0-X)/K),...LIM.x);q.z=clamp(Math.round((Y0-Y)/K),...LIM.z);}
else{q.y=clamp(Math.round((X-X0)/K),...LIM.y);q.z=clamp(Math.round((Y0-Y)/K),...LIM.z);}
S.pre='';const sig=q.x+','+q.y+','+q.z;if(sig!==drag.sig){drag.sig=sig;const n=performance.now();if(window.FX&&n-(drag.bz||0)>70){drag.bz=n;FX.buzz(4);}}redrawSoon();syncTbl();});
const up=ev=>{if(!drag)return;const d=drag;drag=null;E.classList.remove('drag');
if(d.h&&d.moved){host.querySelectorAll('[data-pre]').forEach(b=>b.classList.remove('on'));caseCard();saveHash();}
else if(ev.type==='pointerup'){if(d.h)select(d.h.n);else if(S.sel.length){S.sel=[];struct();}}};
E.addEventListener('pointerup',up);E.addEventListener('pointercancel',up);
const ptr=new Map();let g0=null;
SP.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse'&&ev.button!==0)return;ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);SP.setPointerCapture(ev.pointerId);
g0={yaw:S.yaw,pit:S.pit,zoom:S.zoom,pts:[...ptr.values()]};});
SP.addEventListener('pointermove',ev=>{if(!ptr.has(ev.pointerId))return;ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);const c=[...ptr.values()];
if(c.length===1&&g0.pts.length===1){if(S.t>.98)return;S.yaw=g0.yaw+(c[0][0]-g0.pts[0][0])*.009;S.pit=clamp(g0.pit+(c[0][1]-g0.pts[0][1])*.009,-1.45,1.45);}
else if(c.length>=2&&g0.pts.length>=2){const d0=Math.hypot(g0.pts[0][0]-g0.pts[1][0],g0.pts[0][1]-g0.pts[1][1])||1,d1=Math.hypot(c[0][0]-c[1][0],c[0][1]-c[1][1]);S.zoom=clamp(g0.zoom*d1/d0,.5,4);}
redrawSoon({s:1});});
const pe=ev=>{ptr.delete(ev.pointerId);g0=ptr.size?{yaw:S.yaw,pit:S.pit,zoom:S.zoom,pts:[...ptr.values()]}:null;if(!ptr.size)saveHash();};
SP.addEventListener('pointerup',pe);SP.addEventListener('pointercancel',pe);
SP.addEventListener('wheel',ev=>{if(!(ev.ctrlKey||ev.metaKey))return;ev.preventDefault();S.zoom=clamp(S.zoom*Math.exp(-ev.deltaY*.0025),.5,4);redraw({s:1});saveHash();},{passive:false});
if(window.ResizeObserver){if(ro)ro.disconnect();ro=new ResizeObserver(()=>{const a=S.u,b=S.u3;fit();if(Math.abs(a-S.u)>.02||Math.abs(b-S.u3)>.02){cvDirty=1;redraw();}else{cvDirty=1;redraw({s:1});}});ro.observe(E);ro.observe(SP);}
new MutationObserver(()=>{if(host&&host.isConnected)struct();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
}
function render(root){root.innerHTML='';host=document.createElement('div');root.appendChild(host);S.play=0;host.innerHTML=html();fit();bind();struct();fit();redraw();}
loadPre('seg');
window.LABS=window.LABS||[];
window.LABS.push({id:'epure3d',t:'3D-модель и эпюр',n:0,render});
function fromHash(){const h=location.hash;if(!/^#e3=/.test(h))return false;if(!dec(h.slice(4)))return false;S.t=0;return true;}
if(/^#e3=/.test(location.hash))fromHash();
window.addEventListener('hashchange',()=>{if(/^#e3=/.test(location.hash)&&fromHash()){if(host&&host.isConnected)struct();}});
})();
(function(){
const S={p:{A:[75,12,48],B:[28,52,14]},yaw:.55,pit:.5,pre:'gen'};
const PRE={gen:{t:'Общего положения',p:{A:[75,12,48],B:[28,52,14]}},hor:{t:'Горизонталь',p:{A:[75,12,30],B:[28,52,30]}},fr:{t:'Фронталь',p:{A:[75,30,50],B:[28,30,14]}},prof:{t:'Профильная',p:{A:[50,10,48],B:[50,55,14]}}};
const NAMES=['A','B'],EW=470,EH=620,X0=452,Y0=305,K=4.4;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),f1=v=>Math.round(v*10)/10,deg=r=>r*180/Math.PI;
const ex=x=>X0-x*K,ey1=y=>Y0+y*K,ey2=z=>Y0-z*K;
function calc(){
const[A,B]=[S.p.A,S.p.B],dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2];
const l1=Math.hypot(dx,dy),l2=Math.hypot(dx,dz),L=Math.hypot(dx,dy,dz);
const al=deg(Math.atan2(Math.abs(dz),l1)),be=deg(Math.atan2(Math.abs(dy),l2));
let kind='общего положения';
const z0=dz===0,y0=dy===0,x0=dx===0;
if(z0&&y0)kind='параллельна оси x';else if(z0&&x0)kind='параллельна оси y';else if(y0&&x0)kind='параллельна оси z (вертикаль)';
else if(z0)kind='горизонталь (‖ π₁)';else if(y0)kind='фронталь (‖ π₂)';else if(x0)kind='профильная прямая (‖ π₃)';
return{dx,dy,dz,l1,l2,L,al,be,kind};
}
function epure(c){
const[A,B]=[S.p.A,S.p.B];let s=`<svg id="lnE" viewBox="0 0 ${EW} ${EH}" class="lb-svg" role="img" aria-label="Эпюр отрезка">`;
s+=`<rect x="0" y="0" width="${EW}" height="${Y0}" fill="var(--surf2)"/><text x="10" y="20" class="lb-t">π₂</text><text x="10" y="${EH-10}" class="lb-t">π₁</text>`;
s+=`<line x1="0" y1="${Y0}" x2="${EW}" y2="${Y0}" stroke="var(--ink)" stroke-width="1.6"/><text x="12" y="${Y0-8}" class="lb-t">x</text>`;
NAMES.forEach(n=>{const P=S.p[n];s+=`<line x1="${ex(P[0])}" y1="${ey2(P[2])}" x2="${ex(P[0])}" y2="${ey1(P[1])}" stroke="var(--line2)" stroke-dasharray="3 4"/>`;});
const ln=(x1,y1,x2,y2,st,w,d)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${st}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:''} stroke-linecap="round"/>`;
s+=ln(ex(A[0]),ey1(A[1]),ex(B[0]),ey1(B[1]),'var(--blue)',2.5)+ln(ex(A[0]),ey2(A[2]),ex(B[0]),ey2(B[2]),'var(--blue)',2.5);
const tri=(ax,ay,bx,by,leg,col,lab)=>{const vx=bx-ax,vy=by-ay,l=Math.hypot(vx,vy)||1e-9;const nx=-vy/l,ny=vx/l;
const lo=lab==='1'?Y0+6:8,hi=lab==='1'?EH-8:Y0-6,ok=sd=>{const yy=by+ny*leg*K*sd,xx=bx+nx*leg*K*sd;return yy>=lo&&yy<=hi&&xx>=6&&xx<=EW-6;};
const side=ok(1)?1:ok(-1)?-1:1;
const cx=bx+nx*leg*K*side,cy=by+ny*leg*K*side;
if(leg*K<1.5)return'';
const T=(x,y,t,an)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${an||'middle'}" font-size="12" font-weight="700" fill="${col}" stroke="var(--surf)" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
const ux=vx/l,uy=vy/l,mx=(bx+cx)/2,my=(by+cy)/2,hx=cx-ax,hy=cy-ay,hl=Math.hypot(hx,hy)||1;let px=-hy/hl,py=hx/hl;if(px*(bx-(ax+cx)/2)+py*(by-(ay+cy)/2)>0){px=-px;py=-py;}
const a1=Math.atan2(vy,vx),a2=Math.atan2(hy,hx);let d=((a2-a1+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const am=a1+d/2,rr=Math.min(34,l*.45);
return ln(bx,by,cx,cy,col,1.8,'5 3')+ln(ax,ay,cx,cy,col,2.6)+`<circle cx="${cx}" cy="${cy}" r="3.6" fill="${col}"/>`
+T(mx+ux*16,my+uy*16+4,(lab==='1'?'Δz':'Δy')+' = '+String(f1(leg)).replace('.',','),ux>.35?'start':ux<-.35?'end':'middle')
+T((ax+cx)/2+px*14,(ay+cy)/2+py*14+4,'|AB| = '+String(f1(c.L)).replace('.',','),px>.5?'start':px<-.5?'end':'middle')
+T(ax+rr*Math.cos(am),ay+rr*Math.sin(am)+4,lab==='1'?'α':'β');};
if(c.l1>0.5)s+=tri(ex(A[0]),ey1(A[1]),ex(B[0]),ey1(B[1]),Math.abs(c.dz),'var(--red)','1');
if(c.l2>0.5)s+=tri(ex(A[0]),ey2(A[2]),ex(B[0]),ey2(B[2]),Math.abs(c.dy),'var(--green)','2');
NAMES.forEach(n=>{const P=S.p[n];[[1,ex(P[0]),ey1(P[1]),n+'′'],[2,ex(P[0]),ey2(P[2]),n+'″']].forEach(([pl,x,y,lab])=>{
s+=`<g class="lb-h" data-n="${n}" data-pl="${pl}"><circle cx="${x}" cy="${y}" r="20" fill="transparent"/><circle cx="${x}" cy="${y}" r="7.5" fill="var(--surf)" stroke="var(--blue)" stroke-width="2.4"/><text x="${x+11}" y="${y-9}" class="lb-l" style="fill:var(--blue)">${lab}</text></g>`;});});
return s+'</svg>';
}
const VW=520,VH=520;
function proj(p){const R=50-p[0],T=p[1]-38,U=p[2]-30,cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cp=Math.cos(S.pit),sp=Math.sin(S.pit);
const R1=R*cy+T*sy,T1=-R*sy+T*cy;return{x:VW/2+R1*3.35,y:VH/2+40-(U*cp-T1*sp)*3.35};}
function space(c){
const[A,B]=[S.p.A,S.p.B];const pt=p=>{const q=proj(p);return q.x.toFixed(1)+','+q.y.toFixed(1);};
const poly=(pts,f,st)=>`<polygon points="${pts.map(pt).join(' ')}" fill="${f}" stroke="${st}"/>`;
const ln=(p,q,col,w,d)=>{const a=proj(p),b=proj(q);return`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${col}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:''} stroke-linecap="round"/>`;};
let s=`<svg id="lnS" viewBox="0 0 ${VW} ${VH}" class="lb-svg">`;
s+=poly([[0,0,0],[100,0,0],[100,75,0],[0,75,0]],'rgba(194,65,12,.07)','rgba(194,65,12,.45)')+poly([[0,0,0],[100,0,0],[100,0,75],[0,0,75]],'rgba(31,79,216,.07)','rgba(31,79,216,.45)');
const M=[B[0],B[1],A[2]];
s+=`<polygon points="${[A,M,B].map(pt).join(' ')}" fill="rgba(194,65,12,.18)" stroke="var(--red)" stroke-width="1.4"/>`;
s+=ln(A,[A[0],A[1],0],'var(--blue)',1,'2 3')+ln(B,[B[0],B[1],0],'var(--blue)',1,'2 3');
s+=ln([A[0],A[1],0],[B[0],B[1],0],'var(--blue)',1.6);
s+=ln(A,B,'var(--blue)',3.6);
[['A',A],['B',B],['A′',[A[0],A[1],0]],['B′',[B[0],B[1],0]]].forEach(([n,p])=>{const q=proj(p);s+=`<circle cx="${q.x}" cy="${q.y}" r="${n.length>1?3.4:4.8}" fill="var(--blue)"/><text x="${q.x+7}" y="${q.y-7}" class="lb-l" style="fill:var(--blue)">${n}</text>`;});
const m=proj(M);s+=`<text x="${m.x+8}" y="${m.y+14}" class="lb-t" style="fill:var(--red)">M</text>`;
return s+'</svg>';
}
function facts(c){
return`<div class="lb-verdict par"><div class="lb-vh"><i></i>|AB| = ${f1(c.L)} <span style="font-weight:500;font-size:14px;color:var(--mut);margin-left:6px">— прямая ${c.kind}</span></div>
  <p><b>Угол α</b> (наклон к π₁): tg α = |Δz| / |A′B′| = ${f1(Math.abs(c.dz))} / ${f1(c.l1)} → <b>α ≈ ${f1(c.al)}°</b>. Красный катет на π₁ — это |Δz|, гипотенуза равна |AB| в натуральную величину.</p>
  <p><b>Угол β</b> (наклон к π₂): tg β = |Δy| / |A″B″| = ${f1(Math.abs(c.dy))} / ${f1(c.l2)} → <b>β ≈ ${f1(c.be)}°</b>. Зелёный катет на π₂ — это |Δy|.</p>
  <p class="lb-vt">Метод: на одной проекции отрезка строим прямоугольный треугольник — вторым катетом берём разность координат концов по недостающей оси. Тяни кольца: у горизонтали α = 0, у фронтали β = 0, а у профильной прямой обе проекции ⟂ x и длину смотри на π₃.</p></div>`;
}
function html(){const c=calc();return`<div class="eyebrow">Лаборатория · 2</div>
  <h1 style="margin-bottom:8px">Натуральная величина и углы наклона</h1>
  <p class="lead" style="margin-bottom:18px">Двигай A и B. На эпюре строится прямоугольный треугольник, справа — тот же треугольник в пространстве. Число гипотенузы — истинная длина отрезка.</p>
  <div class="lb-pre">${Object.keys(PRE).map(k=>`<button class="chip${S.pre===k?' on':''}" data-pre="${k}">${PRE[k].t}</button>`).join('')}</div>
  <div class="lb-grid"><div class="lb-card"><div class="lb-cap">Эпюр <span>тяни кольца</span></div>${epure(c)}</div>
  <div class="lb-card"><div class="lb-cap">Пространство <span>вращай</span></div>${space(c)}</div></div>
  <div id="lnFacts">${facts(c)}</div>`;}
const inner=h=>h.replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
function bind(root){
root.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{S.pre=b.dataset.pre;S.p=JSON.parse(JSON.stringify(PRE[S.pre].p));render(root);});
const e=root.querySelector('#lnE');let drag=null;
const toU=ev=>{const r=e.getBoundingClientRect(),k=EW/r.width;return[(ev.clientX-r.left)*k,(ev.clientY-r.top)*k];};
e.addEventListener('pointerdown',ev=>{const h=ev.target.closest&&ev.target.closest('.lb-h');if(!h)return;drag={n:h.dataset.n,pl:+h.dataset.pl};e.setPointerCapture(ev.pointerId);ev.preventDefault();});
e.addEventListener('pointermove',ev=>{if(!drag)return;const[X,Y]=toU(ev),P=S.p[drag.n];
P[0]=clamp(Math.round((X0-X)/K),3,97);if(drag.pl===1)P[1]=clamp(Math.round((Y-Y0)/K),0,65);else P[2]=clamp(Math.round((Y0-Y)/K),0,65);
S.pre='';const c=calc();e.innerHTML=inner(epure(c));root.querySelector('#lnS').innerHTML=inner(space(c));root.querySelector('#lnFacts').innerHTML=facts(c);
root.querySelectorAll('[data-pre]').forEach(b=>b.classList.remove('on'));});
const end=()=>{drag=null;};e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);
const sp=root.querySelector('#lnS');let d=null;
sp.addEventListener('pointerdown',ev=>{d={x:ev.clientX,y:ev.clientY,yaw:S.yaw,pit:S.pit};sp.setPointerCapture(ev.pointerId);});
sp.addEventListener('pointermove',ev=>{if(!d)return;S.yaw=d.yaw+(ev.clientX-d.x)*.008;S.pit=clamp(d.pit+(ev.clientY-d.y)*.008,.05,1.5);sp.innerHTML=inner(space(calc()));});
const e2=()=>{d=null;};sp.addEventListener('pointerup',e2);sp.addEventListener('pointercancel',e2);
}
function render(root){root.innerHTML=html();bind(root);}
window.LABS=window.LABS||[];window.LABS.push({id:'length',t:'Длина и углы',n:2,render});
})();
(function(){
const PRE={
cross:{t:'Пересекаются',p:{A:[80,10,50],B:[30,50,10],C:[75,50,8],D:[35,10,52]}},
skew:{t:'Скрещиваются',p:{A:[80,10,50],B:[30,50,10],C:[75,50,20],D:[35,10,64]}},
par:{t:'Параллельны',p:{A:[80,10,50],B:[30,50,10],C:[85,10,40],D:[55,34,16]}}
};
const S={p:null,yaw:.55,pit:.5,pre:'cross'};
const NAMES=['A','B','C','D'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const f1=v=>Math.round(v*10)/10;
function analyse(){
const{A,B,C,D}=S.p,da=sub(B,A),db=sub(D,C),n=cross(da,db),nn=dot(n,n);
const r={da,db};
if(nn===0){r.kind='par';const same=dot(cross(sub(C,A),da),cross(sub(C,A),da))===0;r.same=same;return r;}
const tri=dot(sub(C,A),n);r.tri=tri;
const w=sub(A,C),a=dot(da,da),b=dot(da,db),c=dot(db,db),d=dot(da,w),e=dot(db,w);
const den=a*c-b*b,t=(b*e-c*d)/den,s=(a*e-b*d)/den;
r.Pa=add(A,mul(da,t));r.Pb=add(C,mul(db,s));r.t=t;r.s=s;
r.dist=Math.hypot(...sub(r.Pa,r.Pb));
r.kind=tri===0?'cross':'skew';
if(r.kind==='cross')r.K=r.Pa;
return r;
}
function inter2(P1,d1,P2,d2){
const den=d1[0]*d2[1]-d1[1]*d2[0];if(Math.abs(den)<1e-9)return null;
const t=((P2[0]-P1[0])*d2[1]-(P2[1]-P1[1])*d2[0])/den;
return[P1[0]+d1[0]*t,P1[1]+d1[1]*t,t];
}
const EW=470,EH=620,X0=452,Y0=305,K=4.4;
const ex=x=>X0-x*K,ey1=y=>Y0+y*K,ey2=z=>Y0-z*K;
function epure(r){
const{A,B,C,D}=S.p,col={a:'var(--blue)',b:'var(--red)'};
let s=`<svg id="lbE" viewBox="0 0 ${EW} ${EH}" class="lb-svg" role="img" aria-label="Комплексный чертёж двух прямых">`;
s+=`<rect x="0" y="0" width="${EW}" height="${Y0}" fill="var(--surf2)"/><text x="10" y="20" class="lb-t">π₂ · фронтальная</text>`;
s+=`<text x="10" y="${EH-10}" class="lb-t">π₁ · горизонтальная</text>`;
s+=`<line x1="0" y1="${Y0}" x2="${EW}" y2="${Y0}" stroke="var(--ink)" stroke-width="1.6"/><text x="12" y="${Y0-8}" class="lb-t">x</text><text x="${EW-34}" y="${Y0+16}" class="lb-t" style="opacity:.0"> </text>`;
const L=(P,Q,proj)=>proj==1?[ex(P[0]),ey1(P[1]),ex(Q[0]),ey1(Q[1])]:[ex(P[0]),ey2(P[2]),ex(Q[0]),ey2(Q[2])];
NAMES.forEach(n=>{const P=S.p[n];s+=`<line x1="${ex(P[0])}" y1="${ey2(P[2])}" x2="${ex(P[0])}" y2="${ey1(P[1])}" stroke="var(--line2)" stroke-width="1" stroke-dasharray="3 4"/>`;});
const vis=visInfo(r);
const drawLine=(P,Q,proj,c,top)=>{const q=L(P,Q,proj);
let out='';if(top)out+=`<line x1="${q[0]}" y1="${q[1]}" x2="${q[2]}" y2="${q[3]}" stroke="var(--surf)" stroke-width="6" stroke-linecap="round"/>`;
out+=`<line x1="${q[0]}" y1="${q[1]}" x2="${q[2]}" y2="${q[3]}" stroke="${c}" stroke-width="2.3" stroke-linecap="round"/>`;return out;};
const top1=vis&&vis.p1?vis.p1.vis:'a',top2=vis&&vis.p2?vis.p2.vis:'a';
s+=top1==='a'?drawLine(C,D,1,col.b,false)+drawLine(A,B,1,col.a,true):drawLine(A,B,1,col.a,false)+drawLine(C,D,1,col.b,true);
s+=top2==='a'?drawLine(C,D,2,col.b,false)+drawLine(A,B,2,col.a,true):drawLine(A,B,2,col.a,false)+drawLine(C,D,2,col.b,true);
const Pp=r.kind==='par'?null:inter2([A[0],A[1]],[B[0]-A[0],B[1]-A[1]],[C[0],C[1]],[D[0]-C[0],D[1]-C[1]]);
const Qp=r.kind==='par'?null:inter2([A[0],A[2]],[B[0]-A[0],B[2]-A[2]],[C[0],C[2]],[D[0]-C[0],D[2]-C[2]]);
const inr=(P,pr)=>P&&P[0]>-5&&P[0]<105;
if(Pp&&Qp&&inr(Pp)&&inr(Qp)){
const ok=Math.abs(Pp[0]-Qp[0])<1e-6;
const xa=ex(Pp[0]),xb=ex(Qp[0]);
s+=`<line x1="${xa}" y1="${ey1(Pp[1])}" x2="${xb}" y2="${ey2(Qp[1])}" stroke="${ok?'var(--green)':'var(--amber)'}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
s+=`<circle cx="${xa}" cy="${ey1(Pp[1])}" r="5.5" fill="${ok?'var(--green)':'var(--amber)'}"/><circle cx="${xb}" cy="${ey2(Qp[1])}" r="5.5" fill="${ok?'var(--green)':'var(--amber)'}"/>`;
s+=`<text x="${xa+9}" y="${ey1(Pp[1])+16}" class="lb-l" style="fill:${ok?'var(--green)':'var(--amber)'}">${ok?'K′':'P′'}</text><text x="${xb+9}" y="${ey2(Qp[1])-8}" class="lb-l" style="fill:${ok?'var(--green)':'var(--amber)'}">${ok?'K″':'P″'}</text>`;
}
if(r.kind==='skew'&&vis){
[['p1',1],['p2',2]].forEach(([k,pl])=>{const v=vis[k];if(!v)return;
const x=ex(v.x);
if(pl===1){
s+=`<line x1="${x}" y1="${ey1(v.y)}" x2="${x}" y2="${ey2(Math.max(v.za,v.zb))}" stroke="var(--ink2)" stroke-width="1" stroke-dasharray="2 3"/>`;
s+=`<circle cx="${x}" cy="${ey1(v.y)}" r="4.2" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`;
s+=`<circle cx="${x}" cy="${ey2(v.za)}" r="3.6" fill="${col.a}"/><circle cx="${x}" cy="${ey2(v.zb)}" r="3.6" fill="${col.b}"/>`;
s+=`<text x="${x+8}" y="${ey1(v.y)+15}" class="lb-l">1′≡2′</text>`;
s+=`<text x="${x+8}" y="${ey2(v.za)+(v.za>=v.zb?-6:14)}" class="lb-l" style="fill:${col.a}">1″</text><text x="${x+8}" y="${ey2(v.zb)+(v.zb>v.za?-6:14)}" class="lb-l" style="fill:${col.b}">2″</text>`;
}else{
s+=`<line x1="${x}" y1="${ey2(v.z)}" x2="${x}" y2="${ey1(Math.max(v.ya,v.yb))}" stroke="var(--ink2)" stroke-width="1" stroke-dasharray="2 3"/>`;
s+=`<circle cx="${x}" cy="${ey2(v.z)}" r="4.2" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`;
s+=`<circle cx="${x}" cy="${ey1(v.ya)}" r="3.6" fill="${col.a}"/><circle cx="${x}" cy="${ey1(v.yb)}" r="3.6" fill="${col.b}"/>`;
s+=`<text x="${x+8}" y="${ey2(v.z)-8}" class="lb-l">3″≡4″</text>`;
s+=`<text x="${x+8}" y="${ey1(v.ya)+(v.ya>=v.yb?14:-6)}" class="lb-l" style="fill:${col.a}">3′</text><text x="${x+8}" y="${ey1(v.yb)+(v.yb>v.ya?14:-6)}" class="lb-l" style="fill:${col.b}">4′</text>`;
}});
}
NAMES.forEach(n=>{const P=S.p[n],c=n<'C'?col.a:col.b;
[[1,ex(P[0]),ey1(P[1]),n+'′'],[2,ex(P[0]),ey2(P[2]),n+'″']].forEach(([pl,x,y,lab])=>{
s+=`<g class="lb-h" data-n="${n}" data-pl="${pl}"><circle cx="${x}" cy="${y}" r="20" fill="transparent"/><circle cx="${x}" cy="${y}" r="7.5" fill="var(--surf)" stroke="${c}" stroke-width="2.4"/><text x="${x+11}" y="${y-9}" class="lb-l" style="fill:${c}">${lab}</text></g>`;});});
return s+'</svg>';
}
function visInfo(r){
if(r.kind==='par')return null;
const{A,B,C,D}=S.p,o={};
const P=inter2([A[0],A[1]],[B[0]-A[0],B[1]-A[1]],[C[0],C[1]],[D[0]-C[0],D[1]-C[1]]);
if(P&&P[0]>=0&&P[0]<=100){const ta=(P[0]-A[0])/((B[0]-A[0])||1e-9),tb=(P[0]-C[0])/((D[0]-C[0])||1e-9);
const za=A[2]+(B[2]-A[2])*ta,zb=C[2]+(D[2]-C[2])*tb;o.p1={x:P[0],y:P[1],za,zb,vis:za>=zb?'a':'b'};}
const Q=inter2([A[0],A[2]],[B[0]-A[0],B[2]-A[2]],[C[0],C[2]],[D[0]-C[0],D[2]-C[2]]);
if(Q&&Q[0]>=0&&Q[0]<=100){const ta=(Q[0]-A[0])/((B[0]-A[0])||1e-9),tb=(Q[0]-C[0])/((D[0]-C[0])||1e-9);
const ya=A[1]+(B[1]-A[1])*ta,yb=C[1]+(D[1]-C[1])*tb;o.p2={x:Q[0],z:Q[1],ya,yb,vis:ya>=yb?'a':'b'};}
return o;
}
const VW=520,VH=520;
function proj(p){
const R=50-p[0],T=p[1]-38,U=p[2]-30;
const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cp=Math.cos(S.pit),sp=Math.sin(S.pit);
const R1=R*cy+T*sy,T1=-R*sy+T*cy;
const up=U*cp-T1*sp,dep=T1*cp+U*sp;
return{x:VW/2+R1*3.35,y:VH/2+40-up*3.35,d:dep};
}
function space(r){
const{A,B,C,D}=S.p,col={a:'var(--blue)',b:'var(--red)'};
const pt=p=>{const q=proj(p);return q.x.toFixed(1)+','+q.y.toFixed(1);};
let s=`<svg id="lbS" viewBox="0 0 ${VW} ${VH}" class="lb-svg" role="img" aria-label="Пространственная модель">`;
const poly=(pts,fill,st)=>`<polygon points="${pts.map(pt).join(' ')}" fill="${fill}" stroke="${st}" stroke-width="1"/>`;
s+=poly([[0,0,0],[100,0,0],[100,75,0],[0,75,0]],'rgba(194,65,12,.07)','rgba(194,65,12,.45)');
s+=poly([[0,0,0],[100,0,0],[100,0,75],[0,0,75]],'rgba(31,79,216,.07)','rgba(31,79,216,.45)');
const T=(p,tx,c)=>{const q=proj(p);return`<text x="${q.x+5}" y="${q.y-5}" class="lb-t" style="fill:${c}">${tx}</text>`;};
s+=T([100,75,0],'π₁','var(--red)')+T([100,0,75],'π₂','var(--blue)');
const ln=(p,q,c,w,d)=>{const a=proj(p),b=proj(q);return`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${c}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:''} stroke-linecap="round"/>`;};
NAMES.forEach(n=>{const P=S.p[n],c=n<'C'?col.a:col.b;
s+=ln(P,[P[0],P[1],0],c,1,'2 3')+ln(P,[P[0],0,P[2]],c,1,'2 3');});
s+=ln([A[0],A[1],0],[B[0],B[1],0],col.a,1.6,'')+ln([C[0],C[1],0],[D[0],D[1],0],col.b,1.6,'');
s+=ln([A[0],0,A[2]],[B[0],0,B[2]],col.a,1.6,'')+ln([C[0],0,C[2]],[D[0],0,D[2]],col.b,1.6,'');
const mid=(P,Q)=>proj(mul(add(P,Q),.5)).d;
const ord=mid(A,B)<mid(C,D)?[[A,B,col.a],[C,D,col.b]]:[[C,D,col.b],[A,B,col.a]];
ord.forEach(([P,Q,c])=>{s+=ln(P,Q,c,3.4,'');});
if(r.kind==='skew'){s+=ln(r.Pa,r.Pb,'var(--ink)',1.8,'5 4');const m=proj(mul(add(r.Pa,r.Pb),.5));s+=`<text x="${m.x+8}" y="${m.y}" class="lb-l">d = ${f1(r.dist)}</text>`;}
if(r.kind==='cross'){const q=proj(r.K);s+=`<circle cx="${q.x}" cy="${q.y}" r="14" fill="var(--green)" opacity=".22"/><circle cx="${q.x}" cy="${q.y}" r="6" fill="var(--green)"/><text x="${q.x+10}" y="${q.y-10}" class="lb-l" style="fill:var(--green)">K</text>`;}
NAMES.forEach(n=>{const q=proj(S.p[n]),c=n<'C'?col.a:col.b;
s+=`<circle cx="${q.x}" cy="${q.y}" r="4.6" fill="${c}"/><text x="${q.x+7}" y="${q.y-7}" class="lb-l" style="fill:${c}">${n}</text>`;});
return s+'</svg>';
}
function verdict(r){
const{A,B,C,D}=S.p;
const rows=[];
if(r.kind==='par'){
return{cls:'par',h:'Параллельны',b:`Направляющие векторы пропорциональны: AB = (${sub(B,A).join(', ')}), CD = (${sub(D,C).join(', ')}). У параллельных прямых <b>одноимённые проекции параллельны</b>: a′ ∥ c′ и a″ ∥ c″. Общей точки нет и быть не может.`,t:'Сравни: на эпюре обе пары проекций идут «в одну сторону». Проверь себя — в пространстве они никогда не встретятся.'};
}
const vis=visInfo(r);
if(r.kind==='cross'){
return{cls:'ok',h:'Пересекаются в точке K',b:`Точки пересечения проекций <b>K′ = a′∩c′</b> и <b>K″ = a″∩c″</b> лежат на одной линии связи, перпендикулярной оси x — значит это проекции одной и той же точки пространства.`,t:`K = (${r.K.map(f1).join(', ')}). Именно этот признак проверяют на РК: «точки пересечения одноимённых проекций лежат на одной линии связи».`};
}
const P=vis&&vis.p1,Q=vis&&vis.p2;
let t='';
if(P)t+=`На π₁ проекции пересеклись в точке 1′≡2′. Соответствующие точки на π₂ лежат на разной высоте (z: ${f1(P.za)} у a и ${f1(P.zb)} у c), значит на самом деле прямые в этом месте <b>разведены по высоте</b>; сверху виднее прямая ${P.vis==='a'?'a':'c'}. `;
if(Q)t+=`На π₂ проекции пересеклись в точке 3″≡4″, но глубины разные (y: ${f1(Q.ya)} у a и ${f1(Q.yb)} у c): спереди виднее прямая ${Q.vis==='a'?'a':'c'}.`;
return{cls:'no',h:'Скрещиваются',b:`Точки пересечения проекций P′ и P″ <b>не лежат на одной линии связи</b> (пунктирная линия между P′ и P″ не вертикальна). Значит, в пространстве прямые не имеют общей точки и не параллельны.`,t:t||'Проекции на одной из плоскостей могут не пересекаться в пределах чертежа, но общей точки у прямых нет.',d:`Расстояние между прямыми ≈ ${f1(r.dist)} (пунктир в пространстве — общий перпендикуляр).`};
}
function vhtml(v){return`<div class="lb-vh"><i></i>${v.h}</div><p>${v.b}</p>${v.t?`<p class="lb-vt">${v.t}</p>`:''}${v.d?`<p class="lb-vt">${v.d}</p>`:''}`;}
function html(){
const r=analyse(),v=verdict(r);
return`<div class="eyebrow">Лаборатория · 1</div>
  <h1 style="margin-bottom:8px">Пересекаются или скрещиваются?</h1>
  <p class="lead" style="margin-bottom:18px">Двигай любую точку на эпюре (кольца A′, A″ … D″). Смотри, что видно на чертеже, что происходит в пространстве и что говорит признак.</p>
  <div class="lb-pre">${Object.keys(PRE).map(k=>`<button class="chip${S.pre===k?' on':''}" data-pre="${k}">${PRE[k].t}</button>`).join('')}</div>
  <div class="lb-grid">
    <div class="lb-card"><div class="lb-cap">Эпюр <span>тяни кольца</span></div>${epure(r)}</div>
    <div class="lb-card"><div class="lb-cap">Пространство <span>вращай пальцем / мышью</span></div>${space(r)}</div>
  </div>
  <div class="lb-verdict ${v.cls}">${vhtml(v)}</div>
  <div class="box tip"><h4>Как считать глазами</h4><ol style="margin:0;padding-left:20px"><li>Найди точки, где одноимённые проекции прямых пересекаются: одна на π₁, другая на π₂.</li><li>Соедини их линией связи (она должна быть ⟂ оси x).</li><li>Совпали в одной точке — прямые пересекаются. Не совпали — скрещиваются, а «конкурирующие точки» покажут, какая прямая выше и ближе.</li></ol></div>`;
}
const inner=h=>h.replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
function render(root){root.innerHTML=html();bind(root);}
function bind(root){
root.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{S.pre=b.dataset.pre;S.p=JSON.parse(JSON.stringify(PRE[S.pre].p));render(root);});
const e=root.querySelector('#lbE');let drag=null;
const toU=ev=>{const r=e.getBoundingClientRect(),k=EW/r.width;return[(ev.clientX-r.left)*k,(ev.clientY-r.top)*k];};
e.addEventListener('pointerdown',ev=>{const h=ev.target.closest&&ev.target.closest('.lb-h');if(!h)return;drag={n:h.dataset.n,pl:+h.dataset.pl};e.setPointerCapture(ev.pointerId);ev.preventDefault();});
e.addEventListener('pointermove',ev=>{if(!drag)return;const[X,Y]=toU(ev),P=S.p[drag.n];
P[0]=clamp(Math.round((X0-X)/K),3,97);
if(drag.pl===1)P[1]=clamp(Math.round((Y-Y0)/K),0,65);else P[2]=clamp(Math.round((Y0-Y)/K),0,65);
S.pre='';partial(root);});
const end=()=>{drag=null;};e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);
const sp=root.querySelector('#lbS');let d=null;
sp.addEventListener('pointerdown',ev=>{d={x:ev.clientX,y:ev.clientY,yaw:S.yaw,pit:S.pit};sp.setPointerCapture(ev.pointerId);});
sp.addEventListener('pointermove',ev=>{if(!d)return;S.yaw=d.yaw+(ev.clientX-d.x)*.008;S.pit=clamp(d.pit+(ev.clientY-d.y)*.008,.05,1.5);sp.innerHTML=inner(space(analyse()));});
const end2=()=>{d=null;};sp.addEventListener('pointerup',end2);sp.addEventListener('pointercancel',end2);
}
function partial(root){
const r=analyse(),v=verdict(r);
root.querySelector('#lbE').innerHTML=inner(epure(r));
root.querySelector('#lbS').innerHTML=inner(space(r));
const vd=root.querySelector('.lb-verdict');vd.className='lb-verdict '+v.cls;vd.innerHTML=vhtml(v);
root.querySelectorAll('[data-pre]').forEach(b=>b.classList.toggle('on',b.dataset.pre===S.pre));
}
S.p=JSON.parse(JSON.stringify(PRE.cross.p));
window.LABS=window.LABS||[];
window.LABS.push({id:'lines',t:'Две прямые',n:1,render});
})();
(function(){
const EW=470,EH=620,X0=452,Y0=305,K=4.4;
const ex=x=>X0-x*K,ey1=y=>Y0+y*K,ey2=z=>Y0-z*K;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),f=v=>Math.round(v*10)/10,deg=r=>r*180/Math.PI;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>Math.hypot(a[0],a[1],a[2]);
const MODES=[['pl','Плоскость'],['pt','Точка в плоскости'],['ln','Прямая в плоскости'],['par','Параллельность']];
const S={src:'tr',mode:'pl',tr:{a:70,b:45,c:40},tri:{A:[45,8,15],B:[20,30,8],C:[15,6,32]},K:[40,14,22],P:[40,14],Q:[20,6],be:{a:50,b:32,c:28},yaw:.6,pit:.42,u:1.3,u3:1.2};
const EPS=1e-9;
let host=null;
function planeOf(tr){return{n:[1/tr.a,1/tr.b,1/tr.c],d:1};}
function alpha(){
if(S.src==='tr')return planeOf(S.tr);
const{A,B,C}=S.tri,n=crs(sub(B,A),sub(C,A));if(nrm(n)<1e-6)return null;return{n,d:dot(n,A)};}
function zAt(pl,x,y){return Math.abs(pl.n[2])<EPS?null:(pl.d-pl.n[0]*x-pl.n[1]*y)/pl.n[2];}
function clipLine(A,B,D,u0,u1,v0,v1){const c=[];
[u0,u1].forEach(u=>{if(Math.abs(B)>EPS){const v=(D-A*u)/B;if(v>=v0-1e-7&&v<=v1+1e-7)c.push([u,v]);}});
[v0,v1].forEach(v=>{if(Math.abs(A)>EPS){const u=(D-B*v)/A;if(u>=u0-1e-7&&u<=u1+1e-7)c.push([u,v]);}});
let best=null,bd=1e-6;for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const d=Math.hypot(c[i][0]-c[j][0],c[i][1]-c[j][1]);if(d>bd){bd=d;best=[c[i],c[j]];}}return best;}
const XR=[-4,102],YR=[0,70],ZR=[0,68];
function traces(pl){return{h:clipLine(pl.n[0],pl.n[1],pl.d,XR[0],XR[1],YR[0],YR[1]),f:clipLine(pl.n[0],pl.n[2],pl.d,XR[0],XR[1],ZR[0],ZR[1])};}
function kind(pl){const n=pl.n,m=Math.max(...n.map(Math.abs)),z=n.map(v=>Math.abs(v)<m*1e-6),nz=z.filter(Boolean).length;
if(nz===2)return!z[2]?'горизонтальная плоскость (‖ π₁)':!z[1]?'фронтальная плоскость (‖ π₂)':'профильная плоскость (‖ π₃)';
if(nz===1)return z[2]?'горизонтально-проецирующая (⟂ π₁)':z[1]?'фронтально-проецирующая (⟂ π₂)':'профильно-проецирующая (⟂ π₃)';
return'общего положения';}
const angTo=(n,k)=>deg(Math.acos(clamp(Math.abs(n[k])/nrm(n),0,1)));
function angles(pl){return{a1:angTo(pl.n,2),a2:angTo(pl.n,1),a3:angTo(pl.n,0)};}
const MONO="'IBM Plex Mono',ui-monospace,Menlo,monospace";
const ln=(x1,y1,x2,y2,st,w,d,op)=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${st}" stroke-width="${f(w)}"${d?` stroke-dasharray="${d}"`:''}${op!=null?` stroke-opacity="${op}"`:''} stroke-linecap="round"/>`;
const tx=(x,y,s,sz,fill,ex_)=>`<text x="${f(x)}" y="${f(y)}" font-family="${MONO}" font-size="${f(sz)}" font-weight="600" fill="${fill}"${ex_?' '+ex_:''}>${s}</text>`;
const dotc=(x,y,r,fill,st,w)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${st?` stroke="${st}" stroke-width="${f(w||1)}"`:''}/>`;
const CL={a:'var(--blue)',b:'var(--amber)',ok:'var(--green)',bad:'var(--red)'};
function handleList(){const H=[];
if(S.src==='tr'){H.push({id:'ax',x:ex(S.tr.a),y:Y0},{id:'ay',x:X0,y:ey1(S.tr.b)},{id:'az',x:X0,y:ey2(S.tr.c)});}
else['A','B','C'].forEach(n=>{const p=S.tri[n];H.push({id:n+'1',x:ex(p[0]),y:ey1(p[1])},{id:n+'2',x:ex(p[0]),y:ey2(p[2])});});
if(S.mode==='pt')H.push({id:'K1',x:ex(S.K[0]),y:ey1(S.K[1])},{id:'K2',x:ex(S.K[0]),y:ey2(S.K[2])});
if(S.mode==='ln')H.push({id:'P1',x:ex(S.P[0]),y:ey1(S.P[1])},{id:'Q1',x:ex(S.Q[0]),y:ey1(S.Q[1])});
if(S.mode==='par'){H.push({id:'bx',x:ex(S.be.a),y:Y0},{id:'by',x:X0,y:ey1(S.be.b)},{id:'bz',x:X0,y:ey2(S.be.c)});}
return H;}
function setHandle(id,X,Y){
const xx=clamp(Math.round((X0-X)/K),1,100),yy=clamp(Math.round((Y-Y0)/K),0,68),zz=clamp(Math.round((Y0-Y)/K),0,64);
if(id==='ax')S.tr.a=clamp(xx,20,100);else if(id==='ay')S.tr.b=clamp(yy,10,65);else if(id==='az')S.tr.c=clamp(zz,10,62);
else if(id==='bx')S.be.a=clamp(xx,12,100);else if(id==='by')S.be.b=clamp(yy,8,65);else if(id==='bz')S.be.c=clamp(zz,8,62);
else if(id==='K1'){S.K[0]=xx;S.K[1]=yy;}else if(id==='K2'){S.K[0]=xx;S.K[2]=zz;}
else if(id==='P1'){S.P=[xx,yy];}else if(id==='Q1'){S.Q=[xx,yy];}
else{const p=S.tri[id[0]];if(id[1]==='1'){p[0]=xx;p[1]=yy;}else{p[0]=xx;p[2]=zz;}}}
function traceSVG(pl,col,lab,u,w){if(!pl)return'';const t=traces(pl);let o='';
if(t.h){const[p,q]=t.h;o+=ln(ex(p[0]),ey1(p[1]),ex(q[0]),ey1(q[1]),col,w*u);const m=p[1]>q[1]?p:q;o+=tx(ex(m[0])-7*u,ey1(m[1])-8*u,'h'+lab,13*u,col,'text-anchor="end"');}
if(t.f){const[p,q]=t.f;o+=ln(ex(p[0]),ey2(p[1]),ex(q[0]),ey2(q[1]),col,w*u);const m=p[1]>q[1]?p:q;o+=tx(ex(m[0])-7*u,ey2(m[1])+16*u,'f'+lab,13*u,col,'text-anchor="end"');}
return o;}
function pt2(x,y,z,n,col,u,opt){opt=opt||{};
let o=ln(ex(x),ey2(z),ex(x),ey1(y),'var(--line2)',1*u,`${3*u} ${4*u}`);
o+=dotc(ex(x),ey1(y),4.5*u,col,'var(--surf)',1.3*u)+dotc(ex(x),ey2(z),4.5*u,col,'var(--surf)',1.3*u);
o+=tx(ex(x)+8*u,ey1(y)+15*u,n+'′',12.5*u,col)+tx(ex(x)+8*u,ey2(z)-8*u,n+'″',12.5*u,col);return o;}
function epure(){
const u=S.u,pl=alpha();let s='';
s+=`<rect x="0" y="0" width="${EW}" height="${Y0}" fill="var(--surf2)"/>`;
s+=tx(10,20*u,'π₂',12*u,'var(--mut)')+tx(10,EH-10,'π₁',12*u,'var(--mut)');
s+=ln(0,Y0,EW,Y0,'var(--ink)',1.6*u)+tx(12,Y0-8,'x',13*u,'var(--ink)')+ln(X0,6,X0,EH-6,'var(--line2)',1*u);
for(let v=20;v<=100;v+=20)s+=tx(ex(v)-7*u,Y0+14*u,v,9.5*u,'var(--mut2)');
if(!pl){return s+tx(20,Y0-40,'Точки A, B, C на одной прямой —',14*u,'var(--red)')+tx(20,Y0-22,'плоскость не определена',14*u,'var(--red)');}
if(S.src==='tri'){const{A,B,C}=S.tri,Q=[A,B,C];
[[1,p=>[ex(p[0]),ey1(p[1])]],[2,p=>[ex(p[0]),ey2(p[2])]]].forEach(([k,g])=>{s+=`<polygon points="${Q.map(p=>g(p).map(f).join(',')).join(' ')}" fill="${CL.a}" fill-opacity=".10" stroke="${CL.a}" stroke-width="${f(2*u)}" stroke-linejoin="round"/>`;});
Q.forEach((p,i)=>{s+=pt2(p[0],p[1],p[2],'ABC'[i],CL.a,u);});}
else{const t=S.tr;s+=tx(ex(t.a)-4*u,Y0-8*u,'αₓ',12*u,CL.a)+tx(X0-10*u,ey1(t.b)+4*u,'α_y',12*u,CL.a,'text-anchor="end"')+tx(X0-10*u,ey2(t.c)+4*u,'α_z',12*u,CL.a,'text-anchor="end"');}
s+=traceSVG(pl,CL.a,'α',u,2.6);
const tr=traces(pl);
if(S.mode==='pt'){const k=S.K,z0=zAt(pl,k[0],k[1]),dist=Math.abs(dot(pl.n,k)-pl.d)/nrm(pl.n),on=dist<.55;
if(Math.abs(pl.n[0])>EPS&&Math.abs(pl.n[2])>EPS){const x2=k[0]+k[1]*pl.n[1]/pl.n[0],zh=(pl.d-pl.n[0]*x2)/pl.n[2];
s+=ln(ex(k[0]),ey1(k[1]),ex(x2),Y0,CL.b,1.6*u,`${6*u} ${4*u}`)+dotc(ex(x2),Y0,4*u,CL.b)+tx(ex(x2)+6*u,Y0+15*u,'1′',11.5*u,CL.b);
if(zh>=-2&&zh<=ZR[1]+4){s+=ln(ex(x2),Y0,ex(x2),ey2(zh),CL.b,1.2*u,`${3*u} ${3*u}`)+ln(0,ey2(zh),EW,ey2(zh),CL.b,1.6*u,`${6*u} ${4*u}`)+dotc(ex(x2),ey2(zh),4*u,CL.b)+tx(ex(x2)+6*u,ey2(zh)-7*u,'1″',11.5*u,CL.b);}}
const c=on?CL.ok:CL.bad;s+=pt2(k[0],k[1],k[2],'K',c,u)+dotc(ex(k[0]),ey2(k[2]),11*u,'none',c,1.6*u);}
if(S.mode==='ln'){const P=S.P,Q=S.Q,pz=zAt(pl,P[0],P[1]),qz=zAt(pl,Q[0],Q[1]);
if(pz==null||qz==null)s+=tx(14,Y0+36*u,'плоскость ⟂ π₁: точки задаются только на следе',12*u,'var(--red)');
else{const pp=[P[0],P[1],pz],qq=[Q[0],Q[1],qz],d=sub(qq,pp);
const at=(key,val)=>{if(Math.abs(d[key])<1e-9)return null;const t=(val-pp[key])/d[key];return[pp[0]+d[0]*t,pp[1]+d[1]*t,pp[2]+d[2]*t];};
const Hh=at(2,0),Ff=at(1,0);
const far=[pp,qq].concat(Hh?[Hh]:[],Ff?[Ff]:[]);const tt=far.map(p=>d.some(v=>v)?dot(sub(p,pp),d)/dot(d,d):0),t0=Math.min(...tt)-.0,t1=Math.max(...tt);
const E=t=>[pp[0]+d[0]*t,pp[1]+d[1]*t,pp[2]+d[2]*t],e0=E(t0-.02),e1=E(t1+.02);
s+=ln(ex(e0[0]),ey1(e0[1]),ex(e1[0]),ey1(e1[1]),CL.b,1.4*u,`${6*u} ${4*u}`)+ln(ex(e0[0]),ey2(e0[2]),ex(e1[0]),ey2(e1[2]),CL.b,1.4*u,`${6*u} ${4*u}`);
s+=ln(ex(pp[0]),ey1(pp[1]),ex(qq[0]),ey1(qq[1]),CL.b,2.8*u)+ln(ex(pp[0]),ey2(pp[2]),ex(qq[0]),ey2(qq[2]),CL.b,2.8*u);
s+=pt2(pp[0],pp[1],pp[2],'P',CL.b,u)+pt2(qq[0],qq[1],qq[2],'Q',CL.b,u);
if(Hh){s+=ln(ex(Hh[0]),Y0,ex(Hh[0]),ey1(Hh[1]),CL.ok,1.2*u,`${3*u} ${3*u}`)+dotc(ex(Hh[0]),ey1(Hh[1]),5.5*u,CL.ok,'var(--surf)',1.2*u)+dotc(ex(Hh[0]),Y0,3.4*u,CL.ok)+tx(ex(Hh[0])+8*u,ey1(Hh[1])+15*u,'H′ ∈ hα',12*u,CL.ok);}
if(Ff){s+=ln(ex(Ff[0]),Y0,ex(Ff[0]),ey2(Ff[2]),CL.ok,1.2*u,`${3*u} ${3*u}`)+dotc(ex(Ff[0]),ey2(Ff[2]),5.5*u,CL.ok,'var(--surf)',1.2*u)+dotc(ex(Ff[0]),Y0,3.4*u,CL.ok)+tx(ex(Ff[0])+8*u,ey2(Ff[2])-8*u,'F″ ∈ fα',12*u,CL.ok);}}}
if(S.mode==='par'){const pb=planeOf(S.be);s+=traceSVG(pb,CL.b,'β',u,2.6);
const t=S.be;s+=tx(ex(t.a)-4*u,Y0+28*u,'βₓ',11.5*u,CL.b);}
handleList().forEach(h=>{const bl=h.id[0]==='b'&&h.id.length===2,k=h.id[0]==='K'||h.id[0]==='P'||h.id[0]==='Q';s+=`<g><circle cx="${f(h.x)}" cy="${f(h.y)}" r="${f(9*u)}" fill="${bl?CL.b:(k?'var(--surf)':CL.a)}" fill-opacity="${k?1:.18}" stroke="${bl?CL.b:CL.a}" stroke-width="${f(1.8*u)}" stroke-dasharray="${k?'':f(3*u)+' '+f(2*u)}"/></g>`;});
return s;}
const VW=520,VH=500,C3=[45,20,22];
function camT(){const cp=Math.cos(S.pit),sp=Math.sin(S.pit),cy=Math.cos(S.yaw),sy=Math.sin(S.yaw);return{t:[sy*cp,cy*cp,sp],r:[-cy,sy,0],u:[-sp*sy,-sp*cy,cp]};}
function space(){
const cm=camT(),u=S.u3,sc=3.6;const pj=p=>{const d=sub(p,C3);return{x:VW/2+sc*dot(d,cm.r),y:VH/2+10-sc*dot(d,cm.u),z:dot(d,cm.t)};};
const L=(p,q,st,w,dd,op)=>{const a=pj(p),b=pj(q);return ln(a.x,a.y,b.x,b.y,st,w*u,dd,op);};
const pl=alpha();let s='';
const box=[-10,105,-5,70,-5,68];
const poly=(pts,fill,st,w,op)=>`<polygon points="${pts.map(p=>{const a=pj(p);return f(a.x)+','+f(a.y);}).join(' ')}" fill="${fill}" fill-opacity="${op}" stroke="${st}" stroke-width="${f(w*u)}" stroke-linejoin="round"/>`;
s+=poly([[0,0,0],[105,0,0],[105,70,0],[0,70,0]],'rgb(194,65,12)','rgba(194,65,12,.5)',1,.07)+poly([[0,0,0],[105,0,0],[105,0,68],[0,0,68]],'rgb(31,79,216)','rgba(31,79,216,.5)',1,.07);
s+=L([0,0,0],[110,0,0],'var(--ink)',1.5)+L([0,0,0],[0,75,0],'var(--ink)',1.5)+L([0,0,0],[0,0,72],'var(--ink)',1.5);
[['x',[112,0,0]],['y',[0,78,0]],['z',[0,0,75]]].forEach(([n,p])=>{const a=pj(p);s+=tx(a.x-4*u,a.y+5*u,n,14*u,'var(--ink)','font-style="italic"');});
const pg=(pl,col)=>{if(!pl)return'';const n=pl.n,pts=[],C=[[0,0],[1,0],[1,1],[0,1]];
const lo=[0,0,0],hi=[105,70,68],E=[];
for(const ax of[0,1,2]){const o=[0,1,2].filter(i=>i!==ax);for(const a of[lo[o[0]],hi[o[0]]])for(const b of[lo[o[1]],hi[o[1]]]){
if(Math.abs(n[ax])<EPS)continue;const v=(pl.d-n[o[0]]*a-n[o[1]]*b)/n[ax];if(v>=lo[ax]-1e-7&&v<=hi[ax]+1e-7){const p=[0,0,0];p[ax]=v;p[o[0]]=a;p[o[1]]=b;if(!pts.some(q=>Math.hypot(...sub(p,q))<1e-6))pts.push(p);}}}
if(pts.length<3)return'';const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length,a[2]+p[2]/pts.length],[0,0,0]);
const e1=sub(pts[0],c),nn=n,e2=crs(nn,e1);pts.sort((p,q)=>Math.atan2(dot(sub(p,c),e2),dot(sub(p,c),e1))-Math.atan2(dot(sub(q,c),e2),dot(sub(q,c),e1)));
return poly(pts,col==='a'?'rgb(35,64,200)':'rgb(161,90,5)',col==='a'?CL.a:CL.b,1.3,.16);};
if(pl){s+=pg(pl,'a');const t=traces({n:pl.n,d:pl.d});
if(t.h)s+=L([t.h[0][0],t.h[0][1],0],[t.h[1][0],t.h[1][1],0],CL.a,3.2);if(t.f)s+=L([t.f[0][0],0,t.f[0][1]],[t.f[1][0],0,t.f[1][1]],CL.a,3.2);}
if(S.mode==='par'){const pb=planeOf(S.be);s+=pg(pb,'b');const t=traces(pb);if(t.h)s+=L([t.h[0][0],t.h[0][1],0],[t.h[1][0],t.h[1][1],0],CL.b,3.2);if(t.f)s+=L([t.f[0][0],0,t.f[0][1]],[t.f[1][0],0,t.f[1][1]],CL.b,3.2);}
const mk=(p,n,col)=>{const a=pj(p);return L(p,[p[0],p[1],0],col,1,'3 3',.6)+dotc(a.x,a.y,4.6*u,col,'var(--surf)',1.2*u)+tx(a.x+7*u,a.y-7*u,n,13*u,col);};
if(pl&&S.src==='tri'){const{A,B,C}=S.tri;s+=poly([A,B,C],'rgb(35,64,200)',CL.a,2,.3)+mk(A,'A',CL.a)+mk(B,'B',CL.a)+mk(C,'C',CL.a);}
if(pl&&S.mode==='pt'){const k=S.K,on=Math.abs(dot(pl.n,k)-pl.d)/nrm(pl.n)<.55,z0=zAt(pl,k[0],k[1]);s+=mk(k,'K',on?CL.ok:CL.bad);if(z0!=null&&!on){s+=L(k,[k[0],k[1],z0],CL.bad,1.3,'4 3');}}
if(pl&&S.mode==='ln'){const pz=zAt(pl,S.P[0],S.P[1]),qz=zAt(pl,S.Q[0],S.Q[1]);if(pz!=null&&qz!=null){const p=[S.P[0],S.P[1],pz],q=[S.Q[0],S.Q[1],qz];s+=L(p,q,CL.b,3.4)+mk(p,'P',CL.b)+mk(q,'Q',CL.b);}}
return s;}
function verdict(){
const pl=alpha();if(!pl)return`<div class="lb-verdict no"><div class="lb-vh"><i></i>Точки лежат на одной прямой</div><p>Через три точки одной прямой можно провести бесконечно много плоскостей — сдвинь одну из точек.</p></div>`;
const an=angles(pl),a=S.src==='tr'?S.tr:null;let h='',cls='par';
const head=`<b>Плоскость ${kind(pl)}.</b> Углы с π₁, π₂, π₃: ${f(an.a1)}°, ${f(an.a2)}°, ${f(an.a3)}°.`;
if(S.mode==='pl'){
h=`<div class="lb-vh"><i></i>Плоскость α${a?`: отрезки на осях a = ${a.a}, b = ${a.b}, c = ${a.c}`:' по треугольнику ABC'}</div><p>${head}</p>
    <p>Следы — линии пересечения α с плоскостями проекций: <b>hα</b> (на π₁) и <b>fα</b> (на π₂). Оба следа сходятся в одной точке оси x — <b>αₓ</b>${a?`, её координата x = ${a.a}`:''}. ${S.src==='tr'?'Тяни αₓ, α_y, α_z — следы идут по ним.':'Тяни вершины треугольника — следы плоскости пересчитываются.'}</p>`;
}else if(S.mode==='pt'){const k=S.K,dist=Math.abs(dot(pl.n,k)-pl.d)/nrm(pl.n),on=dist<.55,z0=zAt(pl,k[0],k[1]);cls=on?'ok':'no';
h=`<div class="lb-vh"><i></i>${on?'K лежит в плоскости α':'K не лежит в плоскости α'}</div>
    <p>Проверка: через K′ проведена <b>горизонталь плоскости</b> (оранжевая): на π₁ она параллельна следу hα, на π₂ — параллельна оси x. Дошли до оси в точке 1′, поднялись по линии связи на fα — получили 1″, провели горизонталь. ${z0==null?'':on?`K″ лежит на ней (z = ${k[2]}) — точка принадлежит плоскости.`:`K″ должна лежать на высоте z = ${f(z0)}, а у тебя z = ${k[2]} — ${k[2]>z0?'точка выше плоскости':'точка ниже плоскости'} (расстояние ≈ ${f(dist)}).`}</p>
    <div class="lp-row"><button class="btn sm pri" data-lp="snap">Поставить K в плоскость</button><button class="btn sm" data-lp="off">Сдвинуть из плоскости</button></div>`;
}else if(S.mode==='ln'){cls='ok';
h=`<div class="lb-vh"><i></i>Прямая PQ лежит в плоскости α</div>
    <p>Точки P и Q заданы на π₁ (P′, Q′), а их фронтальные проекции найдены <b>из условия принадлежности плоскости</b> — поэтому прямая всегда в плоскости. Проверка: следы прямой <b>H</b> (на π₁) и <b>F</b> (на π₂) обязаны лежать на следах плоскости hα и fα. Продли прямую до следов — зелёные точки сядут на них.</p>`;
}else{const pb=planeOf(S.be),c=crs(pl.n,pb.n),sn=nrm(c)/(nrm(pl.n)*nrm(pb.n)),ang=deg(Math.asin(clamp(sn,0,1))),par=ang<.35;
const tang=(n1,n2,i,j)=>deg(Math.asin(clamp(Math.abs(n1[i]*n2[j]-n1[j]*n2[i])/(Math.hypot(n1[i],n1[j])*Math.hypot(n2[i],n2[j])||1),0,1)));
const ah=tang(pl.n,pb.n,0,1),af=tang(pl.n,pb.n,0,2);cls=par?'ok':'no';
h=`<div class="lb-vh"><i></i>${par?'α ∥ β':'α и β не параллельны'}</div>
    <p>Признак: две плоскости параллельны, если их одноимённые следы параллельны: hα ∥ hβ и fα ∥ fβ. Угол между hα и hβ: <b>${f(ah)}°</b> ${ah<.35?'✓':'✗'}; между fα и fβ: <b>${f(af)}°</b> ${af<.35?'✓':'✗'}. Угол между плоскостями ≈ ${f(ang)}°.</p>
    <div class="lp-row"><button class="btn sm pri" data-lp="mkpar">Сделать β ∥ α</button><button class="btn sm" data-lp="brk">Сломать</button></div>`;}
return`<div class="lb-verdict ${cls}">${h}</div>`;}
function fit(){const a=host.querySelector('#lpE'),b=host.querySelector('#lpS');if(!a)return;const wa=a.getBoundingClientRect().width,wb=b.getBoundingClientRect().width;S.u=wa>60?clamp(EW/wa,.9,3):1.4;S.u3=wb>60?clamp(VW/wb,.9,3):1.2;}
function redraw(){host.querySelector('#lpE').innerHTML=epure();host.querySelector('#lpS').innerHTML=space();}
function upd(){redraw();host.querySelector('#lpV').innerHTML=verdict();}
function html(){return`<div class="eyebrow">Лаборатория · 5</div>
  <h1 style="margin-bottom:8px">Плоскость на эпюре</h1>
  <p class="lead" style="margin-bottom:16px">Задай плоскость следами или треугольником, потом проверь классические утверждения: принадлежность точки, принадлежность прямой, параллельность плоскостей. Тяни кольца на эпюре.</p>
  <div class="lb-pre lp-tabs">${MODES.map(m=>`<button class="chip${S.mode===m[0]?' on':''}" data-lpm="${m[0]}">${m[1]}</button>`).join('')}</div>
  <div class="lb-pre lp-src"><span class="lp-lab">Плоскость α задана:</span><button class="chip${S.src==='tr'?' on':''}" data-lps="tr">следами</button><button class="chip${S.src==='tri'?' on':''}" data-lps="tri">треугольником ABC</button></div>
  <div class="lb-grid lp-grid"><div class="lb-card"><div class="lb-cap">Эпюр <span>тяни кольца</span></div><svg id="lpE" viewBox="0 0 ${EW} ${EH}" class="lb-svg lp-ep" role="img" aria-label="Эпюр плоскости"></svg></div>
  <div class="lb-card"><div class="lb-cap">Пространство <span>вращай</span></div><svg id="lpS" viewBox="0 0 ${VW} ${VH}" class="lb-svg" role="img" aria-label="Плоскость в пространстве"></svg></div></div>
  <div id="lpV"></div>`;}
function bind(){
const E=host.querySelector('#lpE'),SP=host.querySelector('#lpS');
host.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||!host.contains(b))return;const d=b.dataset;
if(d.lpm){S.mode=d.lpm;render(host);}else if(d.lps){S.src=d.lps;render(host);}
else if(d.lp){const pl=alpha();if(d.lp==='snap'&&pl){let z=zAt(pl,S.K[0],S.K[1]);for(let i=0;z!=null&&(z<0||z>64)&&i<8;i++){S.K[0]=Math.round(S.K[0]*.7);S.K[1]=Math.round(S.K[1]*.7);z=zAt(pl,S.K[0],S.K[1]);}if(z!=null)S.K[2]=clamp(z,0,64);}
if(d.lp==='off')S.K[2]=clamp(S.K[2]+(S.K[2]>30?-14:14),0,64);
if(d.lp==='mkpar'&&pl){const k=.72;if(S.src==='tr')S.be={a:S.tr.a*k,b:S.tr.b*k,c:S.tr.c*k};else{const n=pl.n;const dd=pl.d*k;const t=[dd/n[0],dd/n[1],dd/n[2]];S.be={a:clamp(t[0],12,100),b:clamp(t[1],8,65),c:clamp(t[2],8,62)};}}
if(d.lp==='brk')S.be.b=clamp(S.be.b+(S.be.b>35?-10:10),8,65);upd();}});
const toU=ev=>{const r=E.getBoundingClientRect();return[(ev.clientX-r.left)*EW/r.width,(ev.clientY-r.top)*EH/r.height];};
const pick=(X,Y,touch)=>{const R=(touch?32:18)*S.u;let b=null,bd=R*R;handleList().forEach(h=>{const d=(h.x-X)**2+(h.y-Y)**2;if(d<bd){bd=d;b=h.id;}});return b;};
E.addEventListener('touchstart',ev=>{const t=ev.touches[0];if(!t||ev.touches.length>1)return;const[X,Y]=toU(t);if(pick(X,Y,true))ev.preventDefault();},{passive:false});
let drag=null;
E.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse'&&ev.button!==0)return;const[X,Y]=toU(ev),h=pick(X,Y,ev.pointerType!=='mouse');if(!h)return;drag=h;E.setPointerCapture(ev.pointerId);ev.preventDefault();});
E.addEventListener('pointermove',ev=>{if(!drag)return;const[X,Y]=toU(ev);setHandle(drag,X,Y);upd();});
const end=()=>{drag=null;};E.addEventListener('pointerup',end);E.addEventListener('pointercancel',end);
let d3=null;SP.addEventListener('pointerdown',ev=>{d3={x:ev.clientX,y:ev.clientY,yaw:S.yaw,pit:S.pit};SP.setPointerCapture(ev.pointerId);});
SP.addEventListener('pointermove',ev=>{if(!d3)return;S.yaw=d3.yaw+(ev.clientX-d3.x)*.008;S.pit=clamp(d3.pit+(ev.clientY-d3.y)*.008,-1.4,1.4);SP.innerHTML=space();});
const e3=()=>{d3=null;};SP.addEventListener('pointerup',e3);SP.addEventListener('pointercancel',e3);
if(window.ResizeObserver){const ro=new ResizeObserver(()=>{const a=S.u;fit();if(Math.abs(a-S.u)>.02)redraw();});ro.observe(E);}
}
function render(root){root.innerHTML='';host=document.createElement('div');root.appendChild(host);host.innerHTML=html();fit();bind();fit();upd();}
window.LABS=window.LABS||[];
window.LABS.push({id:'plane',t:'Плоскость',n:5,render});
})();
(function(){
const EW=520,EH=640,X0=470,Y0=320,K=4.2;
const ex=x=>X0-x*K,ey1=y=>Y0+y*K,ey2=z=>Y0-z*K;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),f=v=>Math.round(v*10)/10,deg=r=>r*180/Math.PI;
const S={mode:'h',A:[75,12,48],B:[28,52,14],p0:[ex(100),ey1(3)],p1:[ex(8),ey1(30)],step:5,u:1.3};
const MONO="'IBM Plex Mono',ui-monospace,Menlo,monospace";
const ln=(x1,y1,x2,y2,st,w,d,op)=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${st}" stroke-width="${f(w)}"${d?` stroke-dasharray="${d}"`:''}${op!=null?` stroke-opacity="${op}"`:''} stroke-linecap="round"/>`;
const tx=(x,y,s,sz,fill,e)=>`<text x="${f(x)}" y="${f(y)}" font-family="${MONO}" font-size="${f(sz)}" font-weight="600" fill="${fill}"${e?' '+e:''}>${s}</text>`;
const dc=(x,y,r,fill,st,w)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${st?` stroke="${st}" stroke-width="${f(w||1)}"`:''}/>`;
let host=null;
function axis(){
let ex_=S.p1[0]-S.p0[0],ey_=S.p1[1]-S.p0[1];const l=Math.hypot(ex_,ey_)||1;ex_/=l;ey_/=l;
let m=S.mode==='h'?[-ey_,ex_]:[ey_,-ex_];
if((S.mode==='h'&&m[1]<0)||(S.mode==='f'&&m[1]>0)){ex_=-ex_;ey_=-ey_;m=[-m[0],-m[1]];}
return{e:[ex_,ey_],m};}
const base=P=>S.mode==='h'?[ex(P[0]),ey1(P[1])]:[ex(P[0]),ey2(P[2])];
const lay=P=>S.mode==='h'?P[2]:P[1];
function newPt(P,ax){const b=base(P),d=(b[0]-S.p0[0])*ax.m[0]+(b[1]-S.p0[1])*ax.m[1],h=lay(P)*K;
const foot=[b[0]-ax.m[0]*d,b[1]-ax.m[1]*d],n=[b[0]-ax.m[0]*(d+h),b[1]-ax.m[1]*(d+h)];
const along=(b[0]-S.p0[0])*ax.e[0]+(b[1]-S.p0[1])*ax.e[1];
return{b,d:d/K,h:lay(P),foot,n,along:along/K};}
function calc(){const ax=axis(),a=newPt(S.A,ax),b=newPt(S.B,ax),dx=S.B[0]-S.A[0],dy=S.B[1]-S.A[1],dz=S.B[2]-S.A[2];
const L=Math.hypot(dx,dy,dz),L4=Math.hypot(a.along-b.along,a.h-b.h);
const pv=S.mode==='h'?[b.b[0]-a.b[0],b.b[1]-a.b[1]]:[b.b[0]-a.b[0],b.b[1]-a.b[1]],pl=Math.hypot(...pv)||1;
const par=deg(Math.asin(clamp(Math.abs(pv[0]*ax.e[1]-pv[1]*ax.e[0])/pl,0,1)));
const ang=deg(Math.atan2(Math.abs(a.h-b.h),Math.abs(a.along-b.along)));
const ok=par<1.5&&pl>8;
return{ax,a,b,L,L4,par,ang,ok,dd:b.d-a.d,dx,dy,dz};}
function align(){
const a=base(S.A),b=base(S.B);let vx=b[0]-a[0],vy=b[1]-a[1];const l=Math.hypot(vx,vy);if(l<6)return;vx/=l;vy/=l;
const m=S.mode==='h'?[-vy,vx]:[vy,-vx];let sg=1;if((S.mode==='h'&&m[1]<0)||(S.mode==='f'&&m[1]>0))sg=-1;const e=[vx*sg,vy*sg],mm=[m[0]*sg,m[1]*sg];
const off=16*K,mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],c=[mid[0]-mm[0]*(Math.max(0,0)+off),mid[1]-mm[1]*off];
const dA=(a[0]-c[0])*mm[0]+(a[1]-c[1])*mm[1],dB=(b[0]-c[0])*mm[0]+(b[1]-c[1])*mm[1];
S.p0=[c[0]-e[0]*150,c[1]-e[1]*150];S.p1=[c[0]+e[0]*150,c[1]+e[1]*150];}
function generic(){if(S.mode==='h'){S.p0=[ex(100),ey1(3)];S.p1=[ex(8),ey1(30)];}else{S.p0=[ex(100),ey2(3)];S.p1=[ex(8),ey2(30)];}}
const COL={a:'var(--blue)',n:'var(--red)',g:'var(--green)'};
function epure(){
const u=S.u,c=calc(),{ax,a,b}=c,st=S.step;let s='';
s+=`<rect x="0" y="0" width="${EW}" height="${Y0}" fill="var(--surf2)"/>`+tx(10,20*u,'π₂',12*u,'var(--mut)')+tx(10,EH-10,'π₁',12*u,'var(--mut)');
s+=ln(0,Y0,EW,Y0,'var(--ink)',1.6*u)+tx(12,Y0-8,'x',13*u,'var(--ink)');
for(let v=20;v<=100;v+=20)s+=tx(ex(v)-7*u,Y0+(S.mode==='h'?-7:14)*u,v,9.5*u,'var(--mut2)');
const pr=(P,k)=>k===1?[ex(P[0]),ey1(P[1])]:[ex(P[0]),ey2(P[2])];
[['A',S.A],['B',S.B]].forEach(([n,P])=>{s+=ln(ex(P[0]),ey2(P[2]),ex(P[0]),ey1(P[1]),'var(--line2)',1*u,`${3*u} ${4*u}`);});
const keep=S.mode==='h'?1:2,drop=3-keep;
const seg=(k,col,w,op)=>{const p=pr(S.A,k),q=pr(S.B,k);return ln(p[0],p[1],q[0],q[1],col,w*u,null,op);};
s+=seg(drop,'var(--mut2)',1.8,.8)+seg(keep,COL.a,2.8,1);
const e=ax.e,m=ax.m,P0=S.p0;
s+=ln(P0[0]-e[0]*900,P0[1]-e[1]*900,P0[0]+e[0]*900,P0[1]+e[1]*900,COL.g,2.2*u,`${9*u} ${4*u} ${2*u} ${4*u}`);
const lab=S.mode==='h'?'x₁₄':'x₂₄',tp=[P0[0]+e[0]*70,P0[1]+e[1]*70];
s+=tx(tp[0]-m[0]*(-18*u)-0,tp[1]-m[1]*(-18*u)+4*u,lab,14*u,COL.g,'font-style="italic"');
s+=tx(P0[0]-m[0]*34*u+e[0]*110,P0[1]-m[1]*34*u+e[1]*110,'π₄',12*u,COL.g);
[[S.A,a,'A'],[S.B,b,'B']].forEach(([P,N,nm],i)=>{
const show=st>=2;if(show){s+=ln(N.b[0],N.b[1],N.foot[0],N.foot[1],COL.a,1.3*u,`${5*u} ${3*u}`)+dc(N.foot[0],N.foot[1],3*u,COL.g);
s+=ln(N.foot[0],N.foot[1],N.n[0],N.n[1],COL.n,1.3*u,`${5*u} ${3*u}`,st>=3+i?1:.0);}
if(st>=3+i){s+=dc(N.n[0],N.n[1],5*u,COL.n,'var(--surf)',1.3*u)+tx(N.n[0]+8*u,N.n[1]-8*u,nm+'₄',13*u,COL.n);
const mx=(N.foot[0]+N.n[0])/2-m[0]*0,my=(N.foot[1]+N.n[1])/2;s+=tx(mx+(e[1]<0?-1:1)*9*u,my+4*u,S.mode==='h'?'z':'y',11.5*u,COL.n,'font-style="italic"');}});
if(st>=5){s+=ln(a.n[0],a.n[1],b.n[0],b.n[1],COL.n,3*u);
const mx=(a.n[0]+b.n[0])/2,my=(a.n[1]+b.n[1])/2,nx=-(b.n[1]-a.n[1]),ny=b.n[0]-a.n[0],nl=Math.hypot(nx,ny)||1;
s+=tx(mx+nx/nl*18*u-(nx<0?34*u:0),my+ny/nl*18*u+4*u,c.ok?'|AB|':'A₄B₄',12.5*u,COL.n,'font-weight="700"');}
[['A',S.A],['B',S.B]].forEach(([n,P])=>{[[1,'′'],[2,'″']].forEach(([k,mk])=>{const p=pr(P,k),o=k===keep?COL.a:'var(--mut)';s+=dc(p[0],p[1],4.6*u,o,'var(--surf)',1.2*u)+tx(p[0]+8*u,p[1]+(k===1?15:-8)*u,n+mk,12.5*u,o);});});
handles().forEach(h=>{const axh=h.id[0]==='p';s+=`<circle cx="${f(h.x)}" cy="${f(h.y)}" r="${f(9*u)}" fill="${axh?COL.g:COL.a}" fill-opacity=".16" stroke="${axh?COL.g:COL.a}" stroke-width="${f(1.8*u)}" stroke-dasharray="${f(3*u)} ${f(2*u)}"/>`;});
return s;}
function handles(){const H=[];[['A',S.A],['B',S.B]].forEach(([n,P])=>{H.push({id:n+'1',x:ex(P[0]),y:ey1(P[1])},{id:n+'2',x:ex(P[0]),y:ey2(P[2])});});
H.push({id:'p1',x:S.p1[0],y:S.p1[1]},{id:'p0',x:S.p0[0],y:S.p0[1]});return H;}
function setH(id,X,Y,g){
const xx=clamp(Math.round((X0-X)/K),1,110),yy=clamp(Math.round((Y-Y0)/K),0,70),zz=clamp(Math.round((Y0-Y)/K),0,70);
if(id==='p0'){const dx=X-g.ox-S.p0[0],dy=Y-g.oy-S.p0[1];S.p0=[S.p0[0]+dx,S.p0[1]+dy];S.p1=[S.p1[0]+dx,S.p1[1]+dy];}
else if(id==='p1'){let vx=X-S.p0[0],vy=Y-S.p0[1];const l=Math.hypot(vx,vy);if(l<40){const k=40/(l||1);vx=(vx||1)*k;vy*=k;}S.p1=[S.p0[0]+vx,S.p0[1]+vy];}
else{const P=S[id[0]];if(id[1]==='1'){P[0]=xx;P[1]=yy;}else{P[0]=xx;P[2]=zz;}}}
const STEPS=[
'Ось: проведи новую ось x₁₄ (x₂₄) — любую прямую на заменяемой части листа. Перпендикулярная ей плоскость π₄ станет новой плоскостью проекций.',
'Линии связи: из A′ и B′ (из A″ и B″) опусти перпендикуляры на новую ось.',
'Точка A: отложи от оси на линии связи расстояние, равное z (у π₂→π₄) — оно равно расстоянию от A″ до старой оси x. Так получили A₄.',
'Точка B: то же самое для B — получили B₄.',
'Соедини A₄ и B₄. Если ось параллельна проекции отрезка — A₄B₄ равен самому отрезку, а угол с осью — угол наклона.'];
function facts(){const c=calc(),h=S.mode==='h',nm=h?'π₂ → π₄ (π₄ ⟂ π₁)':'π₁ → π₄ (π₄ ⟂ π₂)',ax=h?'x₁₄':'x₂₄',keep=h?'A′B′':'A″B″',ang=h?'α':'β',ld=h?'z':'y';
const d=f(c.par);
return`<div class="lb-verdict ${c.ok?'ok':'par'}"><div class="lb-vh"><i></i>Замена ${nm}</div>
  <div class="lr-num"><div><b>|AB| = ${f(c.L)}</b><span>натуральная величина (из координат)</span></div><div><b>|A₄B₄| = ${f(c.L4)}</b><span>новая проекция${c.ok?' — равна |AB|':''}</span></div><div><b>${ang}₄ = ${f(c.ang)}°</b><span>угол A₄B₄ с осью ${ax}</span></div></div>
  <p>${c.ok?`<b>Ось ${ax} ‖ ${keep}</b> (угол ${d}°): отрезок стал параллелен π₄, поэтому A₄B₄ — это натуральная величина |AB| = ${f(c.L)}, а угол A₄B₄ с осью равен ${ang} ≈ ${f(c.ang)}° — углу наклона отрезка к ${h?'π₁':'π₂'}.`:`Ось ${ax} не параллельна ${keep} (угол ${d}°), поэтому A₄B₄ ≠ |AB|: пока это обычная проекция. Чтобы получить натуральную величину, поверни ось параллельно ${keep} — или нажми «Ось ∥ ${keep}».`}</p>
  <p class="lb-vt">Расстояние от ${h?'A′':'A″'} до оси: ${f(c.a.d)}, от ${h?'B′':'B″'}: ${f(c.b.d)} (разность ${f(c.dd)}${Math.abs(c.dd)<.5?' — отрезок ‖ оси':''}). Отложено ${ld}: ${f(c.a.h)} и ${f(c.b.h)} — столько же, сколько у ${h?'A″ и B″':'A′ и B′'} от оси x.</p></div>`;}
function html(){const h=S.mode==='h';
return`<div class="eyebrow">Лаборатория · 6</div>
  <h1 style="margin-bottom:8px">Замена плоскостей проекций</h1>
  <p class="lead" style="margin-bottom:16px">Вместо поворота отрезка меняем плоскость проекций: проводим новую ось и строим новые проекции точек. Поставь ось параллельно проекции отрезка — и A₄B₄ покажет его натуральную величину и угол наклона.</p>
  <div class="lb-pre lr-top"><button class="chip${h?' on':''}" data-lrm="h">π₂ → π₄ (ось x₁₄)</button><button class="chip${!h?' on':''}" data-lrm="f">π₁ → π₄ (ось x₂₄)</button></div>
  <div class="lr-grid"><div class="lb-card"><div class="lb-cap">Эпюр <span>тяни кольца и ось</span></div><svg id="lrE" viewBox="0 0 ${EW} ${EH}" class="lb-svg lr-ep" role="img" aria-label="Эпюр с заменой плоскости проекций"></svg></div>
  <div class="lr-side"><div class="lb-card lr-steps"><div class="lb-cap">Построение <span id="lrSn"></span></div><p id="lrSt"></p>
    <div class="lr-btns"><button class="btn sm" data-lrs="-1" aria-label="Шаг назад">← Назад</button><button class="btn sm pri" data-lrs="1">Дальше →</button><button class="btn sm" data-lrs="all">Всё</button></div>
    <div class="lr-btns"><button class="btn sm" data-lra="1">Ось ∥ ${h?'A′B′':'A″B″'}</button><button class="btn sm" data-lra="0">Произвольная ось</button></div></div>
  <div id="lrV"></div></div></div>`;}
function steps(){host.querySelector('#lrSn').textContent=`шаг ${Math.min(S.step,5)} из 5`;host.querySelector('#lrSt').textContent=STEPS[Math.min(S.step,5)-1];}
function fit(){const a=host.querySelector('#lrE');const w=a.getBoundingClientRect().width;S.u=w>60?clamp(EW/w,.9,3):1.4;}
function upd(){host.querySelector('#lrE').innerHTML=epure();host.querySelector('#lrV').innerHTML=facts();steps();}
function bind(){
const E=host.querySelector('#lrE');
host.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||!host.contains(b))return;const d=b.dataset;
if(d.lrm){S.mode=d.lrm;generic();S.step=5;render(host);}
else if(d.lrs){S.step=d.lrs==='all'?5:clamp(S.step+ +d.lrs,1,5);upd();}
else if(d.lra!=null){if(d.lra==='1')align();else generic();upd();}});
const toU=ev=>{const r=E.getBoundingClientRect();return[(ev.clientX-r.left)*EW/r.width,(ev.clientY-r.top)*EH/r.height];};
const pick=(X,Y,t)=>{const R=(t?32:18)*S.u;let best=null,bd=R*R;handles().forEach(h=>{const d=(h.x-X)**2+(h.y-Y)**2;if(d<bd){bd=d;best=h;}});return best;};
E.addEventListener('touchstart',ev=>{const t=ev.touches[0];if(!t||ev.touches.length>1)return;const[X,Y]=toU(t);if(pick(X,Y,true))ev.preventDefault();},{passive:false});
let drag=null;
E.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse'&&ev.button!==0)return;const[X,Y]=toU(ev),h=pick(X,Y,ev.pointerType!=='mouse');if(!h)return;drag={id:h.id,ox:X-h.x,oy:Y-h.y};E.setPointerCapture(ev.pointerId);ev.preventDefault();});
E.addEventListener('pointermove',ev=>{if(!drag)return;const[X,Y]=toU(ev);setH(drag.id,X,Y,drag);upd();});
const end=()=>{drag=null;};E.addEventListener('pointerup',end);E.addEventListener('pointercancel',end);
if(window.ResizeObserver){const ro=new ResizeObserver(()=>{const a=S.u;fit();if(Math.abs(a-S.u)>.02)upd();});ro.observe(E);}
}
function render(root){root.innerHTML='';host=document.createElement('div');root.appendChild(host);host.innerHTML=html();fit();bind();fit();upd();}
window.LABS=window.LABS||[];
window.LABS.push({id:'replace',t:'Замена плоскостей',n:6,render});
})();
window.HWCHECK=(function(){
const T=1.5,TD=1.5;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),len=a=>Math.sqrt(dot(a,a));
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dist=(a,b)=>len(sub(a,b));
const deg=r=>r*180/Math.PI,ang=(u,v)=>deg(Math.atan2(len(crs(u,v)),dot(u,v)));
const offLine=(p,a,b)=>len(crs(sub(p,a),sub(b,a)))/len(sub(b,a));
const plane=(a,b,c)=>{const n=crs(sub(b,a),sub(c,a)),l=len(n);return{a,n:n.map(v=>v/l)};};
const sdist=(p,P)=>dot(sub(p,P.a),P.n);
const f1=x=>String(Math.round(x*10)/10).replace('.',',').replace('-','−');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const V3={1:[[80,10,20],[0,30,30],[50,40,10],[30,50,50]],2:[[0,10,20],[80,30,30],[30,40,10],[50,50,50]],3:[[80,20,10],[0,30,30],[50,10,40],[30,50,50]],4:[[0,20,10],[80,30,30],[30,10,40],[50,50,50]],5:[[80,20,0],[0,30,30],[60,0,50],[40,50,35]],6:[[0,20,0],[80,30,30],[20,0,50],[40,50,35]],7:[[80,0,20],[0,30,30],[60,50,0],[40,35,50]],8:[[0,0,20],[80,30,30],[20,50,0],[40,35,50]],9:[[70,0,10],[0,10,0],[50,40,30],[40,20,50]],10:[[70,10,0],[0,0,10],[50,30,40],[40,50,20]],11:[[0,0,10],[70,10,0],[20,40,30],[30,20,50]],12:[[0,10,0],[70,0,10],[20,30,40],[30,50,20]],13:[[70,10,20],[0,15,10],[50,40,30],[30,20,50]],14:[[0,20,10],[70,10,15],[20,30,40],[40,50,20]],15:[[0,10,20],[70,15,10],[20,40,30],[40,20,50]],16:[[70,20,10],[0,10,15],[50,30,40],[30,50,20]],17:[[80,30,20],[0,10,10],[30,0,50],[40,40,30]],18:[[0,20,30],[80,10,10],[50,50,0],[40,30,40]],19:[[80,20,30],[0,10,10],[30,50,0],[40,30,40]],20:[[0,30,20],[80,10,10],[50,0,50],[40,40,30]],21:[[50,10,40],[0,30,30],[70,50,0],[20,60,60]],22:[[20,50,0],[70,40,20],[0,10,40],[50,70,50]],23:[[20,0,50],[70,20,40],[0,40,10],[50,50,70]],24:[[50,40,10],[0,30,30],[70,0,50],[20,60,60]],25:[[55,10,40],[0,20,40],[70,40,10],[20,50,70]],26:[[45,10,40],[0,35,30],[65,50,0],[25,60,60]],27:[[20,40,10],[65,30,35],[0,0,50],[40,60,60]],28:[[20,10,40],[65,35,30],[0,50,0],[40,60,60]],29:[[45,40,10],[0,30,35],[65,0,50],[25,60,60]],30:[[55,40,10],[0,40,20],[70,10,40],[20,70,50]]};
const ans3=G=>{const H=Math.abs(sdist(G.S,plane(G.A,G.B,G.C))),ab=sub(G.B,G.A),pr=p=>{const w=sub(p,G.A);return sub(w,ab.map(v=>v*dot(w,ab)/dot(ab,ab)));};
return{H,dih:ang(pr(G.C),pr(G.S)),phi:deg(Math.asin(Math.min(1,H/dist(G.S,G.A)))),SA:dist(G.S,G.A),AB:dist(G.A,G.B),BC:dist(G.B,G.C),CA:dist(G.C,G.A),
aA:ang(sub(G.B,G.A),sub(G.C,G.A)),aB:ang(sub(G.A,G.B),sub(G.C,G.B)),aC:ang(sub(G.A,G.C),sub(G.B,G.C))};};
const SPEC={
'2':{data:['A','B','C','E','F'],par:[['h','Высота пирамиды по условию',80,'мм']],pts:['S'],opt:['N'],
ex:()=>{const c=NGHW._HW.calc[2];return{A:c.A,B:c.B,C:c.C,E:c.E,F:c.Pf,S:c.S,N:c.T,h:c.Hh};},
check(G,P,M){const out=[],Pl=plane(G.A,G.B,G.C),S=M.S;
const dEF=offLine(S,G.E,G.F);out.push({ok:dEF<=T,t:'S лежит на прямой EF',v:'отклонение '+f1(dEF)+' мм',hint:'S′ должна быть на E′F′, S″ — на E″F″, и обе — на одной линии связи. Проверь шаг «S = EF ∩ β»: ℓ″ через 3″ и 4″, затем S″ = ℓ″ ∩ E″F″.'});
const h=Math.abs(sdist(S,Pl));out.push({ok:Math.abs(h-P.h)<=T,t:'Высота пирамиды = '+f1(P.h)+' мм',v:'у твоей S расстояние до ABC — '+f1(h)+' мм',
hint:M.N&&Math.abs(dist(M.N,G.A)-P.h)<=T?'Отрезок AN построен верно — ошибка дальше: плоскость β ∥ ABC через N (h′_β ∥ h′_α, h″_β ∥ x; f″_β ∥ f″_α, f′_β ∥ x) или точка S = ℓ ∩ EF (ℓ″ через 3″ и 4″).':h<P.h?'Высота меньше нужной. Чаще всего '+f1(P.h)+' мм отложили на проекции перпендикуляра, а не на его натуральной величине: сначала |AD| способом прямоугольного треугольника, потом '+f1(P.h)+' мм на гипотенузе и обратно на проекцию (шаг «Отрезок AN»).':'Высота больше нужной. Проверь отрезок AN: '+f1(P.h)+' мм откладывают на гипотенузе треугольника натуральной величины от A′ (A″), а не от D₀; и плоскость β ∥ ABC — через N (h_β ∥ h_α, f_β ∥ f_α).'});
if(M.N){const nA=crs(sub(G.B,G.A),sub(G.C,G.A)),a=ang(sub(M.N,G.A),nA),ap=Math.min(a,180-a),dn=dist(M.N,G.A);
out.push({ok:ap<=TD,t:'Промежуточный шаг: AN ⟂ плоскости ABC',v:'отклонение от перпендикуляра '+f1(ap)+'°',hint:'n′ ⟂ h′ и n″ ⟂ f″ — проекции перпендикуляра перпендикулярны горизонтали (на π₁) и фронтали (на π₂), а не сторонам треугольника.'});
out.push({ok:Math.abs(dn-P.h)<=T,t:'Промежуточный шаг: |AN| = '+f1(P.h)+' мм',v:'у тебя |AN| = '+f1(dn)+' мм',hint:'Длину откладывают на натуральной величине: гипотенуза A′D₀ (или A″D₀), а не проекция A′D′.'});}
if(out[0].ok&&out[1].ok&&sdist(S,Pl)*(M.N?sdist(M.N,Pl):1)<0)out.push({ok:true,t:'Это второе решение',v:'вершина по другую сторону основания',hint:''});
return out;}},
'2b':{data:['B','C','E','F'],par:[['h','Высота призмы по условию',70,'мм']],pts:['A','A₁'],
ex:()=>{const c=NGHW._HW.calc['2b'];return{B:c.B,C:c.C,E:c.E,F:c.Fp,A:c.A,'A₁':c.A1,h:c.Hh};},
check(G,P,M){const out=[],A=M.A,A1=M['A₁'];
const dEF=offLine(A,G.E,G.F);out.push({ok:dEF<=T,t:'A лежит на прямой EF',v:'отклонение '+f1(dEF)+' мм',hint:'A′ на E′F′, A″ на E″F″, на одной линии связи. Проверь шаг «A = EF ∩ μ»: ℓ″ через 1″ и 2″.'});
const ab=dist(A,G.B),ac=dist(A,G.C);out.push({ok:Math.abs(ab-ac)<=T,t:'AB = AC (основание равнобедренное)',v:'AB = '+f1(ab)+', AC = '+f1(ac)+' мм',hint:'A — в плоскости μ ⟂ BC через середину K: h′_μ ⟂ B′C′, f″_μ ⟂ B″C″. Частая ошибка — провести h′_μ перпендикулярно B″C″ (не на той проекции).'});
const nA=crs(sub(G.B,A),sub(G.C,A)),a=ang(sub(A1,A),nA),ap=Math.min(a,180-a);out.push({ok:ap<=TD,t:'Боковое ребро AA₁ ⟂ основанию',v:'отклонение '+f1(ap)+'°',hint:'n′ ⟂ h′_α, n″ ⟂ f″_α — горизонталь и фронталь плоскости основания ABC, а не его стороны.'});
const h=dist(A,A1);out.push({ok:Math.abs(h-P.h)<=T,t:'|AA₁| = '+f1(P.h)+' мм',v:'у тебя '+f1(h)+' мм',hint:'Высоту откладывают на натуральной величине вспомогательного отрезка AD (прямоугольный треугольник), а не на проекции.'});
return out;}},
'2c':{data:['A','K','E','F'],par:[],pts:['B','D','A₁'],
ex:()=>{const c=NGHW._HW.calc['2c'];return{A:c.A,K:c.K,E:c.E,F:c.Fp,B:c.B,D:c.D,'A₁':c.A1};},
check(G,P,M){const out=[],A=G.A,B=M.B,D=M.D,A1=M['A₁'],a=dist(A,B);
const dEF=offLine(B,G.E,G.F);out.push({ok:dEF<=T,t:'B лежит на прямой EF',v:'отклонение '+f1(dEF)+' мм',hint:'B = EF ∩ μ, μ ⟂ AK через A: h′_μ ⟂ A′K′, f″_μ ⟂ A″K″; посредник γ ⊃ EF.'});
const g=ang(sub(B,A),sub(G.K,A));out.push({ok:Math.abs(g-90)<=TD,t:'AB ⟂ AK (∠BAD = 90°)',v:'у тебя '+f1(g)+'°',hint:'Прямой угол между AB и AK на проекциях искажён — его обеспечивает плоскость μ ⟂ AK, а не «на глаз» на чертеже.'});
const dD=offLine(D,A,G.K);out.push({ok:dD<=T,t:'D лежит на прямой AK',v:'отклонение '+f1(dD)+' мм',hint:'D′ — на A′K′, D″ — на A″K″, на одной линии связи.'});
const ad=dist(A,D);out.push({ok:Math.abs(ad-a)<=T,t:'|AD| = |AB| (рёбра куба равны)',v:'|AB| = '+f1(a)+', |AD| = '+f1(ad)+' мм',hint:'Ребро a = |AB| — натуральная величина (прямоугольный треугольник); на AK его откладывают тоже по натуральной величине AK, а не по проекции.'});
const h=sub(A1,A),p1=Math.abs(90-ang(h,sub(B,A))),p2=Math.abs(90-ang(h,sub(D,A)));out.push({ok:p1<=TD&&p2<=TD,t:'AA₁ ⟂ грани ABCD',v:'отклонение '+f1(Math.max(p1,p2))+'°',hint:'n′ ⟂ h′, n″ ⟂ f″ — прямые уровня грани ABCD.'});
out.push({ok:Math.abs(len(h)-a)<=T,t:'|AA₁| = a',v:'|AA₁| = '+f1(len(h))+' мм, a = '+f1(a)+' мм',hint:'a откладывают на натуральной величине вспомогательного отрезка AM.'});
return out;}},
'3':{data:['A','B','C','S'],par:[],vars:V3,ans:ans3,vals:[['H','1) высота пирамиды','мм'],['dih','2) угол между гранью SAB и основанием','°'],['AB','3) истинный вид: сторона AB','мм'],['BC','3) истинный вид: сторона BC','мм'],['CA','3) истинный вид: сторона CA','мм'],['phi','4) угол ребра SA с основанием','°']],
ex:()=>{const c=NGHW._HW.calc[3];return{A:c.A,B:c.B,C:c.C,S:c.Sv,H:c.H,dih:c.dih,AB:c.AB,BC:c.BC,CA:c.CA,phi:c.phi};},
check(G,P,M){const out=[],{H,dih,phi}=ans3(G);
const one=(k,val,tol,t,hint,alt)=>{if(M[k]==null)return;const d=Math.abs(M[k]-val),ok=d<=tol,sup=alt!=null&&Math.abs(M[k]-alt)<=tol;
out.push({ok,t,v:ok?'в пределах '+f1(tol)+(k==='dih'||k==='phi'?'°':' мм'):sup?'это смежный угол (180° − искомый)':'отличается больше чем на '+f1(tol)+(k==='dih'||k==='phi'?'°':' мм'),hint:sup?'Двугранный угол при ребре AB — между полуплоскостями граней SAB и ABC: на π₅ это угол между отрезками A₅C₅ и A₅S₅, а не его дополнение до 180°.':hint});};
one('H',H,T,'1) Высота пирамиды','Ось x₁₄ ⟂ горизонтали основания (A′D′), на π₄ откладываются z точек; высота — перпендикуляр из S₄ на прямую A₄B₄C₄.');
one('dih',dih,TD,'2) Угол SAB — ABC','Две замены: x₁₄ ∥ A′B′ (ребро — в натуральную величину), затем x₄₅ ⟂ A₄B₄ (ребро — в точку). На π₅ откладывают расстояния от оси x₁₄ до горизонтальных проекций.',180-dih);
[['AB',G.A,G.B],['BC',G.B,G.C],['CA',G.C,G.A]].forEach(([k,a,b])=>one(k,dist(a,b),T,'3) Истинный вид: '+k,'Радиус вращения — гипотенуза: катет O′P′ и Δz точки над осью вращения; после поворота точка — на следе плоскости вращения ⟂ h′.'));
one('phi',phi,TD,'4) Угол SA с основанием','φ = 90° − ψ, где ψ — угол между SA и перпендикуляром n к основанию; плоскость (SA, n) поворачивают вокруг её горизонтали до ∥ π₁.');
return out;}}
};
const has=id=>!!SPEC[id];
const KEY=id=>'nch2_hwchk_'+id;
const load=id=>{try{return JSON.parse(localStorage.getItem(KEY(id))||'null')||{};}catch(e){return{};}};
const save=(id,o)=>{try{localStorage.setItem(KEY(id),JSON.stringify(o));}catch(e){}};
const inp=(name,val,lab)=>`<input class="hc-in" inputmode="decimal" autocomplete="off" data-k="${esc(name)}" aria-label="${esc(lab)}" value="${val==null?'':esc(String(val).replace('.',','))}">`;
const row=(nm,kind,o)=>`<div class="hc-row"><b class="hc-n">${esc(nm)}</b>${['x','y','z'].map((c,i)=>inp(kind+':'+nm+':'+i,o[kind+':'+nm+':'+i],nm+', '+c+', мм')).join('')}</div>`;
const KV=id=>'nch2_hwvar_'+id;
const loadVar=id=>{try{return+localStorage.getItem(KV(id))||0;}catch(e){return 0;}};
const gOf=(S,n)=>{const G={};S.data.forEach((nm,j)=>{G[nm]=S.vars[n][j];});return G;};
function ansHTML(S,n){const R=S.ans(gOf(S,n)),d=v=>f1(v)+'°';
return`<div class="hc-ah">Ответы варианта ${n}</div><div class="hc-ag">
   <div><small>1) Высота пирамиды</small><b>H = ${f1(R.H)} мм</b></div>
   <div><small>2) Угол между гранью SAB и основанием</small><b>${d(R.dih)}</b></div>
   <div><small>3) Истинный вид основания ABC</small><b>AB = ${f1(R.AB)} мм<br>BC = ${f1(R.BC)} мм<br>CA = ${f1(R.CA)} мм</b><i>углы треугольника: A — ${d(R.aA)}, B — ${d(R.aB)}, C — ${d(R.aC)}</i></div>
   <div><small>4) Угол ребра SA с основанием</small><b>φ = ${d(R.phi)}</b><i>|SA| = ${f1(R.SA)} мм</i></div></div>
   <p class="hc-am">Посчитано по координатам точек варианта. На листе 1:1 допустимо отличие до ${f1(T)} мм и ${f1(TD)}°.</p>`;}
function allHTML(S){return`<details class="hc-all"><summary>Ответы всех ${Object.keys(S.vars).length} вариантов</summary><div class="hc-tw"><table><thead><tr><th>№</th><th>H, мм</th><th>SAB–ABC</th><th>AB</th><th>BC</th><th>CA</th><th>φ (SA)</th></tr></thead><tbody>${Object.keys(S.vars).map(n=>{const R=S.ans(gOf(S,n));
return`<tr><td>${n}</td><td>${f1(R.H)}</td><td>${f1(R.dih)}°</td><td>${f1(R.AB)}</td><td>${f1(R.BC)}</td><td>${f1(R.CA)}</td><td>${f1(R.phi)}°</td></tr>`;}).join('')}</tbody></table></div></details>`;}
function html(id){const S=SPEC[id];if(!S)return'';const o=load(id),vn=S.vars?loadVar(id):0;
return`<section class="hw-sec hc" id="hcBox" aria-labelledby="hcH"><div class="hc-kick">Числа против чертежа</div><h2 id="hcH">Сверь свой лист</h2>
   ${S.vars?`<p class="hc-lead">Выбери номер своего варианта — данные из таблицы задания подставятся сами, а <b>ответы посчитаны сразу</b>: сравни их со своим листом. Хочешь знать, где ошибка, — впиши свои числа справа и нажми «Проверить»: сайт подскажет, на каком шаге она обычно бывает.</p>
   <div class="hc-var"><div class="hc-h">Мой вариант <span>данные — из таблицы задания</span></div><div class="hc-vg">${Object.keys(S.vars).map(n=>`<button type="button" class="hc-vb${+n===vn?' on':''}" data-vn="${n}" aria-pressed="${+n===vn}">${n}</button>`).join('')}</div><div class="hc-ans" id="hcAns">${vn?ansHTML(S,vn):''}</div></div>`
:`<p class="hc-lead">Построил свой вариант? Введи данные из таблицы задания и то, что измерил линейкой на своём листе. Сайт проверит каждое условие задачи по отдельности и подскажет, на каком шаге ошибка. <b>Правильный ответ он не покажет</b> — свой вариант ты строишь сам.</p>`}
   <div class="hc-grid"><div class="hc-blk"><div class="hc-h">Данные варианта, мм <span>x · y · z</span></div>${S.data.map(n=>row(n,'d',o)).join('')}
     ${S.par.map(([k,l,def,u])=>`<label class="hc-par"><span>${esc(l)}, ${u}</span>${inp('p:'+k,o['p:'+k]!=null?o['p:'+k]:def,l)}</label>`).join('')}</div>
    <div class="hc-blk"><div class="hc-h">С твоего листа${S.pts?', мм <span>x · y · z</span>':''}</div>
     ${(S.pts||[]).map(n=>row(n,'m',o)).join('')}${(S.opt||[]).map(n=>`<div class="hc-opt">${row(n,'m',o)}<small>необязательно — проверит промежуточный шаг</small></div>`).join('')}
     ${(S.vals||[]).map(([k,l,u])=>`<label class="hc-par"><span>${esc(l)}, ${u}</span>${inp('v:'+k,o['v:'+k],l)}</label>`).join('')}
     <p class="hc-how">${S.pts?'Как мерить: x — вдоль оси от начала координат, y — от оси до горизонтальной проекции (′), z — от оси до фронтальной (″).':'Числа — те, что получились на твоём листе.'}</p></div></div>
   <div class="hc-btns"><button type="button" class="btn pri hc-go">Проверить</button>${S.vars?'':'<button type="button" class="btn ghost hc-ex">Показать на нашем примере</button>'}<button type="button" class="btn ghost hc-clr">Очистить</button></div>
   <div class="hc-res" id="hcRes" aria-live="polite"></div>${S.vars?allHTML(S):''}
   <p class="hc-foot">Допуск — ${f1(T)} мм и ${f1(TD)}°: лист чертят в масштабе 1:1 карандашом. Проверка считает по твоим числам; никакие данные никуда не отправляются.</p></section>`;}
function bind(root,id){const S=SPEC[id],box=root.querySelector('#hcBox');if(!S||!box)return;
const num=v=>{const t=String(v==null?'':v).trim().replace(',','.').replace('−','-');return t===''?null:+t;};
const read=()=>{const o={};box.querySelectorAll('.hc-in').forEach(i=>{o[i.dataset.k]=i.value;});return o;};
const pt=(o,kind,n)=>{const v=[0,1,2].map(i=>num(o[kind+':'+n+':'+i]));return v.every(x=>x!=null&&isFinite(x))?v:(v.every(x=>x==null)?undefined:NaN);};
const res=box.querySelector('#hcRes');
const run=()=>{const o=read();save(id,o);const G={},P={},M={};const miss=[];
S.data.forEach(n=>{const v=pt(o,'d',n);if(!Array.isArray(v))miss.push(n);else G[n]=v;});
S.par.forEach(([k,,def])=>{const v=num(o['p:'+k]);P[k]=v==null?def:v;});
(S.pts||[]).forEach(n=>{const v=pt(o,'m',n);if(!Array.isArray(v))miss.push(n+' (с листа)');else M[n]=v;});
(S.opt||[]).forEach(n=>{const v=pt(o,'m',n);if(Array.isArray(v))M[n]=v;else if(v!==undefined)miss.push(n+' (заполни все три числа или оставь пустой)');});
(S.vals||[]).forEach(([k])=>{const v=num(o['v:'+k]);if(v!=null&&isFinite(v))M[k]=v;});
if(S.vals&&!S.vals.some(([k])=>M[k]!=null))miss.push('хотя бы одно число с листа');
if(miss.length){res.innerHTML=`<div class="hc-warn">Не хватает чисел: ${esc(miss.join(', '))}. Каждая точка — три координаты (x, y, z).</div>`;return;}
let L;try{L=S.check(G,P,M);}catch(e){res.innerHTML='<div class="hc-warn">Не получилось посчитать — проверь, что точки основания не на одной прямой.</div>';return;}
const bad=L.filter(x=>!x.ok).length;
res.innerHTML=`<div class="hc-sum ${bad?'no':'ok'}">${bad?'Нарушено условий: '+bad+' из '+L.length+'. Ниже — где искать.':'Все условия выполнены в пределах точности чертежа. Лист готов к сдаче — осталось оформление.'}</div>`+
L.map(x=>`<div class="hc-it ${x.ok?'ok':'no'}"><span class="hc-ic" aria-hidden="true">${x.ok?'✓':'✗'}</span><div><b>${esc(x.t)}</b><small>${esc(x.v)}</small>${!x.ok&&x.hint?`<p>${esc(x.hint)}</p>`:''}</div></div>`).join('');
try{window.TRACK&&TRACK('hw_check',{task:String(id),ok:bad?0:1,n:L.length});}catch(e){}};
box.querySelector('.hc-go').addEventListener('click',run);
if(S.vars){const pick=n=>{if(!S.vars[n])return;S.data.forEach((nm,j)=>S.vars[n][j].forEach((v,c)=>{const i=box.querySelector(`.hc-in[data-k="d:${nm}:${c}"]`);if(i)i.value=String(v);}));
try{localStorage.setItem(KV(id),String(n));}catch(e){}save(id,read());
box.querySelectorAll('.hc-vb').forEach(b=>{const on=+b.dataset.vn===n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});box.querySelector('#hcAns').innerHTML=ansHTML(S,n);
const o=read();if((S.vals||[]).some(([k])=>num(o['v:'+k])!=null))run();else res.innerHTML='';};
box.querySelectorAll('.hc-vb').forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.vn)));const v0=loadVar(id);if(v0)pick(v0);}
const exb=box.querySelector('.hc-ex');if(exb)exb.addEventListener('click',()=>{const e=S.ex();box.querySelectorAll('.hc-in').forEach(i=>{const[kind,n,c]=i.dataset.k.split(':');
let v=kind==='p'||kind==='v'?e[n]:e[n]&&e[n][+c];if(v!=null)i.value=String(Math.round(v*10)/10).replace('.',',');});run();});
box.querySelector('.hc-clr').addEventListener('click',()=>{box.querySelectorAll('.hc-in').forEach(i=>{if(!/^p:/.test(i.dataset.k))i.value='';});save(id,{});res.innerHTML='';});
box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('hc-in')){e.preventDefault();run();}});
}
return{has,html,bind,SPEC,ans3};
})();
