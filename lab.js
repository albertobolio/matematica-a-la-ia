'use strict';
const $=s=>document.querySelector(s), canvas=$('canvas'), ctx=canvas.getContext('2d');
const {sin,cos,PI}=Math, tau=PI*2, reduce=matchMedia('(prefers-reduced-motion: reduce)');
const chapters=[
 ['Geometría en movimiento','De la matemática <br>a la inteligencia <br><em>artificial.</em>','Gira el nudo o desliza la página para transformar sus puntos en una red neuronal.','Explorar la onda','r(t) = (sin t + 2 sin 2t, cos t − 2 cos 2t, −sin 3t)'],
 ['Señal periódica','Una onda, <br><em>dos direcciones.</em>','La altura de cada punto depende de su posición en dos ejes. Sigue una cresta de la onda al girar la figura.','Curvar el plano','z = A sen(2x + y + φ)'],
 ['Geometría paramétrica','El plano <br><em>se curva.</em>','Un círculo gira alrededor de un eje y traza un toro. El radio mayor fija la distancia entre el eje y el centro del círculo.','Formar la red','(√(x² + y²) − R)² + z² = r²'],
 ['Inteligencia artificial','De señales <br>a <em>decisiones.</em>','Cada neurona suma entradas ponderadas, añade un sesgo y aplica una función. El pulso ilustra el paso entre capas.','Volver al nudo','a = σ(Wx + b)']
];
ScrollCraft.mount(document.querySelector('main'));
const nav=[...document.querySelectorAll('nav button')], slider=$('input');
let page=-1,paused=reduce.matches,w,h,mobile,dpr,clock=0,last=0,dirty=true,prev=-1,tilt=0;
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;mobile=w<=h;dpr=Math.min(devicePixelRatio,2);
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
}
new ResizeObserver(resize).observe(canvas);resize();
function go(i){scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*i/3,behavior:paused?'instant':'smooth'})}
nav.forEach((b,i)=>b.onclick=()=>go(i));$('#next').onclick=()=>go((page+1)%4);
$('#home').onclick=e=>{e.preventDefault();go(0)};
function pause(b){paused=b;$('#motion').textContent=b?'Animar':'Pausar';dirty=true}
pause(paused);$('#motion').onclick=()=>pause(!paused);reduce.onchange=e=>pause(e.matches);
slider.oninput=()=>{$('output').textContent=slider.value+'°';dirty=true};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!paused)tilt=(e.clientY/h-.5)*.32});
let seed=998;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const stars=Array.from({length:380},()=>[rand(),rand(),rand()]);
const layers=[5,8,6,3].map((n,k)=>Array.from({length:n},(_,i)=>[(k-1.5)*1.45,(i-(n-1)/2)*.63,.45*sin(i*2+k)]));
const nodes=layers.flat(), points=[];
for(let i=0;i<220;i++)for(let j=0;j<40;j++){
 const t=i*tau/220,v=j*tau/40, r=.39*(rand()<.12?1+rand()*.8:1),x=4.9*(i/219-.5),y=3.9*(j/39-.5);
 const node=nodes[(i*40+j)%nodes.length],a=rand()*tau,b=rand()*2-1,c=.145*Math.sqrt(1-b*b);
 points.push({xyz:[
 [(sin(t)+2*sin(2*t)+r*cos(v)*cos(t))*.89,(cos(t)-2*cos(2*t)+.48+r*cos(v)*sin(t))*.89,-sin(3*t)+r*sin(v)],
 [x,y,0],[(1.79+.82*cos(v))*cos(t),(1.79+.82*cos(v))*sin(t),.82*sin(v)],
 [node[0]+c*cos(a),node[1]+c*sin(a),node[2]+.145*b]],
 phase:2*x+y,gold:j<7||j>36,light:rand()});
}
const colors=['#68d6d5','#bcfff0','#ff9a61','#ffdda4'];
function frame(ms){
 requestAnimationFrame(frame);
 let progress=3*Number($('#timeline').style.getPropertyValue('--sc-p')||0);
 if(reduce.matches)progress=Math.round(progress);
 if(!dirty&&paused&&prev===progress)return;
 if(!dirty&&ms-last<30&&!paused)return;
 if(!paused)clock+=Math.min(.06,(ms-last)/1000);
 last=ms;dirty=false;prev=progress;
 const id=Math.round(progress);
 if(page!==id){
 page=id;const [label,title,desc,action,eq]=chapters[id];
 $('#label').textContent=label;$('h1').innerHTML=title;$('p').textContent=desc;$('#next').textContent=action;
 $('#formula').textContent=id?eq:'z(t) = -sen(3t)';
 if(!paused&&!reduce.matches)$('#formula').animate([{opacity:.25,letterSpacing:'.12em'},{opacity:1,letterSpacing:'.025em'}],{duration:470,easing:'ease-out'});
 nav.forEach((b,i)=>i===id?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
 }
 const index=Math.min(2,Math.floor(progress)),q=progress-index,f=q*q*(3-2*q),g=1-f;
 const mix=arr=>arr[index]*g+arr[index+1]*f;
 const yaw=Number(slider.value)*PI/180+.22*sin(clock*.52)+mix([-.3,.48,-.2,.1])+sin(PI*progress)*.42;
 const pitch=mix([-.23,1.04,.89,.08])+tilt+.09*sin(clock*.61);
 const cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch);
 const X=w*(mobile?.5:.73),Y=h*(mobile?.57:.425),scale=mobile?Math.min(w*.151,h*.059):Math.min(w*.084,h*.098);
 function project(x,y,z){
 const a=y*cx-z*sx,b=y*sx+z*cx,depth=b*cy-x*sy,k=10/(10-depth);
 return [X+(x*cy+b*sy)*scale*k,Y-a*scale*k,k];
 }
 ctx.clearRect(0,0,w,h);ctx.globalAlpha=1;
 ctx.fillStyle='#96dacf';
 for(const [x,y,r] of stars){ctx.globalAlpha=r*.44;ctx.fillRect(x*w,(y*h+progress*r*42)%h,r*1.8,r*1.8)}
 ctx.save();ctx.translate(X,Y);ctx.rotate(-.31);ctx.strokeStyle='#a2ded7';ctx.lineWidth=.75;
 for(let i=0;i<2;i++){ctx.globalAlpha=.24;ctx.beginPath();ctx.ellipse(0,0,scale*3.18,scale*(i?2.96:1.24),0,0,tau);ctx.stroke()}
 ctx.restore();
 const net=index===2?f:0;
 if(net>.02){
 const pts=layers.map(row=>row.map(n=>project(...n)));ctx.lineWidth=1;
 for(let l=0;l<3;l++)for(const A of pts[l])for(const B of pts[l+1]){
 ctx.globalAlpha=net*.22;ctx.strokeStyle='#a4f2e7';ctx.beginPath();ctx.moveTo(...A.slice(0,2));ctx.lineTo(...B.slice(0,2));ctx.stroke();
 let t=(clock*.73+progress*3+1.4)%3.6-l;
 if(t>=0&&t<1){ctx.globalAlpha=net*.85;ctx.fillStyle='#ffbc7b';ctx.fillRect(A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1]),3,3)}
 }
 }
 const formula=$('#formula');
 const mode=reduce.matches||paused;
 if(!mode&&page>=0)formula.style.transform='translateY('+(-3*sin(clock*1.4))+'px)';
 if(!mode&&page===1)formula.textContent='z = 0.65 sen(2x + y + '+((clock*.82+progress*2)%tau).toFixed(2)+')';
 const wave=clock*.82+progress*2;
 for(const p of points){
 const A=p.xyz[index],B=p.xyz[index+1];p.xyz[1][2]=.65*sin(p.phase+wave);
 const [x,y,k]=project(A[0]*g+B[0]*f,A[1]*g+B[1]*f,A[2]*g+B[2]*f);
 const size=(.65+p.light*1.3)*k*(mobile?.73:1)*(.9+.1*cos(clock+p.phase));
 ctx.fillStyle=colors[(p.gold?2:0)+(p.light>.69?1:0)];ctx.globalAlpha=Math.min(.96,(k-.59)*(.72+p.light*1.28));
 ctx.fillRect(x,y,size,size);
 if(p.light>.94){ctx.globalAlpha*=.13;ctx.fillRect(x-size,y-size,size*3,size*3)}
 }
 ctx.globalAlpha=1;
}
requestAnimationFrame(frame);
