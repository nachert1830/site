(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.HONESTY=factory();})(typeof self!=='undefined'?self:this,function(){
'use strict';
var NUM='[−-]?\\d+(?:[.,]\\d+)?';
var num=function(s){return parseFloat(String(s).replace('−','-').replace(',','.'));};
var SUB='₀₁₂₃₄₅₆₇₈₉';
function base(l){l=String(l).replace(/\^IV|\^iv/g,'₄').replace(/_(\d)/g,function(m,d){return SUB[d];}).replace(/[″′‴'"]+/g,'').trim();return /^\d+$/.test(l)?+l:l;}
var METHODS=[
['замена плоскостей',/замен\S* плоскост|нов\S* плоскост\S* проекций|π₄/i],
['вращение',/(способ\S*|метод\S*|приём\S*)\s+вращени|вращени\S* вокруг|(поворачива\S*|поворот\S*|поверн\S*) (вокруг|на угол)|вращаем/i],
['сферы-посредники',/сфер\S*[- ]посредник|концентрическ\S* сфер|эксцентрическ\S* сфер|способ\S* сфер/i],
['плоскости-посредники',/плоскост\S*[- ]посредник|вспомогательн\S* (секущ\S* )?плоскост|секущ\S* плоскост\S* уровня|посредник\S* —? ?плоскост|проецирующ\S* плоскост\S* (γ|β|через)/i],
['параллели',/параллел[ьи](?!н)|по параллелям/i],
['прямоугольный треугольник',/прямоугольн\S* треугольник/i],
['образующие',/образующ/i]];
function methodsIn(t){var out=[];METHODS.forEach(function(m){if(m[1].test(t))out.push(m[0]);});return out;}
function sentences(text){var out=[],re=/[^.!?\n]+(?:[.!?]+|\n|$)/g,m;
while((m=re.exec(text))){if(!m[0].trim()){if(re.lastIndex===m.index)re.lastIndex++;continue;}out.push({s:m[0],a:m.index,b:m.index+m[0].length});}
return out;}
var LBL=/(?<![A-Za-zА-Яа-я0-9₀-₉])([A-Z][₀-₉]*(?:\^IV|_\d)?)([″′‴]+)|(?<![A-Za-zА-Яа-я0-9₀-₉])([A-Z][₀-₉]+)(?![A-Za-zа-я₀-₉′″‴])/g;
var PLANE=/π\s?([₁₂₃₄]|[1-4])/;
function claimsOf(s){var out=[],m;
var re1=new RegExp('('+NUM+')\\s*(?:мм|mm)(?![\\p{L}])','gu');while((m=re1.exec(s)))out.push({kind:'number',v:num(m[1]),what:m[0]});
var re2=new RegExp('('+NUM+')\\s*°','g');while((m=re2.exec(s))){var a=Math.abs(num(m[1]));if([0,90,180,270,360].indexOf(a)<0)out.push({kind:'number',v:num(m[1]),what:m[0]});}
var re3=new RegExp('(?<![\\p{L}\\d])[xyzхуXYZХУ]\\s*=\\s*('+NUM+')','gu');while((m=re3.exec(s)))out.push({kind:'number',v:num(m[1]),what:m[0]});
var re4=new RegExp('\\(\\s*('+NUM+')\\s*;\\s*('+NUM+')(?:\\s*;\\s*('+NUM+'))?\\s*\\)','g');while((m=re4.exec(s)))[m[1],m[2],m[3]].forEach(function(v){if(v!=null)out.push({kind:'number',v:num(v),what:m[0]});});
var re5=new RegExp('(?:глубин|высот|ширин|габарит|расстояни|отступ|координат|радиус|диаметр|длин)\\p{L}*[^.\\d\\n]{0,24}?('+NUM+')','giu');while((m=re5.exec(s)))out.push({kind:'number',v:num(m[1]),what:m[0]});
var re6=/(?<![\d.,A-Za-z₀-₉])(\d{1,3})\s?(″|′|‴)(?!\d)/g;while((m=re6.exec(s)))out.push({kind:'point',n:+m[1],what:m[0]});
var re7=/точк\p{L}*\s+(\d{1,3})(?:\s*[–—-]\s*(\d{1,3}))?/giu;while((m=re7.exec(s))){out.push({kind:'point',n:+m[1],what:m[0]});if(m[2])out.push({kind:'point',n:+m[2],what:m[0]});}
LBL.lastIndex=0;while((m=LBL.exec(s)))out.push({kind:'label',n:base(m[1]||m[3]),what:m[0]});
var re8=/шаг\p{L}*\s*(?:№\s*)?(\d{1,3})(?!\s*(?:мм|°|%))/giu;while((m=re8.exec(s)))out.push({kind:'step',n:+m[1],what:m[0]});
methodsIn(s).forEach(function(x){out.push({kind:'method',v:x,what:x});});
var vm=/(невидим(?!ост)|не видн|не видим(?!ост)|видн|видим(?!ост))/i.exec(s);
if(vm){var neg=/^не/i.test(vm[1]),whole=/целиком|полностью|вся\b|весь\b|вс[её]\b/i.test(s),pm=PLANE.exec(s),labs=[];
LBL.lastIndex=0;while((m=LBL.exec(s)))labs.push(base(m[1]||m[3]));
if(pm)out.push({kind:'vis',plane:'π'+('₁₂₃₄'['1234'.indexOf(pm[1])]||pm[1]),vis:!neg,whole:whole,what:vm[0]});
labs.slice(0,3).forEach(function(l){out.push({kind:'vis',label:l,vis:!neg,whole:whole,what:l+' '+vm[0]});});}
var T_='(?:[A-Za-zΣΤπ][₀-₉]*[″′‴]*(?:[A-Za-z][₀-₉]*[″′‴]*)?|[а-яё]{3,})';
var re9=new RegExp('('+T_+')\\s*(∥|⟂|параллельн\\p{L}*|перпендикулярн\\p{L}*)\\s*('+T_+')','gu');
while((m=re9.exec(s))){var rel=/∥|параллел/.test(m[2])?'par':'perp',X=relKey(m[1]),Y=relKey(m[3]);if(X&&Y)out.push({kind:'rel',rel:rel,pair:[X,Y].sort().join('|'),what:m[0]});}
return out;}
function relKey(x){x=String(x).replace(/[″′‴]+/g,'');if(/^[а-я]/.test(x))return x.length>3?x.slice(0,5).toLowerCase():null;return x;}
function stemsOf(t){return String(t||'').toLowerCase().replace(/ё/g,'е').split(/[^a-zа-я]+/).filter(function(w){return w.length>=5;}).map(function(w){return w.slice(0,6);});}
function facts(o){o=o||{};var F={points:new Set((o.points||[]).map(base)),steps:o.steps||0,numbers:(o.numbers||[]).slice(),quoted:(o.quoted||[]).slice(),texts:[],methods:new Set(),vis:[],rel:{}};
(o.texts||[]).forEach(function(t,i){t=String(t||'').replace(/<[^>]+>/g,' ');var src=(o.src||[])[i]||'решение';
F.texts.push({t:t,src:src,st:new Set(stemsOf(t))});
methodsIn(t).forEach(function(x){F.methods.add(x);});
if(o.numbersFromTexts!==false)for(var m of t.matchAll(new RegExp(NUM,'g'))){var v=num(m[0]);if(isFinite(v)){F.numbers.push(v);}}
sentences(t).forEach(function(S){claimsOf(S.s).forEach(function(c){
if(c.kind==='vis')F.vis.push(c);
if(c.kind==='rel'){F.rel[c.pair]=F.rel[c.pair]||{};F.rel[c.pair][c.rel]=src;}
if(c.kind==='label'&&o.labelsFromText!==false)F.points.add(c.n);});});});
return F;}
var near=function(v,L){for(var i=0;i<L.length;i++)if(Math.abs(Math.abs(L[i])-Math.abs(v))<=0.11)return true;return false;};
function verdictOf(c,F){
if(c.kind==='number')return near(c.v,F.numbers)||near(c.v,F.quoted);
if(c.kind==='point'||c.kind==='label')return F.points.has(c.n);
if(c.kind==='step')return c.n>=1&&c.n<=F.steps;
if(c.kind==='method')return F.methods.has(c.v);
if(c.kind==='vis'){var same=F.vis.filter(function(f){return c.plane?f.plane===c.plane:f.label===c.label;});
if(!same.length)return c.plane?null:null;
if(c.label&&same.some(function(f){return f.vis!==c.vis;})&&!same.some(function(f){return f.vis===c.vis;}))return false;
if(c.vis&&c.whole&&same.some(function(f){return!f.vis;}))return false;
if(!c.vis&&same.every(function(f){return f.vis&&(f.whole||!c.plane);}))return false;
return true;}
if(c.kind==='rel'){var r=F.rel[c.pair];if(!r)return null;if(r[c.rel])return true;return false;}
return null;}
function support(s,F){var st=stemsOf(s),best=null,bn=0;F.texts.forEach(function(x){var n=0;st.forEach(function(w){if(x.st.has(w))n++;});if(n>bn){bn=n;best=x;}});return bn>=2?best:null;}
var NEG="(нет|не существует|не существуют|не бывает|отсутствует|не будет)";
function negAbout(s,what){s=String(s||'');var w=String(what||'').trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(!w)return false;
return new RegExp(w+'[^.!?;:,]{0,12}?'+NEG+'([^а-яё]|$)','i').test(s)||new RegExp('(^|[^а-яё])'+NEG+'\\s+(так\\S*\\s+)?(точ\\S*\\s+|шаг\\S*\\s+)?'+w,'i').test(s);}
function check(text,F){text=String(text||'');var S=sentences(text),claims=[],bad=[],sources=[],general=[],supported=0,addSrc=function(x){if(x&&sources.indexOf(x)<0)sources.push(x);};
S.forEach(function(x){var cs=claimsOf(x.s),wrong=[],unver=[];
cs.forEach(function(c){var v=verdictOf(c,F);if(v===false&&(c.kind==='label'||c.kind==='point'||c.kind==='step')&&negAbout(x.s,c.what)){v=true;c.neg=true;}
c.ok=v;claims.push(c);if(v===false)wrong.push(c);else if(v===null)unver.push(c);});
var rest=x.s.replace(/π\s?[₁₂₃₄1-4]/g,'').replace(new RegExp(NUM,'g'),function(m){var v=num(m);return isFinite(v)&&(near(v,F.numbers)||near(v,F.quoted))?'':m;});
var hasNumOrLabel=/\d/.test(rest)||cs.some(function(c){return c.kind==='label'||c.kind==='point';});
var sup=support(x.s,F);
var neutral=!cs.length&&!hasNumOrLabel&&x.s.trim().split(/\s+/).length<=5;
if(wrong.length)bad.push({sentence:x.s.trim(),claims:wrong,why:'wrong'});
else if(neutral){}
else if(!cs.length||cs.every(function(c){return c.ok===null;})){
if(hasNumOrLabel){if(x.s.trim().length>2)bad.push({sentence:x.s.trim(),claims:unver,why:'unverifiable'});}
else{general.push(x.s.trim());if(sup){addSrc(sup.src);supported++;}}}
else{if(sup){addSrc(sup.src);supported++;}if(unver.some(function(c){return c.kind==='rel'||c.kind==='vis';})&&!sup)bad.push({sentence:x.s.trim(),claims:unver,why:'unverifiable'});}});
claims.forEach(function(c){if(c.ok!==true||sources.length>=4)return;if(c.kind==='step'&&F.stepSrc)addSrc(F.stepSrc(c.n));
else if(c.kind==='label'||c.kind==='method'||c.kind==='rel'){var w=String(c.kind==='method'?c.v:c.n).toLowerCase();var hit=F.texts.filter(function(x){return x.t.toLowerCase().indexOf(w)>=0;})[0];if(hit)addSrc(hit.src);}});
return{ok:!bad.length,claims:claims,bad:bad,sources:sources,general:general,supported:supported};}
function cut(text,bad){var B=new Set(bad.map(function(b){return b.sentence;})),out='';
sentences(String(text||'')).forEach(function(x){if(!B.has(x.s.trim()))out+=x.s;});
return out.replace(/\n{3,}/g,'\n\n').trim();}
function explain(bad){return bad.slice(0,8).map(function(b){var c=b.claims[0];
if(!c)return'— фраза «'+b.sentence.slice(0,80)+'» не опирается на решение и методику — убери её или скажи по шагам решения';
return c.kind==='label'||c.kind==='point'?'— точки '+c.n+' в этом месте нет («'+c.what+'»)':c.kind==='step'?'— шага '+c.n+' нет («'+c.what+'»)':
c.kind==='number'?'— число '+String(c.v).replace('.',',')+' не из решения («'+c.what+'»)':c.kind==='method'?'— способ «'+c.v+'» в решении этого варианта не используется':
c.kind==='vis'?'— видимость не совпадает с решением («'+b.sentence.slice(0,80)+'»)':c.kind==='rel'?'— отношение «'+c.what+'» не сходится с решением':'— «'+c.what+'» не проверено';}).join('\n');}
var UNKNOWN='Не знаю точно. Передать вопрос владельцу?';
function verdictOf2(t,r,cutN){var any=r.claims.some(function(c){return c.ok===true;})||r.supported>0;
if(!String(t).trim())return'unknown';if(cutN&&!any)return'unknown';if(!any&&!r.claims.length)return'general';return cutN?'cut':'verified';}
async function review(text,F,o){o=o||{};var stat={claims:0,verified:0,rewritten:0,cut:0,unknown:0};
var r=check(text,F),t=text;
if(!r.ok&&o.rewrite){try{var t2=await o.rewrite(explain(r.bad));if(t2&&String(t2).trim()){t=t2;r=check(t,F);stat.rewritten=1;}}catch(e){}}
if(!r.ok){stat.cut=r.bad.length;t=cut(t,r.bad);r=Object.assign(check(t,F),{bad:r.bad});}
stat.claims=r.claims.length;stat.verified=r.claims.filter(function(c){return c.ok===true;}).length;
var verdict=verdictOf2(t,r,stat.cut);
if(verdict==='unknown'){stat.unknown=1;t=UNKNOWN;}
return{text:t,claims:r.claims.map(function(c){return{kind:c.kind,what:c.what,ok:c.ok};}),sources:verdict==='unknown'?[]:r.sources,verdict:verdict,stat:stat};}
function reviewSync(text,F){var r=check(text,F),t=text,n=0;if(!r.ok){n=r.bad.length;t=cut(t,r.bad);r=check(t,F);}
var verdict=verdictOf2(t,r,n);
return{text:verdict==='unknown'?UNKNOWN:t,claims:r.claims,sources:verdict==='unknown'?[]:r.sources,verdict:verdict,stat:{claims:r.claims.length,cut:n}};}
return{verdictOf:verdictOf2,claimsOf:claimsOf,facts:facts,check:check,cut:cut,explain:explain,review:review,reviewSync:reviewSync,sentences:sentences,methodsIn:methodsIn,base:base,UNKNOWN:UNKNOWN,METHODS:METHODS};
});
