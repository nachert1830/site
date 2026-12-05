(function(){
const put=(n,v)=>{if(typeof module!=='undefined'&&module.exports)module.exports=v;else{self.LAB=self.LAB||{};self.LAB[n]=v;}};
const A3={w:297,h:420};
const FRAME=[20,5,292,415];
const TITLE=[FRAME[2]-185,FRAME[3]-55,FRAME[2],FRAME[3]];
const FIELD=[FRAME[0],FRAME[1],FRAME[2],TITLE[1]];
function titleLines(){const[x0,y0,x1,y1]=TITLE,L=[];
L.push([[x0,y0],[x1,y0]],[[x0,y0],[x0,y1]]);
let x=x0;[7,10,23,15,10].forEach(w=>{x+=w;L.push([[x,y0],[x,y1]]);});
for(let y=y0+5;y<y1;y+=5)L.push([[x0,y],[x0+65,y]]);
L.push([[x0+65,y0+15],[x1,y0+15]],[[x0+65,y0+40],[x1,y0+40]],[[x0+135,y0+15],[x0+135,y1]]);
[5,5,5].reduce((a,w)=>{L.push([[a+w,y0+15],[a+w,y0+20]]);return a+w;},x0+135);
L.push([[x0+135,y0+20],[x1,y0+20]],[[x0+152,y0+15],[x0+152,y0+25]],[[x0+170,y0+15],[x0+170,y0+25]],[[x0+135,y0+25],[x1,y0+25]]);
return L;}
put('dzsheet',{A3,FRAME,TITLE,FIELD,titleLines});
})();
