(function(){
const need=n=>(typeof module!=='undefined'&&module.exports&&typeof require==='function')?require('./'+n+'.js'):self.CERT[n];
const put=(n,v)=>{if(typeof module!=='undefined'&&module.exports)module.exports=v;else{self.CERT=self.CERT||{};self.CERT[n]=v;if(v&&v.n)(self.CERT.tasks=self.CERT.tasks||{})[v.n]=v;}};
const{q,V}=need('exact');
const Z=[q(0),q(1),q(0)],UP=[q(0),q(0),q(1)];
const K3={
point:(p)=>V.of(p),
line:(P,Qp)=>({p:P,d:V.sub(Qp,P)}),
lineDir:(P,d)=>({p:P,d}),
plane:(P,n)=>({p:P,n}),
plane3:(A,B,C)=>({p:A,n:V.cross(V.sub(B,A),V.sub(C,A))}),
meet(L,Pl){const den=V.dot(Pl.n,L.d);if(den.isZero())throw new Error('прямая параллельна плоскости');
return V.add(L.p,V.mul(L.d,V.dot(Pl.n,V.sub(Pl.p,L.p)).div(den)));},
meetLL(L1,L2){const w=V.sub(L2.p,L1.p),n=V.cross(L1.d,L2.d);if(V.zero(n))throw new Error('прямые параллельны');
if(!V.dot(w,n).isZero())throw new Error('прямые скрещиваются');
const nn=V.dot(n,n);return V.add(L1.p,V.mul(L1.d,V.dot(V.cross(w,L2.d),n).div(nn)));},
horizontal:(Pl,A)=>({p:A,d:V.cross(Pl.n,UP)}),
frontal:(Pl,A)=>({p:A,d:V.cross(Pl.n,Z)}),
frontProj:L=>({p:L.p,n:V.cross(L.d,Z)}),
horizProj:L=>({p:L.p,n:V.cross(L.d,UP)}),
dist2:(A,B)=>{const v=V.sub(B,A);return V.dot(v,v);},
on:(P,L)=>V.zero(V.cross(V.sub(P,L.p),L.d)),
inPlane:(P,Pl)=>V.dot(V.sub(P,Pl.p),Pl.n).isZero(),
};
const K2={
line:(A,B)=>({p:A,d:V.sub(B,A)}),
axisPar:P=>({p:P,d:[q(1),q(0)]}),
link:P=>({p:P,d:[q(0),q(1)]}),
perp:(L,P)=>({p:P,d:[L.d[1].neg(),L.d[0]]}),
par:(L,P)=>({p:P,d:L.d}),
meet(L1,L2){const den=V.cross2(L1.d,L2.d);if(den.isZero())throw new Error('прямые на чертеже параллельны');
return V.add(L1.p,V.mul(L1.d,V.cross2(V.sub(L2.p,L1.p),L2.d).div(den)));},
foot(P,L){const t=V.dot(V.sub(P,L.p),L.d).div(V.dot(L.d,L.d));return V.add(L.p,V.mul(L.d,t));},
on:(P,L)=>V.cross2(V.sub(P,L.p),L.d).isZero(),
same:(L1,L2)=>V.cross2(L1.d,L2.d).isZero()&&V.cross2(V.sub(L2.p,L1.p),L1.d).isZero(),
dist2:(A,B)=>{const v=V.sub(B,A);return V.dot(v,v);},
sin2:(L1,L2)=>{const c=V.cross2(L1.d,L2.d);return c.mul(c).div(V.dot(L1.d,L1.d).mul(V.dot(L2.d,L2.d)));},
};
const PR={
2:(P,k)=>[P[0].neg().mul(k),P[2].neg().mul(k)],
1:(P,k)=>[P[0].neg().mul(k),P[1].mul(k)],
dir2:(d,k)=>[d[0].neg().mul(k),d[2].neg().mul(k)],
dir1:(d,k)=>[d[0].neg().mul(k),d[1].mul(k)],
};
put('kernels',{K3,K2,PR});
})();
