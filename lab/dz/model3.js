(function(){
const isNode=typeof module!=='undefined'&&module.exports&&typeof require==='function';
const put=(n,v)=>{if(isNode)module.exports=v;else{self.LAB=self.LAB||{};self.LAB[n]=v;}};
const DZ=isNode?require('../../core/dz.js'):self.CORE.dz,{v3}=DZ;
const v2={add:(a,b)=>[a[0]+b[0],a[1]+b[1]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1]],mul:(a,k)=>[a[0]*k,a[1]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1],len:a=>Math.hypot(a[0],a[1]),unit:a=>{const l=Math.hypot(a[0],a[1])||1;return[a[0]/l,a[1]/l];},perp:a=>[-a[1],a[0]]};
const Fp=P=>[-P[0],-P[2]],Hp=P=>[-P[0],P[1]];
const NAMES=['A','B','C','S'];
const line=(p,e)=>({p,e:v2.unit(e)});
const foot=(P,L)=>v2.add(L.p,v2.mul(L.e,v2.dot(v2.sub(P,L.p),L.e)));
const sdist=(P,L,nu)=>v2.dot(v2.sub(P,L.p),nu);
function replace(keep,d,L,side){const nu=v2.mul(v2.perp(L.e),side),out={};Object.keys(keep).forEach(k=>{out[k]=v2.add(foot(keep[k],L),v2.mul(nu,d[k]));});return{P:out,nu,L};}
function first(data,base,L,side){const keep={},d={};NAMES.forEach(k=>{const P=data[k];keep[k]=base==='h'?Hp(P):Fp(P);d[k]=base==='h'?P[2]:P[1];});return Object.assign(replace(keep,d,L,side),{base});}
function second(data,s1,L,side){const d={};NAMES.forEach(k=>{const P=data[k],Q=s1.base==='h'?Hp(P):Fp(P);d[k]=-sdist(Q,s1.L,s1.nu);});return replace(s1.P,d,L,side);}
function dirs(data){const{A,B,C}=data,n=v3.unit(v3.cross(v3.sub(B,A),v3.sub(C,A)));
const h3=v3.unit([n[1],-n[0],0]),f3=v3.unit([n[2],0,-n[0]]);
return{n,h3,f3,hH:v2.unit([-h3[0],h3[1]]),fF:v2.unit([-f3[0],-f3[2]]),ABh:v2.unit(v2.sub(Hp(B),Hp(A))),ABf:v2.unit(v2.sub(Fp(B),Fp(A)))};}
function rotate(data,form,c,same,pts){const{n,h3,f3}=dirs(data),A=data.A,dirL=form==='h'?h3:f3;
const k=form==='h'?2:1,m=v3.unit(v3.cross(n,dirL));if(Math.abs(m[k])<1e-9)return null;const Q=v3.add(A,v3.mul(m,(c-A[k])/m[k]));
const out={},proj=form==='h'?Hp:Fp,Lp=line(proj(Q),v2.sub(proj(v3.add(Q,dirL)),proj(Q)));
(pts||['A','B','C']).forEach(nm=>{const P=data[nm],O=v3.add(Q,v3.mul(dirL,v3.dot(v3.sub(P,Q),dirL))),R=v3.dist(P,O),Pp=proj(P),sd=sdist(Pp,Lp,v2.perp(Lp.e));
const w=v2.mul(v2.perp(Lp.e),(sd>=0?1:-1)*(same?1:-1));out[nm]=Math.abs(sd)<1e-9&&R<1e-9?Pp:v2.add(proj(O),v2.mul(w,R));});
return{P:out,axis:Lp,Q,dirL,form,c};}
function sigma(data,c,same){const{A,S}=data,{n}=dirs(data),nS=v3.cross(v3.sub(A,S),n);if(v3.len(nS)<1e-9)return null;
const nu=v3.unit(nS),h=v3.unit([nu[1],-nu[0],0]);if(!Number.isFinite(h[0]))return null;
const X=Math.abs(A[2]-S[2])<1e-9?null:v3.add(S,v3.mul(v3.sub(A,S),(c-S[2])/(A[2]-S[2]))),Y=Math.abs(n[2])<1e-9?null:v3.add(S,v3.mul(n,(c-S[2])/n[2]));
if(!X||!Y)return null;const Lp=line(Hp(X),v2.sub(Hp(v3.add(X,h)),Hp(X)));
const rot=P=>{const O=v3.add(X,v3.mul(h,v3.dot(v3.sub(P,X),h))),R=v3.dist(P,O),Pp=Hp(P),sd=sdist(Pp,Lp,v2.perp(Lp.e));const w=v2.mul(v2.perp(Lp.e),(sd>=0?1:-1)*(same?1:-1));return R<1e-9?Pp:v2.add(Hp(O),v2.mul(w,R));};
const S0=rot(S),A0=rot(A),Y0=Hp(Y),psi=Math.acos(Math.min(1,Math.abs(v2.dot(v2.unit(v2.sub(A0,S0)),v2.unit(v2.sub(Y0,S0))))))*180/Math.PI;
return{S0,A0,Y0,X0:Hp(X),axis:Lp,psi,phi:90-psi,c};}
put('dzModel3',{replace,first,second,dirs,rotate,sigma,line,foot,sdist,Fp,Hp,v2,NAMES});
})();
