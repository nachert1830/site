(function(root){
'use strict';
const D=root.document;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ST_=(k,d)=>{try{return root.ST&&root.ST.get?root.ST.get(k,d):d}catch(e){return d}};
const SS_=(k,v)=>{try{root.ST&&root.ST.set&&root.ST.set(k,v)}catch(e){}};
const Hh=(...a)=>{try{return H(...a)}catch(e){return'#/'}};
const SUBD={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9'};
const GR={'α':'альфа','β':'бета','γ':'гамма','δ':'дельта','φ':'фи','ψ':'пси','π':'пи','ω':'омега','θ':'тета','λ':'лямбда'};
const TOKRE=/[a-zа-яёα-ωπ0-9₀-₉]+/gi;
function nTok(w){
w=w.toLowerCase().replace(/ё/g,'е').replace(/[₀-₉]/g,c=>SUBD[c]).replace(/[α-ωπ]/g,c=>GR[c]||c);
return w;
}
const ENDS=('иями,ями,ами,ией,иям,иях,ого,его,ому,ему,ыми,ими,ется,ются,ение,ание,ения,ания,ений,аний,ении,ании,ению,анию,ением,анием,ние,ния,нии,нию,нием,ний,'+
'ешь,ишь,ать,ять,ить,еть,уть,ую,юю,ая,яя,ое,ее,ые,ие,ий,ый,ой,ов,ев,ей,ом,ем,ам,ям,ах,ях,ию,ия,ии,ью,ть,ся,сь,ет,ют,ит,ут,ат,ят,ал,ял,ил,ла,ли,ло,а,я,у,ю,ы,и,е,о,ь,й')
.split(',').sort((a,b)=>b.length-a.length);
const CYR=/^[а-я]+$/;
function stem(w){
if(w.length<4||!CYR.test(w))return w;
for(const e of ENDS){if(w.length-e.length>=3&&w.endsWith(e))return w.slice(0,-e.length);}
return w;
}
function tokens(text){
const out=[];let m;TOKRE.lastIndex=0;
while((m=TOKRE.exec(text))){
const w=nTok(m[0]);if(w.length<2&&!/\d/.test(w))continue;
out.push({w,s:stem(w),i:m.index,e:m.index+m[0].length,ab:text[m.index+m[0].length]==='.'});
}
return out;
}
const stripHTML=h=>String(h==null?'':h).replace(/<(script|style)[\s\S]*?<\/\1>/gi,' ').replace(/<br\s*\/?>/gi,' ').replace(/<\/(p|div|li|h\d|tr|td|th|figcaption)>/gi,'. ').replace(/<[^>]+>/g,' ')
.replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').replace(/(\. )+/g,'. ').trim();
function flat(x,d){d=d||0;if(x==null||d>4)return'';if(typeof x==='string')return stripHTML(x);if(typeof x==='number')return'';
if(Array.isArray(x))return x.map(v=>flat(v,d+1)).filter(Boolean).join('. ');
if(typeof x==='object'){let r=[];for(const k in x){if(/^(n|id|at|k|fig|scene|add|data|tbl|c|lvl)$/.test(k)&&typeof x[k]!=='string')continue;if(k==='c'&&typeof x[k]==='number')continue;const s=flat(x[k],d+1);if(s)r.push(s);}return r.join('. ');}
return'';}
const QW="qwertyuiop[]asdfghjkl;'zxcvbnm,.`",RU="йцукенгшщзхъфывапролджэячсмитьбюё";
const LMAP={};for(let i=0;i<QW.length;i++){LMAP[QW[i]]=RU[i];}
function fromLatin(s){return s.replace(/[a-z\[\];',.`]/gi,c=>{const r=LMAP[c.toLowerCase()];return r?(c===c.toLowerCase()?r:r.toUpperCase()):c;});}
const STOP=new Set(('как что такое это почему зачем не мне я ну же ли бы вот там тут где когда какой какая какие какое каком чем чего от до из по на в во с со к ко о об и а но или для при про над под за у без то тоже вообще блин '+
'нет да так очень просто пожалуйста плиз объясни объясните расскажи помоги помогите понимаю понял поняла поняли понятно ясно можно нужно надо хочу типа короче вроде кто есть быть значит значение определение вопрос скажи подскажи покажи ещё еще вообще совсем никак').split(' '));
const INTENT=[
['define',/(^|\s)(что такое|что значит|что за|что есть|определение|дай определение|это что|что это)(\s|$)|^что\s/,['ng-lesson','ig-lesson','topic','ng-theory','ig-rk','ng-cheat']],
['how',/(^|\s)(как|каким образом|способ|алгоритм|пошагово|построить|построй|найти|найди|определить|определи|выполнить|сделать|решить|проставить|начертить|провести)(\s|$)/,['ng-task','ig-task','ng-hw','ig-hw','ig-lab','ng-ticket','topic']],
['why',/(^|\s)(почему|зачем|отчего|для чего|в чем смысл|откуда)(\s|$)/,['topic','ng-lesson','ig-lesson','ng-theory']],
['confused',/(не понимаю|не понял|не поняла|не ясно|непонятно|не врубаюсь|запутал|запуталась|запутался|туплю|не получается|объясни|объясните|не вижу|не знаю|помоги|что делать)/,['topic','ng-lesson','ig-lesson']],
['see',/(покажи|показать|наглядно|3d|3д|трехмерн|модель|вращать|интерактив|посмотреть)/,['part','tool']],
['check',/(тест|провер|билет|экзамен|рк|зачет|контрольн|вопросы к)/,['ng-quiz','ng-ticket','ig-rk','tool']]
];
const GRP=[['u','Понять','объяснение простыми словами'],['e','Пример','разобрано по шагам'],['v','Посмотреть','интерактив и 3D'],['c','Проверить','вопросы и билеты']];
const KIND_PRIOR={topic:1.25,'ng-lesson':1,'ig-lesson':1,'ig-theory':1.25,'ng-theory':.95,'ig-rk':.95,'ng-cheat':.9,'ig-ref':.9,'ng-task':.92,'ng-ticket':.85,'ig-task':.92,'ng-hw':.92,'ig-hw':1,'ig-lab':.9,part:1,tool:.95,'ng-quiz':.8};
const SYN_RAW=[
[.85,['натуральная величина','истинная величина','нв','ив','натур величина','истинный размер','настоящая длина','реальная длина','метод прямоугольного треугольника']],
[.8,['невидимая линия','невидимый контур','невидимая','скрытая линия','скрытый контур','штриховая линия','штриховые линии','невидно','не видно','пунктир','пунктирная линия']],
[.7,['видимость','конкурирующие точки','что видно','что скрыто','что закрыто']],
[.8,['горизонталь','горизонтальная прямая','линия уровня']],
[.8,['фронталь','фронтальная прямая']],
[.75,['след плоскости','следы плоскости','линия пересечения с плоскостью проекций']],
[.75,['след прямой','следы прямой','точки пересечения с плоскостями проекций','где прямая пробивает плоскость','прямая протыкает плоскость','протыкает','пробивает']],
[.7,['эпюр','эпюра','эпюр монжа','чертеж монжа','комплексный чертеж','ортогональные проекции']],
[.6,['проекция','проецирование','проецировать','проекции']],
[.75,['пересечение прямых','пересекающиеся прямые','пересекаются прямые','точка пересечения прямых','пересекаются ли прямые']],
[.75,['скрещивающиеся прямые','скрещиваются','скрещивающихся','не пересекаются и не параллельны']],
[.7,['угол наклона','угол к плоскости','угол с плоскостью проекций','угол наклона прямой','альфа','бета']],
[.7,['перпендикуляр','перпендикулярно','под прямым углом','90 градусов','ортогонально','нормаль']],
[.7,['плоскость общего положения','произвольная плоскость','наклонная плоскость']],
[.7,['проецирующая плоскость','плоскость в линию','вырожденная плоскость']],
[.75,['замена плоскостей проекций','метод замены','перемена плоскостей','новая ось','новая плоскость проекций']],
[.7,['вращение','поворот','повернуть','вращать вокруг оси']],
[.6,['принадлежность точки','точка лежит','точка принадлежит','лежит на','принадлежит плоскости']],
[.6,['длина отрезка','длину отрезка','размер отрезка']],
[.7,['резьба','резьбовое соединение','метрическая резьба','болт','винт','гайка','шпилька']],
[.75,['штриховка','штриховать','материал в разрезе']],
[.75,['размеры','проставить размеры','нанести размеры','размерные линии','выносные линии','габаритные размеры']],
[.75,['формат','форматы листа','рамка чертежа','основная надпись','штамп','угловой штамп','лист а4','формат а4']],
[.7,['масштаб','масштабы','уменьшение','увеличение','1 1']],
[.7,['эскиз','набросок','sketch']],
[.7,['сопряжение','скруглить','скругление','скруглённый угол','закругление','радиус скругления','плавный переход','галтель']],
[.65,['наклонный отрезок','наклонён','наклонный','отрезок общего положения','истинная длина','натуральная величина']],
[.7,['пи 1','пи один','π1','горизонтальная плоскость проекций','плоскость пи один']],
[.7,['пи 2','пи два','π2','фронтальная плоскость проекций','плоскость пи два']],
[.7,['пи 3','пи три','π3','профильная плоскость проекций','плоскость пи три']],
[.6,['перпендикуляр из точки','опустить перпендикуляр','расстояние от точки до прямой','высота из точки']],
[.6,['ребро жёсткости','тонкая стенка','спица','не штрихуют']],
[.6,['надпись а а','обозначение разреза','буквы над разрезом','а-а','секущая плоскость','линия сечения']],
[.6,['с чего начать','как приступить','алгоритм решения','порядок действий','как решать']],
[.65,['вид спереди','главный вид','фасад']],
[.65,['вид сверху','план']],
[.65,['вид слева','профильный вид']],
[.7,['третий вид','недостающий вид','по двум видам построить третий']],
[.6,['рк','рубежка','рубежный контроль','контрольная','кр']],
[.6,['координаты точки','х у з','три координаты','четверть','октант']],
[.7,['параллельные прямые','параллельность','параллельны']],
[.7,['линия пересечения плоскостей','пересечение плоскостей','две плоскости пересекаются']],
[.7,['пересечение прямой с плоскостью','прямая и плоскость','точка встречи','где прямая входит в плоскость']],
[.6,['развертка','развернуть','развертка поверхности']],
[.6,['сечение поверхности','сечение плоскостью','сечение тела']],
[.55,['конус','цилиндр','сфера','шар','призма','пирамида','тор']]
];
const WEAK=[[.22,['разрез','сечение']]];
let SYN=null;
function prepSyn(){
SYN=[];const mk=a=>a.map(p=>tokens(p).filter(t=>!STOP.has(t.w)).map(t=>t.s));
for(const[w,a]of SYN_RAW.concat(WEAK)){SYN.push({w,ph:mk(a)});}
}
const SRC=[];
function register(kind,fn){SRC.push({kind,fn});DOCS=null;}
let DOCS=null,BYKEY=null;
const seg=(l,t)=>({l:l||'',t:t||''});
function blocksToSegs(bl,segs,errs){
(bl||[]).forEach(b=>{
switch(b.t){
case'text':case'tip':case'epure':segs.push(seg('',flat(b.c)));break;
case'rule':segs.push(seg('',flat((b.h||'')+'. '+b.c)));break;
case'warn':{const s=flat(b.c);errs.push(s);segs.push(seg('Ошибка',s));break;}
case'steps':segs.push(seg(b.h||'Шаги',flat(b.items)));break;
case'table':segs.push(seg('',flat(b.head)+'. '+flat(b.rows)));break;
case'check':(b.q||[]).forEach(q=>segs.push(seg('Проверка',flat(q.q)+'. '+flat(q.e))));break;
}
});
}
function taskSegs(t,segs){
if(t.intro)segs.push(seg('Условие',flat(t.intro)));
if(t.given)segs.push(seg('Дано',flat(t.given)));
(t.steps||[]).forEach((s,i)=>segs.push(seg('Шаг '+(i+1)+' · '+flat(s.t),flat(s.t)+'. '+flat(s.d)+'. '+flat(s.why))));
if(t.ans)segs.push(seg('Ответ',flat(t.ans)));
if(noteShort(t.note))segs.push(seg('Заметка',flat(noteShort(t.note))));
}
function docSubj(d){const t=d.type||'';
if(/^ig-|^part$/.test(t))return'ig';if(/^ng-/.test(t))return'ng';
if(t==='topic'){const tp=((root.TOPICS&&TOPICS.list)||[]).find(x=>'topic:'+x.id===d.key);return tp&&tp.subj==='ig'?'ig':'ng';}
if(d.key==='tool:epure')return'all';
return /^#\/ig(\b|\d)/.test(d.href||'')?'ig':'ng';}
function buildDocs(){
const docs=[];const T=(root.TAGS&&root.TAGS.map)||{};
const add=d=>{const t=T[d.key];d.kw=(d.kw||[]).concat(t&&t.kw||[]);d.sym=(d.sym||[]).concat(t&&t.sym||[]);if(t&&t.topic)d.topic=t.topic;
d.segs=d.segs||[];d.err=d.err||'';d.subj=d.subj||docSubj(d);docs.push(d);};
const nm=(s,n)=>{s=stripHTML(s);return s.length>n?s.slice(0,n-1).trim()+'…':s;};
const S=k=>{try{return SUBJ[k].name;}catch(e){return k;}};
const g=(f)=>{try{return f();}catch(e){return null;}};
(g(()=>COURSE)||[]).forEach(l=>{const segs=[],errs=[];if(l.goal)segs.push(seg('Цель',flat(l.goal)));blocksToSegs(l.blocks,segs,errs);
add({key:'ng-lesson:'+l.id,type:'ng-lesson',grp:'u',label:'Урок '+l.id,title:l.title,kw:[l.part],segs,err:errs.join(' '),href:Hh('ng','path',l.id),where:'Теория · урок '+l.id});});
((g(()=>WB3.tasks))||[]).forEach(t=>{const segs=[];taskSegs(t,segs);
add({key:'ng-task:'+t.n,type:'ng-task',grp:'e',label:'Задача №'+t.n,title:stripHTML(t.q),kw:[t.sec,t.conf].filter(x=>typeof x==='string').concat([String(t.n),'задача '+t.n,'задача №'+t.n,'№'+t.n]),segs,href:Hh('ng','tasks',t.n),where:'Тетрадь · №'+t.n+' — разбор по шагам'});});
((g(()=>TK3))||[]).forEach(tk=>(tk.tasks||[]).forEach(t=>{const segs=[];taskSegs(t,segs);
add({key:'ng-ticket:'+t.key,type:'ng-ticket',grp:'e',label:tk.title+' · '+(t.idx||''),title:stripHTML(t.q),kw:[tk.title,'билет кафедры'],segs,href:Hh('ng','check','tickets',t.key),where:'Подготовка к РК · '+tk.title+', задание '+(t.idx||'')});}));
((g(()=>QUIZ))||[]).forEach((q,i)=>add({key:'ng-quiz:'+i,type:'ng-quiz',grp:'c',label:'Тест',title:stripHTML(q.q),kw:[q.t],
segs:[seg('Ответ',flat(q.o&&q.o[q.c])+'. '+flat(q.e)),seg('Варианты',flat(q.o))],href:Hh('ng','check','quiz'),where:'Подготовка к РК · Быстрый тест · '+(q.t||'вопрос')}));
((g(()=>ALL_THEORY)||g(()=>THEORY))||[]).forEach(t=>add({key:'ng-theory:'+t.id,type:'ng-theory',grp:'u',label:t.id>100?'Вопрос РК1':'Вопрос РК1 №'+t.id,title:stripHTML(t.q),kw:[t.block].concat(t.tags||[]),
segs:[seg('Кратко',flat(t.short)),seg('',flat(t.a))],href:Hh('ng','cheat','th',t.id),where:'Шпаргалка · 22 вопроса РК1'}));
((g(()=>RK2.Q))||[]).forEach(t=>{const M=(g(()=>RK2.MODS)||[]).find(m=>m.id===t.m)||{};
add({key:'ng-rk2q:'+t.n,type:'ng-theory',grp:'u',label:'Вопрос РК2 №'+t.n,title:t.q,kw:['рк2','рк 2','рубежный контроль 2',M.t||''].concat(t.keys||[]),
segs:[seg('Кратко',flat(t.short)),seg('',flat(t.a))],href:Hh('ng','rk2','q',t.n),where:'РК2 · '+(M.t||'26 вопросов')});});
((g(()=>CHEAT))||[]).forEach((c,i)=>add({key:'ng-cheat:'+i,type:'ng-cheat',grp:'u',label:'Шпаргалка',title:c[0],segs:[seg('',flat(c[1]))],href:Hh('ng','cheat'),where:'Шпаргалка · формулы и правила'}));
const LA=g(()=>LAB_AT),LI=g(()=>LAB_INFO);if(LA&&LI)Object.keys(LA).forEach(id=>LA[id].forEach(k=>{if(!LI[k])return;
add({key:'tool:lab-'+k,type:'tool',grp:'v',label:'Интерактив',title:LI[k].split(':')[0].split('.')[0],segs:[seg('',LI[k])],kw:['двигай точки','лаборатория'],href:Hh('ng','path',id),where:S('ng')+' · урок '+id+' · интерактив'});}));
if(root.IG){
(g(()=>IG.lessons())||[]).forEach(l=>{const segs=[],errs=[];if(l.goal)segs.push(seg('Цель',flat(l.goal)));blocksToSegs(l.blocks,segs,errs);
add({key:'ig-lesson:'+l.id,type:'ig-lesson',grp:'u',label:'Урок ИГ '+l.id,title:l.title,kw:[l.part],segs,err:errs.join(' '),href:Hh('ig','path',l.id),where:S('ig')+' · Путь · урок '+l.id});});
((IG.db&&IG.db.rk)||[]).forEach(q=>add({key:'ig-rk:'+q.n,type:'ig-rk',grp:'u',label:'Вопрос к РК №'+q.n,title:stripHTML(q.q),kw:[q.grp,q.tag].filter(Boolean),segs:[seg('',flat(q.a)),seg('Проще говоря',flat(q.ex))],href:Hh('ig','check',q.n),where:S('ig')+' · Проверь себя · вопрос '+q.n}));
(g(()=>IG.labs())||[]).forEach(l=>{const segs=[seg('Цель',flat(l.goal)),seg('Инструменты',flat(l.tools))];(l.steps||[]).forEach((s,i)=>segs.push(seg('Шаг '+(i+1),flat(s))));if(l.check)segs.push(seg('Проверка',flat(l.check)));
add({key:'ig-lab:'+l.n,type:'ig-lab',grp:'e',label:'Лаб №'+l.n,title:l.title,kw:['компас','построить в компас'],segs,err:flat(l.mistakes),href:Hh('ig','parts',l.n),where:S('ig')+' · Детали · лабораторная '+l.n});});
(g(()=>IG.ref)||[]).forEach((r,i)=>add({key:'ig-ref:'+i,type:'ig-ref',grp:'u',label:'Справка',title:r[0],segs:[seg('',flat(r[1]))],href:Hh('ig','cheat'),where:S('ig')+' · Шпаргалка'}));
}
{const chunks=t=>{const out=[];let cur='';String(t).replace(/([.!?:;])\s+/g,'$1\n').split('\n').forEach(x=>{if((cur+' '+x).length>320&&cur){out.push(seg('',cur));cur=x;}else cur=cur?cur+' '+x:x;});if(cur)out.push(seg('',cur));return out;};
const KW=['инженерная графика','черчение','ескд','гост'];
(g(()=>IGUI.TH)||[]).forEach(t=>add({key:'ig-th:'+t.id,type:'ig-theory',grp:'u',label:'Теория ЕСКД',title:t.t,kw:KW.concat([t.t]),segs:chunks(stripHTML(t.b)),
href:Hh('ig','theory',t.id),where:S('ig')+' · Теория ЕСКД · '+t.t}));
const VR=g(()=>window.IG_VARS);
if(VR){const how='Главный вид — половина вида и половина фронтального разреза; вид слева — половина вида и половина профильного разреза; вид сверху; наклонное сечение А–А. В каждом варианте — условие, деталь в 3D с разрезами, построение по шагам и готовый лист (чистовик и черновик).';
add({key:'ig-hw2',type:'ig-hw',grp:'e',label:'ДЗ № 2',title:'ДЗ № 2 «Построение изображений» — все 30 вариантов с решением',kw:['дз 2','дз №2','домашнее задание 2','построение изображений','мой вариант','варианты','лист а3'],segs:[seg('',how)],
href:Hh('ig2'),where:S('ig')+' · ДЗ № 2'});
Object.keys(VR).map(Number).filter(n=>n>0).sort((a,b)=>a-b).forEach(n=>add({key:'ig-hw2:'+n,type:'ig-hw',grp:'e',label:'ДЗ № 2 · вариант '+n,
title:'ДЗ № 2, вариант '+n+' — построение изображений',kw:['вариант '+n,'вариант №'+n,'дз 2 вариант '+n,'вариант '+n+' дз 2','дз №2 вариант '+n,'дз 2','построение изображений','разрез','сечение'],segs:[seg('',how)],
href:Hh('ig2',n),where:S('ig')+' · ДЗ № 2 · вариант '+n}));}
(g(()=>window.IG_WB)||[]).forEach(t=>add({key:'ig-wb:'+t.n,type:'ig-task',grp:'e',label:'Рабочая тетрадь · рис. '+t.fig,title:t.n+'. '+t.title+' — рис. '+t.fig+', стр. '+t.page,
kw:['рабочая тетрадь','рис '+t.fig,'рисунок '+t.fig,'тела с отверстиями','сквозное отверстие','вид слева','разрезы',t.title],segs:[seg('Задание',stripHTML(t.q)),seg('',stripHTML(t.why||''))],
href:Hh('ig','wb',t.n),where:S('ig')+' · Рабочая тетрадь · раздел 5'}));
const ST3=g(()=>IGL.ST);if(ST3&&ST3.length)add({key:'ig-learn',type:'ig-lesson',grp:'u',label:'Учиться',title:'Виды, разрезы и сечения по шагам: как из детали получается чертёж',
kw:['как построить вид слева','вид слева по двум видам','как построить разрез','как построить сечение','половина вида половина разреза','с чего начать дз 2','проекционная связь'],
segs:ST3.map((x,i)=>seg('Шаг '+(i+1)+' · '+stripHTML(x.t),stripHTML([].concat(x.act||[]).join('. ')+'. '+(x.why||'')))),href:Hh('ig','learn'),where:S('ig')+' · Учиться'});
const PX=g(()=>IGL.PEX());if(PX&&PX.length)add({key:'ig-points',type:'ig-lesson',grp:'u',label:'Учиться',title:'Научись защищать точки: как найти две недостающие проекции точки на чертеже',
kw:['защита чертежа','защита дз 2','проекции точки','найти проекции точки','недостающие проекции','третья проекция точки','точка на конусе','точка на цилиндре','способ параллелей','видимость точки','линии связи'],
segs:PX.flatMap(E=>E.s.map((x,i)=>seg('Точка '+E.n+' · '+stripHTML(x.t),stripHTML(x.act.join('. ')+(x.why?'. '+x.why:''))))),href:Hh('ig','points'),where:S('ig')+' · Учиться · Защита: проекции точки'});
}
(root.PART_DEFS||[]).slice().sort((a,b)=>a.n-b.n).forEach(d=>{const segs=[seg('Чему учит',flat(d.teaches))];(d.ops||[]).forEach((o,i)=>segs.push(seg('Операция '+(i+1)+' · '+flat(o.name),flat(o.name)+'. '+flat(o.hint)+'. '+flat(o.komp))));
add({key:'part:'+d.id,type:'part',grp:'v',label:'Деталь '+d.n,title:d.title,kw:['3d модель детали','разрез детали','вид','чертеж детали'],segs,href:Hh('part'),where:S('ig')+' · Детали · 3D-модель'});});
[['epure','3D-модель и эпюр: двигай точки в пространстве и смотри чертёж','v',Hh('epure'),'3D-модель и эпюр','Двигай точки в пространстве и на чертеже, смотри проекции, линии связи, координаты.',['3д эпюр','эпюр онлайн','интерактив']],
['surf','Как образуются поверхности: коноид, геликоид, гиперболоид, тор — образующая движется, поверхность заметается (3D)','v',Hh('ng','surf'),'Поверхности · интерактив','Образующая скользит по направляющим, вращается или движется по винту; проекции на π₁ и π₂, точка на поверхности.',['коноид','геликоид','цилиндроид','косая плоскость','гиперболический параболоид','гиперболоид','поверхность вращения','тор','сфера','образующая','направляющая','плоскость параллелизма','поверхности 3д']],
['train','Пробный РК: карточки и экзамен','c',Hh('ng','check','train'),'Подготовка к РК · Пробный РК','Карточки с интервальным повторением, режим экзамен, карта слабых мест.',['карточки','повторить','экзамен']],
['quiz','Тест на время по начертательной геометрии','c',Hh('ng','check','quiz'),'Подготовка к РК · Быстрый тест','Короткий тест на время; ошибки разбираются.',['тест онлайн','проверить себя']],
['tickets','Билеты РК1 с разбором','c',Hh('ng','check','tickets'),'Подготовка к РК · Билеты','Билеты РК1 с пошаговым разбором.',['билеты','экзамен','рк']],
['rk2','РК2 за 9 шагов: все типы задач билета, прогресс 0–100 %, пробный РК2','c',Hh('ng','rk2'),'Подготовка к РК · РК2','Девять типов задач билета РК2 по шагам: суть, порядок построения каждым способом, задачи с проверкой ответа. Шкала готовности и пробный РК2 посложнее настоящего.',['рк2','рк 2','рубежный контроль 2','готовность','замена плоскостей проекций','вращение','преобразование чертежа','9 типов','типы задач рк2']],
['surfx','Линии пересечения поверхностей в 3D: два цилиндра, сфера и цилиндр, конус, тор — проницание, врезка, теорема Монжа','v',Hh('ng','surf','x'),'Поверхности · интерактив','Линия пересечения вычисляется вживую: двигай поверхность — линия распадается на эллипсы, касается, рвётся. Плоскости и сферы-посредники, проекции на π₁ и π₂.',['линия пересечения поверхностей','пересечение поверхностей','проницание','врезка','теорема монжа','кривая вивиани','посредники','концентрические сферы','соосные поверхности','пересечение цилиндров']],
['rk2all','РК2: все тренировки — модули, «Вижу», 26 вопросов, готовность по слоям','c',Hh('ng','rk2','all'),'Подготовка к РК · РК2','Пять модулей по вопросам кафедры, задания-картинки, задачи с оценкой уверенности.',['модули рк2','вижу','уверенность']],
['rkgame','Сдашь РК2? Пробный билет-игра: 10 заданий по начерту и инже на время','c',Hh('rk'),'Подготовка к РК · Сдашь РК2?','Билет-игра: эпюры, виды, разрезы, ГОСТ. Очки, серия, в конце — результат по темам и что повторить.',['сдашь ли рк2','пробный билет','рк2 инжа','рк2 инженерная графика','вид слева','разрез','игра','тест рк2']],
['rk2mock','Пробный РК2: три задачи билета на время','c',Hh('ng','rk2','x'),'Подготовка к РК · РК2','Новый билет каждый раз: три задачи посложнее настоящих, секундомер, ответ числом и разбор после сдачи.',['пробный рк2','рк2 на время','генератор билетов рк2']],
['rk3','Подготовка к РК3, 11 шагов: фигура на прямой без преобразования, касательная плоскость и нормаль, линии пересечения — пробный билет из двух листов и прогресс','c',Hh('ng','rk3'),'Подготовка к РК · РК3','Одиннадцать типов задач билета РК3: перпендикуляр к прямой, вершина на другой прямой, фигура на прямой (квадрат, ромб, треугольники, параллельные прямые); касательная плоскость к сфере, конусу, тору; прямая и поверхность, проецирующая поверхность, плоскости-посредники, сферы с постоянным и с переменным центром. Теория к билету, разбор по шагам, пробный билет на двух листах.',['рк3','рк 3','касательная плоскость','нормаль к поверхности','линия пересечения','эксцентрические сферы','концентрические сферы','без преобразования чертежа','распечатать задачи рк3']],
['rk3mock','Пробный РК3: три задачи — А, Б, В — на время','c',Hh('ng','rk3','x'),'Подготовка к РК · РК3','Новый билет каждый раз: фигура на прямой, касательная плоскость, пересечение. Можно распечатать, секундомер, решение красным поверх условия.',['пробный рк3','рк3 на время','билет рк3']],
['learn','Тренировка дня: повторение задач, карточки, типы задач вперемешку','c',Hh('ng','learn'),'Учиться самому · Тренировка дня','Разобранные задачи возвращаются через 1, 3, 7, 16, 35 дней — реши по памяти и оцени себя. Почему так учиться: вспоминать, повторять с перерывами, перемешивать.',['как учиться','как запомнить','повторение','тренировка','самостоятельно','методика','как готовиться']],
['kind','Узнай тип задачи — какой способ применить','c',Hh('ng','learn','kind'),'Учиться самому · Узнай тип задачи','Задачи из тетради вперемешку: определи тему и способ, не решая до конца.',['какой способ','с чего начать','тип задачи','не знаю как начать','какой метод']],
['space','Тренажёр пространства: эпюр ↔ пространство, виды, тело по видам, вращение','c',Hh('ng','learn','space'),'Учиться самому · Тренажёр пространства','Не вижу пространство? Это тренируется: отрезок на эпюре и в пространстве, вид тела спереди, сверху и слева, тело по трём видам, мысленное вращение. Замер — узнай уровень и рост.',['не вижу пространство','пространственное мышление','пространственное воображение','виды детали','три вида','вид слева','вид сверху','мысленное вращение','представить в пространстве','как научиться видеть']],
['corner','Угол плоскостей проекций из листа A4 — заготовка для печати','v',Hh('ng','learn','space'),'Учиться самому · Руками','Квадрат с π₁, π₂, π₃ и осями: согни — получится угол трёх плоскостей; разверни — эпюр. Постоянная прямая — сгиб, где совпадают оси y.',['модель плоскостей проекций','угол из бумаги','развертка плоскостей','распечатать','макет']],
].forEach(a=>add({key:'tool:'+a[0],type:'tool',grp:a[2],label:'Инструмент',title:a[1],segs:[seg('',a[5])],kw:a[6],href:a[3],where:a[4]}));
const topicKw=id=>{const kw=[],sym=[];Object.keys(T).forEach(k=>{const e=T[k];if(e&&e.topic===id){(e.kw||[]).forEach(x=>kw.push(x));(e.sym||[]).forEach(x=>sym.push(x));}});((root.SYMPTOMS&&SYMPTOMS.list)||[]).forEach(x=>{if(x.topic===id)sym.push(x.text);});return{kw:kw.slice(0,60),sym:sym.slice(0,30)};};
((root.TOPICS&&TOPICS.list)||[]).forEach(t=>{const tk=topicKw(t.id);add({key:'topic:'+t.id,type:'topic',grp:'u',label:'Тема',title:t.title,kw:tk.kw,sym:tk.sym,segs:[seg('Зачем',flat(t.why)),seg('',flat(t.build||''))].concat((t.mistakes||[]).map(m=>seg('Ошибка',flat(m)))),err:flat(t.mistakes),href:Hh('topic',t.id),where:'Тема · '+t.title});});
const gen=(kind,grp,label,href,where)=>(it,i)=>{const n=it.n!=null?it.n:(it.id!=null?it.id:i+1);const title=stripHTML(it.title||it.q||it.name||it.task||('№'+n));
const segs=[];for(const k in it){if(/^(n|id|title|q|name|href|fig|scene)$/.test(k))continue;const s=flat(it[k]);if(s)segs.push(seg(/^(steps|s)$/.test(k)?'Шаги':'',s));}
add({key:kind+':'+n,type:kind,grp,label:label+' '+n,title,kw:[it.sec,it.grp,it.tag,it.part].filter(x=>typeof x==='string'),segs,href:it.href||href(n,it),where:where(n,it)});};
const igT=g(()=>root.IG&&IG.tasks&&IG.tasks());if(igT&&igT.length)igT.forEach(gen('ig-task','e','Задача ИГ',(n)=>Hh('ig','tasks',n),(n)=>S('ig')+' · Задачи · №'+n));
const hwF=g(()=>(root.NGHW&&(NGHW.list?NGHW.list():NGHW.tasks&&NGHW.tasks()))||(root.HW&&HW.list&&HW.list())||(root.NG_HW&&NG_HW.list&&NG_HW.list()));
if(hwF&&hwF.length)hwF.forEach(gen('ng-hw','e','ДЗ',(n)=>Hh('ng','hw',n),(n)=>S('ng')+' · ДЗ · №'+n));
const ihF=g(()=>root.IGHW&&IGHW.list&&IGHW.list());
if(ihF&&ihF.length)ihF.forEach(gen('ig-hw','e','ДЗ ИГ',(n)=>Hh('ig','hw',n),(n)=>S('ig')+' · Домашки · ДЗ №'+n));
SRC.forEach(s=>{const arr=g(s.fn);(arr||[]).forEach((it,i)=>{if(it&&it.key&&it.title){it.type=it.type||s.kind;it.grp=it.grp||'e';add(it);}});});
return docs;
}
const FW=[3,2.6,2.8,1,1.3],FB=[.3,.3,.3,.6,.5];
let P=null,VOC=null,N=0,AVG=null,IDFC=new Map();
let BB=null;
function build(){if(!BB)BB={t0:performance.now(),docs:null,i:0};while(!buildMore(Infinity));}
function buildMore(ms){const t1=performance.now();
if(!BB)BB={t0:t1,docs:null,i:0};
if(!BB.docs){BB.docs=buildDocs();BB.BYKEY={};BB.P=new Map();BB.lens=[0,0,0,0,0];if(performance.now()-t1>ms)return false;}
const D=BB.docs,lens=BB.lens,PM=BB.P,BK=BB.BYKEY;
for(;BB.i<D.length;BB.i++){const d=D[BB.i],di=BB.i;
if(performance.now()-t1>ms)return false;
BK[d.key]=d;
const fields=[d.title,(d.kw||[]).join('. '),(d.sym||[]).join('. '),d.segs.map(s=>s.t).join(' '),d.err];
d.len=[0,0,0,0,0];d.tstr=[];
fields.forEach((txt,f)=>{
const tk=tokens(txt||'');d.len[f]=tk.length;lens[f]+=tk.length;
if(f<3||f===3)d.tstr[f]=' '+tk.map(t=>t.s).join(' ')+' ';
for(const t of tk){let e=PM.get(t.s);if(!e){e={df:0,d:new Map()};PM.set(t.s,e);}
let r=e.d.get(di);if(!r){r=[0,0,0,0,0];e.d.set(di,r);e.df++;}r[f]++;}
});
d.tnorm=d.tstr[0];
d.tri=tri(norm2(d.title+' '+(d.kw||[]).join(' ')+' '+(d.sym||[]).join(' ')));
}
N=D.length;AVG=lens.map(l=>Math.max(1,l/Math.max(1,N)));
P=PM;BYKEY=BK;
VOC=[...P.keys()].sort();
IDFC=new Map();
DOCS=D;build.ms=performance.now()-BB.t0;BB=null;
return true;
}
const norm2=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim();
function tri(s){const r=new Set();s=' '+s+' ';for(let i=0;i<s.length-2;i++)r.add(s.substr(i,3));return r;}
function idf(term){let v=IDFC.get(term);if(v==null){const e=P.get(term);const df=e?e.df:0;v=Math.log(1+(N-df+.5)/(df+.5));IDFC.set(term,v);}return v;}
function dist(a,b,mx){
const la=a.length,lb=b.length;if(Math.abs(la-lb)>mx)return mx+1;
let p2=null,p1=[],c=[];for(let j=0;j<=lb;j++)p1[j]=j;
for(let i=1;i<=la;i++){c=[i];let mn=i;
for(let j=1;j<=lb;j++){const cost=a.charCodeAt(i-1)===b.charCodeAt(j-1)?0:1;
let v=Math.min(p1[j]+1,c[j-1]+1,p1[j-1]+cost);
if(p2&&i>1&&j>1&&a.charCodeAt(i-1)===b.charCodeAt(j-2)&&a.charCodeAt(i-2)===b.charCodeAt(j-1))v=Math.min(v,p2[j-2]+1);
c[j]=v;if(v<mn)mn=v;}
if(mn>mx)return mx+1;p2=p1;p1=c;}
return p1[lb];
}
function resolve(tk,opt){
const out=new Map(),put=(t,w)=>{if((out.get(t)||0)<w)out.set(t,w);};
const ex=P.has(tk.s)?tk.s:(P.has(tk.w)?tk.w:null);
if(ex){put(ex,1);if(tk.w!==ex&&P.has(tk.w))put(tk.w,1);}
const pref=(opt.last||tk.ab)&&tk.w.length>=2;
if(!ex){
if(pref&&tk.w.length>=2){const a=tk.w;for(const v of VOC){if(v.startsWith(a))put(v,.7);}}
if(tk.w.length>=4){const mx=tk.w.length>=7?2:1;const fz=[];
for(const v of VOC){if(Math.abs(v.length-tk.w.length)>mx+1)continue;
let d=dist(tk.w,v,mx);if(d>mx&&tk.s!==tk.w)d=dist(tk.s,v,mx);
if(d<=mx){fz.push([v,d===1?.65:.4]);}}
if(fz.length){const mxdf=Math.max(...fz.map(x=>P.get(x[0]).df));fz.forEach(x=>put(x[0],x[1]*Math.sqrt(P.get(x[0]).df/mxdf)));}}
if(!out.size&&tk.w.length>=4&&tk.w.length<=12){
const a=tk.s.length>=4?tk.s:tk.w;for(const v of VOC){if(v.length>=4&&a.startsWith(v)&&a.length-v.length<=3)put(v,.45);}}
}
return[...out].map(a=>({t:a[0],w:a[1]}));
}
function vocabHit(text){const tk=tokens(text).filter(t=>!STOP.has(t.w));if(!tk.length)return 0;let h=0;for(const t of tk){if(P.has(t.s)||P.has(t.w))h++;}return h/tk.length;}
function detectIntent(n){const r={kinds:{},names:[]};for(const[nm,re,kinds]of INTENT){if(re.test(n)){r.names.push(nm);kinds.forEach(k=>r.kinds[k]=(r.kinds[k]||0)+1);}}return r;}
function variants(toks){
if(!SYN)prepSyn();
const out=[{toks,w:1}];const st=toks.map(t=>t.s);
for(const g of SYN){for(let a=0;a<g.ph.length;a++){const p=g.ph[a];if(!p.length)continue;
for(let i=0;i+p.length<=st.length;i++){let ok=true;for(let j=0;j<p.length;j++)if(st[i+j]!==p[j]){ok=false;break;}if(!ok)continue;
for(let b=0;b<g.ph.length;b++){if(b===a||!g.ph[b].length)continue;const q=g.ph[b];
const nt=toks.slice(0,i).concat(q.map(s=>({w:s,s,i:-1,e:-1,ab:false,syn:true})),toks.slice(i+p.length));out.push({toks:nt,w:g.w});if(out.length>14)return out;}}}}
return out;
}
function search(q0){
if(!DOCS)build();
const ended=/\s$/.test(q0);let q=q0.trim().replace(/(^|\s)(че|чё|чо|шо)(?=\s|$)/gi,'$1что');if(!q)return null;
let fixed=null;
if(!/[а-яё]/i.test(q)&&/[a-z\[\];',.`]/i.test(q)){const c=fromLatin(q);if(vocabHit(c)>vocabHit(q)){fixed=c;q=c;}}
const n=norm2(q),intent=detectIntent(n);
let toks=tokens(q);const all=toks;toks=toks.filter(t=>!STOP.has(t.w));if(!toks.length)toks=all;
if(!toks.length)return{q,fixed,items:[],groups:[],intent,toks:[]};
const last=toks.length?toks[toks.length-1]:null;const isLast=t=>!ended&&t===last;
const vars=variants(toks);
const score=new Map();
const hitAll=new Set();
for(const v of vars){
const slots=[];v.toks.forEach(t=>{const m=resolve(t,{last:isLast(t)});if(m.length)slots.push({t,m,idf:Math.max(...m.map(x=>idf(x.t)))});});
if(!slots.length)continue;
const totI=slots.reduce((a,s)=>a+s.idf,0);
const cand=new Map();
slots.forEach((s,si)=>s.m.forEach(x=>{const e=P.get(x.t);e.d.forEach((tf,di)=>{let c=cand.get(di);if(!c){c=new Array(slots.length).fill(null);cand.set(di,c);}
const d=DOCS[di];let tfw=0;for(let f=0;f<5;f++){if(tf[f])tfw+=FW[f]*tf[f]/(1-FB[f]+FB[f]*d.len[f]/AVG[f]);}
const sc=x.w*idf(x.t)*(tfw*2.2/(tfw+1.2));if(!c[si]||c[si].sc<sc)c[si]={sc,tf,t:x.t};});}));
const qstr=' '+slots.map(s=>s.m[0].t).join(' ')+' ';
const phr=slots.length>1?' '+v.toks.map(t=>t.s).join(' ')+' ':null;
const core=v.toks.filter(t=>!/^(постро|найт|наход|определ|провест|провод|начерт|изобраз|сдела|получ)/.test(t.s)),phr2=core.length>1&&core.length<v.toks.length?' '+core.map(t=>t.s).join(' ')+' ':null;
cand.forEach((c,di)=>{
let s=0,mi=0,inT=0,symk=0;const hs=[];
c.forEach((x,si)=>{if(!x)return;s+=x.sc;mi+=slots[si].idf;if(x.tf[0])inT++;if(x.tf[1]||x.tf[2])symk++;hs.push(x.t);});
const cov=mi/totI;if(slots.length>=3&&cov<.4)return;if(slots.length===2&&cov<.3)return;
s*=.3+.7*Math.pow(cov,1.2);
const d=DOCS[di];
if(phr){if(d.tstr[0].includes(phr))s*=1.7;else if(d.tstr[1].includes(phr)||d.tstr[2].includes(phr))s*=1.6;else if(d.tstr[3].includes(phr))s*=1.25;
else if(phr2){if(d.tstr[0].includes(phr2))s*=1.7;else if(d.tstr[1].includes(phr2)||d.tstr[2].includes(phr2))s*=1.6;else if(d.tstr[3].includes(phr2))s*=1.25;}}
s*=1+.5*inT/slots.length;if(symk)s*=1.12;
if(slots.length===1&&d.tnorm===' '+slots[0].m[0].t+' ')s*=1.4;
s*=v.w;
const cur=score.get(di);if(!cur||cur.s<s)score.set(di,{s,v});hs.forEach(h=>hitAll.add(h));
});
}
const res=[];score.forEach((r,di)=>{const d=DOCS[di];let s=r.s*(KIND_PRIOR[d.type]||1);
const im=intent.kinds[d.type];if(im)s*=1+.22*Math.min(2,im);
if(intent.names.includes('why')&&d.err)s*=1.06;
if(!d.kwn){d.kwn=new Set((d.kw||[]).concat(d.sym||[]).map(norm2));}
const ex=d.kwn.has(n);if(ex)s*=2.2;
res.push({d,s,ex});});
res.sort((a,b)=>b.s-a.s);
if(res.length>2&&!res[0].ex){const vote=new Map(),tid=d=>d.type==='topic'?d.key.slice(6):d.topic;
res.slice(0,14).forEach((r,i)=>{const t=tid(r.d)||'·';vote.set(t,(vote.get(t)||0)+r.s/(1+.14*i));});
const vs=[...vote.entries()].sort((x,y)=>y[1]-x[1]);if(vs.length&&vs[0][0]==='·')vs.length=0;
if(vs.length&&(vs.length===1||vs[0][1]>=1.35*vs[1][1])){const win=vs[0][0],total=[...vote.values()].reduce((x,y)=>x+y,0);
if(vs[0][1]>=.45*total){let card=res.find(r=>r.d.key==='topic:'+win);
if(!card){const di=DOCS.findIndex(d=>d.key==='topic:'+win);if(di>=0){card={d:DOCS[di],s:0};res.push(card);}}
if(card){card.s=Math.max(card.s,res[0].s*(card===res[0]?1:1.06));res.sort((a,b)=>b.s-a.s);}}}}
const top=res.length?res[0].s:0;const items=res.filter(r=>r.s>=top*.2).slice(0,60);
return{q,fixed,intent,toks,items,hits:hitAll,vars,ms:0};
}
function nearest(q,k){
if(!DOCS)build();const qt=tri(norm2(q));if(!qt.size)return[];
const out=[];DOCS.forEach(d=>{let c=0;qt.forEach(t=>{if(d.tri.has(t))c++;});if(!c)return;
out.push({d,s:c/(qt.size+d.tri.size-c)*(d.type==='topic'?1.6:d.type.endsWith('lesson')?1.3:d.type.endsWith('theory')||d.type.endsWith('rk')?1.1:.8)});});
out.sort((a,b)=>b.s-a.s);return out.slice(0,k||4);
}
function markText(text,hits,from,to){
let out='',pos=from;const re=new RegExp(TOKRE.source,'gi');re.lastIndex=from;let m;
while((m=re.exec(text))&&m.index<to){const w=nTok(m[0]);if(w.length<2)continue;const end=Math.min(to,m.index+m[0].length);
if(hits.has(stem(w))||hits.has(w)){out+=esc(text.slice(pos,m.index))+'<mark>'+esc(text.slice(m.index,end))+'</mark>';pos=end;}}
return out+esc(text.slice(pos,to));
}
function snippet(d,hits,qToks){
let best=null;
for(const sg of d.segs){const text=sg.t;if(!text)continue;const tk=tokens(text);if(!tk.length)continue;
const hp=[];tk.forEach((t,i)=>{if(hits.has(t.s)||hits.has(t.w))hp.push(i);});
if(!hp.length)continue;
let bw=null;for(let a=0;a<hp.length;a++){const set=new Set();let b=a;while(b<hp.length&&hp[b]-hp[a]<20){set.add(tk[hp[b]].s);b++;}const sc=set.size*10+(b-a);
if(!bw||sc>bw.sc)bw={sc,a:hp[a]};}
const sc=bw.sc+(sg.l&&/^(Ошибка|Ответ|Кратко|Цель)/.test(sg.l)?.5:0);
if(!best||sc>best.sc)best={sc,sg,tk,a:bw.a};
}
if(best){const{sg,tk,a}=best,text=sg.t;
let s0=Math.max(0,a-5),e0=Math.min(tk.length-1,s0+22);
let from=tk[s0].i,to=tk[e0].e;
const pre=text.slice(Math.max(0,from-50),from);const dot=Math.max(pre.lastIndexOf('. '),pre.lastIndexOf('? '),pre.lastIndexOf('! '));
if(dot>=0)from=Math.max(0,from-50)+dot+2;else if(from<=6)from=0;
if(to<text.length){const nx=text.indexOf('. ',to);if(nx>=0&&nx-to<40)to=nx+1;}
const lab=sg.l?'<b class="sr-l">'+esc(sg.l.length>46?sg.l.slice(0,45)+'…':sg.l)+'</b> ':'';
return lab+(from>0?'…':'')+markText(text,hits,from,to)+(to<text.length?'…':'');
}
const pool=(d.sym||[]).concat(d.kw||[]);for(const k of pool){const tk=tokens(k);if(tk.some(t=>hits.has(t.s)||hits.has(t.w)))return'<b class="sr-l">Так спрашивают</b> «'+markText(k,hits,0,k.length)+'»';}
const first=d.segs.find(s=>s.t);if(first){const t=first.t.length>150?first.t.slice(0,149).trim()+'…':first.t;return esc(t);}
return'';
}
function titleHTML(d,hits){const t=d.title.length>118?d.title.slice(0,117).trim()+'…':d.title;return markText(t,hits,0,t.length);}
function group(r){
const hits=r.hits||new Set();const by={u:[],e:[],v:[],c:[]};
r.items.forEach(it=>by[it.d.grp].push(it));
const order=GRP.map(g=>g[0]);
const gs=order.map(k=>({k,items:by[k],top:by[k].length?by[k][0].s:0})).filter(g=>g.items.length);
const pref=r.intent.names.includes('how')&&!r.intent.names.includes('define')?'e':r.intent.names.includes('see')?'v':r.intent.names.includes('check')?'c':null;
gs.sort((a,b)=>{const pa=a.k===pref?1.35:1,pb=b.k===pref?1.35:1;const d=b.top*pb-a.top*pa;return Math.abs(d)<1e-6?order.indexOf(a.k)-order.indexOf(b.k):d;});
return gs;
}
const LI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const FALLBACK=['не понимаю, что такое след плоскости','как найти натуральную величину отрезка','не вижу, что видно, а что скрыто','как построить линию пересечения плоскостей','чем разрез отличается от сечения','как проставлять размеры на чертеже','как построить третий вид','что такое резьба и как её чертить'];
const FOCUS=['rotation','replace-planes','visibility'];
function symptoms(){const l=(root.SYMPTOMS&&SYMPTOMS.list)||[];if(!l.length)return FALLBACK;
const g=FOCUS.map(t=>l.filter(x=>x.topic===t)),out=[];for(let k=0;g.some(a=>a[k]);k++)g.forEach(a=>{if(a[k])out.push(a[k]);});
return out.concat(l.filter(x=>!FOCUS.includes(x.topic))).map(x=>x.text);}
function recent(){const r=ST_('srch_recent',[]);return Array.isArray(r)?r:[];}
function saveRecent(q){q=(q||'').trim();if(q.length<3)return;let r=recent().filter(x=>x!==q);r.unshift(q);SS_('srch_recent',r.slice(0,6));}
const SHOW=3;
function resultsHTML(r){
if(!r)return'';
const hits=r.hits||new Set();
if(!r.items.length){
const nr=nearest(r.q,4);
return`<div class="sr-none">${typeof CAT==='function'?'<span class="sr-cat">'+CAT('think')+'</span>':''}<div class="sr-nt"><b>Ничего не нашли по «${esc(r.q)}»</b><span>Попробуй описать иначе: назови предмет (прямая, плоскость, вид, разрез) и что с ним делать (найти, построить, понять).</span></div>
    ${nr.length?`<h3 class="sr-gh"><b>Ближайшие темы</b></h3><div class="sr-list">${nr.map((x,i)=>rowHTML(x.d,new Set(),i,false)).join('')}</div>`:''}
    <div class="sr-acts"><a class="btn" href="${Hh('about')}" data-sr-author>Предложить тему</a><span class="sr-hint">Подскажи, чего тут не хватает.</span></div></div>`;
}
const gs=group(r);let idx=0;const best=r.items[0].d.key,bm=GRP.find(x=>x[0]===r.items[0].d.grp);
const top=`<section class="sr-g sr-top" data-g="best"><h3 class="sr-gh"><b>Лучший ответ</b><span>${bm?bm[1].toLowerCase()+' · '+bm[2]:''}</span></h3><div class="sr-list">${rowHTML(r.items[0].d,hits,idx++,true,false)}</div></section>`;
gs.forEach(g=>{g.items=g.items.filter(it=>it.d.key!==best);});
return(r.fixed?`<p class="sr-fix">Раскладка: показаны результаты для «<b>${esc(r.fixed)}</b>»</p>`:'')+top+
gs.filter(g=>g.items.length).map(g=>{const meta=GRP.find(x=>x[0]===g.k);const more=g.items.length-SHOW;
return`<section class="sr-g" data-g="${g.k}"><h3 class="sr-gh"><b>${meta[1]}</b><span>${meta[2]}</span></h3><div class="sr-list">${g.items.map((it,i)=>{const h=rowHTML(it.d,hits,idx++,it.d.key===best,i>=SHOW);return h;}).join('')}</div>
    ${more>0?`<button type="button" class="sr-more" data-more>Ещё ${more} →</button>`:''}</section>`;}).join('');
}
function rowHTML(d,hits,i,best,hid){
const c=hits.size?snippet(d,hits):snippet(d,new Set());
return`<a class="sr-it${best?' best':''}${hid?' sr-x':''}" href="${esc(d.href)}" role="option" id="sro${i}" data-key="${esc(d.key)}"><span class="sr-tag">${esc(d.label)}</span>${best?'<span class="sr-star">лучший ответ</span>':''}
   <b class="sr-t">${titleHTML(d,hits)}</b>${c?`<span class="sr-c">${c}</span>`:''}<span class="sr-w">${esc(d.where)} →</span></a>`;
}
function recentHTML(){return'';
const rc=recent();if(!rc.length)return'';
const clk='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
return`<div class="sr-rh"><b>Недавнее</b><button type="button" class="sr-rclr" data-rclr>Очистить</button></div><div class="sr-rec">${rc.map(x=>`<span class="sr-rc"><button type="button" class="sr-rcq" data-q="${esc(x)}">${clk}<span>${esc(x)}</span></button><button type="button" class="sr-rcx" data-rdel="${esc(x)}" aria-label="Убрать из недавнего">×</button></span>`).join('')}</div>`;}
function emptyHTML(){
const rc=recent(),sy=symptoms();
const clk='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
return`${rc.length&&false?`<div class="sr-rh"><b>Недавнее</b><button type="button" class="sr-rclr" data-rclr>Очистить</button></div><div class="sr-rec">${rc.map(x=>`<span class="sr-rc"><button type="button" class="sr-rcq" data-q="${esc(x)}">${clk}<span>${esc(x)}</span></button><button type="button" class="sr-rcx" data-rdel="${esc(x)}" aria-label="Убрать из недавнего">×</button></span>`).join('')}</div>`:''}
  <h3 class="sr-gh"><b>Что ты не понимаешь?</b><span>нажми своё или напиши по-своему</span></h3><div class="sr-chips">${sy.map(x=>`<button type="button" class="sr-chip" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
}
const TYPE_EX=['задача 47','вариант 12','ДЗ 3','замена плоскостей','как построить разрез','как повернуть плоскость вокруг оси','как понять, видна точка или нет','где провести новую ось при замене плоскостей','как вращением найти натуральную величину треугольника','какая из конкурирующих точек видна','не понимаю, что такое след плоскости','как найти натуральную величину отрезка','как построить вид слева по двум видам','что штриховать на разрезе','как найти точку пересечения прямой с плоскостью','как обозначается резьба М12','чем болт отличается от шпильки','как построить линию пересечения поверхностей','зачем нужна замена плоскостей проекций'];
function typer(inp){
const base=inp.getAttribute('placeholder')||'';
if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches){inp.placeholder=TYPE_EX[0];return;}
let i=0,c=0,dir=1,t=null;
const wait=ms=>{t=setTimeout(tick,ms);};
function tick(){
if(!document.body.contains(inp))return;
if(document.hidden||document.activeElement===inp||inp.value){inp.placeholder=document.activeElement===inp?base:inp.placeholder;return void wait(600);}
const s=TYPE_EX[i];
if(dir>0){c++;inp.placeholder=s.slice(0,c)+'▏';if(c>=s.length){dir=-1;return void wait(1700);}wait(38+Math.random()*50);}
else{c-=2;if(c<=0){c=0;dir=1;i=(i+1)%TYPE_EX.length;inp.placeholder='▏';return void wait(380);}inp.placeholder=s.slice(0,c)+'▏';wait(18);}
}
inp.addEventListener('blur',()=>{if(!inp.value)wait(300);});
wait(600);
}
function mount(host,opt){
opt=opt||{};
host.innerHTML=`<form class="sr-form" role="search" action="#" autocomplete="off"><span class="sr-ic">${LI}</span>
   <input class="sr-in" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="200" role="combobox" aria-expanded="false" aria-controls="${opt.id||'sr'}res" aria-label="Опиши, что не понимаешь" placeholder="${esc(opt.ph||'Опиши, что не понимаешь…')}">
   <button type="button" class="sr-clr" aria-label="Очистить" hidden>×</button></form>
   <div class="sr-live sr-vh" aria-live="polite"></div>
   <div class="sr-res" id="${opt.id||'sr'}res" role="listbox" aria-label="Варианты ответов"></div>`;
const inp=host.querySelector('.sr-in'),res=host.querySelector('.sr-res'),clr=host.querySelector('.sr-clr'),live=host.querySelector('.sr-live'),form=host.querySelector('form');
if(opt.typing!==false)typer(inp);
let act=-1,cur='';
const vis=()=>[...res.querySelectorAll('a.sr-it')].filter(a=>a.offsetParent!==null);
function setAct(i){const l=vis();if(!l.length){act=-1;return;}act=(i+l.length)%l.length;l.forEach((a,k)=>a.classList.toggle('act',k===act));inp.setAttribute('aria-activedescendant',l[act].id);l[act].scrollIntoView({block:'nearest'});}
function run(q,keepAct){
cur=q;clr.hidden=!q;const t0=performance.now();
if(!q.trim()){res.innerHTML=opt.quiet?recentHTML():emptyHTML();act=-1;inp.setAttribute('aria-expanded','false');live.textContent='';inp.removeAttribute('aria-activedescendant');(opt.flag||host).classList.remove('has-q');return;}
let r;try{r=search(q);}catch(e){r=null;console.error(e);}
const sc=opt.scope&&opt.scope();if(r&&sc&&sc!=='all')r.items=r.items.filter(it=>it.d.subj===sc||it.d.subj==='all');
res.innerHTML=resultsHTML(r);(opt.flag||host).classList.add('has-q');inp.setAttribute('aria-expanded','true');
live.textContent=r&&r.items.length?('Найдено вариантов: '+r.items.length):'Ничего не найдено';
run.ms=performance.now()-t0;host.dataset.ms=run.ms.toFixed(1);
const l=vis();if(l.length){act=-1;if(!opt.noAuto)setAct(0);}
}
inp.addEventListener('input',()=>run(inp.value));
inp.addEventListener('keydown',e=>{
if(e.key==='ArrowDown'){e.preventDefault();setAct(act+1);}
else if(e.key==='ArrowUp'){e.preventDefault();setAct(act<=0?-1:act-1);}
else if(e.key==='Enter'){e.preventDefault();const l=vis();const a=l[act>=0?act:0];if(a&&inp.value.trim()){pick(a);a.click();}}
else if(e.key==='Escape'){if(inp.value){inp.value='';run('');}else if(opt.onEsc)opt.onEsc();}
});
form.addEventListener('submit',e=>e.preventDefault());
clr.addEventListener('click',()=>{inp.value='';run('');inp.focus();});
function pick(a){saveRecent(inp.value);if(opt.keep)SS_('srch_keep',{q:inp.value,t:Date.now()});}
res.addEventListener('click',e=>{
const rd=e.target.closest('[data-rdel],[data-rclr]');if(rd){e.preventDefault();SS_('srch_recent',rd.dataset.rdel!=null?recent().filter(x=>x!==rd.dataset.rdel):[]);run(inp.value);inp.focus({preventScroll:true});return;}
const ch=e.target.closest('[data-q]');if(ch){inp.value=ch.dataset.q;run(inp.value);inp.focus({preventScroll:true});return;}
const mo=e.target.closest('[data-more]');if(mo){const sec=mo.closest('.sr-g');sec.classList.add('open');mo.remove();return;}
const a=e.target.closest('a.sr-it,[data-sr-author]');if(a){pick(a);if(opt.onPick)opt.onPick(a,e);}
});
res.addEventListener('mousemove',e=>{const a=e.target.closest('a.sr-it');if(a){const l=vis(),k=l.indexOf(a);if(k>=0&&k!==act){act=k;l.forEach((x,j)=>x.classList.toggle('act',j===k));}}});
const api={input:inp,run:q=>{inp.value=q;run(q);},rerun:()=>run(inp.value),focus:()=>inp.focus(),val:()=>inp.value};
run('');
return api;
}
let OV=null,LASTFOCUS=null;
function ensureOverlay(){
if(OV)return OV;
const el=D.createElement('div');el.id='ovs';el.className='ovs';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Поиск');
el.innerHTML='<div class="ovs-bd" data-close></div><div class="ovs-pn"><div class="ovs-top"><div class="ovs-host"></div><button type="button" class="ovs-x" data-close aria-label="Закрыть поиск">Закрыть</button></div></div>';
D.body.appendChild(el);
const host=el.querySelector('.ovs-host');
const m=mount(host,{id:'srO',onPick:()=>close(true),onEsc:()=>close()});
el.querySelector('.ovs-pn').appendChild(host.querySelector('.sr-res'));
el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))close();});
el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){
const f=[...el.querySelectorAll('input,button:not([hidden]),a[href]')].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],b=f[f.length-1];
if(e.shiftKey&&D.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&D.activeElement===b){e.preventDefault();a.focus();}}});
OV={el,m};
return OV;
}
function open(q){
const home=D.querySelector('#hsearch .sr-in');
if(home&&!isOpen()&&(q==null)&&root.scrollY<400&&D.body.dataset.subj==='home'){home.focus();home.scrollIntoView({block:'center'});return;}
const o=ensureOverlay();LASTFOCUS=D.activeElement;o.el.hidden=false;D.documentElement.classList.add('ovs-open');
if(q!=null)o.m.run(q);else if(!o.m.val())o.m.run('');
setTimeout(()=>{o.m.focus();o.m.input.select();},0);
}
function isOpen(){return!!(OV&&!OV.el.hidden);}
function close(picked){
if(!isOpen())return;OV.el.hidden=true;D.documentElement.classList.remove('ovs-open');
if(!picked&&LASTFOCUS&&LASTFOCUS.focus){try{LASTFOCUS.focus({preventScroll:true});}catch(e){}}
}
function installChrome(){
const hr=D.querySelector('.hright');if(hr&&!D.getElementById('srchBtn')){
const b=D.createElement('button');b.type='button';b.id='srchBtn';b.className='icb';b.title='Поиск: опиши, что не понимаешь ( / )';b.setAttribute('aria-label','Поиск по сайту');b.setAttribute('aria-keyshortcuts','/');b.innerHTML=LI.replace('22','18').replace('22','18');
hr.insertBefore(b,hr.firstChild);b.addEventListener('click',()=>open());}
D.addEventListener('keydown',e=>{
if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey)return;
const t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;
e.preventDefault();open();});
root.addEventListener('hashchange',()=>close(true));
}
let warmed=false;
function warm(){if(warmed)return;warmed=true;
const idle=g=>(root.requestIdleCallback?requestIdleCallback(g,{timeout:4000}):setTimeout(g,200));
const now=()=>{try{if(!DOCS)build();}catch(e){console.error(e);}};
const step=()=>{if(DOCS)return;const W=typeof WB3!=='undefined'?WB3:null;
if(W&&W._q&&W._q.length&&!W._fl){W._fl=true;try{const g=W._q.shift();try{g();}catch(e){console.error(e);}}finally{W._fl=false;}return idle(step);}
if(!step.px){step.px=true;try{if(root.IGL&&IGL.PEX)IGL.PEX();}catch(e){}return idle(step);}
if(!buildMore(40))idle(step);};
const intent=e=>{const t=e.target;if(!(t&&t.closest&&t.closest('.sr-in,.sr-form,form[role="search"],[data-aifull],.lk-b,.mmg-b')))return;
['pointerdown','focusin'].forEach(x=>document.removeEventListener(x,intent,true));setTimeout(now,0);};
['pointerdown','focusin'].forEach(x=>document.addEventListener(x,intent,true));
const later=()=>setTimeout(()=>idle(step),15000);
if(document.readyState==='complete')later();else root.addEventListener('load',later,{once:true});}
root.SEARCH={run:search,open,close,mount,warm,register,nearest,stem,tokens,
doc:k=>{if(!DOCS)build();return BYKEY[k]||null;},docs:()=>{if(!DOCS)build();return DOCS;},
rebuild:()=>{DOCS=null;},stats:()=>{if(!DOCS)build();return{docs:N,vocab:VOC.length,ms:build.ms};},
keep:()=>{const k=ST_('srch_keep',null);return k&&Date.now()-k.t<1800000?k.q:'';},clearKeep:()=>SS_('srch_keep',null),group,_symptoms:symptoms};
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',installChrome);else installChrome();
})(window);
(function(root){
'use strict';
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const g=f=>{try{return f();}catch(e){return null;}};
const doc=k=>root.SEARCH?SEARCH.doc(k):null;
const fld=(v)=>v==null?'':Array.isArray(v)?v.join(' '):v;
function done(key){
const[kind,id]=key.split(/:(.+)/);
if(kind==='ng-lesson')return!!g(()=>lessonDone(+id));
if(kind==='ng-task')return!!g(()=>taskState(+id)>0);
if(kind==='ig-lesson')return!!g(()=>IG.lessonDone(+id));
if(kind==='ig-lab')return!!g(()=>IG.labDone(+id));
return false;
}
function card(key,opt){
const d=doc(key);if(!d)return'';
const dn=done(key);
return`<a class="tp-card${dn?' done':''}" href="${esc(d.href)}"><span class="sr-tag">${esc(d.label)}</span><b>${esc(d.title.length>130?d.title.slice(0,129)+'…':d.title)}</b>${opt&&opt.sub?`<span class="tp-sub">${opt.sub}</span>`:''}<span class="sr-w">${esc(d.where)} →</span>${dn?'<i class="badge ok">пройдено</i>':''}</a>`;
}
function lessonCard(key){
const d=doc(key);if(!d)return'';
const goal=(d.segs.find(s=>s.l==='Цель')||{}).t||'';
return card(key,{sub:esc(goal.length>150?goal.slice(0,149)+'…':goal)});
}
function more(arr,n,cls){if(arr.length<=n)return arr.join('');return arr.slice(0,n).join('')+`<div class="tp-hid ${cls||''}" hidden>${arr.slice(n).join('')}</div><button type="button" class="sr-more" data-tpmore>Ещё ${arr.length-n} →</button>`;}
function sec(n,cls,title,body,extra){return body?`<section class="tp-sec ${cls||''}" id="tp-${cls}"><h2><i>${n}</i>${title}</h2>${extra||''}<div class="tp-body">${body}</div></section>`:'';}
function ladder(t,taskKey){
let L=null,full='';
if(t.hints&&t.hints.length){const h=t.hints[0];L=[['Намёк',h.h],['Принцип',h.p],['Шаг',h.s]].filter(x=>x[1]);}
const d=taskKey&&doc(taskKey);
if(d&&d.type==='ng-task'){const tk=g(()=>WB3.get(+taskKey.split(':')[1]));const s=tk&&tk.steps&&tk.steps[0];
if(!L&&s){L=[['Намёк','Начни с первого шага: <b>'+esc(s.t)+'</b>. Что для него нужно знать из условия?'],['Принцип',s.why?esc(s.why):''],['Шаг',s.d?esc(s.d):'']].filter(x=>x[1]);}
full=d.href;}
if(!L||!L.length)return'';
const lv=L.concat([['Полный разбор','']]);
return`<div class="tp-lad" data-lad><div class="tp-ladh"><b>Застрял? Лесенка подсказок</b><span>открывай по одной: сначала намёк, потом принцип</span></div>
   <ol class="tp-lads">${lv.map((x,i)=>`<li data-i="${i}"><button type="button" class="tp-lb" data-lb="${i}"><i>${i+1}</i>${x[0]}</button><div class="tp-lt" hidden>${x[1]||(full?`<a class="btn pri" href="${esc(full)}">Открыть полный разбор по шагам →</a>`:'')}</div></li>`).join('')}</ol></div>`;
}
function bindLadder(v){
v.querySelectorAll('[data-lad]').forEach(w=>{
const steps=[...w.querySelectorAll('li')];
w.addEventListener('click',e=>{const b=e.target.closest('[data-lb]');if(!b||b.disabled)return;const li=b.closest('li');const t=li.querySelector('.tp-lt');const open=t.hidden;t.hidden=!open;li.classList.toggle('open',open);
const i=+li.dataset.i;const nx=steps[i+1];if(open&&nx){nx.classList.remove('lock');nx.querySelector('button').disabled=false;}});
});
}
function check(key){
const[kind,id]=key.split(/:(.+)/);
if(kind==='ng-quiz'){const q=g(()=>QUIZ[+id]);if(!q)return'';
return`<div class="tp-q" data-c="${q.c}"><p class="tp-qq"><b>${esc(q.q)}</b></p>${q.o.map((o,i)=>`<button type="button" class="opt tp-o" data-o="${i}"><div class="lt">${'АБВГД'[i]}</div><div>${o}</div></button>`).join('')}<div class="tp-e" hidden>${q.e||''}</div></div>`;}
if(kind==='ig-rk'){const q=g(()=>IG.db.rk.find(x=>String(x.n)===id));if(!q)return'';
return`<details class="tp-rk"><summary>${esc(q.q.replace(/<[^>]+>/g,''))}</summary><div class="tp-rka">${q.a||''}</div></details>`;}
if(kind==='ng-theory'||kind==='ng-ticket')return card(key);
return card(key);
}
function bindChecks(v){
v.querySelectorAll('.tp-q').forEach(d=>{const c=+d.dataset.c;
d.querySelectorAll('.tp-o').forEach(b=>b.onclick=()=>{if(d.dataset.done)return;d.dataset.done=1;const ok=+b.dataset.o===c;
d.querySelectorAll('.tp-o').forEach(x=>{x.classList.add('lk');if(+x.dataset.o===c)x.classList.add('ok');});if(!ok)b.classList.add('no');
const e=d.querySelector('.tp-e');e.hidden=false;e.innerHTML='<b>'+(ok?'Верно. ':'Мимо. ')+'</b>'+e.innerHTML;});});
}
function nextFor(t,keys){
const order=[].concat(t.lessons||[],t.examples||[],t.tasks||[]);
for(const k of order){if(!done(k)){const d=doc(k);if(d)return{label:d.label+'. '+(d.title.length>70?d.title.slice(0,69)+'…':d.title),sub:d.where,href:d.href};}}
const nt=(root.TOPICS&&TOPICS.list||[]).find(x=>x.id!==t.id&&x.subj===t.subj);
if(nt)return{label:'Тема: '+nt.title,sub:'следующая тема',href:H('topic',nt.id)};
return{label:'Поиск',sub:'опиши, что ещё не понятно',fn:()=>SEARCH.open('')};
}
function view(v,id){
const t=root.TOPICS&&TOPICS.get?TOPICS.get(id):null;
const home=['Главная','#/'];
if(!t){
v.innerHTML=pageHTML({crumbs:[home,['Тема']],next:{label:'Поиск',sub:'опиши, что не понимаешь, и получи варианты',fn:()=>SEARCH.open('')},body:
`<div class="intro"><div class="eyebrow">Тема</div><h1>Тема в подготовке</h1><p class="lead">Эту страницу мы ещё пишем. Пока опиши своими словами, что не понятно: поиск найдёт уроки, задачи и разборы.</p></div>
       <div class="tp-soon"><button class="btn pri lg" type="button" onclick="SEARCH.open('')">Описать, что не понимаю</button></div>`});
return'Тема в подготовке';
}
const subj=t.subj==='ig'?'ig':'ng';const sn=g(()=>SUBJ[subj].name)||'';
const keys=[].concat(t.lessons||[],t.examples||[],t.tasks||[]);
const tasksAll=[].concat(t.examples||[],t.tasks||[]);
const lessonsH=more((t.lessons||[]).map(lessonCard),3);
const l0=(t.lessons||[])[0]&&doc(t.lessons[0]);
const build=fld(t.build)||(l0?esc(((l0.segs.find(s=>s.l==='Цель')||{}).t)||''):'');
const reason=fld(t.reason);
const toolsH=(t.tools||[]).map(x=>`<a class="btn blue tp-tool" href="${esc(x.href)}">${esc(x.label)} →</a>`).join('');
const mist=(t.mistakes||[]).length?`<ul class="tp-mist">${t.mistakes.map(m=>`<li>${m}</li>`).join('')}</ul>`:'';
const exH=more((t.examples||[]).map(k=>card(k)),3);
const lad=ladder(t,tasksAll[0]);
const taskH=more((t.tasks||[]).map(k=>card(k)),3);
const chk=more((t.rk||[]).map(check),3);
let n=0;
const body=`<div class="intro tp-intro"><div class="eyebrow">Тема · ${esc(sn)}</div><h1>${esc(t.title)}</h1>
    <p class="lead">Пять минут, чтобы разобраться. Читай сверху вниз или прыгай к нужному.</p>
    <div class="tp-ask"><button type="button" class="btn" onclick="SEARCH.open('')">Не нашёл? Спроси по-своему</button></div></div>
   ${sec(++n,'why','Зачем это нужно',fld(t.why))}
   ${sec(++n,'build','Что строить',Array.isArray(t.build)&&t.build.length>1?`<ol class="tp-steps">${t.build.map(x=>`<li>${x}</li>`).join('')}</ol>`:build?`<p>${build}</p>`:'')}
   ${sec(++n,'reason','Почему так',(reason?`<div>${reason}</div>`:'')+(lessonsH?`<div class="tp-cards">${lessonsH}</div>`:'')+(toolsH?`<div class="tp-tools">${toolsH}</div>`:''))}
   ${sec(++n,'mist','Типичные ошибки',mist)}
   ${sec(++n,'ex','Пример',lad+(exH?`<div class="tp-cards">${exH}</div>`:''))}
   ${sec(++n,'task','Задачи из тетради',taskH?`<div class="tp-cards">${taskH}</div>`:'')}
   ${sec(++n,'chk','Проверь, что понял',chk)}`;
v.innerHTML=pageHTML({crumbs:subj==='ng'?[['Теория',H('ng','path')],['Как решать',H('ng','path')+'#howto'],[t.title]]:[home,[sn,H(subj,'path')],[t.title]],next:nextFor(t,keys),body});
bindLadder(v);bindChecks(v);
v.addEventListener('click',e=>{const b=e.target.closest('[data-tpmore]');if(!b)return;const h=b.previousElementSibling;if(h){h.hidden=false;}b.remove();});
try{ST.set('last',{s:subj,kind:'topic',href:H('topic',t.id),label:'Тема: '+t.title,sub:sn});}catch(e){}
return t.title+' · Тема';
}
root.TOPICUI={view};
})(window);
(function(){
const IV=[1,2,4,8,16],EXAM_OPT=[15,20,30,45,60,90],EXAM_LIM=[5,120],NTASK=3;
const exMin=()=>{const v=+ST.get('exam_min',20);return Number.isFinite(v)&&v>=EXAM_LIM[0]&&v<=EXAM_LIM[1]?Math.round(v):20;},limOf=E=>(E&&E.lim)||45;
const minW=m=>{const a=m%10,b=m%100;return(b>=11&&b<=14)?'минут':a===1?'минута':(a>=2&&a<=4)?'минуты':'минут';};
const $$=id=>document.getElementById(id);
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const dayNow=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
const pl=(n,a,b,c)=>{const m=n%10,h=n%100;return(m===1&&h!==11)?a:(m>=2&&m<=4&&(h<12||h>14))?b:c;};
const plain=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const cut=(s,n)=>{s=plain(s);return s.length>n?s.slice(0,n-1).trim()+'…':s;};
const fmtT=ms=>{const neg=ms<0;ms=Math.abs(ms);const s=Math.floor(ms/1000),m=Math.floor(s/60);return(neg?'−':'')+String(m).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
const fmtD=ts=>{const d=new Date(ts);return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0');};
const theory=()=>(typeof THEORY!=='undefined'?THEORY:[]);
const tasksAll=()=>WB3.tasks.filter(t=>typeof t.n==='number');
const SECS=[{id:'s1',t:'Проецирование точки',rk:1},{id:'s2',t:'Проецирование прямой. Взаимное положение прямых',rk:1},
{id:'s3',t:'Плоскость. Точка и прямая в плоскости',rk:1},{id:'s4',t:'Плоские фигуры',rk:1},
{id:'s5',t:'Прямая и плоскость, две плоскости',rk:1},{id:'s6',t:'Способы преобразования чертежа',rk:2},
{id:'s7',t:'Точка и линия на поверхности',rk:2},{id:'s8',t:'Пересечение поверхностей',rk:3},
{id:'s9',t:'Пересечение линии и поверхности',rk:3},{id:'s10',t:'Касательная плоскость. Нормаль',rk:3},
{id:'s11',t:'Задачи повышенной трудности',rk:3}];
const secList=()=>SECS;
const secName=id=>{const s=secList().find(x=>x.id===id);return s?s.t:id;};
const tState=n=>{try{return ST.get('wb3',{})[n]||0;}catch(e){return 0;}};
let MODE=null;
let ROOT=null,CS=null,TM=null,EXRES=null;
function hookQuiz(){
if(window.__trHook||typeof window.qzAns!=='function')return;
const o=window.qzAns;
window.qzAns=function(i){
let q=null,s0=0,lock=true;
try{q=QQ[Qi];s0=Qs;lock=Qlock;}catch(e){}
const r=o.apply(this,arguments);
try{if(!lock&&q&&q.t){const m=ST.get('qtopic',{});const a=m[q.t]||[0,0];a[1]++;if(Qs>s0)a[0]++;m[q.t]=a;ST.set('qtopic',m);}}catch(e){}
return r;
};
window.__trHook=1;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hookQuiz);else hookQuiz();
function trOpen(n){
openTask(n,{ctx:'train'});
}
function leit(){return ST.get('leit',{});}
function dueIds(){
const L=leit(),t=dayNow(),th=theory();
const due=th.filter(c=>L[c.id]&&L[c.id].d<=t).sort((a,b)=>L[a.id].d-L[b.id].d).map(c=>c.id);
const fresh=th.filter(c=>!L[c.id]).map(c=>c.id);
return due.concat(fresh);
}
function session(){
const d=dayNow();
if(!CS||CS.day!==d)CS={day:d,ids:dueIds(),idx:0,shown:false,retry:{},total:0};
CS.total=CS.ids.length;
return CS;
}
function boxCounts(){
const L=leit(),t=dayNow(),th=theory(),c=[0,0,0,0,0],due=[0,0,0,0,0];let fresh=0;
th.forEach(x=>{const s=L[x.id];if(!s){fresh++;return;}c[s.b-1]++;if(s.d<=t)due[s.b-1]++;});
return{c,due,fresh};
}
function nextDueIn(){
const L=leit(),t=dayNow();let m=null;
Object.keys(L).forEach(k=>{const d=L[k].d-t;if(d>0&&(m===null||d<m))m=d;});
return m;
}
function cardsView(){
const S=session(),th=theory(),bc=boxCounts(),left=S.ids.length-S.idx;
let h=`<div class="tr-head"><div class="tr-count"><b>${left}</b><span>${pl(left,'карточка','карточки','карточек')} на сегодня</span></div>
    <p class="tr-sub">Интервальное повторение: знал — карточка уходит в следующий ящик и вернётся позже, не знал — вернётся завтра. Повторяй по чуть-чуть каждый день.</p></div>`;
if(left>0){
const id=S.ids[S.idx],c=th.find(x=>x.id===id),retry=!!S.retry[id],st=leit()[id];
h+=`<div class="tr-card" id="tr-card">
      <div class="tr-cmeta"><span>${c.block}</span><span>${st?'ящик '+st.b:'новая'}${retry?' · повтор':''}</span></div>
      <div class="tr-q">${c.q}</div>`;
if(!S.shown){
h+=`<button class="tr-btn pri tr-wide" data-act="reveal">Показать ответ</button>`;
}else{
h+=`<div class="tr-a"><div class="tr-short">${c.short}</div>
        <details class="tr-more"><summary>Полный ответ</summary><div class="tr-full">${c.a}</div></details></div>
        <div class="tr-pair"><button class="tr-btn bad" data-act="dont">Не знал</button><button class="tr-btn good" data-act="know">Знал</button></div>`;
}
h+=`</div>`;
}else{
const nd=nextDueIn(),all=th.length&&!bc.fresh;
h+=`<div class="tr-card tr-doneb"><div class="tr-q">На сегодня всё.</div>
      <p class="tr-sub">${nd?`Следующее повторение через ${nd} ${pl(nd,'день','дня','дней')}.`:'Карточки закончились.'} ${all?'Каждая карточка уже в ящике, дальше — только держать темп.':''}
      Теперь не думай, а делай: возьми задачу из режима экзамена.</p>
      <button class="tr-btn pri tr-wide" data-act="mode" data-m="exam">К режиму экзамена →</button></div>`;
}
h+=`<div class="tr-boxes">
    <div class="tr-box new"><b>${bc.fresh}</b><span>новые</span></div>
    ${bc.c.map((n,i)=>`<div class="tr-box${bc.due[i]?' due':''}"><b>${n}</b><span>ящик ${i+1}<i>${IV[i]} д</i></span></div>`).join('')}
  </div>
  <p class="tr-fine">Интервалы ящиков: 1, 2, 4, 8, 16 дней. Ящик с точкой-меткой — карточки к повтору сегодня.</p>`;
return h;
}
function answer(know){
const S=session(),id=S.ids[S.idx];if(id==null)return;
if(!S.retry[id]){
const L=leit(),s=L[id],t=dayNow();
if(know){const nb=s?Math.min(5,s.b+1):2;L[id]={b:nb,d:t+IV[nb-1]};}
else{L[id]={b:1,d:t+1};S.retry[id]=1;S.ids.push(id);}
ST.set('leit',L);
}else if(!know){S.ids.push(id);}
S.idx++;S.shown=false;
}
function pickTasks(){
const all=tasksAll(),rk=all.filter(t=>t.rk1);
const pool=rk.length>=NTASK?rk:all,bySec={};
pool.forEach(t=>{(bySec[t.sec]=bySec[t.sec]||[]).push(t);});
const secs=shuffle(Object.keys(bySec)),out=[];
const one=(list)=>{const fresh=list.filter(t=>tState(t.n)<2);const src=fresh.length?fresh:list;return src[rnd(src.length)].n;};
secs.slice(0,NTASK).forEach(s=>out.push(one(bySec[s])));
while(out.length<NTASK){const rest=shuffle(pool.filter(t=>!out.includes(t.n)));if(!rest.length)break;out.push(rest[0].n);}
return out;
}
const exState=()=>ST.get('exam',null);
const elapsed=E=>E.acc+(E.since?Date.now()-E.since:0);
function taskCard(n,i,withOpen){
const t=WB3.get(n);if(!t)return'';
let g='';try{if(t.given&&typeof DRAW!=='undefined')g=`<div class="sheet tr-sheet">${DRAW.svg({items:t.given,alt:'Условие задачи '+n})}</div>`;}catch(e){}
return`<div class="tr-task"><div class="tr-tk">Задача ${i+1} · ${secName(t.sec)} · № ${n}</div>
    <div class="tr-tq">${t.q}</div>${t.data?`<div class="tr-data">${t.data}</div>`:''}${g}
    ${withOpen?`<button class="tr-btn tr-wide" data-act="open" data-n="${n}">Проверить по разбору →</button>`:''}</div>`;
}
function chart(H){
const A=H.slice(-12);if(!A.length)return'';
const W=320,Hh=132,px=34,py=14,iw=W-px-12,ih=Hh-py-22;
const X=i=>px+(A.length===1?iw/2:i*iw/(A.length-1)),Y=v=>py+ih*(1-v/100);
const col=v=>v>=70?'var(--green)':v>=40?'var(--amber)':'var(--red)';
let s=`<svg class="tr-chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Динамика результатов пробных экзаменов">`;
[0,50,100].forEach(v=>{s+=`<line x1="${px}" x2="${W-8}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line2)" stroke-width="1" ${v?'stroke-dasharray="3 4"':''}/><text x="${px-6}" y="${Y(v)+4}" text-anchor="end" class="tr-ct">${v}</text>`;});
if(A.length>1)s+=`<polyline fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round" points="${A.map((e,i)=>X(i)+','+Y(e.pct)).join(' ')}"/>`;
A.forEach((e,i)=>{s+=`<circle cx="${X(i)}" cy="${Y(e.pct)}" r="5" fill="${col(e.pct)}" stroke="var(--surf)" stroke-width="2"/>`;
if(A.length<=8||i===A.length-1||i%2===0)s+=`<text x="${X(i)}" y="${Hh-6}" text-anchor="middle" class="tr-ct">${fmtD(e.ts)}</text>`;
if(i===A.length-1)s+=`<text x="${X(i)}" y="${Y(e.pct)-10}" text-anchor="middle" class="tr-cv">${e.pct}%</text>`;});
return s+'</svg>';
}
function verdict(pct,r,n){
const bad=n.filter((x,i)=>r[i]<2);
let v;
if(pct>=80)v='Крепко. Но не расслабляйся: возьми ещё один прогон с другими разделами.';
else if(pct>=50)v='Рабочий результат. Всё, что вышло «частично», добей сегодня, пока условие свежее.';
else v='Пока слабо, и это нормальная точка старта. Ошибка на тренировке даёт больше знаний, чем гладкая победа: разбери её и реши снова.';
return{v,bad};
}
function examView(){
const E=exState();
if(E&&E.phase==='rate')return rateView(E);
if(E)return runView(E);
if(EXRES)return resultView(EXRES);
return examStart();
}
function historyBlock(){
const H=ST.get('exams',[]);
if(!H.length)return`<p class="tr-fine">Попыток пока нет. Первая — самая ценная: она покажет, с чего начинать.</p>`;
const avg=Math.round(H.reduce((a,e)=>a+e.pct,0)/H.length),best=Math.max(...H.map(e=>e.pct));
return`<div class="tr-hist"><h3>Динамика</h3>${chart(H)}
    <div class="tr-hstat"><span>попыток <b>${H.length}</b></span><span>средний <b>${avg}%</b></span><span>лучший <b>${best}%</b></span></div>
    <div class="tr-hlist">${H.slice(-5).reverse().map(e=>`<div><span>${fmtD(e.ts)}</span><b>${e.pct}%</b><i>${e.n.map((n,k)=>'№'+n+' '+['✗','~','✓'][e.r[k]]).join(' · ')}</i></div>`).join('')}</div></div>`;
}
function examStart(){
const have=tasksAll().length>=NTASK;
return`<div class="tr-head"><h2>Пробный рубежный контроль</h2>
    <p class="tr-sub">Собираю ${NTASK} задачи из разных разделов тетради и включаю таймер. Решай на бумаге, как на настоящем РК, потом сверяйся с разбором и честно оцени себя.</p>
    <div class="tr-lim"><div class="tr-lh">Время на РК <span>сколько даёт твой преподаватель</span></div>
      <div class="tr-ls"><button class="tr-lpm" data-act="limd" data-d="-5" aria-label="Меньше на 5 минут"${exMin()<=EXAM_LIM[0]?' disabled':''}>−</button><div class="tr-lv" aria-live="polite"><b>${exMin()}</b> ${minW(exMin())}</div><button class="tr-lpm" data-act="limd" data-d="5" aria-label="Больше на 5 минут"${exMin()>=EXAM_LIM[1]?' disabled':''}>+</button></div>
      <div class="tr-lq" role="radiogroup" aria-label="Быстрый выбор">${EXAM_OPT.map(m=>`<button class="tr-lb${m===exMin()?' on':''}" role="radio" aria-checked="${m===exMin()}" data-act="lim" data-m="${m}">${m}</button>`).join('')}</div></div>
    <p class="tr-note">Режим тренировочный: состав задач условный, это не нормы кафедры.</p></div>
    <button class="tr-btn pri tr-wide" data-act="start" ${have?'':'disabled'}>Начать: ${NTASK} задачи, ${exMin()} ${minW(exMin())}</button>
    ${historyBlock()}`;
}
function runView(E){
const ms=limOf(E)*60000-elapsed(E),over=ms<0,paused=!E.since;
return`<div class="tr-timer${over?' over':paused?' paused':''}"><div><span class="tr-tl">${over?'Время вышло':paused?'Пауза':'Осталось'}</span><b id="tr-tm">${fmtT(ms)}</b></div>
      <button class="tr-btn" data-act="pause">${paused?'Продолжить':'Пауза'}</button></div>
    ${E.tasks.map((n,i)=>taskCard(n,i,true)).join('')}
    <p class="tr-fine">Решай на бумаге. «Проверить» откроет пошаговый разбор задачи, время при этом идёт.</p>
    <div class="tr-pair"><button class="tr-btn ghost" data-act="abort">Сбросить</button><button class="tr-btn pri" data-act="finish">Готово, оценить</button></div>`;
}
function rateView(E){
const R=E.rate||{},ok=E.tasks.every(n=>R[n]!=null);
return`<div class="tr-head"><h2>Оцени себя честно</h2>
    <p class="tr-sub">Время: ${fmtT(elapsed(E))}. Оценка нужна не для отчёта, а чтобы увидеть, где дыра. Себя тут обманывать невыгодно.</p></div>
    ${E.tasks.map((n,i)=>{const t=WB3.get(n);return`<div class="tr-task"><div class="tr-tk">Задача ${i+1} · № ${n}</div>
      <div class="tr-tq">${cut(t.q,150)}</div>
      <div class="tr-rate">${[[2,'Решил'],[1,'Частично'],[0,'Не смог']].map(([v,l])=>`<button class="tr-rb v${v}${R[n]===v?' on':''}" data-act="rate" data-n="${n}" data-v="${v}">${l}</button>`).join('')}</div>
      <button class="tr-btn ghost tr-wide" data-act="open" data-n="${n}">Открыть разбор</button></div>`;}).join('')}
    <div class="tr-pair"><button class="tr-btn ghost" data-act="back">← К задачам</button><button class="tr-btn pri" data-act="save" ${ok?'':'disabled'}>Подвести итог</button></div>`;
}
function resultView(e){
const{v,bad}=verdict(e.pct,e.r,e.n);
return`<div class="tr-res">${typeof CAT==='function'?'<div class="tr-cat">'+CAT(e.pct>=70?'happy':e.pct>=40?'think':'oops')+'</div>':''}<div class="tr-big ${e.pct>=70?'g':e.pct>=40?'a':'r'}">${e.pct}%</div>
    <div class="tr-sub">${v}</div>
    <div class="tr-hlist">${e.n.map((n,k)=>`<div><span>№${n}</span><b>${['Не смог','Частично','Решил'][e.r[k]]}</b><i>${cut(WB3.get(n).q,60)}</i></div>`).join('')}</div>
    <p class="tr-fine">Время: ${e.min} мин${e.lim?' из '+e.lim:''}${e.lim&&e.min>e.lim?' — не уложился':''}. Результат тренировочный.</p>
    ${bad.length?`<div class="tr-acts">${bad.map(n=>`<button class="tr-btn" data-act="open" data-n="${n}">Разобрать № ${n} →</button>`).join('')}</div>`:''}
    <div class="tr-pair"><button class="tr-btn ghost" data-act="close">К истории</button><button class="tr-btn pri" data-act="start">Ещё раз</button></div></div>${historyBlock()}`;
}
function startTick(){
clearInterval(TM);
TM=setInterval(()=>{
const el=$$('tr-tm'),E=exState();
if(!el||!E||E.phase==='rate'||MODE!=='exam'||!ROOT||!ROOT.isConnected||ROOT.offsetParent===null){if(!el)clearInterval(TM);return;}
const ms=limOf(E)*60000-elapsed(E);el.textContent=fmtT(ms);
const box=el.closest('.tr-timer');if(box){const over=ms<0;if(box.classList.contains('over')!==over){draw();}}
},500);
}
const SEC_BLK={s1:['Точка'],s2:['Прямая','Перпендикулярность'],s3:['Плоскость'],s4:['Плоскость'],s5:['Плоскость','Перпендикулярность']};
function weakData(){
const L=leit(),Q=ST.get('qtopic',{}),th=theory();
return secList().map(s=>{
const ts=tasksAll().filter(t=>t.sec===s.id),N=ts.length;
const self=ts.filter(t=>tState(t.n)===2).length,seen=ts.filter(t=>tState(t.n)===1).length;
const comps=[];let parts=[];
if(N){comps.push([.6,(self+seen*.5)/N]);parts.push(`сам ${self}, разобрано ${seen} из ${N}`);}
const blk=SEC_BLK[s.id];
if(blk&&N){
const cs=th.filter(c=>blk.includes(c.block)),rv=cs.filter(c=>L[c.id]);
if(rv.length){const v=cs.reduce((a,c)=>a+(L[c.id]?L[c.id].b/5:0),0)/cs.length;comps.push([.2,v]);parts.push(`карточки ${Math.round(v*100)}%`);}
let ok=0,tot=0;blk.forEach(b=>{if(Q[b]){ok+=Q[b][0];tot+=Q[b][1];}});
if(tot){comps.push([.2,ok/tot]);parts.push(`тест ${Math.round(ok/tot*100)}%`);}
}
const w=comps.reduce((a,c)=>a+c[0],0),pct=N&&w?Math.round(comps.reduce((a,c)=>a+c[0]*c[1],0)/w*100):0;
return{s,ts,N,pct,parts,rk:s.rk};
});
}
function firstOpen(ts){
const a=ts.slice().sort((x,y)=>x.n-y.n);
return(a.find(t=>tState(t.n)===0)||a.find(t=>tState(t.n)===1)||a[0]).n;
}
function weakView(){
const D=weakData(),have=D.filter(d=>d.N).sort((a,b)=>(a.rk>1)-(b.rk>1)||a.pct-b.pct),off=D.filter(d=>!d.N);
const w=have[0];
const anyStat=have.some(d=>d.pct>0);
let h=`<div class="tr-head"><h2>Карта тем</h2>
    <p class="tr-sub">Освоение раздела: решённые тобой задачи (вес 60%), карточки и тест по теме. Сначала разделы РК1, самое слабое наверху. Не разглядывай карту, иди и закрывай верхнюю полосу.</p></div>`;
if(w)h+=`<div class="tr-focus"><span>Начни отсюда</span><b>${w.s.t}</b><button class="tr-btn pri" data-act="train" data-s="${w.s.id}">Тренировать →</button></div>`;
try{const sk=ST.get('stuck',{}),ks=Object.keys(sk).filter(k=>/^#\/(ng|ig)\//.test(k)).sort((a,b)=>sk[b]-sk[a]).slice(0,5);
if(ks.length)h+=`<div class="tr-focus"><span>Где ты просил пояснения</span><div class="tr-stk">${ks.map(k=>{const m=k.match(/(?:tasks\/|path\/t)([\w-]+)/);return`<a class="tr-btn sm" href="${String(k).replace(/[^\w#\/\-%.]/g,'')}">${m?'Задача '+m[1].replace(/^[a-z]-?/i,''):'Разбор'} · ${sk[k]}×</a>`;}).join(' ')}</div></div>`;}catch(e){}
h+=have.map(d=>{
const c=d.pct>=70?'g':d.pct>=35?'a':'r';
return`<div class="tr-row"><div class="tr-rt"><span>${d.s.t}</span><b class="${c}">${d.pct}%</b></div>
      <div class="tr-bar" role="img" aria-label="Освоено ${d.pct}%"><i class="${c}" style="width:${Math.max(d.pct,anyStat||d.pct?2:0)}%"></i></div>
      <div class="tr-rm"><span>${d.parts.join(' · ')}</span><button class="tr-btn sm" data-act="train" data-s="${d.s.id}">Тренировать</button></div></div>`;
}).join('');
if(off.length)h+=`<p class="tr-fine">Ещё без разбора в сайте: ${off.map(d=>d.s.t).join('; ')}.</p>`;
return h;
}
function draw(){
if(!ROOT)return;
hookQuiz();
const body=MODE==='cards'?cardsView():MODE==='exam'?examView():weakView();
ROOT.innerHTML=`<div class="tr">
    <div class="eyebrow">Тренинг</div>
    <div class="seg tr-seg" role="tablist">${[['cards','Карточки'],['exam','Экзамен'],['weak','Слабые места']].map(([k,l])=>`<button role="tab" class="${MODE===k?'on':''}" data-act="mode" data-m="${k}">${l}</button>`).join('')}</div>
    <div class="tr-body">${body}</div></div>`;
if(MODE==='exam'){const E=exState();if(E&&E.phase!=='rate'&&E.since)startTick();else clearInterval(TM);}else clearInterval(TM);
}
function onClick(ev){
const b=ev.target.closest('[data-act]');if(!b||b.disabled)return;
const a=b.dataset.act,E=exState();
switch(a){
case'mode':MODE=b.dataset.m;ST.set('trmode',MODE);EXRES=null;break;
case'reveal':session().shown=true;break;
case'know':answer(true);break;
case'dont':answer(false);break;
case'lim':ST.set('exam_min',+b.dataset.m);break;
case'limd':{const v=Math.max(EXAM_LIM[0],Math.min(EXAM_LIM[1],exMin()+ +b.dataset.d));ST.set('exam_min',v);try{FX.buzz&&FX.buzz(5);}catch(e){}break;}
case'start':EXRES=null;ST.set('exam',{tasks:pickTasks(),acc:0,since:Date.now(),phase:'run',rate:{},lim:exMin()});break;
case'pause':if(E){if(E.since){E.acc+=Date.now()-E.since;E.since=null;}else E.since=Date.now();ST.set('exam',E);}break;
case'open':trOpen(+b.dataset.n);return;
case'finish':if(E){if(E.since){E.acc+=Date.now()-E.since;E.since=null;}E.phase='rate';ST.set('exam',E);}break;
case'back':if(E){E.phase='run';E.since=Date.now();ST.set('exam',E);}break;
case'abort':if(!confirm('Сбросить попытку? Результат не сохранится.'))return;ST.set('exam',null);break;
case'rate':if(E){E.rate=E.rate||{};E.rate[b.dataset.n]=+b.dataset.v;ST.set('exam',E);}break;
case'save':if(E){
const r=E.tasks.map(n=>E.rate[n]),pct=Math.round(r.reduce((x,y)=>x+y,0)/(2*r.length)*100);
const e={ts:Date.now(),pct,n:E.tasks.slice(),r,min:Math.max(1,Math.round(elapsed(E)/60000)),lim:limOf(E)};
const H=ST.get('exams',[]);H.push(e);ST.set('exams',H.slice(-40));ST.set('exam',null);EXRES=e;
try{TRACK('check_exam',{pct:e.pct,min:e.min});}catch(e2){}}break;
case'close':EXRES=null;break;
case'train':{const ts=tasksAll().filter(t=>t.sec===b.dataset.s);if(ts.length)trOpen(firstOpen(ts));return;}
}
draw();
if(a==='mode'||a==='start')window.scrollTo({top:0,behavior:'instant'});
}
window.PANES=window.PANES||{};
window.PANES.train={title:'Тренинг',order:6,at:4,mode(m){MODE=m;ST.set('trmode',m);},render(root){
ROOT=root;root.onclick=onClick;
if(!MODE){MODE=ST.get('trmode','cards');if(!['cards','exam','weak'].includes(MODE))MODE='cards';}
draw();
}};
})();
(function(){
window.PANES=window.PANES||{};
const CONTACT='@andrew18m';
const CONTACT_HREF=/^@/.test(CONTACT)?'https://t.me/'+CONTACT.slice(1):/@/.test(CONTACT)?'mailto:'+CONTACT:CONTACT;
window.PANES.about={title:'О проекте',order:9,at:99,render(root){
const steps=t=>(t.parts&&t.parts.length?t.parts.reduce((a,p)=>a+(p.steps||[]).length,0):(t.steps||[]).length);
const tasks=WB3.tasks.length,st=WB3.tasks.reduce((a,t)=>a+steps(t),0);
const tk=(typeof TK3!=='undefined'?TK3:[]).reduce((a,x)=>a+x.tasks.length,0);
const th=(typeof ALL_THEORY!=='undefined'?ALL_THEORY.filter(t=>t.id<=22).length:0),les=COURSE.length;
const pl=(n,f)=>{const a=n%10,b=n%100;return f[(a===1&&b!==11)?0:(a>=2&&a<=4&&(b<12||b>14))?1:2];};
const stat=(n,l)=>`<div class="ab-s"><b>${n}</b><span>${Array.isArray(l)?pl(n,l[0])+' '+l[1]:l}</span></div>`;
root.innerHTML=`<div class="eyebrow">О проекте</div>
  <h1 style="margin-bottom:10px">Начертательная геометрия, которую видно</h1>
  <p class="lead" style="margin-bottom:24px">Учебный тренажёр для первокурсников. Идея простая: к каждому построению не «формула», а чертёж, который растёт по шагам, и комментарий, зачем этот шаг.</p>
  <div class="ab-stats">${stat(tasks,[['задача','задачи','задач'],'рабочей тетради с разбором'])}${stat(st,[['пошаговое построение','пошаговых построения','пошаговых построений'],'с комментариями'])}${stat(tk,[['задание','задания','заданий'],'в 2 билетах'])}${stat(les,[['урок','урока','уроков'],'теории'])}${stat(th,[['вопрос','вопроса','вопросов'],'РК1 с ответами'])}${stat((window.LABS||[]).length,[['интерактивная лаборатория','интерактивные лаборатории','интерактивных лабораторий'],''])}</div>
  <div class="ab-acc"><b>Мы показываем, как это работает</b><p>Каждое построение — по шагам: что делаем, почему так и на каком правиле это стоит. Теория — по учебнику МГТУ, оформление — по ЕСКД. Свой лист ты строишь сам: понял метод — решишь любой вариант. Требования к оформлению задаёт твой преподаватель.</p></div>
  <div class="box tip ab-au" style="margin-bottom:16px"><h4>Автор</h4><p style="margin:0 0 12px">Создатель проекта — <b>владелец сайта</b>.</p><div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">${FX.juicyBtn('sm')}${window.FX&&FX.viewsHTML?FX.viewsHTML():''}</div></div>
  <div class="ab-grid">
   <div class="box rule"><h4>Что внутри</h4><ul class="ab-ul"><li><b>Начертательная геометрия</b> — Путь (уроки по порядку, к урокам встроены интерактивные лабы), Задачи (вся рабочая тетрадь с поиском и фильтрами, разбор по шагам или «решаю сам»), Проверь себя (тест, билеты РК, тренинг с повторением) и Шпаргалка.</li>${IGON()?'<li><b>Инженерная графика</b> — ДЗ 2: 30 вариантов в 3D с разрезами, сечением А–А и чертежом из модели; рабочая тетрадь — тела с отверстиями; теория по ЕСКД.</li>':''}<li><b>3D-модель и эпюр</b> — двигаешь точки и видишь чертёж и пространство; сцену можно отправить ссылкой.</li></ul></div>
   <div class="box tip"><h4>Как это работает</h4><ul class="ab-ul"><li>Чертежи — векторные и рисуются кодом, поэтому чёткие на любом экране и в печати.</li><li>Лаборатории и 3D-модель — собственный движок на SVG и Canvas, без сторонних библиотек; всё работает на телефоне.</li><li>Прогресс хранится в браузере; вход не обязателен — он нужен для кабинета, синхронизации между устройствами и покупки.</li><li>Все решения, чертежи и пояснения подготовлены для этого сайта и построены вычислением по данным условия. Где размеров в тетради нет, исходные точки сняты с её рисунка, а все построения от них выполнены точно — это отмечено на карточке задачи.</li><li>Статистика посещений (Яндекс Метрика, cookie) включается только с вашего согласия: просмотры страниц, клики, устройство и браузер — без имён.</li></ul></div>
   <div class="box warn"><h4>Как пользоваться</h4><ul class="ab-ul"><li><b>Начерт</b> учит методу: каждый шаг — построение, его обоснование и правило, на котором оно стоит.</li><li>Сайт объясняет метод и показывает ход построения шаг за шагом. Решение на своём листе выполняешь ты сам.</li><li>Требования к оформлению и методику задаёт твой преподаватель. Нашёл, что сделать понятнее, — напиши.</li><li>Задачи 51–89 не привязаны к конкретному РК: набор рубежного контроля определяет кафедра.</li></ul></div>
   <div class="box rule"><h4>Дорожная карта</h4><ul class="ab-ul"><li>Больше лабораторий: следы плоскости, пересечение прямой с плоскостью, замена плоскостей проекций.</li><li>3D-тела для задач на поверхности.</li><li>Разбор домашних заданий и билетов РК полностью, с объяснением каждого шага.</li></ul></div>
  </div>
  <section class="ab-legal" id="legal"><h2>Правовая информация</h2>
   <div class="ab-lg">
    <div><h4>Статус проекта</h4><p>«Начерт» — авторский учебный проект Андрея Матханова. Всё, что объясняет курс, — разборы, теория, 3D-модели — бесплатно. Платная только полная <a href="#/ng/rk3/buy">подготовка к РК3 по начерту</a>: шаг 1 бесплатно, остальные шаги и пробный РК3 — 199 ₽ за человека и 499 ₽ за группу из 5 (<a href="../oferta/">условия, оферта, возврат и контакты исполнителя</a>). <a href="#/live">Онлайн-разборы</a>, которые ведёт автор, — его отдельная личная деятельность и к сайту не относятся. Проект неофициальный: он не связан с МГТУ им. Н.Э. Баумана и его кафедрами и не действует от их имени. Название МГТУ на сайте указывает учебные издания, по которым построен курс (список ниже).</p></div>
    <div><h4>Поддержка</h4><p>Вопросы по оплате, доступу и работе сайта — в Telegram <a href="https://t.me/andrew18m" target="_blank" rel="noopener">@andrew18m</a>. Оплатили, а доступ не открылся — напишите время оплаты и почту, указанную для чека: доступ откроем вручную.</p></div>
    <div><h4>Что взято из учебных изданий</h4><p>Условия задач рабочей тетради, формулировки домашних заданий и вопросов рубежного контроля, теория и методика — по учебным изданиям МГТУ (список ниже). Они приводятся в учебных целях со ссылкой на источник (ст. 1274 ГК РФ).</p></div>
    <div><h4>Что сделано для сайта</h4><p>Решения, пошаговые построения, чертежи, пояснения, интерактивные модели, оформление и программный код подготовлены для этого сайта. Разборы домашних заданий показывают метод построения.</p></div>
    <div><h4>Правообладателям</h4><p>Если вы считаете, что какой-то материал размещён неправомерно, напишите${CONTACT?` — <a href="${CONTACT_HREF}">${escH(CONTACT)}</a>`:' в поддержку'}: материал будет исправлен или удалён.</p></div>
    <div><h4>Данные и cookie</h4><p>Без входа прогресс, тема и история поиска хранятся только в вашем браузере (localStorage). Вход по желанию: тогда прогресс синхронизируется между устройствами и хранится в Yandex Cloud в России, а оплата, вопросы в поддержку и Наставнику и защита платного доступа описаны в <a href="../lk/legal/privacy.html" target="_blank" rel="noopener">описании обработки данных</a>. Вопросы, на которые сайт не отвечает сам, Мармелад и наставник РК3 передают языковой модели Claude (Anthropic, США; через российский сервис ProxyAPI) — текст вопроса и место на сайте, без имени, в том числе без входа. Поэтому не пишите в вопросе личных данных. Наставник по ДЗ в кабинете и проверка фото листа обращаются к зарубежной модели только после отдельной отметки согласия. Ответы ИИ могут быть ошибочными. Оплату принимает ЮKassa, данные карты сайт не получает. Яндекс Метрика (обезличенная статистика посещений) подключается только после вашего согласия в уведомлении о cookie: она применяет cookie и получает данные о просмотрах страниц, устройстве и браузере. Без согласия сайт не загружает сторонних скриптов; шрифты и все материалы загружаются с этого же сайта.${window.GC_CODE?' Просмотры страниц и обезличенные учебные действия (разбор открыт, пройден, ответ верный или нет) без cookie считает GoatCounter: IP-адрес он не сохраняет, посетителя не узнаёт; если нажать «Нет», не считает и он.':''} <a href="#/about/legal" data-ckreset>Изменить решение о cookie</a>.</p></div>
    <div><h4>Персональные данные</h4><p><a href="#/privacy">Политика обработки персональных данных</a> · <a href="#/consent">Согласие на обработку персональных данных</a>. Отозвать согласие можно в любой момент — ссылкой «Изменить решение о cookie»${CONTACT?` или письмом на <a href="${CONTACT_HREF}">${escH(CONTACT)}</a>`:''}.</p></div>
    <div><h4>Ответственность и проверка</h4><p>Материалы — учебные и предоставляются как есть: они объясняют метод и показывают ход построения. При каждом обновлении сайта чертежи проверяются автоматически, а надёжность самой проверки измеряется подсадкой ошибок; что и как проверяется — в <a href="../check/" target="_blank" rel="noopener">описании проверки</a>. Стопроцентной гарантии отсутствия ошибок не даёт ни одна проверка, поэтому решающее слово — за построением на твоём листе и за требованиями преподавателя. Работу, которую сдаёт студент, он выполняет самостоятельно и отвечает за неё сам. Нашёл расхождение — напиши в поддержку.</p></div>
   </div>
   <p class="ab-src"><b>Источники:</b> <a href="#" data-book="tb">Жирных Б.Г., Серёгин В.И., Шарикян Ю.Э. «Начертательная геометрия». — М.: Изд-во МГТУ им. Н.Э. Баумана, 2015</a>; <a href="#" data-book="wb">Жирных Б.Г., Новоселова Л.В. «Начертательная геометрия. Рабочая тетрадь». — М.: Изд-во МГТУ им. Н.Э. Баумана</a>; <a href="#" data-book="mu">Камзолов Е.П., Покровская М.В., Добровольская Н.А. «Выполнение домашних заданий по начертательной геометрии»: метод. указания. — М.: МВТУ им. Н.Э. Баумана, 1986</a>; ГОСТ 2.301–2.307 (ЕСКД).</p>
  </section>
  <section class="ab-ch" id="changes"><h2>Что нового</h2>${changesHTML(false)}</section>`;
if(location.hash==='#/about/legal'||location.hash==='#/about/changes')setTimeout(()=>{const el=document.getElementById(location.hash.slice(8));if(el)el.scrollIntoView({block:'start'});},60);
}};
const SITE_URL='https://nachert1830.ru',DOC_DATE='6 декабря 2026 г.';
const mail=()=>CONTACT?`<a href="${CONTACT_HREF}">${escH(CONTACT)}</a>`:'e-mail оператора';
const blk=(h,t)=>`<div><h4>${h}</h4>${t.replace(/<ul class="ab-ul">/g,'<ul class="ab-ul" style="margin:6px 0;font-size:14px;line-height:1.55;color:var(--ink2)">')}</div>`;
const GC_NOTE=window.GC_CODE?'<p>Если вы не нажали «Нет», сайт также отправляет в сервис GoatCounter обезличенную отметку о просмотре страницы: адрес и заголовок страницы сайта, адрес, с которого вы перешли на сайт, размер экрана, а также — как при любом запросе в интернете — IP-адрес и сведения о браузере. GoatCounter не ставит cookie и не сохраняет IP-адрес: из него и сведений о браузере вычисляется обезличенная метка визита (чтобы одно посещение не считалось дважды), которая удаляется в течение суток. Так же, без cookie, отправляются обезличенные отметки учебных действий: открыт разбор задачи, пройден до ответа, ответ в тренажёре верный или нет, проверен лист ДЗ — только название действия, режим, номер задачи и итог. Сохраняются только общие числа: сколько раз открывали страницы и совершали эти действия, страна, тип браузера и устройства. Определить по ним посетителя нельзя, поэтому персональными данными они не являются.</p>':'';
const DATA_LIST='<ul class="ab-ul"><li>файлы cookie и идентификаторы, которые ставит Яндекс Метрика;</li><li>IP-адрес;</li><li>сведения о браузере и устройстве: тип и модель устройства, операционная система, браузер, разрешение и язык экрана;</li><li>просмотренные страницы, адрес перехода на сайт, дата и время посещения;</li><li>действия на сайте: клики (включая карту кликов), прокрутка, переходы по ссылкам;</li><li>события учебных режимов: открыта задача, выбран режим («Смотрю», «Решаю сам»), разбор пройден до ответа, вариант тренажёра открыт и решён, ответ в тесте верный или нет, итог пробного РК в процентах — без имени и без текста ответов.</li></ul>';
window.PANES.privacy={title:'Политика обработки персональных данных',render(root){
root.innerHTML=`<div class="eyebrow">Документ</div>
  <h1 style="margin-bottom:10px">Политика обработки персональных данных</h1>
  <p class="lead" style="margin-bottom:24px">Как сайт «Начерт» (${SITE_URL}) обрабатывает данные посетителей: статистика посещений и вопросы помощнику. Вход в кабинет, оплата и вопросы в поддержку — в отдельном <a href="../lk/legal/privacy.html" target="_blank" rel="noopener">описании обработки данных кабинета</a>. Действует в соответствии с Федеральным законом от 27.07.2006 № 152-ФЗ «О персональных данных».</p>
  <section class="ab-legal" style="margin-top:0;padding-top:0;border-top:0"><div class="ab-lg" style="grid-template-columns:1fr">
   ${blk('1. Оператор',`<p>Матханов Андрей Михайлович, физическое лицо, автор сайта «Начерт». Сайт: ${SITE_URL}.<br>Для обращений: почта <a href="mailto:a_mathanov@mail.ru">a_mathanov@mail.ru</a>${CONTACT?' или '+mail():''}.</p>`)}
   ${blk('2. Какие данные обрабатываются',`<p>Только если вы нажали «Согласен» в уведомлении о cookie, через сервис Яндекс Метрика${window.GA_ID?' и сервис Google Analytics (Google LLC, США)':''} обрабатываются:</p>${DATA_LIST}${GC_NOTE}`)}
   ${blk('3. Цель',`<p>Обезличенная статистика посещаемости и использования учебных режимов: сколько людей заходит, какие страницы и режимы полезны, доходят ли до ответа, где интерфейс неудобен. Статистика нужна только для улучшения сайта. Посетителей не идентифицируют, рекламу не показывают.</p>`)}
   ${blk('4. Правовое основание',`<p>Ваше согласие на обработку персональных данных (п. 1 ч. 1 ст. 6 152-ФЗ). Текст согласия — <a href="#/consent">на отдельной странице</a>. Без согласия Яндекс Метрика не загружается и данные не собираются.${window.GC_CODE?' Для отметок GoatCounter (п. 2) согласие не требуется — это обезличенные сведения; отказаться от них можно кнопкой «Нет» в уведомлении о cookie.':''}</p>`)}
   ${blk('5. Кому передаются данные',`<p>ООО «Яндекс» (сервис Яндекс Метрика) — он собирает и хранит статистику по поручению оператора. Данные хранятся на серверах в Российской Федерации.${window.GA_ID?' Google Analytics (Google LLC, США) — собирает статистику по поручению оператора; данные передаются на серверы Google за пределами Российской Федерации (трансграничная передача).':' Трансграничная передача не осуществляется.'}${window.GC_CODE?' Сервис GoatCounter (серверы за пределами Российской Федерации) получает только обезличенные отметки о просмотрах из п. 2; IP-адрес он не сохраняет.':''} Другим лицам данные не передаются.</p>`)}
   ${blk('6. Без входа и с входом',`<p>Без входа сайт не запрашивает имя, e-mail или телефон. Прогресс, тема оформления и история поиска хранятся в вашем браузере (localStorage). Вход по желанию: что тогда хранится (имя, группа, прогресс, оплаты, вопросы в поддержку) — в <a href="../lk/legal/privacy.html" target="_blank" rel="noopener">описании обработки данных кабинета</a>.</p><p><b>Вопросы помощнику.</b> Если Мармелад или наставник РК3 не находит ответ на сайте, вопрос уходит на сервер сайта (Yandex Cloud, Россия), а оттуда — языковой модели Claude (Anthropic, США) через российский сервис ProxyAPI. Передаются текст вопроса, страница, задача и шаг, без имени и данных аккаунта; это происходит и без входа, по умолчанию. Это трансграничная передача: если в вопросе есть сведения о вас, они уйдут за рубеж, поэтому не пишите в вопросе личных данных. Сервер хранит вопрос и ответ в журнале 90 дней; ответы на повторяющиеся вопросы Мармелада сохраняются без срока и могут показываться другим посетителям. IP-адрес используется только для ограничения числа запросов и хранится не дольше двух суток. Наставник по ДЗ в кабинете и проверка фото листа обращаются к зарубежной модели только после отдельной отметки согласия. Ответы ИИ могут быть ошибочными.</p>`)}
   ${blk('7. Срок обработки',`<p>До отзыва согласия. После отзыва Яндекс Метрика на сайте больше не загружается, а по запросу оператор прекращает обработку уже собранных данных.</p>`)}
   ${blk('8. Ваши права',`<p>По ст. 14 152-ФЗ вы вправе:</p><ul class="ab-ul"><li>узнать, какие ваши данные обрабатываются, с какой целью и кому передаются;</li><li>потребовать уточнить, заблокировать или прекратить обработку данных;</li><li>отозвать согласие — ссылкой <a href="#/about/legal" data-ckreset>«Изменить решение о cookie»</a> на сайте${CONTACT?' или письмом на '+mail():''}.</li></ul><p>Ответ на обращение — в течение 10 рабочих дней.</p>`)}
   ${blk('9. Защита данных',`<p>Статистика передаётся из браузера напрямую в Яндекс Метрику по защищённому протоколу HTTPS; данные кабинета и вопросы помощнику — на сервер сайта, тоже по HTTPS. До вашего согласия сайт не загружает сторонних скриптов и не ставит cookie; шрифты и материалы загружаются с этого же сайта. Без согласия внешние запросы такие: ${window.GC_CODE?'обезличенная отметка о просмотре в GoatCounter (п. 2; после «Нет» не отправляется) и ':''}получение общего числа просмотров сайта из открытой статистики Яндекс Метрики${window.GC_CODE?' и GoatCounter':''} — без cookie и без данных о ваших действиях на сайте.</p>`)}
   ${blk('10. Изменения политики',`<p>Новая редакция публикуется на этой странице. Редакция от ${DOC_DATE}</p>`)}
  </div></section>`;
}};
window.PANES.consent={title:'Согласие на обработку персональных данных',render(root){
root.innerHTML=`<div class="eyebrow">Документ</div>
  <h1 style="margin-bottom:10px">Согласие на обработку персональных данных</h1>
  <p class="lead" style="margin-bottom:24px">Нажимая кнопку «Согласен» в уведомлении о cookie на сайте ${SITE_URL}, я свободно, своей волей и в своём интересе даю согласие на обработку моих персональных данных на условиях ниже.</p>
  <section class="ab-legal" style="margin-top:0;padding-top:0;border-top:0"><div class="ab-lg" style="grid-template-columns:1fr">
   ${blk('Оператор',`<p>Автор сайта «Начерт» (${SITE_URL}), физическое лицо.${CONTACT?' Для обращений: '+mail()+'.':''}</p>`)}
   ${blk('Какие данные',DATA_LIST)}
   ${blk('Цель',`<p>Сбор обезличенной статистики посещаемости сайта и использования учебных режимов для его улучшения.</p>`)}
   ${blk('Действия с данными',`<p>Сбор, запись, хранение, систематизация, использование, передача (предоставление) ООО «Яндекс», обезличивание, удаление — с использованием средств автоматизации.</p>`)}
   ${blk('Получатель',`<p>ООО «Яндекс» (сервис Яндекс Метрика), обрабатывает данные по поручению оператора. Данные хранятся в Российской Федерации${window.GA_ID?'. Google Analytics (Google LLC, США) — по поручению оператора, с трансграничной передачей на серверы Google':', трансграничной передачи нет'}.</p>`)}
   ${blk('Срок и отзыв',`<p>Согласие действует до его отзыва. Отозвать его можно в любой момент: ссылкой <a href="#/about/legal" data-ckreset>«Изменить решение о cookie»</a> на сайте${CONTACT?' или письмом на '+mail():''}. После отзыва Яндекс Метрика не загружается.</p>`)}
  </div></section>
  <p class="ab-src">Подробнее — в <a href="#/privacy">Политике обработки персональных данных</a>. Редакция от ${DOC_DATE}</p>`;
}};
})();
window.GA_ID='';
window.GC_CODE='jjjj';
window.GC_OK_CODE='jjjjok';
window.GC_EV_CODE='jjjjev';
try{const m=/[?&]pilot=([a-z0-9]{1,8})\b/i.exec(location.search);if(m)localStorage.setItem('nch2_pilot',m[1].toLowerCase());if(/[?&]pilot=off\b/i.test(location.search))localStorage.removeItem('nch2_pilot');}catch(e){}
(function(){
const YM=113262916,KEY='nch2_ck',GA=window.GA_ID,GC=window.GC_CODE,GCOK=window.GC_OK_CODE;
const get=()=>{try{return localStorage.getItem(KEY);}catch(e){return null;}};
const put=v=>{try{if(v==null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,v);}catch(e){}};
let on=false;
window.TRACK=function(name,params){try{if(on&&window.ym)ym(YM,'reachGoal',name,params);if(on&&GA&&window.gtag)gtag('event',name,params||{});}catch(e){}try{gcEvent(window.GC_EV_CODE,name,params);}catch(e){}};
function load(){
if(on)return;on=true;
window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments);};window.ym.l=+new Date();
const idle=f=>{const go=()=>('requestIdleCallback'in window?requestIdleCallback(f,{timeout:4000}):setTimeout(f,1500));
if(document.readyState==='complete')go();else window.addEventListener('load',go,{once:true});};
if(GA){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};gtag('js',new Date());gtag('config',GA,{page_location:location.href});}
idle(()=>{
const sc=document.createElement('script');sc.async=true;sc.src='https://mc.yandex.ru/metrika/tag.js?id='+YM;
sc.onload=()=>{ym(YM,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,defer:true});ym(YM,'hit',location.href);};
document.head.appendChild(sc);
if(GA){const g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.appendChild(g);}});
window.addEventListener('hashchange',()=>{try{ym(YM,'hit',location.href);}catch(e){}try{if(GA&&window.gtag)gtag('event','page_view',{page_location:location.href,page_title:document.title});}catch(e){}});
}
function gcHit(code){
if(!code||get()==='n')return;
try{if(window.FLAGS&&FLAGS.owner())return;if(localStorage.getItem('skipgc')==='t')return;}catch(e){}
if(navigator.webdriver||!/^https?:$/.test(location.protocol)||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)||document.visibilityState==='prerender')return;
const q={p:location.hash.replace(/^#/,'')||'/',r:document.referrer,t:document.title,e:false,s:screen.width,b:0,q:location.search,rnd:Math.random().toString(36).slice(2,7)};
const url='https://'+code+'.goatcounter.com/count?'+Object.entries(q).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
try{if(navigator.sendBeacon&&navigator.sendBeacon(url))return;}catch(e){}
const i=new Image();i.src=url;}
function gcEvent(code,name,par){if(!code||get()==='n')return;par=par||{};
try{if(window.FLAGS&&FLAGS.owner())return;if(localStorage.getItem('skipgc')==='t')return;}catch(e){}
if(navigator.webdriver||!/^https?:$/.test(location.protocol)||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname))return;
const part=v=>String(v==null?'':v).replace(/[^\wа-яё.-]/gi,'').slice(0,16);
let coh='';try{coh=localStorage.getItem('nch2_pilot')||'';}catch(e){}
const path='ev/'+[coh?'g-'+coh:'',name,par.mode||par.where,par.task||par.lesson,par.ok!=null?(+par.ok?'ok':'no'):'',par.pct!=null?'p'+Math.round(+par.pct/10)*10:''].map(part).filter(Boolean).join('/');
const q={p:path,t:name,e:true,s:screen.width,b:0,rnd:Math.random().toString(36).slice(2,7)};
const url='https://'+code+'.goatcounter.com/count?'+Object.entries(q).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
try{if(navigator.sendBeacon&&navigator.sendBeacon(url))return;}catch(e){}
const i=new Image();i.src=url;}
const gcPage=()=>setTimeout(()=>{gcHit(GC);if(on)gcHit(GCOK);},400);
if(GC||GCOK){window.addEventListener('hashchange',gcPage);if(document.readyState==='complete')gcPage();else window.addEventListener('load',gcPage,{once:true});}
function banner(){
let d=document.querySelector('.ckn');
if(d){if(d.dataset.live)return;}
else{d=document.createElement('div');d.className='ckn';d.setAttribute('role','region');d.setAttribute('aria-label','Cookie');
d.innerHTML=(!GA&&window.CKN_HTML)||'<span>Собирать обезличенную статистику посещений и учебных режимов ('+['Яндекс Метрика',GA&&'Google Analytics'].filter(Boolean).join(', ').replace(/, ([^,]*)$/,' и $1')+', cookie)? <a href="#/consent">Согласие</a> · <a href="#/privacy">Политика</a></span><button type="button" data-ck="n">Нет</button><button type="button" data-ck="y">Согласен</button>';}
d.dataset.live='1';
const R=document.documentElement,fit=()=>{if(!d.isConnected)return;R.style.setProperty('--cknh',d.offsetHeight+'px');
R.classList.remove('ckn-on');if(R.scrollHeight>innerHeight+2)R.classList.add('ckn-on');};
const later=()=>requestAnimationFrame(()=>setTimeout(fit,250));
d.addEventListener('click',e=>{const b=e.target.closest('[data-ck]');if(!b)return;window.CONSENT.set(b.dataset.ck);d.remove();R.classList.remove('ckn-on');R.style.removeProperty('--cknh');
window.removeEventListener('hashchange',later);window.removeEventListener('resize',later);});
if(!d.isConnected)document.body.appendChild(d);later();window.addEventListener('hashchange',later);window.addEventListener('resize',later);try{new ResizeObserver(later).observe(d);}catch(e){}
}
window.CONSENT={
ok:()=>get()==='y',
set(v){put(v);if(v==='y'){load();gcHit(GCOK);try{if(window.FX&&FX.loadViews)FX.loadViews(true);}catch(e){}}},
reset(){const was=get();put(null);if(was==='y')location.reload();else banner();},
banner
};
document.addEventListener('click',e=>{if(e.target.closest('[data-ckreset]')){e.preventDefault();window.CONSENT.reset();}});
if(get()==='y')load();
else if(get()==null){if(document.querySelector('.ckn'))banner();else if(!window.CKN_T)setTimeout(banner,1800);}
})();
;(function(){try{if('serviceWorker'in navigator&& /^https?:$/.test(location.protocol)&&location.hostname!=='localhost')window.addEventListener('load',()=>navigator.serviceWorker.register('../sw.js').catch(()=>{}));}catch(e){}})();
const HID_T={has:id=>/^ig-/.test(String(id||''))},hidK=k=>/^ig-|^part:/.test(k);
window.TAGS=window.TAGS||{map:{},load(o){Object.keys(o).forEach(k=>{if(hidK(k)||HID_T.has(o[k]&&o[k].topic))return;this.map[k]=o[k];});}};
window.TOPICS=window.TOPICS||{list:[],load(a){a.filter(t=>!HID_T.has(t.id)&&t.subj!=='ig').forEach(t=>{['lessons','examples','tasks','rk'].forEach(f=>{if(t[f])t[f]=t[f].filter(k=>!hidK(k));});this.list.push(t);});},get(id){return this.list.find(t=>t.id===id)}};
window.SYMPTOMS=window.SYMPTOMS||{list:[],load(a){this.list.push(...a.filter(x=>!HID_T.has(x.topic)));}};
TOPICS.load([
{
"id":"point-epure",
"subj":"ng",
"title":"Точка на эпюре Монжа",
"why":"Любая фигура — это набор точек. Если ясно, как три координаты превращаются в проекции на π₁, π₂, π₃ (и обратно), прямые и плоскости читаются легко.",
"build":[
"Оси: x влево, y к наблюдателю, z вверх. Фронтальная A″ строится по x и z, горизонтальная A′ — по x и y.",
"A′ и A″ всегда лежат на одной вертикальной линии связи, перпендикулярной оси x.",
"Профильную A‴ строят так: из A″ проводят горизонталь ⊥ оси z и откладывают от оси z отрезок, равный y."
],
"lessons":[
"ng-lesson:1",
"ng-lesson:2"
],
"examples":[],
"tasks":[
"ng-task:1",
"ng-task:2",
"ng-task:3",
"ng-task:4",
"ng-task:5",
"ng-task:6",
"ng-task:7",
"ng-task:8",
"ng-task:9"
],
"rk":[
"ng-quiz:0",
"ng-quiz:1",
"ng-quiz:2",
"ng-quiz:3",
"ng-quiz:4",
"ng-quiz:5",
"ng-quiz:6",
"ng-quiz:7",
"ng-quiz:51",
"ng-quiz:52",
"ng-quiz:54",
"ng-quiz:55",
"ng-theory:1",
"ng-theory:2",
"ng-theory:3",
"ng-theory:4",
"ng-theory:5",
"ng-theory:6",
"ng-theory:7",
"ng-theory:105",
"ng-theory:106"
],
"tools":[
{
"label":"3D-модель и эпюр: точка в пространстве и на чертеже",
"href":"#/epure"
}
],
"mistakes":[
"Проекции не на одной линии связи — это проекции двух разных точек, а не одной.",
"Путают, откуда что читать: z берут с фронтальной проекции A″, а y — с горизонтальной A′."
]
},
{
"id":"line-positions",
"subj":"ng",
"title":"Прямые уровня и проецирующие",
"why":"Положение прямой сразу говорит, какие проекции «настоящие»: у прямой уровня одна из них показывает истинную длину и угол, у проецирующей прямой проекция вырождается в точку.",
"build":[
"Горизонталь: её фронтальная проекция h″ параллельна оси x. Фронталь: горизонтальная f′ параллельна оси x.",
"Проецирующая прямая: одна из проекций — точка, другая перпендикулярна оси x.",
"Если обе проекции перпендикулярны оси x — это профильная прямая (её задают отрезком и смотрят на π₃)."
],
"lessons":[
"ng-lesson:3"
],
"examples":[],
"tasks":[
"ng-task:16"
],
"rk":[
"ng-quiz:8",
"ng-quiz:9",
"ng-quiz:10",
"ng-quiz:11",
"ng-quiz:12",
"ng-quiz:13",
"ng-quiz:48",
"ng-theory:8",
"ng-theory:9"
],
"tools":[
{
"label":"3D-модель и эпюр: как лежит прямая в пространстве",
"href":"#/epure"
}
],
"mistakes":[
"Обе проекции ⊥ оси x — это не проецирующая прямая, а профильная прямая уровня."
]
},
{
"id":"true-length",
"subj":"ng",
"title":"Натуральная величина отрезка и углы наклона",
"why":"Длина и углы на эпюре искажены. Прямоугольный треугольник — ключевой приём курса: он возвращает настоящую длину отрезка и его наклон к плоскостям проекций.",
"build":[
"Один катет — проекция отрезка (A′B′ или A″B″), второй — разность недостающей координаты концов (Δz или Δy).",
"Для угла к π₁ строят треугольник на горизонтальной проекции с катетом Δz; для угла к π₂ — на фронтальной с катетом Δy.",
"Гипотенуза — натуральная величина. Проверка: гипотенузы, построенные на π₁ и на π₂, должны получиться равными."
],
"lessons":[
"ng-lesson:5",
"ng-lesson:6"
],
"examples":[],
"tasks":[
"ng-task:13",
"ng-task:14",
"ng-task:15"
],
"rk":[
"ng-quiz:14",
"ng-quiz:15",
"ng-quiz:16",
"ng-quiz:17",
"ng-quiz:18",
"ng-quiz:19",
"ng-theory:10",
"ng-theory:11",
"ng-theory:12"
],
"tools":[
{
"label":"Лаба «Длина и углы» (в уроке 5)",
"href":"#/ng/path/5"
}
],
"mistakes":[
"Разность координат берут с учётом знаков: при yA = +30 и yB = −20 получается Δy = 50 мм, а не 10.",
"Путают плоскость и координату: угол к π₁ ищут на горизонтальной проекции с катетом Δz."
]
},
{
"id":"line-traces",
"subj":"ng",
"title":"След прямой",
"why":"Следы — точки, где прямая «протыкает» плоскости проекций. По ним видно, через какие четверти пространства идёт прямая, а ещё они нужны для следов плоскостей.",
"build":[
"Горизонтальный след — точка на π₁ (z = 0): продли фронтальную проекцию до оси x и опусти линию связи на горизонтальную.",
"Фронтальный след — точка на π₂ (y = 0): продли горизонтальную проекцию до оси x и подними линию связи на фронтальную.",
"По расположению следов определяют, через какие четверти пространства проходит прямая."
],
"lessons":[
"ng-lesson:5",
"ng-lesson:6"
],
"examples":[],
"tasks":[
"ng-task:10",
"ng-task:11",
"ng-task:12"
],
"rk":[],
"tools":[],
"mistakes":[
"Путают, какую проекцию продлевать: для горизонтального следа — фронтальную (z = 0), для фронтального — горизонтальную (y = 0)."
]
},
{
"id":"point-on-line",
"subj":"ng",
"title":"Точка на прямой, деление отрезка",
"why":"Принадлежность точки прямой и деление отрезка в заданном отношении — подзадачи, которые встречаются почти в каждом построении.",
"build":[
"Точка принадлежит прямой, если её проекции лежат на одноимённых проекциях прямой и на одной линии связи.",
"Деление отрезка в отношении m:n сохраняется на проекциях: каждая проекция делится в том же отношении.",
"У профильной прямой двух проекций мало — принадлежность точки проверяют на π₃."
],
"lessons":[],
"examples":[],
"tasks":[
"ng-task:50"
],
"rk":[
"ng-quiz:20",
"ng-quiz:21",
"ng-quiz:49",
"ng-theory:13",
"ng-theory:14"
],
"tools":[],
"mistakes":[
"Для профильной прямой нельзя судить о принадлежности точки по двум проекциям — нужна третья."
]
},
{
"id":"line-mutual",
"subj":"ng",
"title":"Взаимное положение двух прямых",
"why":"Пересекаются прямые, параллельны или скрещиваются — от этого зависят почти все позиционные задачи. На эпюре ответ виден по проекциям.",
"build":[
"Пересекающиеся: точки пересечения одноимённых проекций лежат на одной линии связи.",
"Параллельные: одноимённые проекции параллельны.",
"Скрещивающиеся: проекции пересекаются, но точки пересечения не лежат на одной линии связи (это конкурирующие точки)."
],
"lessons":[
"ng-lesson:7"
],
"examples":[],
"tasks":[
"ng-task:17",
"ng-task:18",
"ng-task:19"
],
"rk":[
"ng-quiz:22",
"ng-quiz:23",
"ng-theory:15",
"ng-theory:16",
"ng-theory:17"
],
"tools":[
{
"label":"Лаба «Две прямые» (в уроке 7)",
"href":"#/ng/path/7"
}
],
"mistakes":[
"Профильные прямые по двум проекциям не решаются — их взаимное положение определяют на π₃."
]
},
{
"id":"visibility",
"subj":"ng",
"title":"Видимость и конкурирующие точки",
"why":"Без видимости чертёж не читается: надо знать, какая линия закрыта, а какая видна. Для этого сравнивают конкурирующие точки.",
"build":[
"Найди конкурирующие точки — две точки, проекции которых на одной плоскости совпадают.",
"На π₂ видна точка с большей y (она ближе к наблюдателю), на π₁ — с большей z (она выше).",
"Видимую часть показывают сплошной линией, невидимую — штриховой."
],
"lessons":[
"ng-lesson:4",
"ng-lesson:14"
],
"examples":[],
"tasks":[
"ng-task:45",
"ng-task:46"
],
"rk":[
"ng-quiz:24",
"ng-quiz:25",
"ng-quiz:26"
],
"tools":[],
"mistakes":[
"Если точка встречи лежит вне треугольника, видимость в ней не меняется, но треугольник всё равно может закрывать часть прямой — проверяй по конкурирующим точкам."
]
},
{
"id":"perp-theorem",
"subj":"ng",
"title":"Теорема о прямом угле и перпендикулярные прямые",
"why":"Теорема о проецировании прямого угла позволяет строить перпендикуляры прямо на эпюре, не преобразуя чертёж.",
"build":[
"Найди, какая из сторон прямого угла — прямая уровня (горизонталь или фронталь).",
"На плоскости, которой она параллельна, прямой угол виден без искажения: a′ ⊥ h′ для горизонтали, a″ ⊥ f″ для фронтали.",
"Перпендикуляр строй на этой проекции, а вторую проекцию находи по линиям связи."
],
"lessons":[
"ng-lesson:8"
],
"examples":[],
"tasks":[
"ng-task:20",
"ng-task:21",
"ng-task:22",
"ng-task:40"
],
"rk":[
"ng-quiz:27",
"ng-quiz:28",
"ng-quiz:30",
"ng-theory:18",
"ng-theory:19"
],
"tools":[],
"mistakes":[
"Теорема работает только если одна из сторон угла параллельна плоскости проекций; у двух прямых общего положения прямой угол на проекциях искажается."
]
},
{
"id":"plane-position",
"subj":"ng",
"title":"Положение плоскости",
"why":"Плоскость можно задать по-разному, а положение относительно плоскостей проекций определяют за секунды — если знать признаки.",
"build":[
"Плоскость задают тремя точками, прямой и точкой, двумя пересекающимися или параллельными прямыми, плоской фигурой или следами.",
"Посмотри, вырождается ли проекция в прямую: на π₁ — горизонтально проецирующая, на π₂ — фронтально проецирующая.",
"Если не вырождается ни на π₁, ни на π₂ — плоскость общего положения (проверь ещё π₃)."
],
"lessons":[
"ng-lesson:9"
],
"examples":[],
"tasks":[
"ng-task:23",
"ng-task:24",
"ng-task:26"
],
"rk":[
"ng-quiz:32",
"ng-quiz:34",
"ng-quiz:36",
"ng-quiz:37",
"ng-quiz:50",
"ng-quiz:60",
"ng-theory:101",
"ng-theory:102"
],
"tools":[],
"mistakes":[
"Угол между следами плоскости общего положения не равен настоящему углу; честно угол показывает только след проецирующей плоскости."
]
},
{
"id":"plane-traces",
"subj":"ng",
"title":"Следы плоскости",
"why":"След — линия пересечения плоскости с плоскостью проекций. Следы позволяют задать и прочитать плоскость одним взглядом.",
"build":[
"Горизонтальный след h₀α лежит на π₁, фронтальный f₀α — на π₂.",
"Возьми две прямые плоскости и найди их следы: горизонтальные следы лежат на h₀α, фронтальные — на f₀α.",
"Проведи через найденные точки следы плоскости; горизонталь плоскости параллельна её горизонтальному следу."
],
"lessons":[
"ng-lesson:9"
],
"examples":[],
"tasks":[
"ng-task:25",
"ng-task:87"
],
"rk":[
"ng-quiz:33",
"ng-quiz:35",
"ng-quiz:45",
"ng-quiz:53"
],
"tools":[],
"mistakes":[
"Углы следов с осями не равны углам наклона плоскости (кроме проецирующих плоскостей)."
]
},
{
"id":"plane-inplane",
"subj":"ng",
"title":"Точка и прямая в плоскости. Горизонталь и фронталь",
"why":"Достроить недостающую проекцию точки, лежащей в плоскости, — самая частая задача на плоскость. Горизонталь и фронталь — главные инструменты.",
"build":[
"Точка принадлежит плоскости, если лежит на прямой этой плоскости: проведи через известную проекцию прямую и перенеси её на вторую проекцию.",
"Горизонталь плоскости: h″ ∥ x, а h′ ∥ горизонтальному следу. Фронталь: f′ ∥ x, а f″ ∥ фронтальному следу.",
"Прямая лежит в плоскости, если имеет с ней две общие точки либо одну общую и параллельна прямой плоскости."
],
"lessons":[
"ng-lesson:10"
],
"examples":[
"ng-ticket:T1-1"
],
"tasks":[
"ng-task:28",
"ng-task:29"
],
"rk":[
"ng-quiz:38",
"ng-quiz:39",
"ng-quiz:40",
"ng-quiz:41",
"ng-theory:20",
"ng-theory:103"
],
"tools":[]
},
{
"id":"flat-figures",
"subj":"ng",
"title":"Плоские фигуры: достроить проекции",
"why":"Треугольник, ромб, квадрат, параллелограмм, многоугольник в заданной плоскости — типовые задачи РК и билетов. Все они сводятся к точке в плоскости и паре свойств фигуры.",
"build":[
"Через известные вершины проведи в плоскости вспомогательную прямую и найди недостающую проекцию вершины по линии связи.",
"У параллелограмма, ромба, квадрата диагонали делятся пополам: середина отрезка проецируется в середину проекции.",
"У ромба диагонали перпендикулярны: если одна — прямая уровня, прямой угол виден без искажения на «её» плоскости."
],
"lessons":[
"ng-lesson:10",
"ng-lesson:13"
],
"examples":[
"ng-ticket:T1-2",
"ng-ticket:T2-1"
],
"tasks":[
"ng-task:27",
"ng-task:31",
"ng-task:32",
"ng-task:33",
"ng-task:34",
"ng-task:42",
"ng-task:79",
"ng-task:80"
],
"rk":[
"ng-quiz:56",
"ng-quiz:57",
"ng-quiz:58",
"ng-quiz:59"
],
"tools":[]
},
{
"id":"parallel",
"subj":"ng",
"title":"Параллельность прямой и плоскости, плоскостей",
"why":"Параллельность на эпюре проверяют и строят по простым признакам — достаточно параллельных прямых внутри плоскостей.",
"build":[
"Прямая ∥ плоскости, если в плоскости есть параллельная ей прямая.",
"Две плоскости параллельны, если две пересекающиеся прямые одной параллельны двум пересекающимся прямым другой; для плоскостей, заданных следами, параллельны одноимённые следы.",
"Задача «ΔABC ∥ ΔKMN»: найди в KMN две пересекающиеся прямые (сторону и линию уровня) и построй стороны ABC им параллельно на обеих проекциях."
],
"lessons":[
"ng-lesson:11"
],
"examples":[
"ng-ticket:T2-2"
],
"tasks":[
"ng-task:35",
"ng-task:36",
"ng-task:37",
"ng-task:49"
],
"rk":[
"ng-quiz:46",
"ng-quiz:47",
"ng-theory:104"
],
"tools":[]
},
{
"id":"perpendicular",
"subj":"ng",
"title":"Перпендикулярность прямой и плоскости",
"why":"Перпендикуляр к плоскости — основа задач на расстояние и на перпендикулярные плоскости. Строят его через горизонталь и фронталь плоскости.",
"build":[
"Перпендикуляр n к плоскости: горизонтальная проекция n′ ⊥ горизонтали h′ (или следу h₀α), фронтальная n″ ⊥ f″.",
"Плоскость, перпендикулярная прямой: проведи через заданную точку горизонталь и фронталь, перпендикулярные прямой, — они задают плоскость.",
"Две плоскости перпендикулярны, если одна содержит прямую, перпендикулярную другой."
],
"lessons":[
"ng-lesson:8"
],
"examples":[],
"tasks":[
"ng-task:38",
"ng-task:39",
"ng-task:41",
"ng-task:43"
],
"rk":[
"ng-quiz:29",
"ng-quiz:31"
],
"tools":[]
},
{
"id":"inclination",
"subj":"ng",
"title":"Углы наклона плоскости, линия наибольшего наклона",
"why":"Угол наклона плоскости к π₁ и π₂ — последний «базовый» тип задач. Он находится через линию наибольшего наклона (ЛНН).",
"build":[
"Для угла к π₁ построй горизонталь плоскости; ЛНН к π₁ перпендикулярна горизонталям: a′ ⊥ h′.",
"На ЛНН строй прямоугольный треугольник на горизонтальной проекции со вторым катетом Δz — угол при проекции и есть угол наклона плоскости.",
"Для угла к π₂ всё зеркально: фронталь f′ ∥ x, ЛНН c″ ⊥ f″, катет Δy."
],
"lessons":[
"ng-lesson:12"
],
"examples":[],
"tasks":[
"ng-task:30",
"ng-task:61",
"ng-task:67"
],
"rk":[
"ng-quiz:42",
"ng-quiz:43",
"ng-quiz:44",
"ng-theory:21",
"ng-theory:22"
],
"tools":[]
},
{
"id":"line-plane-meet",
"subj":"ng",
"title":"Прямая и плоскость: точка встречи",
"why":"Где прямая «протыкает» плоскость — позиционная задача, на которой построены сечения, пересечения и видимость.",
"build":[
"Заключи прямую во вспомогательную проецирующую плоскость (посредник).",
"Построй линию пересечения посредника с заданной плоскостью — по двум точкам.",
"Где эта линия пересекает заданную прямую — точка встречи K. Затем определи видимость по конкурирующим точкам."
],
"lessons":[
"ng-lesson:14"
],
"examples":[],
"tasks":[
"ng-task:45",
"ng-task:49"
],
"rk":[],
"tools":[]
},
{
"id":"planes-meet",
"subj":"ng",
"title":"Пересечение плоскостей",
"why":"Линия пересечения двух плоскостей — прямая. Строят её по двум точкам, а потом расставляют видимость.",
"build":[
"Найди точки встречи двух сторон одного треугольника с плоскостью другого.",
"Соедини две найденные точки — это линия пересечения.",
"Определи взаимную видимость фигур по конкурирующим точкам."
],
"lessons":[
"ng-lesson:14"
],
"examples":[],
"tasks":[
"ng-task:44",
"ng-task:46"
],
"rk":[],
"tools":[]
},
{
"id":"metric",
"subj":"ng",
"title":"Метрические задачи: расстояния и углы",
"why":"Расстояния и углы на эпюре искажены. Их получают через перпендикуляр и натуральную величину — прямоугольным треугольником, заменой плоскостей или вращением.",
"build":[
"Определи, что искать: расстояние от точки до прямой, между прямыми, до плоскости; угол между прямыми, прямой и плоскостью, плоскостями.",
"Строй перпендикуляр (теорема о прямом угле, ЛНН) и находи его настоящую длину.",
"Если объекты не в удобном положении — преобразуй чертёж: замена плоскостей или вращение."
],
"lessons":[
"ng-lesson:5",
"ng-lesson:8",
"ng-lesson:12"
],
"examples":[],
"tasks":[
"ng-task:47",
"ng-task:48",
"ng-task:52",
"ng-task:53",
"ng-task:55",
"ng-task:57",
"ng-task:64",
"ng-task:66",
"ng-task:67",
"ng-task:81",
"ng-task:82",
"ng-task:83",
"ng-task:85"
],
"rk":[],
"tools":[]
},
{
"id":"replace-planes",
"subj":"ng",
"title":"Замена плоскостей проекций",
"why":"Способ превращает прямую или плоскость в удобное положение — уровня или проецирующее, — чтобы длина, угол и расстояние стали видны без искажения.",
"build":[
"Вводи новую плоскость π₄ перпендикулярно одной из старых; новая ось x₁ задаёт её положение.",
"Новые проекции точек: координату относительно сохраняемой плоскости переносят на новую ось, а линия связи идёт перпендикулярно x₁.",
"Отрезок ∥ π₄, если x₁ ∥ его проекции; чтобы сделать отрезок проецирующим, вводят вторую замену π₅ ⟂ AB. Плоскость делают проецирующей, проведя ось x₁ ⟂ проекции её горизонтали."
],
"lessons":[],
"examples":[],
"tasks":[
"ng-task:51",
"ng-task:52",
"ng-task:53",
"ng-task:55",
"ng-task:56",
"ng-task:57"
],
"rk":[],
"tools":[
{
"label":"Лаба «Замена плоскостей» (в уроке 5)",
"href":"#/ng/path/5"
}
],
"mistakes":[
"Путают, какая координата остаётся: при замене π₂ на π₄ сохраняются расстояния от точек до π₁."
]
},
{
"id":"rotation",
"subj":"ng",
"title":"Вращение вокруг прямой уровня и проецирующей оси",
"why":"Альтернатива замене плоскостей: поворачиваем объект вокруг оси, пока он не станет в нужное положение.",
"build":[
"Каждая точка вращается по окружности в плоскости, перпендикулярной оси, с центром на оси.",
"Ось i ⟂ π₁: на π₁ точка описывает дугу окружности с центром i′, а её фронтальная проекция движется по горизонтали.",
"Для оси — горизонтали или фронтали вращают точки до положения, когда фигура станет параллельна плоскости, — тогда видна настоящая величина."
],
"lessons":[],
"examples":[],
"tasks":[
"ng-task:58",
"ng-task:59",
"ng-task:60",
"ng-task:61",
"ng-task:62",
"ng-task:63",
"ng-task:64",
"ng-task:65",
"ng-task:66",
"ng-task:67",
"ng-task:85"
],
"rk":[],
"tools":[]
},
{
"id":"surfaces",
"subj":"ng",
"title":"Поверхности: точка, линия и касательная плоскость",
"why":"Поверхности вращения, коноид, геликоид, сфера, конус, цилиндр и тор — как найти точку на поверхности и провести касательную плоскость.",
"build":[
"Точку на поверхности вращения находят по параллели (окружность) или по образующей, проходящей через неё.",
"Касательная плоскость в точке задаётся двумя касательными, например, горизонталью h и второй касательной t.",
"Нормаль к поверхности строят по теореме о прямом угле — она перпендикулярна касательной плоскости."
],
"lessons":[],
"examples":[],
"tasks":[
"ng-task:68",
"ng-task:69",
"ng-task:70",
"ng-task:78",
"ng-task:84",
"ng-task:86",
"ng-task:88"
],
"rk":[],
"tools":[]
},
{
"id":"sections-surfaces",
"subj":"ng",
"title":"Сечения поверхностей плоскостью",
"why":"Сечение конуса, шара, цилиндра, призмы плоскостью — линия, которую надо построить и показать в натуральном виде.",
"build":[
"Плоскость-срезатель часто проецирующая: сечение на одной проекции уже видно как линия.",
"Вторую проекцию находят по точкам сечения на поверхности.",
"Натуральный вид сечения получают заменой плоскостей проекций."
],
"lessons":[],
"examples":[],
"tasks":[
"ng-task:54",
"ng-task:71",
"ng-task:72"
],
"rk":[],
"tools":[]
},
{
"id":"surfaces-meet",
"subj":"ng",
"title":"Пересечение поверхностей, прямая и поверхность",
"why":"Точки пересечения прямой с поверхностью и линия пересечения двух поверхностей строятся методами посредников.",
"build":[
"Для прямой и поверхности: заключи прямую во вспомогательную плоскость, построй её сечение поверхности и найди точки пересечения с прямой.",
"Для двух поверхностей — метод проецирующей поверхности, параллельных секущих плоскостей или непараллельных плоскостей через вершину конуса.",
"Расставь видимость по конкурирующим точкам."
],
"lessons":[],
"examples":[],
"tasks":[
"ng-task:73",
"ng-task:74",
"ng-task:75",
"ng-task:76",
"ng-task:77",
"ng-task:89"
],
"rk":[],
"tools":[]
},
{
"id":"ig-format-scale",
"subj":"ig",
"title":"Форматы, масштабы, чертёжный шрифт",
"why":"Оформление — то, с чего начинается любой чертёж и что проверяют на РК: формат листа, рамка, основная надпись, масштаб и шрифт.",
"build":[
"Формат выбирай из ряда А0–А5: каждый следующий — половина предыдущего.",
"Рамку проводят основной линией: слева 20 мм, с остальных сторон 5 мм; основная надпись 185×55 прижата к рамке в правом нижнем углу.",
"Масштаб из стандартного ряда, а размерные числа всегда настоящие, независимо от масштаба; шрифт — по размерам ряда (высота прописной буквы h)."
],
"lessons":[
"ig-lesson:1",
"ig-lesson:2",
"ig-lesson:4"
],
"examples":[],
"tasks":[],
"rk":[
"ig-rk:1",
"ig-rk:2",
"ig-rk:3",
"ig-rk:4",
"ig-rk:5",
"ig-rk:6",
"ig-rk:7",
"ig-rk:8",
"ig-rk:9",
"ig-rk:21",
"ig-rk:22",
"ig-rk:23"
],
"tools":[],
"mistakes":[
"Размер листа и размер рамки — разные вещи: рамка меньше листа на отступы.",
"В масштабе 1:2 на чертеже пишут действительный размер детали (60), а не уменьшенный (30)."
]
},
{
"id":"ig-lines",
"subj":"ig",
"title":"Типы линий чертежа",
"why":"Линия на чертеже несёт смысл: контур, невидимое, ось, размер, разрез. Если тип и толщина выбраны правильно, чертёж читается сам.",
"build":[
"Основная (сплошная толстая) линия — видимый контур, толщина S = 0,5–1,4 мм.",
"Тонкие линии — размерные, выносные, штриховка — от S/3 до S/2; штриховая — невидимый контур; штрихпунктирная — оси.",
"Центр окружности отмечают пересечением штрихов, а не точек; в малых окружностях (диаметр менее 12 мм) центровые линии сплошные тонкие."
],
"lessons":[
"ig-lesson:3"
],
"examples":[],
"tasks":[],
"rk":[
"ig-rk:10",
"ig-rk:11",
"ig-rk:12",
"ig-rk:13",
"ig-rk:14",
"ig-rk:15",
"ig-rk:16",
"ig-rk:17",
"ig-rk:18",
"ig-rk:19",
"ig-rk:20"
],
"tools":[],
"mistakes":[
"Штрихпунктирные оси должны пересекаться штрихами, а не точками."
]
},
{
"id":"ig-constructions",
"subj":"ig",
"title":"Геометрические построения: деление, окружность, касательные",
"why":"Деление отрезков и окружностей, центр дуги, касательные — базовые построения, которые требуют на РК с циркулем и линейкой.",
"build":[
"Отрезок и угол делят пополам дугами из концов — прямая через точки пересечения перпендикулярна отрезку.",
"Окружность по трём точкам: серединные перпендикуляры двух отрезков пересекаются в центре.",
"Касательная перпендикулярна радиусу в точке касания; из внешней точки A строят окружность на OA как на диаметре."
],
"lessons":[
"ig-lesson:5",
"ig-lesson:6"
],
"examples":[],
"tasks":[],
"rk":[
"ig-rk:57",
"ig-rk:58",
"ig-rk:59",
"ig-rk:60",
"ig-rk:61",
"ig-rk:62",
"ig-rk:63",
"ig-rk:64",
"ig-rk:65",
"ig-rk:66",
"ig-rk:67",
"ig-rk:68",
"ig-rk:69",
"ig-rk:74"
],
"tools":[]
},
{
"id":"ig-conjugation",
"subj":"ig",
"title":"Сопряжения",
"why":"Сопряжение — плавный переход между линиями. Всё решается нахождением центра дуги и точек сопряжения.",
"build":[
"Центр дуги сопряжения — пересечение двух геометрических мест: на расстоянии R от каждой из сопрягаемых линий.",
"Точка сопряжения — основание перпендикуляра из центра на прямую или точка на линии центров для двух дуг.",
"Линии построения центров и точек сопряжения сохраняют на чертеже."
],
"lessons":[
"ig-lesson:7"
],
"examples":[],
"tasks":[],
"rk":[
"ig-rk:70",
"ig-rk:71",
"ig-rk:72",
"ig-rk:73"
],
"tools":[],
"mistakes":[
"Стирают вспомогательные построения: на РК требуют сохранить линии построения центров и точек сопряжения."
]
},
{
"id":"ig-views",
"subj":"ig",
"title":"Виды и главный вид",
"why":"Вид — изображение видимой части предмета. Главный вид и минимально необходимое число видов определяют, насколько читается чертёж.",
"build":[
"Главный вид — тот, что даёт наиболее полное представление о форме и размерах; число видов — минимально необходимое, лучше три.",
"Шесть основных видов: спереди (главный), сверху, слева, справа, снизу, сзади; сверху и снизу — по вертикали с главным, слева и справа — по горизонтали.",
"Наклонную часть показывают дополнительным видом; ограниченное место — местным видом."
],
"lessons":[
"ig-lesson:8"
],
"examples":[
"part:frustum",
"part:hex",
"part:prism"
],
"tasks":[
"ig-lab:6"
],
"rk":[
"ig-rk:24",
"ig-rk:25",
"ig-rk:26"
],
"tools":[
{
"label":"Деталь: 3D ↔ чертёж",
"href":"#/part"
}
]
},
{
"id":"ig-cuts",
"subj":"ig",
"title":"Разрезы",
"why":"Разрез «открывает» внутреннее устройство детали: отверстия, полости, ступени.",
"build":[
"Выбери секущую плоскость: горизонтальная, фронтальная, профильная, наклонная; одна — простой, несколько — сложный (ступенчатый, ломаный) разрез.",
"Обозначь положение плоскости разомкнутой линией со стрелками и буквами, над разрезом напиши А–А (если плоскость симметрии и разрез на месте главного вида, обозначение не нужно).",
"Для симметричной детали соединяют половину вида и половину разреза по штрихпунктирной оси; местный разрез ограничивают волнистой линией."
],
"lessons":[
"ig-lesson:9"
],
"examples":[
"part:flange",
"part:prism",
"part:shaft",
"part:support"
],
"tasks":[
"ig-lab:7",
"ig-lab:9"
],
"rk":[
"ig-rk:27",
"ig-rk:28",
"ig-rk:29",
"ig-rk:30",
"ig-rk:31",
"ig-rk:32",
"ig-rk:33",
"ig-rk:34"
],
"tools":[
{
"label":"Деталь: разрез на 3D-модели",
"href":"#/part"
}
],
"mistakes":[
"Тонкие рёбра и спицы в продольном разрезе не штрихуют — их показывают нерассечёнными."
]
},
{
"id":"ig-sections-hatch",
"subj":"ig",
"title":"Сечения и штриховка",
"why":"Сечение показывает только то, что попало в секущую плоскость. Штриховка отмечает материал, условности упрощают чертёж.",
"build":[
"Вынесенное сечение чертят вне контура вида основной линией, наложенное — на виде тонкой линией.",
"Штриховка — тонкие параллельные линии под 45° к рамке; шаг 1–10 мм по размеру площади; для одной детали наклон и шаг одинаковые.",
"Равномерно расположенные элементы (отверстия, спицы) показывают условно, повернув в плоскость разреза."
],
"lessons":[
"ig-lesson:9",
"ig-lesson:10"
],
"examples":[],
"tasks":[
"ig-lab:8",
"ig-lab:9"
],
"rk":[
"ig-rk:35",
"ig-rk:36",
"ig-rk:37",
"ig-rk:38",
"ig-rk:39",
"ig-rk:40",
"ig-rk:41",
"ig-rk:42",
"ig-rk:43",
"ig-rk:44",
"ig-rk:45"
],
"tools":[]
},
{
"id":"ig-dimensions",
"subj":"ig",
"title":"Нанесение размеров",
"why":"Размеры превращают изображение в чертёж: по ним деталь изготавливают. Правила простановки проверяют на РК.",
"build":[
"Размерная линия — тонкая, со стрелками; выносные выходят за стрелку на 1–5 мм; число — над размерной линией, в мм без единиц.",
"Размерные линии — не ближе 10 мм от контура и 7 мм между собой; меньший размер ставят ближе к контуру.",
"Перед числами ставят знаки: ⌀ диаметр, R радиус, □ квадрат, ∠ угол, М метрическая резьба."
],
"lessons":[
"ig-lesson:11"
],
"examples":[],
"tasks":[
"ig-lab:6",
"ig-lab:7",
"ig-lab:8",
"ig-lab:9"
],
"rk":[
"ig-rk:46",
"ig-rk:47",
"ig-rk:48",
"ig-rk:49",
"ig-rk:50",
"ig-rk:51",
"ig-rk:52",
"ig-rk:53",
"ig-rk:54",
"ig-rk:55",
"ig-rk:56"
],
"tools":[],
"mistakes":[
"Линии контура, осевые и выносные нельзя использовать в качестве размерных."
]
},
{
"id":"ig-thread",
"subj":"ig",
"title":"Резьба: изображение и обозначение",
"why":"Резьба на чертеже — условность: два разных типа линий и короткое обозначение, из которого читается всё.",
"build":[
"По вершинам витков — сплошная основная линия, по впадинам — сплошная тонкая (≥0,8 мм от основной, не более шага); на виде сбоку тонкая дуга ≈ ¾ окружности.",
"Обозначение: М27×3 — метрическая, диаметр 27, шаг 3 (мелкий); для крупного шага его не пишут (М24); левая резьба — LH.",
"Метрическая — профиль 60°, трубная цилиндрическая G — 55°; ход Ph = n·P."
],
"lessons":[
"ig-lesson:12",
"ig-lesson:13"
],
"examples":[],
"tasks":[],
"rk":[
"ig-rk:75",
"ig-rk:76",
"ig-rk:77",
"ig-rk:78",
"ig-rk:79",
"ig-rk:80",
"ig-rk:81",
"ig-rk:82",
"ig-rk:83",
"ig-rk:84",
"ig-rk:85"
],
"tools":[],
"mistakes":[
"Тонкая линия резьбы не должна пересекать основную и подходить к ней ближе 0,8 мм."
]
},
{
"id":"ig-sketch",
"subj":"ig",
"title":"Эскиз и чтение чертежа детали",
"why":"Эскиз — чертёж от руки, первый шаг любой детали. Умение выбрать главный вид и число изображений — основа чтения и выполнения чертежа.",
"build":[
"Выбери главный вид и число изображений; проведи рамку, основную надпись и осевые линии.",
"Тонкими линиями набрось контуры с соблюдением пропорций, добавь разрезы и сечения, обведи.",
"Нанеси выносные и размерные линии, затем измерь деталь и впиши числа — числа ставят в конце."
],
"lessons":[
"ig-lesson:14"
],
"examples":[
"part:prism"
],
"tasks":[],
"rk":[
"ig-rk:86",
"ig-rk:87",
"ig-rk:88",
"ig-rk:89"
],
"tools":[
{
"label":"Деталь: разбор 3D ↔ чертёж",
"href":"#/part"
}
],
"mistakes":[
"Размерные числа пишут после измерения всех элементов, иначе легко потерять нужный размер."
]
},
{
"id":"ig-kompas",
"subj":"ig",
"title":"Модели в КОМПАС-3D",
"why":"Лабораторные по 3D-моделированию: эскиз, выдавливание, вращение, отверстия, массивы, скругления — всё, чтобы построить деталь и потом выпустить по ней чертёж.",
"build":[
"Начинай с эскиза: контур, ограничения, размеры.",
"Операции: выдавливание, вычитание, вращение, по сечениям; потом отверстия, массив, фаски, скругления, ребро жёсткости, зеркальный массив.",
"Сначала попробуй шаг сам, потом сверяйся с разбором."
],
"lessons":[],
"examples":[],
"tasks":[
"ig-lab:1",
"ig-lab:2",
"ig-lab:3",
"ig-lab:4",
"ig-lab:5"
],
"rk":[],
"tools":[
{
"label":"Деталь: 3D-модель для сравнения",
"href":"#/part"
}
]
},
{
"id":"ig-read-part",
"subj":"ig",
"title":"Деталь: из 3D в чертёж",
"why":"Шесть деталей разного уровня: как по 3D-модели появляются виды, скрытые линии, разрезы и сечения.",
"build":[
"Вращай деталь, смотри на неё с главного, верхнего и левого направлений.",
"Включи разрез и проверь, как скрытое отверстие становится видимым и штрихуется.",
"Сравни с чертежом и с шагами в КОМПАС-3D."
],
"lessons":[],
"examples":[
"part:flange",
"part:frustum",
"part:hex",
"part:prism",
"part:shaft",
"part:support"
],
"tasks":[],
"rk":[],
"tools":[
{
"label":"Деталь: разбор 3D ↔ чертёж",
"href":"#/part"
}
]
}
]);
TAGS.load({
"ng-lesson:1":{
"kw":[
"что такое эпюр Монжа",
"как читать чертёж точки",
"линия связи",
"система Монжа",
"координаты точки на чертеже",
"проекция точки",
"эпюр Монжа",
"координаты x y z"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое эпюр Монжа",
"не понимаю, где на чертеже x, y и z"
]
},
"ng-lesson:2":{
"kw":[
"третья проекция точки",
"профильная проекция точки",
"октанты",
"в какой четверти лежит точка",
"знаки координат",
"проекция точки",
"эпюр Монжа",
"координаты x y z"
],
"topic":"point-epure",
"sym":[
"не понимаю, как построить третью проекцию",
"путаюсь в октантах"
]
},
"ng-lesson:3":{
"kw":[
"горизонталь и фронталь",
"прямая уровня",
"как узнать горизонталь",
"профильная прямая",
"прямая общего положения",
"проецирующая прямая"
],
"topic":"line-positions",
"sym":[
"не отличаю горизонталь от фронтали"
]
},
"ng-lesson:4":{
"kw":[
"проецирующая прямая",
"конкурирующие точки",
"какая точка видна",
"видимость на эпюре",
"прямая перпендикулярна плоскости проекций",
"какая линия видимая",
"невидимая линия штрихами"
],
"topic":"visibility",
"sym":[
"не понимаю, что такое конкурирующие точки",
"не вижу, какая линия видимая"
]
},
"ng-lesson:5":{
"kw":[
"как найти натуральную величину отрезка",
"прямоугольный треугольник",
"угол наклона прямой к плоскости",
"длина отрезка по эпюру",
"Δz и Δy",
"натуральная величина отрезка",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length",
"sym":[
"не понимаю, как найти натуральную величину"
]
},
"ng-lesson:6":{
"kw":[
"что такое след прямой",
"как найти след прямой",
"отложить отрезок заданной длины",
"горизонтальный след",
"фронтальный след",
"след прямой",
"точка пересечения прямой с плоскостью проекций",
"горизонтальный и фронтальный след"
],
"topic":"line-traces",
"sym":[
"не понимаю, что такое след"
]
},
"ng-lesson:7":{
"kw":[
"скрещивающиеся прямые",
"пересекаются ли прямые",
"параллельные прямые на эпюре",
"взаимное положение прямых",
"профильные прямые",
"пересекающиеся параллельные скрещивающиеся"
],
"topic":"line-mutual",
"sym":[
"не понимаю, как отличить скрещивающиеся прямые"
]
},
"ng-lesson:8":{
"kw":[
"теорема о прямом угле",
"перпендикуляр к прямой",
"как построить перпендикуляр на эпюре",
"проекция прямого угла",
"перпендикулярные прямые на эпюре"
],
"topic":"perp-theorem",
"sym":[
"не понимаю теорему о прямом угле"
]
},
"ng-lesson:9":{
"kw":[
"как задать плоскость",
"положение плоскости",
"следы плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"классификация плоскостей",
"плоскость уровня"
],
"topic":"plane-position",
"sym":[
"не понимаю, какое положение у плоскости",
"путаюсь в следах"
]
},
"ng-lesson:10":{
"kw":[
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane",
"sym":[
"не понимаю, как построить точку в плоскости"
]
},
"ng-lesson:11":{
"kw":[
"параллельные плоскости",
"перпендикуляр к плоскости",
"прямая параллельна плоскости",
"плоскость перпендикулярна прямой",
"параллельность и перпендикулярность",
"построить параллельно"
],
"topic":"parallel",
"sym":[
"не понимаю параллельность плоскостей"
]
},
"ng-lesson:12":{
"kw":[
"линия наибольшего наклона",
"ЛНН",
"угол наклона плоскости",
"угол плоскости к π₁ и π₂",
"угол плоскости к горизонтальной плоскости"
],
"topic":"inclination",
"sym":[
"не понимаю, что такое линия наибольшего наклона"
]
},
"ng-lesson:13":{
"kw":[
"достроить плоскую фигуру",
"параллелограмм",
"ромб",
"середина диагонали",
"недостающая проекция вершины",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-lesson:14":{
"kw":[
"точка встречи прямой с плоскостью",
"плоскость-посредник",
"видимость прямой и плоскости",
"пересечение прямой и плоскости",
"конкурирующие точки",
"точка пересечения"
],
"topic":"line-plane-meet",
"sym":[
"не могу найти точку пересечения прямой с плоскостью"
]
},
"ng-task:1":{
"kw":[
"расположение точек относительно плоскостей проекций",
"таблица координат точек",
"в какой четверти точка",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-task:2":{
"kw":[
"построить точки по условиям",
"точка над плоскостью π₁",
"точка ближе к π₂",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-task:3":{
"kw":[
"три проекции точки по координатам",
"профильная проекция точки",
"таблица координат",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-task:4":{
"kw":[
"профильные проекции точек",
"какая точка выше плоскости π₁",
"построить π₃",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-task:5":{
"kw":[
"точка выше π₁ и ближе к π₂ чем другая",
"построить точку относительно другой точки",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-task:6":{
"kw":[
"симметричная точка",
"симметрия относительно плоскости проекций",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-task:7":{
"kw":[
"найти ось x",
"где ось проекций",
"ось x по проекциям точек",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-task:8":{
"kw":[
"отношение координат x к z",
"третий октант",
"недостающие проекции точки",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-task:9":{
"kw":[
"треугольник по координатам вершин",
"построить проекции треугольника",
"положение треугольника",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-task:10":{
"kw":[
"положение отрезков относительно плоскостей проекций",
"следы отрезков",
"горизонтальный и фронтальный след",
"след прямой",
"точка пересечения прямой с плоскостью проекций"
],
"topic":"line-traces",
"sym":[
"не понимаю, что такое след"
]
},
"ng-task:11":{
"kw":[
"проекции следов прямой",
"деление отрезка между следами в отношении",
"точка делит отрезок между следами",
"след прямой",
"точка пересечения прямой с плоскостью проекций",
"горизонтальный и фронтальный след"
],
"topic":"line-traces",
"sym":[
"не понимаю, что такое след"
]
},
"ng-task:12":{
"kw":[
"построить прямую по следам",
"через какие четверти проходит прямая",
"прямая по её следам",
"след прямой",
"точка пересечения прямой с плоскостью проекций",
"горизонтальный и фронтальный след"
],
"topic":"line-traces",
"sym":[
"не понимаю, что такое след"
]
},
"ng-task:13":{
"kw":[
"длина отрезка и углы наклона",
"углы α и β отрезка",
"натуральная величина AB",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length",
"sym":[
"не понимаю, как найти натуральную величину отрезка"
]
},
"ng-task:14":{
"kw":[
"отложить отрезок 40 мм на прямой",
"отрезок заданной длины",
"построить отрезок длиной",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length",
"sym":[
"не понимаю, как найти натуральную величину отрезка"
]
},
"ng-task:15":{
"kw":[
"отрезок под углом 30° к π₂",
"построить горизонтальную проекцию по углу",
"проекция по заданному углу наклона",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length",
"sym":[
"не понимаю, как найти натуральную величину отрезка"
]
},
"ng-task:16":{
"kw":[
"профильная прямая",
"длина отрезка AC на профильной прямой",
"точка C на профильной прямой",
"горизонталь и фронталь",
"прямая уровня",
"проецирующая прямая"
],
"topic":"line-positions",
"sym":[
"не отличаю горизонталь от фронтали"
]
},
"ng-task:17":{
"kw":[
"взаимное положение прямых",
"пересекаются или скрещиваются",
"определить положение двух прямых",
"пересекающиеся параллельные скрещивающиеся",
"пересекаются ли прямые"
],
"topic":"line-mutual",
"sym":[
"не понимаю, как отличить скрещивающиеся прямые от пересекающихся"
]
},
"ng-task:18":{
"kw":[
"горизонталь через A пересекающая прямую b",
"построить горизонтальную прямую",
"прямая пересекающая другую прямую",
"взаимное положение прямых",
"пересекающиеся параллельные скрещивающиеся",
"пересекаются ли прямые"
],
"topic":"line-mutual",
"sym":[
"не понимаю, как отличить скрещивающиеся прямые от пересекающихся"
]
},
"ng-task:19":{
"kw":[
"прямая параллельная a и пересекающая b и c",
"построить параллельную прямую",
"взаимное положение прямых",
"пересекающиеся параллельные скрещивающиеся",
"пересекаются ли прямые"
],
"topic":"line-mutual",
"sym":[
"не понимаю, как отличить скрещивающиеся прямые от пересекающихся"
]
},
"ng-task:20":{
"kw":[
"прямая через A под 90° к b",
"построить перпендикуляр к прямой",
"перпендикуляр пересекающий прямую",
"теорема о прямом угле",
"перпендикулярные прямые на эпюре",
"проекция прямого угла"
],
"topic":"perp-theorem",
"sym":[
"не понимаю теорему о прямом угле"
]
},
"ng-task:21":{
"kw":[
"общий перпендикуляр к двум прямым",
"прямая пересекающая a и b под прямым углом",
"теорема о прямом угле",
"перпендикулярные прямые на эпюре",
"проекция прямого угла"
],
"topic":"perp-theorem",
"sym":[
"не понимаю теорему о прямом угле"
]
},
"ng-task:22":{
"kw":[
"перпендикулярные отрезки BD и AC",
"отрезки пересекаются под прямым углом",
"точка пересечения делит отрезки пополам",
"теорема о прямом угле",
"перпендикулярные прямые на эпюре",
"проекция прямого угла"
],
"topic":"perp-theorem",
"sym":[
"не понимаю теорему о прямом угле"
]
},
"ng-task:23":{
"kw":[
"положение плоскостей ABC",
"проекции треугольников",
"плоскость уровня или проецирующая",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position",
"sym":[
"не понимаю, как задать плоскость"
]
},
"ng-task:24":{
"kw":[
"горизонтали и фронтали плоскости",
"положение плоскости по проекциям",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position",
"sym":[
"не понимаю, как задать плоскость"
]
},
"ng-task:25":{
"kw":[
"построить следы плоскости",
"следы плоскости по треугольнику",
"след плоскости",
"следы плоскости",
"горизонтальный след"
],
"topic":"plane-traces",
"sym":[
"путаюсь в следах"
]
},
"ng-task:26":{
"kw":[
"прямая в проецирующей плоскости",
"горизонтально проецирующая плоскость через прямую",
"фронтально проецирующая плоскость",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position",
"sym":[
"не понимаю, как задать плоскость"
]
},
"ng-task:27":{
"kw":[
"равнобедренный треугольник в плоскости",
"треугольник в плоскости α",
"боковые стороны равны",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-task:28":{
"kw":[
"прямые в одной плоскости",
"недостающие проекции прямых",
"прямые и точка в одной плоскости",
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane",
"sym":[
"не понимаю, как построить точку в плоскости"
]
},
"ng-task:29":{
"kw":[
"горизонталь и фронталь через точку K",
"провести горизонталь плоскости",
"провести фронталь плоскости",
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane",
"sym":[
"не понимаю, как построить точку в плоскости"
]
},
"ng-task:30":{
"kw":[
"углы наклона плоскости треугольника",
"угол к горизонтальной и фронтальной плоскости",
"ЛНН треугольника",
"линия наибольшего наклона",
"ЛНН",
"угол наклона плоскости",
"угол плоскости к горизонтальной плоскости"
],
"topic":"inclination",
"sym":[
"не понимаю, что такое линия наибольшего наклона"
]
},
"ng-task:31":{
"kw":[
"прямоугольный треугольник ABC",
"сторона на прямой b и угол B 90°",
"построить прямоугольный треугольник",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-task:32":{
"kw":[
"равносторонний треугольник",
"плоскость наклонена к π₂",
"построить правильный треугольник",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-task:33":{
"kw":[
"квадрат с диагональю на прямой",
"квадрат ABCD вершина на прямой a",
"диагонали квадрата пересекаются",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-task:34":{
"kw":[
"квадрат со стороной на прямой a",
"вершина B на плоскости π₂",
"построить квадрат в плоскости",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-task:35":{
"kw":[
"прямая параллельная плоскости через точку",
"горизонталь параллельная плоскости",
"плоскость заданная прямыми a и b",
"параллельные плоскости",
"прямая параллельна плоскости",
"построить параллельно"
],
"topic":"parallel",
"sym":[
"не понимаю параллельность плоскостей"
]
},
"ng-task:36":{
"kw":[
"плоскость треугольника параллельна прямой",
"достроить горизонтальную проекцию треугольника",
"параллельные плоскости",
"прямая параллельна плоскости",
"построить параллельно"
],
"topic":"parallel",
"sym":[
"не понимаю параллельность плоскостей"
]
},
"ng-task:37":{
"kw":[
"плоскость через A параллельно заданной плоскости",
"построить параллельную плоскость",
"параллельные плоскости",
"прямая параллельна плоскости",
"построить параллельно"
],
"topic":"parallel",
"sym":[
"не понимаю параллельность плоскостей"
]
},
"ng-task:38":{
"kw":[
"перпендикуляр к плоскости через A",
"прямая перпендикулярная плоскости",
"перпендикуляр к плоскости",
"перпендикулярные плоскости",
"прямая перпендикулярна плоскости"
],
"topic":"perpendicular",
"sym":[
"не понимаю, как построить перпендикуляр к плоскости"
]
},
"ng-task:39":{
"kw":[
"плоскость перпендикулярная прямой",
"плоскость через точку перпендикулярно прямой",
"перпендикуляр к плоскости",
"перпендикулярные плоскости",
"прямая перпендикулярна плоскости"
],
"topic":"perpendicular",
"sym":[
"не понимаю, как построить перпендикуляр к плоскости"
]
},
"ng-task:40":{
"kw":[
"взаимно перпендикулярные прямые a и b",
"построить горизонтальную проекцию b",
"теорема о прямом угле",
"перпендикулярные прямые на эпюре",
"проекция прямого угла"
],
"topic":"perp-theorem",
"sym":[
"не понимаю теорему о прямом угле"
]
},
"ng-task:41":{
"kw":[
"треугольник перпендикулярный плоскости α",
"перпендикулярные плоскости",
"достроить фронтальную проекцию",
"перпендикуляр к плоскости",
"прямая перпендикулярна плоскости"
],
"topic":"perpendicular",
"sym":[
"не понимаю, как построить перпендикуляр к плоскости"
]
},
"ng-task:42":{
"kw":[
"равнобедренный прямоугольный треугольник",
"прямой угол при вершине B",
"катет BC",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-task:43":{
"kw":[
"пирамида SABC высота 35 мм",
"основание высоты пирамиды",
"построить высоту пирамиды",
"перпендикуляр к плоскости",
"перпендикулярные плоскости",
"прямая перпендикулярна плоскости"
],
"topic":"perpendicular",
"sym":[
"не понимаю, как построить перпендикуляр к плоскости"
]
},
"ng-task:44":{
"kw":[
"линия пересечения плоскостей",
"пересечение двух плоскостей",
"пересечение двух треугольников",
"пересечение плоскостей"
],
"topic":"planes-meet",
"sym":[
"не могу найти линию пересечения плоскостей"
]
},
"ng-task:45":{
"kw":[
"точки пересечения прямой с плоскостями",
"видимость прямой относительно плоскостей",
"точка встречи прямой и плоскости",
"точка встречи прямой с плоскостью",
"пересечение прямой и плоскости",
"плоскость-посредник",
"точка пересечения"
],
"topic":"line-plane-meet",
"sym":[
"не могу найти точку пересечения прямой с плоскостью"
]
},
"ng-task:46":{
"kw":[
"линия пересечения двух треугольников",
"взаимная видимость треугольников",
"линия пересечения плоскостей",
"пересечение двух треугольников",
"пересечение плоскостей"
],
"topic":"planes-meet",
"sym":[
"не могу найти линию пересечения плоскостей"
]
},
"ng-task:47":{
"kw":[
"расстояние от точки до прямой",
"расстояние точка прямая на эпюре",
"расстояние между прямыми",
"расстояние до плоскости",
"угол между прямой и плоскостью"
],
"topic":"metric",
"sym":[
"не понимаю, как найти расстояние от точки до прямой"
]
},
"ng-task:48":{
"kw":[
"расстояние между прямыми",
"расстояние между скрещивающимися прямыми",
"расстояние от точки до прямой",
"расстояние до плоскости",
"угол между прямой и плоскостью"
],
"topic":"metric",
"sym":[
"не понимаю, как найти расстояние от точки до прямой"
]
},
"ng-task:49":{
"kw":[
"прямая параллельная плоскости и пересекающая прямую",
"через A параллельно плоскости",
"параллельные плоскости",
"прямая параллельна плоскости",
"построить параллельно"
],
"topic":"parallel",
"sym":[
"не понимаю параллельность плоскостей"
]
},
"ng-task:50":{
"kw":[
"точка равноудалённая от концов отрезка",
"точка на прямой равноудалённая от A и B",
"серединный перпендикуляр",
"точка на прямой",
"принадлежность точки прямой",
"деление отрезка в отношении"
],
"topic":"point-on-line",
"sym":[
"не понимаю, как проверить, что точка лежит на прямой"
]
},
"ng-task:51":{
"kw":[
"сделать отрезок проецирующим",
"замена плоскостей для отрезка",
"отрезок в проецирующее положение",
"замена плоскостей проекций",
"новая ось x1",
"перевести в проецирующее положение"
],
"topic":"replace-planes",
"sym":[
"не понимаю замену плоскостей проекций"
]
},
"ng-task:52":{
"kw":[
"перпендикуляр из точки на прямую",
"расстояние от точки до прямой заменой плоскостей",
"замена плоскостей проекций",
"новая ось x1",
"перевести в проецирующее положение"
],
"topic":"replace-planes",
"sym":[
"не понимаю замену плоскостей проекций"
]
},
"ng-task:53":{
"kw":[
"расстояние между скрещивающимися заменой плоскостей",
"расстояние между отрезками",
"замена плоскостей проекций",
"новая ось x1",
"перевести в проецирующее положение"
],
"topic":"replace-planes",
"sym":[
"не понимаю замену плоскостей проекций"
]
},
"ng-task:54":{
"kw":[
"натуральный вид сечения призмы",
"сечение призмы плоскостью",
"заменой плоскостей сечение",
"сечение поверхности плоскостью",
"сечение конуса",
"натуральный вид сечения",
"усечённый конус и шар"
],
"topic":"sections-surfaces",
"sym":[
"не понимаю, как построить сечение поверхности плоскостью"
]
},
"ng-task:55":{
"kw":[
"расстояние от точки до плоскости",
"замена плоскостей расстояние до плоскости",
"замена плоскостей проекций",
"новая ось x1",
"перевести в проецирующее положение"
],
"topic":"replace-planes",
"sym":[
"не понимаю замену плоскостей проекций"
]
},
"ng-task:56":{
"kw":[
"центр вписанной окружности",
"вписанная окружность треугольника",
"биссектрисы треугольника",
"замена плоскостей проекций",
"новая ось x1",
"перевести в проецирующее положение"
],
"topic":"replace-planes",
"sym":[
"не понимаю замену плоскостей проекций"
]
},
"ng-task:57":{
"kw":[
"двугранный угол между плоскостями",
"угол между плоскостями треугольников",
"замена плоскостей проекций",
"новая ось x1",
"перевести в проецирующее положение"
],
"topic":"replace-planes",
"sym":[
"не понимаю замену плоскостей проекций"
]
},
"ng-task:58":{
"kw":[
"повернуть отрезок вокруг прямой i",
"сделать отрезок параллельным π₂",
"ось вращения перпендикулярна π₁",
"вращение вокруг прямой",
"способ вращения",
"вращение вокруг горизонтали",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:59":{
"kw":[
"повернуть точку в плоскость",
"вращение точки до плоскости α",
"вращение вокруг прямой",
"способ вращения",
"вращение вокруг горизонтали",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:60":{
"kw":[
"истинный вид треугольника",
"натуральная величина треугольника вращением",
"вращение вокруг прямой",
"способ вращения",
"вращение вокруг горизонтали",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:61":{
"kw":[
"угол наклона плоскости вращением",
"угол плоскости к π₁ вращением",
"вращение вокруг прямой",
"способ вращения",
"вращение вокруг горизонтали",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:62":{
"kw":[
"биссектриса угла вращением",
"вращение вокруг горизонтали",
"вращение вокруг прямой",
"способ вращения",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:63":{
"kw":[
"угол между прямыми вращением",
"вращение вокруг фронтали",
"вращение вокруг прямой",
"способ вращения",
"вращение вокруг горизонтали",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:64":{
"kw":[
"расстояние от точки до прямой вращением",
"вращение вокруг горизонтали",
"вращение вокруг прямой",
"способ вращения",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:65":{
"kw":[
"центр описанной окружности",
"описанная окружность треугольника",
"вращение вокруг прямой",
"способ вращения",
"вращение вокруг горизонтали",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:66":{
"kw":[
"угол между прямой и плоскостью",
"вращение вокруг прямой уровня",
"вращение вокруг прямой",
"способ вращения",
"вращение вокруг горизонтали",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:67":{
"kw":[
"угол между плоскостями",
"вращение вокруг прямой уровня",
"вращение вокруг прямой",
"способ вращения",
"вращение вокруг горизонтали",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:68":{
"kw":[
"точки на коноиде",
"геликоид",
"поверхность вращения",
"фронтальные очерки поверхностей",
"точка на поверхности",
"касательная плоскость к поверхности",
"нормаль к поверхности"
],
"topic":"surfaces",
"sym":[
"не понимаю, как построить точку на поверхности"
]
},
"ng-task:69":{
"kw":[
"точки и линии на сфере и торе",
"горизонтальные проекции точек на сфере",
"точка на поверхности",
"касательная плоскость к поверхности",
"нормаль к поверхности",
"поверхность вращения"
],
"topic":"surfaces",
"sym":[
"не понимаю, как построить точку на поверхности"
]
},
"ng-task:70":{
"kw":[
"конус вращения и линия на нём",
"точка на конусе",
"линия на поверхности конуса",
"точка на поверхности",
"касательная плоскость к поверхности",
"нормаль к поверхности",
"поверхность вращения"
],
"topic":"surfaces",
"sym":[
"не понимаю, как построить точку на поверхности"
]
},
"ng-task:71":{
"kw":[
"конус и шар усечённые плоскостями",
"срез конуса проецирующей плоскостью",
"усечённый шар",
"сечение поверхности плоскостью",
"сечение конуса",
"натуральный вид сечения",
"усечённый конус и шар"
],
"topic":"sections-surfaces",
"sym":[
"не понимаю, как построить сечение поверхности плоскостью"
]
},
"ng-task:72":{
"kw":[
"натуральный вид сечения",
"сечение плоскостью α",
"горизонтальная проекция сечения",
"сечение поверхности плоскостью",
"сечение конуса",
"усечённый конус и шар"
],
"topic":"sections-surfaces",
"sym":[
"не понимаю, как построить сечение поверхности плоскостью"
]
},
"ng-task:73":{
"kw":[
"пересечение конуса и цилиндра",
"пересечение конуса и сферы",
"метод секущих плоскостей",
"пересечение поверхностей",
"линия пересечения поверхностей",
"прямая и поверхность",
"точки пересечения со сферой"
],
"topic":"surfaces-meet",
"sym":[
"не могу найти линию пересечения поверхностей"
]
},
"ng-task:74":{
"kw":[
"пересечение конуса и тора",
"эллиптический цилиндр и конус",
"пересечение поверхностей",
"линия пересечения поверхностей",
"прямая и поверхность",
"точки пересечения со сферой"
],
"topic":"surfaces-meet",
"sym":[
"не могу найти линию пересечения поверхностей"
]
},
"ng-task:75":{
"kw":[
"прямая и конус цилиндр сфера",
"точки пересечения линии с поверхностью",
"пересечение поверхностей",
"линия пересечения поверхностей",
"прямая и поверхность",
"точки пересечения со сферой"
],
"topic":"surfaces-meet",
"sym":[
"не могу найти линию пересечения поверхностей"
]
},
"ng-task:76":{
"kw":[
"прямая и сфера",
"точки пересечения со сферой заменой плоскостей",
"пересечение поверхностей",
"линия пересечения поверхностей",
"прямая и поверхность",
"точки пересечения со сферой"
],
"topic":"surfaces-meet",
"sym":[
"не могу найти линию пересечения поверхностей"
]
},
"ng-task:77":{
"kw":[
"прямая и тор",
"пересечение прямой с поверхностью",
"пересечение поверхностей",
"линия пересечения поверхностей",
"прямая и поверхность",
"точки пересечения со сферой"
],
"topic":"surfaces-meet",
"sym":[
"не могу найти линию пересечения поверхностей"
]
},
"ng-task:78":{
"kw":[
"касательная плоскость и нормаль",
"касательная плоскость к сфере цилиндру конусу тору",
"точка на поверхности",
"касательная плоскость к поверхности",
"нормаль к поверхности",
"поверхность вращения"
],
"topic":"surfaces",
"sym":[
"не понимаю, как построить точку на поверхности"
]
},
"ng-task:79":{
"kw":[
"квадрат со стороной на прямой b",
"вершина на оси x",
"без преобразования чертежа",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-task:80":{
"kw":[
"ромб с диагональю параллельной прямой a",
"построить ромб по условиям",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-task:81":{
"kw":[
"прямые под углом к плоскости",
"прямые через точку под заданным углом к плоскости",
"расстояние от точки до прямой",
"расстояние между прямыми",
"расстояние до плоскости",
"угол между прямой и плоскостью"
],
"topic":"metric",
"sym":[
"не понимаю, как найти расстояние от точки до прямой"
]
},
"ng-task:82":{
"kw":[
"точки на прямой на расстоянии 10 мм от прямой",
"точки удалённые от прямой",
"расстояние от точки до прямой",
"расстояние между прямыми",
"расстояние до плоскости",
"угол между прямой и плоскостью"
],
"topic":"metric",
"sym":[
"не понимаю, как найти расстояние от точки до прямой"
]
},
"ng-task:83":{
"kw":[
"расстояние от точки до поверхности тора",
"расстояние до тора",
"расстояние от точки до прямой",
"расстояние между прямыми",
"расстояние до плоскости",
"угол между прямой и плоскостью"
],
"topic":"metric",
"sym":[
"не понимаю, как найти расстояние от точки до прямой"
]
},
"ng-task:84":{
"kw":[
"сфера касательная к конусу",
"точка касания",
"точка на поверхности",
"касательная плоскость к поверхности",
"нормаль к поверхности",
"поверхность вращения"
],
"topic":"surfaces",
"sym":[
"не понимаю, как построить точку на поверхности"
]
},
"ng-task:85":{
"kw":[
"двугранный угол вращением",
"угол между плоскостями треугольников",
"вращение вокруг прямой",
"способ вращения",
"вращение вокруг горизонтали",
"повернуть отрезок"
],
"topic":"rotation",
"sym":[
"не понимаю вращение вокруг прямой"
]
},
"ng-task:86":{
"kw":[
"однополостный гиперболоид",
"касательная плоскость к гиперболоиду",
"нормаль к поверхности",
"точка на поверхности",
"касательная плоскость к поверхности",
"поверхность вращения"
],
"topic":"surfaces",
"sym":[
"не понимаю, как построить точку на поверхности"
]
},
"ng-task:87":{
"kw":[
"окружность касательная к следам",
"центр окружности в плоскости",
"след плоскости",
"следы плоскости",
"построить следы плоскости",
"горизонтальный след"
],
"topic":"plane-traces",
"sym":[
"путаюсь в следах"
]
},
"ng-task:88":{
"kw":[
"касательная плоскость параллельная прямой",
"касательная плоскость к конусу",
"точка на поверхности",
"касательная плоскость к поверхности",
"нормаль к поверхности",
"поверхность вращения"
],
"topic":"surfaces",
"sym":[
"не понимаю, как построить точку на поверхности"
]
},
"ng-task:89":{
"kw":[
"пересечение конуса и призмы",
"пересечение конуса и эллипсоида",
"пересечение поверхностей",
"линия пересечения поверхностей",
"прямая и поверхность",
"точки пересечения со сферой"
],
"topic":"surfaces-meet",
"sym":[
"не могу найти линию пересечения поверхностей"
]
},
"ng-ticket:T1-1":{
"kw":[
"билет 1 задание 1",
"положение плоскости и точка в плоскости",
"недостающие проекции точки в плоскости",
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane",
"sym":[
"не понимаю, как построить точку в плоскости"
]
},
"ng-ticket:T1-2":{
"kw":[
"билет 1 задание 2",
"ромб по диагонали",
"вершина в плоскости π₁",
"точка равноудалена от π₁ и π₂",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-ticket:T2-1":{
"kw":[
"билет без номера задание 1",
"достроить проекцию плоского многоугольника",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures",
"sym":[
"не могу достроить проекцию многоугольника"
]
},
"ng-ticket:T2-2":{
"kw":[
"билет без номера задание 2",
"треугольник параллелен ΔKMN",
"сторона параллельна π₂",
"точка равноудалена от π₁ и π₂",
"параллельные плоскости",
"прямая параллельна плоскости",
"построить параллельно"
],
"topic":"parallel",
"sym":[
"не понимаю параллельность плоскостей"
]
},
"ng-quiz:0":{
"kw":[
"сколько проекций определяют точку",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:1":{
"kw":[
"расстояние до π₂ какая координата",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:2":{
"kw":[
"горизонтальная и фронтальная проекции точки",
"линия связи",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:3":{
"kw":[
"фронтальная и профильная проекции точки связаны",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:4":{
"kw":[
"как построить третью проекцию точки",
"откладывать от оси z",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:5":{
"kw":[
"точка A(40, 0, 25) где находится",
"точка на плоскости проекций",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:6":{
"kw":[
"точка равноудалена от π₁ и π₂",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:7":{
"kw":[
"проекции точки совпали в какой четверти",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:8":{
"kw":[
"как называется прямая параллельная π₁",
"горизонталь определение",
"горизонталь и фронталь",
"прямая уровня",
"проецирующая прямая",
"профильная прямая"
],
"topic":"line-positions"
},
"ng-quiz:9":{
"kw":[
"признак горизонтали на эпюре",
"горизонталь и фронталь",
"прямая уровня",
"проецирующая прямая",
"профильная прямая"
],
"topic":"line-positions"
},
"ng-quiz:10":{
"kw":[
"признак фронтали на эпюре",
"горизонталь и фронталь",
"прямая уровня",
"проецирующая прямая",
"профильная прямая"
],
"topic":"line-positions"
},
"ng-quiz:11":{
"kw":[
"обе проекции перпендикулярны оси x",
"профильная прямая",
"горизонталь и фронталь",
"прямая уровня",
"проецирующая прямая"
],
"topic":"line-positions"
},
"ng-quiz:12":{
"kw":[
"проекция прямой выродилась в точку",
"проецирующая прямая",
"горизонталь и фронталь",
"прямая уровня",
"профильная прямая"
],
"topic":"line-positions"
},
"ng-quiz:13":{
"kw":[
"угол наклона горизонтали к π₂",
"горизонталь и фронталь",
"прямая уровня",
"проецирующая прямая",
"профильная прямая"
],
"topic":"line-positions"
},
"ng-quiz:14":{
"kw":[
"натуральная величина отрезка общего положения",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length"
},
"ng-quiz:15":{
"kw":[
"угол наклона отрезка к π₁",
"катет прямоугольного треугольника",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length"
},
"ng-quiz:16":{
"kw":[
"угол β к π₂ прямоугольный треугольник",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length"
},
"ng-quiz:17":{
"kw":[
"разность координат со знаками",
"Δy при разных знаках y",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length"
},
"ng-quiz:18":{
"kw":[
"гипотенуза прямоугольного треугольника",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length"
},
"ng-quiz:19":{
"kw":[
"отложить на прямой отрезок заданной длины",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length"
},
"ng-quiz:20":{
"kw":[
"признак принадлежности точки прямой",
"точка на прямой",
"принадлежность точки прямой",
"деление отрезка в отношении"
],
"topic":"point-on-line"
},
"ng-quiz:21":{
"kw":[
"точка на профильной прямой",
"точка на прямой",
"принадлежность точки прямой",
"деление отрезка в отношении"
],
"topic":"point-on-line"
},
"ng-quiz:22":{
"kw":[
"виды взаимного положения прямых",
"взаимное положение прямых",
"пересекающиеся параллельные скрещивающиеся",
"пересекаются ли прямые"
],
"topic":"line-mutual"
},
"ng-quiz:23":{
"kw":[
"скрещивающиеся прямые по проекциям",
"взаимное положение прямых",
"пересекающиеся параллельные скрещивающиеся",
"пересекаются ли прямые"
],
"topic":"line-mutual"
},
"ng-quiz:24":{
"kw":[
"что такое конкурирующие точки",
"видимость на эпюре",
"конкурирующие точки",
"какая линия видимая",
"невидимая линия штрихами"
],
"topic":"visibility"
},
"ng-quiz:25":{
"kw":[
"какая точка видна на π₁",
"видимость на эпюре",
"конкурирующие точки",
"какая линия видимая",
"невидимая линия штрихами"
],
"topic":"visibility"
},
"ng-quiz:26":{
"kw":[
"видимость профильных отрезков",
"чередование обозначений концов",
"видимость на эпюре",
"конкурирующие точки",
"какая линия видимая",
"невидимая линия штрихами"
],
"topic":"visibility"
},
"ng-quiz:27":{
"kw":[
"теорема о частном случае проецирования прямого угла",
"теорема о прямом угле",
"перпендикулярные прямые на эпюре",
"проекция прямого угла"
],
"topic":"perp-theorem"
},
"ng-quiz:28":{
"kw":[
"прямая перпендикулярна горизонтали",
"теорема о прямом угле",
"перпендикулярные прямые на эпюре",
"проекция прямого угла"
],
"topic":"perp-theorem"
},
"ng-quiz:29":{
"kw":[
"перпендикуляр к плоскости заданной горизонталью и фронталью",
"перпендикуляр к плоскости",
"перпендикулярные плоскости",
"прямая перпендикулярна плоскости"
],
"topic":"perpendicular"
},
"ng-quiz:30":{
"kw":[
"перпендикуляр к прямой где строить прямой угол",
"теорема о прямом угле",
"перпендикулярные прямые на эпюре",
"проекция прямого угла"
],
"topic":"perp-theorem"
},
"ng-quiz:31":{
"kw":[
"признак перпендикулярности плоскостей",
"перпендикуляр к плоскости",
"перпендикулярные плоскости",
"прямая перпендикулярна плоскости"
],
"topic":"perpendicular"
},
"ng-quiz:32":{
"kw":[
"способы задания плоскости",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position"
},
"ng-quiz:33":{
"kw":[
"что такое следы плоскости",
"след плоскости",
"следы плоскости",
"построить следы плоскости",
"горизонтальный след"
],
"topic":"plane-traces"
},
"ng-quiz:34":{
"kw":[
"проекция плоскости выродилась в прямую",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position"
},
"ng-quiz:35":{
"kw":[
"угол следа проецирующей плоскости с осью x",
"след плоскости",
"следы плоскости",
"построить следы плоскости",
"горизонтальный след"
],
"topic":"plane-traces"
},
"ng-quiz:36":{
"kw":[
"плоскость параллельна π₁ фигура проецируется",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position"
},
"ng-quiz:37":{
"kw":[
"плоскость уровня",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения"
],
"topic":"plane-position"
},
"ng-quiz:38":{
"kw":[
"признак принадлежности точки плоскости",
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane"
},
"ng-quiz:39":{
"kw":[
"когда прямая принадлежит плоскости",
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane"
},
"ng-quiz:40":{
"kw":[
"что такое горизонталь плоскости",
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane"
},
"ng-quiz:41":{
"kw":[
"проекция горизонтали параллельна следу",
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane"
},
"ng-quiz:42":{
"kw":[
"ЛНН перпендикулярна горизонтали",
"линия наибольшего наклона",
"ЛНН",
"угол наклона плоскости",
"угол плоскости к горизонтальной плоскости"
],
"topic":"inclination"
},
"ng-quiz:43":{
"kw":[
"проекция ЛНН к π₂",
"линия наибольшего наклона",
"ЛНН",
"угол наклона плоскости",
"угол плоскости к горизонтальной плоскости"
],
"topic":"inclination"
},
"ng-quiz:44":{
"kw":[
"алгоритм угла наклона плоскости к π₁",
"линия наибольшего наклона",
"ЛНН",
"угол наклона плоскости",
"угол плоскости к горизонтальной плоскости"
],
"topic":"inclination"
},
"ng-quiz:45":{
"kw":[
"угол между следами плоскости",
"след плоскости",
"следы плоскости",
"построить следы плоскости",
"горизонтальный след"
],
"topic":"plane-traces"
},
"ng-quiz:46":{
"kw":[
"признак параллельности плоскостей",
"параллельные плоскости",
"прямая параллельна плоскости",
"построить параллельно"
],
"topic":"parallel"
},
"ng-quiz:47":{
"kw":[
"ΔABC ∥ ΔKMN что должно выполняться",
"параллельные плоскости",
"прямая параллельна плоскости",
"построить параллельно"
],
"topic":"parallel"
},
"ng-quiz:48":{
"kw":[
"проекция прямой перпендикулярной плоскости проекций",
"горизонталь и фронталь",
"прямая уровня",
"проецирующая прямая",
"профильная прямая"
],
"topic":"line-positions"
},
"ng-quiz:49":{
"kw":[
"деление отрезка в отношении на проекциях",
"точка на прямой",
"принадлежность точки прямой",
"деление отрезка в отношении"
],
"topic":"point-on-line"
},
"ng-quiz:50":{
"kw":[
"фигура конгруэнтна проекции",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position"
},
"ng-quiz:51":{
"kw":[
"свойства ортогонального проецирования",
"инвариантные свойства",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:52":{
"kw":[
"обозначение профильной плоскости проекций π₃",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:53":{
"kw":[
"обозначение горизонтального следа плоскости",
"след плоскости",
"следы плоскости",
"построить следы плоскости",
"горизонтальный след"
],
"topic":"plane-traces"
},
"ng-quiz:54":{
"kw":[
"сколько частей пространства образуют плоскости проекций",
"октанты",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:55":{
"kw":[
"точка в третьей четверти",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure"
},
"ng-quiz:56":{
"kw":[
"центр ромба",
"ромб по диагонали",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures"
},
"ng-quiz:57":{
"kw":[
"диагонали ромба перпендикулярны",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures"
},
"ng-quiz:58":{
"kw":[
"сторона треугольника параллельна π₂",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures"
},
"ng-quiz:59":{
"kw":[
"плоский четырёхугольник недостающая проекция вершины",
"достроить проекции фигуры",
"плоская фигура",
"ромб квадрат параллелограмм",
"достроить многоугольник"
],
"topic":"flat-figures"
},
"ng-quiz:60":{
"kw":[
"плоскость задана пересекающимися прямыми",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position"
},
"ng-theory:1":{
"kw":[
"что называется проекцией точки",
"определение проекции точки",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-theory:2":{
"kw":[
"сколько проекций определяют положение точки",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-theory:3":{
"kw":[
"что значит задана точка",
"задана точка расшифровать",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-theory:4":{
"kw":[
"взаимное положение проекций точки",
"проекции точки на одной линии связи",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-theory:5":{
"kw":[
"какие координаты определяют расстояние до плоскостей проекций",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-theory:6":{
"kw":[
"какими отрезками определяются координаты точки",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-theory:7":{
"kw":[
"найти третью проекцию точки по двум",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-theory:8":{
"kw":[
"положение прямой относительно плоскостей проекций",
"как называются прямые уровня",
"горизонталь и фронталь",
"прямая уровня",
"проецирующая прямая",
"профильная прямая"
],
"topic":"line-positions",
"sym":[
"не отличаю горизонталь от фронтали"
]
},
"ng-theory:9":{
"kw":[
"проекции прямой общего положения, уровня и проецирующей",
"горизонталь и фронталь",
"прямая уровня",
"проецирующая прямая",
"профильная прямая"
],
"topic":"line-positions",
"sym":[
"не отличаю горизонталь от фронтали"
]
},
"ng-theory:10":{
"kw":[
"для каких прямых видна длина и углы наклона на чертеже",
"углы наклона прямой к плоскостям",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length",
"sym":[
"не понимаю, как найти натуральную величину отрезка"
]
},
"ng-theory:11":{
"kw":[
"правило определения длины отрезка общего положения",
"как найти длину и углы наклона отрезка",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length",
"sym":[
"не понимаю, как найти натуральную величину отрезка"
]
},
"ng-theory:12":{
"kw":[
"построить отрезок заданной длины на прямой",
"отрезок заданной длины",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length",
"sym":[
"не понимаю, как найти натуральную величину отрезка"
]
},
"ng-theory:13":{
"kw":[
"инвариантное свойство проекции точки на прямой",
"свойство ортогонального проецирования точки на прямой",
"точка на прямой",
"принадлежность точки прямой",
"деление отрезка в отношении"
],
"topic":"point-on-line",
"sym":[
"не понимаю, как проверить, что точка лежит на прямой"
]
},
"ng-theory:14":{
"kw":[
"признак принадлежности точки прямой",
"точка на прямой",
"принадлежность точки прямой",
"деление отрезка в отношении"
],
"topic":"point-on-line",
"sym":[
"не понимаю, как проверить, что точка лежит на прямой"
]
},
"ng-theory:15":{
"kw":[
"взаимное положение прямых в пространстве",
"виды взаимного положения прямых",
"взаимное положение прямых",
"пересекающиеся параллельные скрещивающиеся",
"пересекаются ли прямые"
],
"topic":"line-mutual",
"sym":[
"не понимаю, как отличить скрещивающиеся прямые от пересекающихся"
]
},
"ng-theory:16":{
"kw":[
"свойства проекций пересекающихся и параллельных прямых",
"взаимное положение прямых",
"пересекающиеся параллельные скрещивающиеся",
"пересекаются ли прямые"
],
"topic":"line-mutual",
"sym":[
"не понимаю, как отличить скрещивающиеся прямые от пересекающихся"
]
},
"ng-theory:17":{
"kw":[
"признак пересекающихся и параллельных прямых на чертеже",
"признак скрещивающихся прямых",
"взаимное положение прямых",
"пересекающиеся параллельные скрещивающиеся",
"пересекаются ли прямые"
],
"topic":"line-mutual",
"sym":[
"не понимаю, как отличить скрещивающиеся прямые от пересекающихся"
]
},
"ng-theory:18":{
"kw":[
"теорема о частном случае проецирования прямого угла",
"когда прямой угол проецируется в прямой",
"теорема о прямом угле",
"перпендикулярные прямые на эпюре",
"проекция прямого угла"
],
"topic":"perp-theorem",
"sym":[
"не понимаю теорему о прямом угле"
]
},
"ng-theory:19":{
"kw":[
"проекции взаимно перпендикулярных прямых",
"одна прямая горизонталь и перпендикуляр",
"теорема о прямом угле",
"перпендикулярные прямые на эпюре",
"проекция прямого угла"
],
"topic":"perp-theorem",
"sym":[
"не понимаю теорему о прямом угле"
]
},
"ng-theory:20":{
"kw":[
"что такое горизонталь и фронталь плоскости",
"профильная прямая плоскости",
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane",
"sym":[
"не понимаю, как построить точку в плоскости"
]
},
"ng-theory:21":{
"kw":[
"взаимное положение ЛНН и горизонталей плоскости",
"ЛНН и фронталь плоскости",
"линия наибольшего наклона",
"ЛНН",
"угол наклона плоскости",
"угол плоскости к горизонтальной плоскости"
],
"topic":"inclination",
"sym":[
"не понимаю, что такое линия наибольшего наклона"
]
},
"ng-theory:22":{
"kw":[
"как определить угол наклона плоскости к плоскостям проекций",
"угол наклона плоскости общего положения",
"линия наибольшего наклона",
"ЛНН",
"угол наклона плоскости",
"угол плоскости к горизонтальной плоскости"
],
"topic":"inclination",
"sym":[
"не понимаю, что такое линия наибольшего наклона"
]
},
"ng-theory:101":{
"kw":[
"как задают плоскость на чертеже",
"способы задания плоскости",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position",
"sym":[
"не понимаю, как задать плоскость"
]
},
"ng-theory:102":{
"kw":[
"классификация плоскостей",
"плоскости частного положения",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position",
"sym":[
"не понимаю, как задать плоскость"
]
},
"ng-theory:103":{
"kw":[
"признаки принадлежности точки и прямой плоскости",
"точка в плоскости",
"прямая в плоскости",
"горизонталь плоскости",
"фронталь плоскости",
"достроить проекцию точки"
],
"topic":"plane-inplane",
"sym":[
"не понимаю, как построить точку в плоскости"
]
},
"ng-theory:104":{
"kw":[
"признаки параллельности и перпендикулярности",
"параллельность прямой и плоскости",
"параллельность двух плоскостей",
"параллельные плоскости",
"прямая параллельна плоскости",
"построить параллельно"
],
"topic":"parallel",
"sym":[
"не понимаю параллельность плоскостей"
]
},
"ng-theory:105":{
"kw":[
"точка равноудалена от π₁ и π₂",
"равные координаты y и z",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ng-theory:106":{
"kw":[
"точка принадлежит плоскости π₁",
"точка лежит на плоскости проекций",
"проекция точки",
"эпюр Монжа",
"координаты x y z",
"октант четверть пространства"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"ig-lesson:1":{
"kw":[
"форматы А0–А5",
"размеры формата А4",
"рамка чертежа",
"основная надпись",
"отступ рамки слева 20 мм",
"формат А4",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale",
"sym":[
"не знаю, как выбрать формат"
]
},
"ig-lesson:2":{
"kw":[
"масштаб чертежа",
"масштаб 1:2",
"стандартный ряд масштабов",
"размеры при масштабе",
"формат А4",
"рамка чертежа",
"основная надпись",
"шрифт на чертеже"
],
"topic":"ig-format-scale",
"sym":[
"не понимаю, что такое масштаб"
]
},
"ig-lesson:3":{
"kw":[
"типы линий",
"сплошная толстая линия",
"штриховая линия",
"штрихпунктирная линия",
"волнистая линия",
"толщина линий",
"невидимый контур штриховой линией"
],
"topic":"ig-lines",
"sym":[
"путаюсь в типах линий"
]
},
"ig-lesson:4":{
"kw":[
"чертёжный шрифт",
"размер шрифта",
"высота букв",
"написать цифры по стандарту",
"шрифт типа А и Б",
"формат А4",
"рамка чертежа",
"основная надпись"
],
"topic":"ig-format-scale",
"sym":[
"не понимаю, что такое масштаб"
]
},
"ig-lesson:5":{
"kw":[
"деление отрезка пополам",
"деление угла",
"деление окружности на части",
"перпендикуляр к прямой",
"построения циркулем",
"окружность по трём точкам",
"касательная к окружности"
],
"topic":"ig-constructions",
"sym":[
"не понимаю, как провести касательную к окружности"
]
},
"ig-lesson:6":{
"kw":[
"окружность по трём точкам",
"центр дуги",
"касательная к окружности",
"геометрическое место точек",
"общая касательная двух окружностей",
"деление отрезка пополам",
"деление окружности на части"
],
"topic":"ig-constructions",
"sym":[
"не понимаю, как провести касательную к окружности"
]
},
"ig-lesson:7":{
"kw":[
"сопряжение",
"сопряжение прямых дугой",
"центр сопряжения",
"точка сопряжения",
"плавный переход между линиями",
"сопряжение дуг",
"центр дуги сопряжения"
],
"topic":"ig-conjugation",
"sym":[
"не понимаю сопряжения"
]
},
"ig-lesson:8":{
"kw":[
"виды",
"главный вид",
"шесть видов",
"проекционная связь",
"дополнительный вид",
"местный вид",
"виды предмета",
"проекционная связь видов"
],
"topic":"ig-views",
"sym":[
"не понимаю, какой вид главный",
"не понимаю, как расположить виды"
]
},
"ig-lesson:9":{
"kw":[
"разрез",
"простой и сложный разрез",
"как обозначить разрез А–А",
"местный разрез",
"половина вида и половина разреза",
"ступенчатый и ломаный разрез",
"как обозначить разрез А-А",
"полуразрез"
],
"topic":"ig-cuts",
"sym":[
"не понимаю, зачем нужен разрез",
"не понимаю, как обозначить разрез"
]
},
"ig-lesson:10":{
"kw":[
"сечение",
"вынесенное сечение",
"наложенное сечение",
"штриховка",
"угол штриховки 45°",
"сечение или разрез",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch",
"sym":[
"не понимаю, чем сечение отличается от разреза",
"не понимаю, как штриховать"
]
},
"ig-lesson:11":{
"kw":[
"как поставить размеры",
"размерная линия",
"выносная линия",
"знаки диаметра и радиуса",
"размерное число",
"размеры на чертеже",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions",
"sym":[
"не знаю, как поставить размеры"
]
},
"ig-lesson:12":{
"kw":[
"изображение резьбы",
"наружная резьба",
"внутренняя резьба",
"как нарисовать резьбу",
"профиль резьбы",
"левая и правая резьба",
"резьба",
"обозначение резьбы"
],
"topic":"ig-thread",
"sym":[
"не понимаю, как изобразить резьбу"
]
},
"ig-lesson:13":{
"kw":[
"обозначение резьбы",
"как читать обозначение резьбы",
"М27×3",
"метрическая резьба",
"мелкий шаг",
"левая резьба LH",
"резьба",
"шаг резьбы"
],
"topic":"ig-thread",
"sym":[
"не понимаю, как обозначить резьбу"
]
},
"ig-lesson:14":{
"kw":[
"эскиз детали",
"как сделать эскиз",
"порядок работы над эскизом",
"эскиз от руки",
"компоновка эскиза",
"чем эскиз отличается от чертежа",
"изделие и деталь"
],
"topic":"ig-sketch",
"sym":[
"не понимаю, как сделать эскиз детали"
]
},
"ig-rk:1":{
"kw":[
"обозначение форматов А0 А1 А2",
"размеры форматов листа",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:2":{
"kw":[
"формат 297×420 это",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:3":{
"kw":[
"формат 420×594 это",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:4":{
"kw":[
"дополнительные форматы",
"формат А4×7",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:5":{
"kw":[
"оформление формата листа",
"где основная надпись",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:6":{
"kw":[
"линии рамки формата",
"внутренняя и внешняя рамка",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:7":{
"kw":[
"что такое масштаб",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:8":{
"kw":[
"стандартные масштабы изображений",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:9":{
"kw":[
"масштабы увеличения и уменьшения",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:10":{
"kw":[
"типы линий ГОСТ 2.303-68",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:11":{
"kw":[
"сплошная толстая основная линия",
"назначение основной линии",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:12":{
"kw":[
"сплошная тонкая линия",
"назначение тонкой линии",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:13":{
"kw":[
"штриховая линия",
"невидимый контур",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:14":{
"kw":[
"штрихпунктирная тонкая линия",
"осевые линии",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:15":{
"kw":[
"сплошная волнистая линия",
"линия обрыва",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:16":{
"kw":[
"разомкнутая линия",
"линия сечения",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:17":{
"kw":[
"сплошная тонкая линия с изломами",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:18":{
"kw":[
"толщина линий одного типа на чертеже",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:19":{
"kw":[
"длина штрихов в штриховых линиях",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:20":{
"kw":[
"штрихпунктирная линия вместо сплошной",
"центровые линии малых окружностей",
"типы линий",
"сплошная толстая линия",
"штрихпунктирная линия",
"невидимый контур штриховой линией"
],
"topic":"ig-lines"
},
"ig-rk:21":{
"kw":[
"размеры шрифта ГОСТ 2.304-81",
"размер шрифта",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:22":{
"kw":[
"типы шрифта А и Б",
"толщина линий шрифта",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:23":{
"kw":[
"наклон шрифта 75°",
"формат А4",
"рамка чертежа",
"основная надпись",
"масштаб чертежа",
"шрифт на чертеже"
],
"topic":"ig-format-scale"
},
"ig-rk:24":{
"kw":[
"главное изображение",
"какой вид главный",
"главный вид",
"виды предмета",
"проекционная связь видов",
"дополнительный вид"
],
"topic":"ig-views"
},
"ig-rk:25":{
"kw":[
"что такое вид",
"главный вид",
"виды предмета",
"проекционная связь видов",
"дополнительный вид"
],
"topic":"ig-views"
},
"ig-rk:26":{
"kw":[
"названия основных видов",
"главный вид",
"виды предмета",
"проекционная связь видов",
"дополнительный вид"
],
"topic":"ig-views"
},
"ig-rk:27":{
"kw":[
"что такое разрез",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез",
"полуразрез"
],
"topic":"ig-cuts"
},
"ig-rk:28":{
"kw":[
"виды разрезов по положению секущей плоскости",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез",
"полуразрез"
],
"topic":"ig-cuts"
},
"ig-rk:29":{
"kw":[
"фронтальный и профильный разрез",
"горизонтальный разрез",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез",
"полуразрез"
],
"topic":"ig-cuts"
},
"ig-rk:30":{
"kw":[
"где располагать разрезы",
"на месте каких видов",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез",
"полуразрез"
],
"topic":"ig-cuts"
},
"ig-rk:31":{
"kw":[
"простые и сложные разрезы",
"ступенчатый и ломаный разрез",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез",
"полуразрез"
],
"topic":"ig-cuts"
},
"ig-rk:32":{
"kw":[
"местный разрез",
"отделение волнистой линией",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"полуразрез"
],
"topic":"ig-cuts"
},
"ig-rk:33":{
"kw":[
"соединение части вида и части разреза",
"когда разрез не обозначают",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез",
"полуразрез"
],
"topic":"ig-cuts"
},
"ig-rk:34":{
"kw":[
"разделяющая линия вида и разреза",
"ось симметрии",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез",
"полуразрез"
],
"topic":"ig-cuts"
},
"ig-rk:35":{
"kw":[
"что такое сечение",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:36":{
"kw":[
"вынесенные и наложенные сечения",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:37":{
"kw":[
"контур наложенного сечения",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:38":{
"kw":[
"как обозначают вынесенное сечение",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:39":{
"kw":[
"одинаковые сечения обозначение",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:40":{
"kw":[
"когда сечение заменяют разрезом",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:41":{
"kw":[
"рёбра жёсткости в разрезе не штрихуют",
"тонкие стенки в разрезе",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:42":{
"kw":[
"что не штрихуют в продольном разрезе",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:43":{
"kw":[
"отверстия на круглом фланце в разрезе",
"условное изображение отверстий",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:44":{
"kw":[
"угол штриховки 45°",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:45":{
"kw":[
"направление и шаг штриховки",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение",
"отличие сечения от разреза"
],
"topic":"ig-sections-hatch"
},
"ig-rk:46":{
"kw":[
"размерные и выносные линии",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:47":{
"kw":[
"на сколько выносные линии выходят за стрелки",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:48":{
"kw":[
"расстояние размерной линии от контура",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:49":{
"kw":[
"знаки перед размерными числами ⌀ R",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:50":{
"kw":[
"расположение размерных чисел",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:51":{
"kw":[
"контурные линии как размерные",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:52":{
"kw":[
"размерная линия с обрывом",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:53":{
"kw":[
"размеры одинаковых элементов",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:54":{
"kw":[
"единицы измерения на чертеже",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:55":{
"kw":[
"требования к нанесению размеров",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:56":{
"kw":[
"уклон и конусность",
"размеры на чертеже",
"размерная линия",
"выносная линия",
"как поставить размеры",
"знак диаметра и радиуса"
],
"topic":"ig-dimensions"
},
"ig-rk:57":{
"kw":[
"деление отрезка и угла пополам",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:58":{
"kw":[
"деление отрезка на n равных частей",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:59":{
"kw":[
"восстановить перпендикуляр к прямой",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:60":{
"kw":[
"деление окружности на 3 и 6 частей",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:61":{
"kw":[
"деление окружности на 4 и 8 частей",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:62":{
"kw":[
"деление окружности на 5 частей",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:63":{
"kw":[
"окружность по трём точкам",
"деление отрезка пополам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:64":{
"kw":[
"найти центр дуги окружности",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:65":{
"kw":[
"геометрическое место точек",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:66":{
"kw":[
"касательная к окружности в точке",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:67":{
"kw":[
"касательная из внешней точки",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:68":{
"kw":[
"общая внешняя касательная двух окружностей",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:69":{
"kw":[
"общая внутренняя касательная двух окружностей",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:70":{
"kw":[
"точка сопряжения при касании двух окружностей",
"сопряжение",
"сопряжение дуг",
"центр дуги сопряжения",
"точка сопряжения"
],
"topic":"ig-conjugation"
},
"ig-rk:71":{
"kw":[
"окружность заданного радиуса касается двух прямых",
"сопряжение",
"сопряжение дуг",
"центр дуги сопряжения",
"точка сопряжения"
],
"topic":"ig-conjugation"
},
"ig-rk:72":{
"kw":[
"окружность радиуса R касается двух окружностей",
"внешнее касание",
"сопряжение",
"сопряжение дуг",
"центр дуги сопряжения",
"точка сопряжения"
],
"topic":"ig-conjugation"
},
"ig-rk:73":{
"kw":[
"сопряжения с сохранением линий построения",
"сопряжение",
"сопряжение дуг",
"центр дуги сопряжения",
"точка сопряжения"
],
"topic":"ig-conjugation"
},
"ig-rk:74":{
"kw":[
"вписанная в треугольник окружность",
"описанная около треугольника окружность",
"деление отрезка пополам",
"окружность по трём точкам",
"касательная к окружности",
"деление окружности на части"
],
"topic":"ig-constructions"
},
"ig-rk:75":{
"kw":[
"профиль резьбы шаг ход",
"номинальный диаметр резьбы",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:76":{
"kw":[
"параметры резьбы в обозначении",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:77":{
"kw":[
"расшифровать обозначение резьбы",
"метрическая упорная трубная резьба",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:78":{
"kw":[
"однозаходная и многозаходная резьба",
"ход и шаг резьбы",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:79":{
"kw":[
"общее правило изображения резьбы",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:80":{
"kw":[
"граница резьбы полного профиля",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:81":{
"kw":[
"недорез и фаска резьбы",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:82":{
"kw":[
"левая резьба",
"LH в обозначении",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы"
],
"topic":"ig-thread"
},
"ig-rk:83":{
"kw":[
"диаметр метрической резьбы в обозначении",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:84":{
"kw":[
"мелкая метрическая резьба",
"шаг в обозначении мелкой резьбы",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:85":{
"kw":[
"трубная цилиндрическая резьба",
"размер в обозначении трубной резьбы",
"резьба",
"обозначение резьбы",
"метрическая резьба",
"шаг резьбы",
"левая резьба"
],
"topic":"ig-thread"
},
"ig-rk:86":{
"kw":[
"изделие и деталь определение",
"эскиз детали",
"чем эскиз отличается от чертежа",
"как сделать эскиз",
"изделие и деталь"
],
"topic":"ig-sketch"
},
"ig-rk:87":{
"kw":[
"эскиз и чертёж различие",
"чертёж детали",
"эскиз детали",
"чем эскиз отличается от чертежа",
"как сделать эскиз",
"изделие и деталь"
],
"topic":"ig-sketch"
},
"ig-rk:88":{
"kw":[
"выбор главного изображения",
"количество изображений и формат",
"эскиз детали",
"чем эскиз отличается от чертежа",
"как сделать эскиз",
"изделие и деталь"
],
"topic":"ig-sketch"
},
"ig-rk:89":{
"kw":[
"уменьшить количество изображений",
"выносной элемент",
"эскиз детали",
"чем эскиз отличается от чертежа",
"как сделать эскиз",
"изделие и деталь"
],
"topic":"ig-sketch"
},
"ig-lab:1":{
"kw":[
"интерфейс КОМПАС-3D",
"эскиз и ограничения",
"пластина в КОМПАС",
"шестигранное отверстие",
"лабораторная 1",
"КОМПАС-3D",
"3D-модель детали",
"эскиз и выдавливание"
],
"topic":"ig-kompas",
"sym":[
"не понимаю, как работать в КОМПАС-3D"
]
},
"ig-lab:2":{
"kw":[
"выдавливание и вычитание",
"усечённая призма",
"операция выдавливание",
"лабораторная 2",
"КОМПАС-3D",
"3D-модель детали",
"эскиз и выдавливание",
"построить деталь в компасе"
],
"topic":"ig-kompas",
"sym":[
"не понимаю, как работать в КОМПАС-3D"
]
},
"ig-lab:3":{
"kw":[
"пирамида по сечениям",
"операция вращение",
"тело вращения",
"вспомогательная плоскость",
"лабораторная 3",
"КОМПАС-3D",
"3D-модель детали",
"эскиз и выдавливание"
],
"topic":"ig-kompas",
"sym":[
"не понимаю, как работать в КОМПАС-3D"
]
},
"ig-lab:4":{
"kw":[
"втулка с фланцем",
"массив по окружности",
"фаска и зенковка",
"лабораторная 4",
"КОМПАС-3D",
"3D-модель детали",
"эскиз и выдавливание",
"построить деталь в компасе"
],
"topic":"ig-kompas",
"sym":[
"не понимаю, как работать в КОМПАС-3D"
]
},
"ig-lab:5":{
"kw":[
"опора скругления",
"ребро жёсткости",
"зеркальный массив",
"лабораторная 5",
"КОМПАС-3D",
"3D-модель детали",
"эскиз и выдавливание",
"построить деталь в компасе"
],
"topic":"ig-kompas",
"sym":[
"не понимаю, как работать в КОМПАС-3D"
]
},
"ig-lab:6":{
"kw":[
"чертёж призмы по модели",
"электронный чертёж из 3D-модели",
"виды сверху слева главный",
"осевые линии и размеры",
"основная надпись в КОМПАС",
"лабораторная 6",
"главный вид",
"виды предмета"
],
"topic":"ig-views",
"sym":[
"не понимаю, какой вид главный"
]
},
"ig-lab:7":{
"kw":[
"чертёж с разрезами",
"разрез пирамиды и тела вращения",
"горизонтальный и профильный разрез",
"лабораторная 7",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез"
],
"topic":"ig-cuts",
"sym":[
"не понимаю, зачем нужен разрез"
]
},
"ig-lab:8":{
"kw":[
"чертёж втулки",
"фронтальный разрез А–А и сечение Б–Б",
"обозначение разреза в КОМПАС",
"лабораторная 8",
"сечение",
"штриховка",
"вынесенное сечение",
"наложенное сечение"
],
"topic":"ig-sections-hatch",
"sym":[
"не понимаю, чем сечение отличается от разреза"
]
},
"ig-lab:9":{
"kw":[
"чертёж опоры",
"сложный ломаный разрез",
"ребро жёсткости в разрезе",
"половина вида и половина разреза",
"лабораторная 9",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А"
],
"topic":"ig-cuts",
"sym":[
"не понимаю, зачем нужен разрез"
]
},
"part:prism":{
"kw":[
"призма с вырезом и отверстием",
"деталь 1 призма",
"скрытое отверстие штриховыми линиями",
"разрез показывает отверстие",
"деталь 3D чертёж",
"как читать чертёж детали",
"деталь по видам"
],
"topic":"ig-read-part",
"sym":[
"не понимаю, как читать чертёж детали"
]
},
"part:hex":{
"kw":[
"шестигранная призма с отверстием",
"правильный шестиугольник под ключ 22",
"виды шестигранника",
"грани на виде спереди",
"главный вид",
"виды предмета",
"проекционная связь видов",
"дополнительный вид"
],
"topic":"ig-views",
"sym":[
"не понимаю, какой вид главный"
]
},
"part:frustum":{
"kw":[
"усечённая пирамида",
"наклонные рёбра на трёх видах",
"вид сверху два прямоугольника",
"главный вид",
"виды предмета",
"проекционная связь видов",
"дополнительный вид"
],
"topic":"ig-views",
"sym":[
"не понимаю, какой вид главный"
]
},
"part:shaft":{
"kw":[
"ступенчатый вал",
"тело вращения",
"полный разрез по оси",
"штриховка материала",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез"
],
"topic":"ig-cuts",
"sym":[
"не понимаю, зачем нужен разрез"
]
},
"part:support":{
"kw":[
"опора с рёбрами жёсткости",
"видимое и невидимое на трёх видах",
"выбор плоскости разреза",
"отверстия в разных направлениях",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез"
],
"topic":"ig-cuts",
"sym":[
"не понимаю, зачем нужен разрез"
]
},
"part:flange":{
"kw":[
"втулка с фланцем",
"отверстия на окружности фланца",
"местный разрез отверстия",
"разрез",
"простой и сложный разрез",
"как обозначить разрез А-А",
"местный разрез",
"полуразрез"
],
"topic":"ig-cuts",
"sym":[
"не понимаю, зачем нужен разрез"
]
},
"tool:epure":{
"kw":[
"3D-модель и эпюр",
"эпюр Монжа в 3D",
"посмотреть точку в пространстве",
"интерактивная модель эпюра",
"покрутить эпюр",
"проекция точки",
"эпюр Монжа",
"координаты x y z"
],
"topic":"point-epure",
"sym":[
"не понимаю, что такое проекция"
]
},
"tool:lab-length":{
"kw":[
"лаба длина и углы",
"интерактив натуральная величина",
"прямоугольный треугольник интерактив",
"натуральная величина отрезка",
"прямоугольный треугольник",
"длина отрезка",
"угол наклона прямой"
],
"topic":"true-length",
"sym":[
"не понимаю, как найти натуральную величину отрезка"
]
},
"tool:lab-replace":{
"kw":[
"лаба замена плоскостей",
"интерактив замена плоскостей",
"замена плоскостей проекций",
"новая ось x1",
"перевести в проецирующее положение"
],
"topic":"replace-planes",
"sym":[
"не понимаю замену плоскостей проекций"
]
},
"tool:lab-lines":{
"kw":[
"лаба две прямые",
"интерактив взаимное положение прямых",
"взаимное положение прямых",
"пересекающиеся параллельные скрещивающиеся",
"пересекаются ли прямые"
],
"topic":"line-mutual",
"sym":[
"не понимаю, как отличить скрещивающиеся прямые от пересекающихся"
]
},
"tool:lab-plane":{
"kw":[
"лаба плоскость",
"интерактив плоскость",
"положение плоскости",
"проецирующая плоскость",
"плоскость общего положения",
"плоскость уровня"
],
"topic":"plane-position",
"sym":[
"не понимаю, как задать плоскость"
]
}
});
SYMPTOMS.load([
{
"id":"s01",
"text":"не понимаю, что такое проекция",
"topic":"point-epure"
},
{
"id":"s02",
"text":"не понимаю, что такое эпюр Монжа",
"topic":"point-epure"
},
{
"id":"s03",
"text":"не понимаю, как построить третью проекцию точки",
"topic":"point-epure"
},
{
"id":"s04",
"text":"не отличаю горизонталь от фронтали",
"topic":"line-positions"
},
{
"id":"s05",
"text":"не понимаю, как найти натуральную величину отрезка",
"topic":"true-length"
},
{
"id":"s06",
"text":"не понимаю, что такое след прямой",
"topic":"line-traces"
},
{
"id":"s07",
"text":"не понимаю, как отличить скрещивающиеся прямые от пересекающихся",
"topic":"line-mutual"
},
{
"id":"s08",
"text":"не вижу, какая линия видимая",
"topic":"visibility"
},
{
"id":"s09",
"text":"не понимаю, что такое конкурирующие точки",
"topic":"visibility"
},
{
"id":"sym-vis-point",
"text":"не понимаю, какая из двух точек видна",
"topic":"visibility"
},
{
"id":"s10",
"text":"не понимаю, почему линия невидима",
"topic":"visibility"
},
{
"id":"s11",
"text":"не понимаю теорему о прямом угле",
"topic":"perp-theorem"
},
{
"id":"s12",
"text":"не понимаю, как задать плоскость",
"topic":"plane-position"
},
{
"id":"s13",
"text":"путаюсь в следах плоскости",
"topic":"plane-traces"
},
{
"id":"s14",
"text":"не понимаю, как построить точку в плоскости",
"topic":"plane-inplane"
},
{
"id":"s15",
"text":"не понимаю, что такое горизонталь плоскости",
"topic":"plane-inplane"
},
{
"id":"s16",
"text":"не могу достроить проекцию многоугольника",
"topic":"flat-figures"
},
{
"id":"s17",
"text":"не понимаю, как построить параллельную плоскость",
"topic":"parallel"
},
{
"id":"s18",
"text":"не понимаю, как построить перпендикуляр к плоскости",
"topic":"perpendicular"
},
{
"id":"s19",
"text":"не понимаю, что такое линия наибольшего наклона",
"topic":"inclination"
},
{
"id":"s20",
"text":"не могу найти точку пересечения прямой с плоскостью",
"topic":"line-plane-meet"
},
{
"id":"s21",
"text":"не могу найти линию пересечения плоскостей",
"topic":"planes-meet"
},
{
"id":"s22",
"text":"не понимаю, как найти расстояние от точки до прямой",
"topic":"metric"
},
{
"id":"s23",
"text":"не понимаю замену плоскостей проекций",
"topic":"replace-planes"
},
{
"id":"sym-replace-axis",
"text":"не понимаю, где провести новую ось при замене плоскостей",
"topic":"replace-planes"
},
{
"id":"sym-replace-proj",
"text":"не понимаю, как перевести плоскость в проецирующее положение",
"topic":"replace-planes"
},
{
"id":"s24",
"text":"не понимаю вращение вокруг прямой",
"topic":"rotation"
},
{
"id":"sym-rot-point",
"text":"не понимаю, как повернуть точку вокруг оси",
"topic":"rotation"
},
{
"id":"sym-rot-plane",
"text":"не понимаю, как повернуть плоскость до положения, параллельного π₁",
"topic":"rotation"
},
{
"id":"s25",
"text":"не понимаю, как построить точку на поверхности",
"topic":"surfaces"
},
{
"id":"s26",
"text":"не понимаю, как построить сечение поверхности плоскостью",
"topic":"sections-surfaces"
},
{
"id":"s27",
"text":"не могу найти линию пересечения поверхностей",
"topic":"surfaces-meet"
},
{
"id":"s28",
"text":"не знаю, как выбрать формат и масштаб",
"topic":"ig-format-scale"
},
{
"id":"s29",
"text":"путаюсь в типах линий",
"topic":"ig-lines"
},
{
"id":"s30",
"text":"не понимаю, как провести касательную к окружности",
"topic":"ig-constructions"
},
{
"id":"s31",
"text":"не понимаю сопряжения",
"topic":"ig-conjugation"
},
{
"id":"s32",
"text":"не понимаю, какой вид главный",
"topic":"ig-views"
},
{
"id":"s33",
"text":"не понимаю, зачем нужен разрез",
"topic":"ig-cuts"
},
{
"id":"s34",
"text":"не понимаю, чем сечение отличается от разреза",
"topic":"ig-sections-hatch"
},
{
"id":"s35",
"text":"не понимаю, как штриховать",
"topic":"ig-sections-hatch"
},
{
"id":"s36",
"text":"не знаю, как поставить размеры",
"topic":"ig-dimensions"
},
{
"id":"s37",
"text":"не понимаю, как обозначить резьбу",
"topic":"ig-thread"
},
{
"id":"s38",
"text":"не понимаю, как сделать эскиз детали",
"topic":"ig-sketch"
},
{
"id":"s39",
"text":"не понимаю, как работать в КОМПАС-3D",
"topic":"ig-kompas"
},
{
"id":"s40",
"text":"не понимаю, как читать чертёж детали",
"topic":"ig-read-part"
}
]);
TAGS.load({
"topic:point-epure":{kw:["как строить точку на эпюре","три проекции точки","фронтальная горизонтальная профильная проекция","координаты точки x y z","четверти пространства","линии связи","как по координатам построить точку"],sym:["не понимаю, как строить точку на эпюре","не понимаю, откуда берутся проекции точки"]},
"topic:line-positions":{kw:["что такое фронталь","что такое горизонталь прямой","прямая уровня","проецирующая прямая","прямая общего положения","как отличить фронталь от горизонтали","положение прямой относительно плоскостей проекций"],sym:["не понимаю, чем фронталь отличается от горизонтали"]},
"topic:true-length":{kw:["как узнать длину наклонного отрезка","длина наклонного отрезка","как найти натуральную величину","метод прямоугольного треугольника","длина отрезка по проекциям","угол наклона к плоскости проекций","истинная длина","натуральная величина отрезка общего положения"],sym:["не понимаю, как найти истинную длину отрезка"]},
"topic:line-traces":{kw:["где прямая пересекает пи один","где прямая пересекает пи два","точка пересечения прямой с плоскостью проекций","горизонтальный след","фронтальный след","как найти след прямой","следы прямой по проекциям"],sym:["не понимаю, что такое след прямой"]},
"topic:point-on-line":{kw:["разделить отрезок в отношении","деление отрезка на проекциях","точка делит отрезок","теорема Фалеса на эпюре","точка принадлежит прямой","как поставить точку на прямой"],sym:["не понимаю, как разделить отрезок в заданном отношении"]},
"topic:line-mutual":{kw:["пересекаются ли прямые","скрещивающиеся прямые","параллельные прямые на эпюре","как определить параллельны ли прямые","как проверить пересекаются ли прямые","точка пересечения двух прямых"],sym:["не понимаю, как отличить пересекающиеся прямые от скрещивающихся"]},
"topic:visibility":{kw:["как понять, видна точка или нет","видна ли точка","видимость точки","какая точка видна","как определить видимость","что видно а что нет","конкурирующие точки","невидимая линия","штриховая линия на эпюре","видимость при пересечении","какая точка выше","какая точка ближе к наблюдателю"],sym:["не понимаю, как определить видимость"]},
"topic:perp-theorem":{kw:["теорема о проецировании прямого угла","перпендикулярные прямые на эпюре","прямой угол проецируется без искажения","перпендикуляр к фронтали и горизонтали"],sym:["не понимаю теорему о прямом угле"]},
"topic:plane-position":{kw:["как задать плоскость","плоскость общего положения","проецирующая плоскость","фронтально проецирующая плоскость","плоскость уровня","положение плоскости","способы задания плоскости"],sym:["не понимаю, как определить положение плоскости"]},
"topic:plane-traces":{kw:["где плоскость пересекает пи один","где плоскость пересекает пи два","следы плоскости по трём точкам","как построить следы плоскости","след плоскости","горизонтальный след плоскости","фронтальный след плоскости","плоскость по следам","точка схода следов"],sym:["не понимаю, как найти следы плоскости"]},
"topic:plane-inplane":{kw:["горизонталь плоскости","фронталь плоскости","как провести горизонталь в плоскости","точка принадлежит плоскости","прямая принадлежит плоскости","принадлежность точки плоскости"],sym:["не понимаю, как построить точку в плоскости"]},
"topic:flat-figures":{kw:["достроить проекцию многоугольника","достроить четырёхугольник","недостающая проекция фигуры","плоская фигура в плоскости","достроить треугольник","дано одна проекция фигуры"],sym:["не понимаю, как достроить проекцию фигуры"]},
"topic:parallel":{kw:["прямая параллельна плоскости","параллельные плоскости","плоскость параллельная данной","признак параллельности","построить параллельную плоскость через точку"],sym:["не понимаю, как построить параллельную плоскость"]},
"topic:perpendicular":{kw:["перпендикуляр к плоскости","прямая перпендикулярна плоскости","опустить перпендикуляр из точки на плоскость","перпендикуляр к плоскости через горизонталь и фронталь","плоскость перпендикулярная прямой"],sym:["не понимаю, как опустить перпендикуляр на плоскость"]},
"topic:inclination":{kw:["линия наибольшего ската","линия наибольшего наклона","угол наклона плоскости","угол плоскости к пи один","угол наклона плоскости заменой"],sym:["не понимаю, что такое линия наибольшего наклона"]},
"topic:line-plane-meet":{kw:["точка пересечения прямой и плоскости","точка встречи","пересечение прямой с плоскостью","вспомогательная плоскость","прямая и плоскость общего положения"],sym:["не понимаю, как найти точку встречи прямой и плоскости"]},
"topic:planes-meet":{kw:["с чего начать пересечение плоскостей","как строить линию пересечения плоскостей по шагам","линия пересечения двух плоскостей","пересечение плоскостей","линия пересечения треугольников","вспомогательные секущие плоскости","две плоскости общего положения"],sym:["не понимаю, как найти линию пересечения плоскостей"]},
"topic:metric":{kw:["перпендикуляр из точки к прямой","расстояние от точки до прямой в пространстве","расстояние от точки до плоскости","расстояние от точки до прямой","расстояние между скрещивающимися прямыми","угол между прямой и плоскостью","угол между плоскостями","метрические задачи","длина перпендикуляра"],sym:["не понимаю, как найти расстояние до плоскости"]},
"topic:replace-planes":{kw:["замена плоскостей проекций","новая ось проекций","перевести прямую в проецирующее положение","дополнительная плоскость проекций","способ перемены плоскостей","две замены плоскостей"],sym:["не понимаю, как делать замену плоскостей"]},
"topic:rotation":{kw:["вращение вокруг оси","повернуть до положения параллельного","способ вращения","вращение вокруг линии уровня","поворот точки вокруг проецирующей оси","совмещение с плоскостью"],sym:["не понимаю, как вращать точку вокруг оси"]},
"topic:surfaces":{kw:["точка на поверхности","поверхность вращения","конус и цилиндр на эпюре","сфера на эпюре","касательная плоскость к сфере","касательная плоскость к поверхности","нормаль к поверхности","точка на конусе","точка на цилиндре"],sym:["не понимаю, как найти точку на поверхности"]},
"topic:sections-surfaces":{kw:["сечение конуса плоскостью","сечение цилиндра плоскостью","эллипс в сечении","сечение сферы плоскостью","сечение пирамиды","конические сечения","натуральный вид сечения"],sym:["не понимаю, как построить сечение поверхности"]},
"topic:surfaces-meet":{kw:["пересечение прямой с поверхностью","пересечение поверхностей","способ вспомогательных сфер","линия пересечения цилиндра и конуса","способ секущих плоскостей","точки пересечения линии с поверхностью"],sym:["не понимаю, как построить линию пересечения поверхностей"]},
"topic:ig-format-scale":{kw:["формат листа А3","формат А4","масштаб на чертеже","чертёжный шрифт","основная надпись","рамка чертежа","штамп чертежа"],sym:["не понимаю, как оформить лист"]},
"topic:ig-lines":{kw:["почему на виде линия пунктиром","что значит пунктирная линия","невидимый контур на виде","типы линий на чертеже","толщина линий","штрихпунктирная линия","сплошная тонкая","штриховая линия невидимого контура","осевая линия","линия обрыва"],sym:["не понимаю, какие линии когда использовать"]},
"topic:ig-constructions":{kw:["разделить окружность на части","построить касательную к окружности","деление отрезка пополам","построение угла","построение многоугольника в окружности","деление окружности на 5 частей"],sym:["не понимаю геометрические построения"]},
"topic:ig-conjugation":{kw:["как скруглить угол между двумя линиями","скругление угла","плавный переход между линиями","сопряжение двух дуг","сопряжение прямой и окружности","как найти центр сопряжения","радиус сопряжения","внутреннее сопряжение","внешнее сопряжение","точка сопряжения"],sym:["не понимаю, как строить сопряжения"]},
"topic:ig-views":{kw:["как образуется точка на видах","как строится вид сверху","как строится вид слева","три вида детали","главный вид как выбрать","проекции точки на видах детали","откуда берётся точка на виде","линии проекционной связи на чертеже детали","как по двум видам построить третий","вид спереди сверху слева"],sym:["не понимаю, как строить виды","не понимаю, откуда берётся каждая точка на видах"]},
"topic:ig-cuts":{kw:["надпись над разрезом","что значит надпись над чертежом А-А","в каком месте деталь разрезается плоскостью","как показать отверстие на чертеже","разрез отверстия","как сделать разрез","что такое разрез","простой разрез","местный разрез","сложный разрез ступенчатый","совмещение вида и разреза","как обозначить разрез","разрез А-А","секущая плоскость","фронтальный разрез","горизонтальный разрез","как строится разрез детали","что попадает в разрез"],sym:["не понимаю, как строить разрез","не понимаю, что попадает в разрез и что остаётся за ним"]},
"topic:ig-sections-hatch":{kw:["штриховка в разрезе","чем сечение отличается от разреза","наклон штриховки 45","штриховка на сечении","вынесенное сечение","наложенное сечение","графическое обозначение материала"],sym:["не понимаю, чем сечение отличается от разреза"]},
"topic:ig-dimensions":{kw:["как проставить размеры","размерные линии","стрелки размеров","выносные линии","размер диаметра","радиус на чертеже","знак диаметра","как наносить размеры на детали"],sym:["не понимаю, как проставлять размеры"]},
"topic:ig-thread":{kw:["резьба на чертеже","как обозначить резьбу","метрическая резьба М","наружная и внутренняя резьба","изображение резьбы","шаг резьбы","резьба в отверстии","резьба в разрезе"],sym:["не понимаю, как изображать и обозначать резьбу"]},
"topic:ig-sketch":{kw:["эскиз детали","как сделать эскиз","эскиз с натуры","порядок выполнения эскиза","обмер детали"],sym:["не понимаю, как делать эскиз"]},
"topic:ig-read-part":{kw:["как читать чертёж","по двум видам построить третий","представить деталь по чертежу","из чертежа в 3D","мысленно собрать деталь","чтение чертежа детали"],sym:["не понимаю, как представить деталь по чертежу"]}
});
TOPICS.load([
{id:"ig-fasteners",subj:"ig",title:"Соединения: болт, винт, шпилька",
why:"Разъёмное резьбовое соединение — главный «сборочный» сюжет первого семестра: нужно понять, что где стоит, и показать это упрощённо.",
build:["Определи, где есть резьбовое отверстие: нет — болт с гайкой; в одной детали — винт; корпус «мягкий» — шпилька.","Разрез ведут по оси; болт, винт, шпильку, гайку, шайбу не рассекают; штрихуют только детали.","Резьба — по всей длине резьбовой части, без фасок и зазоров; под винтом оставь запас резьбы."],
lessons:["ig-lesson:15","ig-lesson:16","ig-lesson:17","ig-lesson:18"],examples:[],tasks:[],rk:[],tools:[],
mistakes:["Заштриховали болт или гайку — их не рассекают.","Одинаковая штриховка у соседних деталей.","Винт упёрт в дно отверстия — забыт запас резьбы."]},
{id:"ig-point-link",subj:"ig",title:"Связь видов: откуда берётся точка",
why:"На третьем виде каждая точка — это три числа: x и z берутся с главного вида, глубина y — от переднего края. Если держать это в голове, «Построение изображений» перестаёт быть угадыванием.",
build:["Подпиши точку на двух заданных видах (A″, A′).","Высоту z с главного вида — горизонтальной линией на вид слева.","Глубину y отмерь на виде сверху от переднего края и отложи на виде слева от правого края."],
lessons:["ig-lesson:19","ig-lesson:8","ig-lesson:9"],examples:[],tasks:[],rk:[],tools:[],
mistakes:["Перепутали сторону: на виде слева перед — справа, на виде сверху — внизу.","Взяли глубину не от переднего края, а от заднего."]}
]);
TAGS.load({
"ig-lesson:15":{kw:["виды соединений","разъёмные и неразъёмные соединения","что такое соединение","сварное паяное клеёное","шлицевое соединение","подвижное неподвижное соединение"],sym:["не понимаю, чем разъёмное отличается от неразъёмного"],topic:"ig-fasteners"},
"ig-lesson:16":{kw:["болт винт шпилька","чем отличается болт от винта","чем отличается винт от шпильки","что такое шпилька","гайка шайба шплинт","обозначение болта","болт М12 ГОСТ","класс прочности болта"],sym:["не понимаю, чем болт отличается от винта и шпильки","не знаю, какой крепёж выбрать"],topic:"ig-fasteners"},
"ig-lesson:17":{kw:["болтовое соединение","как нарисовать болтовое соединение","разрез болтового соединения","болт гайка шайба на чертеже","высота головки болта","размер под ключ","штриховка деталей в соединении","длина болта"],sym:["не понимаю, как чертить болтовое соединение","не знаю, штриховать ли болт"],topic:"ig-fasteners"},
"ig-lesson:18":{kw:["винтовое соединение","шпилечное соединение","запас резьбы","глухое резьбовое отверстие","винт с цилиндрической головкой","соединение винтом","соединение шпилькой","как показать шпильку на разрезе"],sym:["не понимаю, как показать винт и шпильку на разрезе"],topic:"ig-fasteners"},
"ig-lesson:19":{kw:["как построить вид слева","вид слева по двум видам","откуда берётся точка на виде слева","связь видов","линия связи","глубина y откуда откладывать","передний край на виде слева","построение изображений"],sym:["не понимаю, откуда на виде слева берётся каждая точка","путаю, с какой стороны откладывать глубину","не получается построить третий вид"],topic:"ig-point-link"},
"topic:ig-fasteners":{kw:["крепёж","болт или винт","что такое шпилька","болтовое соединение","сборочный чертёж соединение"]},
"topic:ig-point-link":{kw:["как строить точки на третьем виде","не понимаю как строится вид слева","откуда берётся точка","как строится каждая точка","ДЗ построение изображений","задача 2 3 4 5 инженерная графика","вид слева и разрезы"]}
});
SYMPTOMS.load([
{id:"ig-s1",text:"не понимаю, откуда на виде слева берётся каждая точка",topic:"ig-point-link"},
{id:"ig-s2",text:"не знаю, как показать болт, винт и шпильку на чертеже",topic:"ig-fasteners"}
]);
TOPICS.load([
{id:"ig-threads",subj:"ig",title:"Стандартные резьбы и их обозначение",
why:"Кроме метрической в задачах встречаются трубная, трапецеидальная, упорная. Нужно уметь по букве и числам понять, что за резьба, и показать сбег, недорез, проточку и фаску.",
build:["Определи тип по букве: M, G, R/Rc, Tr, S.","Прочитай по порядку: диаметр (или размер в дюймах), шаг или ход, направление LH.","У многозаходной: число заходов = ход : шаг.","Для рабочего чертежа добавь фаску, а при необходимости — проточку или недорез."],
lessons:["ig-lesson:20","ig-lesson:21","ig-lesson:22","ig-lesson:23","ig-lesson:12","ig-lesson:13"],examples:[],tasks:[],rk:[],tools:[],
mistakes:["Путают угол: метрическая 60°, трубные 55°.","Считают число в G1 наружным диаметром — это размер в дюймах, равный условному проходу.","Забывают LH у левой резьбы или не пишут мелкий шаг.","Рисуют фаску на виде с торца."]},
{id:"ig-std-fasteners",subj:"ig",title:"Стандартные крепёжные детали и их обозначение",
why:"В спецификации и на сборочном чертеже крепёж записывают по стандартной схеме. Если знать порядок элементов, любая запись читается слева направо.",
build:["Выбери деталь: болт, винт, шпилька, гайка, шайба, шплинт.","Запиши по порядку: имя, класс точности, исполнение, диаметр × шаг, поле допуска × длина, класс прочности, материал, покрытие, стандарт.","Не пиши то, что «по умолчанию»: исполнение 1, крупный шаг, правую резьбу, отсутствие покрытия."],
lessons:["ig-lesson:24","ig-lesson:25","ig-lesson:16","ig-lesson:17"],examples:[],tasks:[],rk:[],tools:[],
mistakes:["Пишут длину у гайки — у гаек её нет.","Путают класс прочности 5.8 с длиной.","Пишут в записи исполнение 1 и крупный шаг."]},
{id:"ig-splines",subj:"ig",title:"Шлицевые соединения",
why:"Шлицевое соединение передаёт большие крутящие моменты. Его не рисуют по зубьям: есть условные изображения по ГОСТ 2.409–74 и стандартная запись z, d, D, b.",
build:["Выступы вала и отверстия — толстой основной линией, впадины на виде — тонкой.","Фаски на виде с торца не рисуй; границу зубчатой части и сбега — тонкой линией.","Запиши обозначение: буква центрирования, затем z × d × D × b."],
lessons:["ig-lesson:26","ig-lesson:27","ig-lesson:15"],examples:[],tasks:[],rk:[],tools:[],
mistakes:["Путают, какой линией показывать впадины.","Рассекают шлицы вала в продольном разрезе — их показывают нерассечёнными.","Путают порядок в записи: z, d, D, b."]},
{id:"ig-nonseparable",subj:"ig",title:"Неразъёмные соединения: сварка, пайка, клей",
why:"Сварные, паяные и клеёные соединения на чертеже изображают по правилам ГОСТ 2.312–72 и 2.313–82: особая линия, линия-выноска и знак.",
build:["Шов: видимый — сплошная толстая основная, невидимый — штриховая; от него выноска со стрелкой.","Обозначение шва: на полке — с лицевой стороны, под полкой — с оборотной.","Пайка и клей: место соединения линией 2S, знак на выноске, припой или клей — в технических требованиях."],
lessons:["ig-lesson:28","ig-lesson:29","ig-lesson:30","ig-lesson:15"],examples:[],tasks:[],rk:[],tools:[],
mistakes:["Невидимый шов рисуют сплошной линией.","Путают сторону: на полке — лицевая, под полкой — оборотная.","Забывают вынести марку припоя или клея в технические требования."]}
]);
TAGS.load({
"ig-lesson:20":{kw:["какие бывают резьбы","метрическая трубная трапецеидальная упорная","угол профиля резьбы","чем отличается трубная резьба от метрической","упорная резьба","трапецеидальная резьба","дюймовая резьба","какая резьба в домкрате"],sym:["не понимаю, чем отличаются виды резьб"],topic:"ig-threads"},
"ig-lesson:21":{kw:["как читать обозначение резьбы","что значит Tr40×9(P3)","что значит М16×Ph3P1,5","многозаходная резьба обозначение","левая резьба LH","ход и шаг резьбы обозначение","обозначение упорной резьбы","мелкий шаг резьбы в обозначении"],sym:["не понимаю, как расшифровать обозначение резьбы"],topic:"ig-threads"},
"ig-lesson:22":{kw:["трубная резьба G1","что значит G в обозначении резьбы","трубная коническая резьба","резьба R и Rc","основная плоскость конической резьбы","условный проход трубы","трубное соединение","угольник ГОСТ 8946"],sym:["не понимаю, что значит число в обозначении трубной резьбы"],topic:"ig-threads"},
"ig-lesson:23":{kw:["недорез резьбы","сбег резьбы","проточка для резьбы","фаска на резьбе","резьба в упор","диаметр проточки","ГОСТ 10549","как изобразить конец резьбы"],sym:["не понимаю, чем сбег отличается от недореза"],topic:"ig-threads"},
"ig-lesson:24":{kw:["обозначение болта","обозначение гайки","обозначение шпильки","обозначение шайбы","обозначение винта ГОСТ 1491","как записать крепёж в спецификации","класс прочности 5.8","болт М12 ГОСТ 7798"],sym:["не понимаю, как расшифровать обозначение болта"],topic:"ig-std-fasteners"},
"ig-lesson:25":{kw:["виды гаек","пружинная шайба","шплинт для чего","корончатая гайка","стопорные шайбы","ГОСТ 2.315 упрощённое изображение крепежа","размер под ключ","сквозные отверстия под крепёж"],sym:["не знаю, какой крепёж куда ставить"],topic:"ig-std-fasteners"},
"ig-lesson:26":{kw:["шлицевое соединение","шлицы вала","прямобочные шлицы","центрирование шлицевого соединения","ГОСТ 1139","число шлицев z","что такое шлицы","шлицевая втулка"],sym:["не понимаю, что такое шлицевое соединение"],topic:"ig-splines"},
"ig-lesson:27":{kw:["изображение шлицевого вала","ГОСТ 2.409","обозначение шлицевого соединения","d-8×36×40×7 что значит","шлицы в разрезе","шлицы линии впадин","условное изображение шлицев","как нарисовать шлицевой вал"],sym:["не понимаю, как чертить шлицы и как их обозначать"],topic:"ig-splines"},
"ig-lesson:28":{kw:["как изображают сварной шов","видимый и невидимый шов","сварная точка на чертеже","линия-выноска сварного шва","ГОСТ 2.312","сварное соединение","сварка на чертеже","штриховая линия шва"],sym:["не понимаю, как показать сварной шов на чертеже"],topic:"ig-nonseparable"},
"ig-lesson:29":{kw:["обозначение сварного шва","лицевая и оборотная сторона шва","вспомогательные знаки сварки","шов по замкнутой линии","монтажный шов","стандартный и нестандартный шов","полка выноски сварного шва","сварка ручная дуговая в технических требованиях"],sym:["не понимаю, где писать обозначение сварного шва"],topic:"ig-nonseparable"},
"ig-lesson:30":{kw:["паяное соединение","клеёное соединение","знак пайки","знак склеивания","ГОСТ 2.313","линия 2S","припой ПОС 40","как обозначить клей на чертеже"],sym:["не знаю, как показать пайку и клей на чертеже"],topic:"ig-nonseparable"},
"topic:ig-threads":{kw:["стандартные резьбы","обозначение резьбы","трубная резьба","сбег и недорез","проточка и фаска резьбы"]},
"topic:ig-std-fasteners":{kw:["обозначение крепежа","болт гайка шайба обозначение","спецификация крепёж","шплинт и шайбы"]},
"topic:ig-splines":{kw:["шлицы","шлицевой вал","шлицевое соединение чертёж","условное обозначение шлицев"]},
"topic:ig-nonseparable":{kw:["сварка на чертеже","сварной шов обозначение","пайка и клей","неразъёмные соединения"]}
});
SYMPTOMS.load([
{id:"ig-sc1",text:"не понимаю, как расшифровать обозначение резьбы",topic:"ig-threads"},
{id:"ig-sc2",text:"не знаю, как обозначить болт, винт или шпильку",topic:"ig-std-fasteners"},
{id:"ig-sc3",text:"не понимаю, как изображать и обозначать шлицы",topic:"ig-splines"},
{id:"ig-sc4",text:"не знаю, как показать сварной шов или пайку на чертеже",topic:"ig-nonseparable"}
]);
TAGS.load({
"ig-hw:2":{kw:["ДЗ 2 по инженерной графике","разрез наклонной плоскостью","разрез А–А деталь вращения","квадратная полость на разрезе","отверстия на окружности в разрезе","сторона квадрата в разрезе","штриховка разреза детали вращения"],sym:["не понимаю, как построить разрез по плоскости под 45°","не знаю, какую ширину брать у квадратной полости в разрезе"],topic:"ig-point-link"},
"ig-hw:3":{kw:["ДЗ 3 по инженерной графике","корпусная деталь вид слева","разрез А–А корпусной детали","половина вида половина разреза","рёбра жёсткости не штрихуют","невидимые линии паза и отверстия","U-образный паз на виде слева","построение третьего вида по двум"],sym:["не понимаю, как построить вид слева у детали со стенками и рёбрами","не знаю, штриховать ли ребро в разрезе","не понимаю, как показать паз и отверстие на виде слева"],topic:"ig-point-link"},
"ig-hw:4":{kw:["ДЗ 4 по инженерной графике","шестиугольная пирамида с окном","пирамида с треугольным вырезом","линия пересечения окна и граней пирамиды","точка на грани через горизонтальную плоскость","точка на ребре по главному виду","вид слева пирамиды с вырезом","разрез пирамиды А–А"],sym:["не понимаю, как найти точки линии выреза на гранях пирамиды","не получается построить вид слева пирамиды с окном","не знаю, как найти точку на грани, а не на ребре"],topic:"ig-point-link"},
"ig-hw:5":{kw:["ДЗ 5 по инженерной графике","призма с пирамидальной полостью","треугольная призма с отверстием и окном","линия выреза на внутренних гранях полости","точки на наружных гранях призмы","секущая плоскость для полости","вид слева призмы с полостью","разрез призмы А–А"],sym:["не понимаю, как найти точки выреза на внутренней полости","не знаю, нужна ли секущая плоскость для вертикальной грани","не получается построить вид слева призмы с полостью"],topic:"ig-point-link"}
});
TAGS.load({
"ig-task:Рис. 1":{kw:["размеры форматов А0 А1 А2 А3 А4","как получить формат А4 из А0","размеры листа А3","сколько мм формат А2","форматы по ГОСТ 2.301","деление формата пополам"],sym:["не помню размеры форматов"],topic:"ig-format-scale"},
"ig-task:Масштаб":{kw:["что значит масштаб 1:2","масштаб 2:1 как чертить","масштабы по ГОСТ 2.302","ряд масштабов уменьшения и увеличения","какие размеры ставить в масштабе","масштаб 1:2 или 2:1"],sym:["путаюсь в масштабах 1:2 и 2:1"],topic:"ig-format-scale"},
"ig-task:Табл. 2":{kw:["типы линий на чертеже","толщина линий ГОСТ 2.303","штриховая и штрихпунктирная чем отличаются","какая линия для чего","толщина основной линии S","линия обрыва волнистая","разомкнутая линия сечения"],sym:["не помню какие бывают линии и их толщину"],topic:"ig-lines"},
"ig-task:Г11":{kw:["множество точек на расстоянии R от прямой","геометрическое место точек удалённых на R","параллельные прямые на заданном расстоянии","точки на расстоянии от окружности","концентрические окружности r+R и r−R","геометрические множества стр. 34"],sym:["не понимаю, что такое геометрическое множество точек"],topic:"ig-constructions"},
"ig-task:Г12":{kw:["множество точек равноудалённых от сторон угла","как построить биссектрису циркулем","биссектриса угла построение","равноудалённые от сторон угла","геометрическое место точек биссектриса"],sym:["не знаю как построить биссектрису"],topic:"ig-constructions"},
"ig-task:С4":{kw:["окружность радиуса R касающаяся данной в точке K","как построить окружность касающуюся в заданной точке","центр касающейся окружности на линии центров","внешнее и внутреннее касание в точке K","касание окружностей в заданной точке"],sym:["не знаю где искать центр касающейся окружности"],topic:"ig-conjugation"},
"ig-task:С5":{kw:["смешанное касание окружностей","смешанное сопряжение дугой R","внешнее и внутреннее касание одновременно","сумма и разность радиусов в сопряжении","как найти центр дуги при смешанном касании","сопряжение S-образное"],sym:["путаюсь когда R+R1 а когда R−R2"],topic:"ig-conjugation"},
"ig-task:С6":{kw:["как найти центр дуги окружности","центр дуги по двум хордам","серединные перпендикуляры к хордам","сопряжение двух дуг","сопряжение дуг неизвестных центров","найти центр дуги и сопрячь"],sym:["не знаю как найти центр дуги"],topic:"ig-conjugation"},
"ig-task:Рис. 17":{kw:["горизонтальный разрез призмы с окном","простой горизонтальный разрез А–А","разрез на месте вида сверху","как обозначить горизонтальный разрез","призма повёрнутая на 45 градусов разрез","штриховка при горизонтальном разрезе"],sym:["не понимаю что штриховать в разрезе с окном"],topic:"ig-cuts"},
"ig-task:Рис. 18":{kw:["ступенчатый разрез","сложный разрез две параллельные плоскости","как построить ступенчатый разрез","линия перегиба в разрезе","штриховка на ступенчатом разрезе","обозначение сложного разреза"],sym:["рисовать ли линию перегиба в ступенчатом разрезе"],topic:"ig-cuts"},
"ig-task:Рис. 19":{kw:["ломаный разрез","разрез двумя пересекающимися плоскостями","поворот секущей плоскости в разрезе","как построить ломаный разрез","угол больше 90 градусов в разрезе","косая плоскость разреза отверстие"],sym:["не понимаю как поворачивать секущую плоскость"],topic:"ig-cuts"},
"ig-task:Рис. 27":{kw:["вынесенное сечение вала","как построить сечение А–А вала","сечение с выемкой на валу","вынесенное и наложенное сечение разница","сечение вала плоскостью перпендикулярной оси","контур вынесенного сечения"],sym:["чем сечение отличается от разреза"],topic:"ig-sections-hatch"},
"ig-task:Рис. 30":{kw:["сечение вала через отверстие","сечение Б–Б вала с поперечным отверстием","как выглядит сечение через сквозное отверстие","штриховка сегментов в сечении","плоскость сечения через ось отверстия"],sym:["что штриховать в сечении вала с отверстием"],topic:"ig-sections-hatch"},
"ig-task:Стр. 43":{kw:["как нанести размеры на чертеже","правила нанесения размеров ГОСТ 2.307","размеры радиуса и диаметра","нанести размеры на контур и фланец","3 отв. Ø10 как пишется","размер угла скоса 45 градусов","расстояние размерной линии от контура"],sym:["не знаю какие размеры нужны и где их ставить"],topic:"ig-dimensions"},
"ig-task:8–9":{kw:["призма с окном три вида","призма с квадратным основанием повёрнутым на 45","вид слева и вид сверху призмы с окном","разрезы призмы с окном А–А","рисунок 40 призма","как проставить размеры призмы"],sym:["не понимаю как строить виды призмы с окном"],topic:"ig-views"}
});
TAGS.load({
"ng-hw:1":{"kw":["ДЗ 1","равносторонний треугольник на прямой","параллелограмм на прямой","трапеция на прямой","высота треугольника","угол наклона плоскости к плоскостям проекций"],"topic":"flat-figures",
"sym":["не понимаю, как построить фигуру на заданной прямой"]},
"ng-hw:2":{"kw":["ДЗ 2","пирамида по условию","призма по условию","куб по условию","вершина на прямой","откладывание высоты пирамиды","перпендикуляр к плоскости"],"topic":"metric",
"sym":["не знаю, как отложить 80 мм на перпендикуляре к плоскости"]},
"ng-hw:3":{"kw":["ДЗ 3","высота пирамиды заменой плоскостей","двугранный угол","истинный вид основания","угол ребра с основанием","вращение вокруг горизонтали"],"topic":"replace-planes",
"sym":["не понимаю, как делать вторую замену плоскостей"]},
"ng-hw:4a":{"kw":["ДЗ 4а","линии пересечения поверхностей","сфера конус цилиндр","секущие горизонтальные плоскости","видимость линии пересечения","опорные точки"],"topic":"surfaces-meet",
"sym":["не понимаю, как строить линию пересечения поверхностей"]},
"ng-hw:4b":{"kw":["ДЗ 4б","линии пересечения поверхностей","сфера и цилиндр","соосные поверхности","тор и цилиндр","вспомогательные сферы","проецирующая поверхность","оси не вертикальные"],"topic":"surfaces-meet"},
"ng-hw:5":{"kw":["ДЗ 5","точки пересечения прямой с конусом","касательная плоскость к конусу","нормаль к поверхности","образующие конуса","плоскость через вершину"],"topic":"surfaces-meet",
"sym":["не понимаю, как найти точки пересечения прямой и конуса"]}
});
