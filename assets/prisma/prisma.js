'use strict';
const $=q=>document.querySelector(q),d=$('dialog'),sheet=$('.sheet'),front=$('.front'),b=$('.body'),exit=$('.bar button');
const pref=matchMedia('(prefers-reduced-motion:reduce)'),pause=$('#pause'),theme=$('#theme'),settings=$('#preferences');
let manualPause=false,paused=pref.matches,trigger=null,progress=0,goal=0,raf=0,last=0;
let tourTime=0,previousFrame=0,loop=0;
function closeSettings(focus=false){
 if(settings.hidden)return;
 settings.hidden=true;theme.setAttribute('aria-expanded','false');
 if(focus)theme.focus({preventScroll:true})
}
theme.onclick=()=>{
 if(!settings.hidden){closeSettings(true);return}
 settings.hidden=false;theme.setAttribute('aria-expanded','true');
 settings.querySelector('input:checked').focus({preventScroll:true})
};
function updateChoice(){
 const selected=settings.querySelector('input[value="'+choice+'"]');
 selected.checked=true;
 theme.setAttribute('aria-label','Apariencia y movimiento. Tema: '+selected.nextElementSibling.textContent)
}
settings.querySelectorAll('[name=appearance]').forEach(input=>{
 input.onchange=()=>{
   choice=input.value;applyTheme();updateChoice();
   try{localStorage.setItem(themeKey,choice)}catch{}
 }
});
updateChoice();
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!settings.hidden){e.preventDefault();closeSettings(true)}
});
function dismissSettings(e){
 if(!settings.contains(e.target)&&!theme.contains(e.target))closeSettings()
}
document.addEventListener('pointerdown',dismissSettings);
document.addEventListener('focusin',dismissSettings);

const aud=[
 ['¿Qué me toca declarar?','Revisamos de dónde vienen tus ingresos y te explicamos qué debes presentar y cuándo.'],
 ['Tu primera factura.','Te ayudamos a elegir tu régimen y a separar los gastos del negocio de los personales.'],
 ['¿Cuánto te queda al mes?','Comparamos lo que cobras y lo que gastas para planear tus pagos con tiempo.'],
 ['Antes de dar el siguiente paso.','Calculamos contigo el efecto de contratar a alguien, abrir otra sucursal o comprar equipo.']
];
const {sin,cos,PI,exp}=Math,T=2*PI;
function chart(art){
 const cv=document.createElement('canvas');art.append(cv);cv.setAttribute('aria-hidden',true);
 const c=cv.getContext('2d');let w,h,p,old=[0,0,0,0],seed=33;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const motes=Array.from({length:1280},()=>[rand(),rand(),rand(),rand()]);
 function resize(){w=art.clientWidth;h=art.clientHeight;p=Math.min(2,devicePixelRatio*1.4);cv.width=w*p;cv.height=h*p;draw(...old)}
 const grad=(x,y,X,Y,...colors)=>{const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function line(points,color,width=1,fill=null){c.beginPath();for(let i=0;i<points.length;i++)c.lineTo(...points[i]);if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(color){c.strokeStyle=color;c.lineWidth=width;c.stroke()}}
 function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#1c6aff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 function ellipse(x,y,rx,ry,fill,edge){c.beginPath();c.ellipse(x,y,rx,ry,0,0,T);if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=.6;c.stroke()}}
 function draw(t,a,x,y){
 if(!w||!h)return;old=[t,a,x,y];c.setTransform(p,0,0,p,0,0);c.clearRect(0,0,w,h);c.save();c.lineJoin='round';c.lineCap='round';
 c.translate(0,h*.21);c.scale(w/850,h*.79/580);c.globalCompositeOperation='lighter';
 const g=grad(0,0,850,0,'#418fff28','#439aff88','#a7deff','#2c77fe99','#a4eaff');
 for(let i=0;i<26;i++)line([[i*34,340],[i*34,580]],'#8cd1ff13',.8);
 for(let i=0;i<8;i++)line([[0,350+i*34],[850,350+i*34]],'#8cd1ff13',.8);
 const center=.72+.1*sin(t)+a*x*.14;
 function height(u,z){
 let v=485-96*u+26*sin(13*u+t*.65)+13*cos(24*u-.6*t);
 return v+z*(77+61*sin(7*u+t+z*2))+a*(28*y-16)*exp(-(((u-center)*5)**2))+z*z*25
 }
 const Y=height(center,0);
 glow(center*850,Y,133,'#136fff55');
 for(let i=0;i<46;i++){
 const u=i/45,v=height(u,0),low=height(u+.023,0),k=sin(76*u+t)*13;
 let hi=Math.min(v,low)-12-Math.abs(k),lo=Math.max(v,low)+16+Math.abs(k);
 line([[u*850,hi],[u*850,lo]],'#b5d9ff60',1);
 c.fillStyle=low<v?'#73c3ff66':'#155ce8aa';c.fillRect(u*850-4,Math.min(v,low)-4,8,Math.abs(v-low)+8)
 }
 for(let i=47;i>=0;i--){
 let z=i/47,pts=[];
 for(let j=0;j<=128;j++){let u=j/128;pts.push([u*850,height(u,z)])}
 c.globalAlpha=i===0?1:.086+.22*(1-z)**3;
 line(pts,g,i===0?2.1:.85);
 if(!i){c.globalAlpha=.18;line(pts,g,7)}
 }
 c.globalAlpha=1;
 for(let [u,z,b,r] of motes){
 u=(u+t*(.016+b*.025))%1;z=z*z;
 let v=height(u,z)+(r-.5)*z*33;
 c.fillStyle='rgba(120,193,255,'+((.19+.74*b*b)*(1-z))+')';c.fillRect(u*850,v,1.35+2.5*b,1.1)
 }
 line([[center*850,Y-46],[center*850,580]],'#74c1ff77',1);
 glow(center*850,Y,27,'#9feaff');ellipse(center*850,Y,4,4,'white')
 c.restore()
 }
 new ResizeObserver(resize).observe(art);resize();return draw
}

// Los archivos de imagen contienen el vidrio. El SVG añade luz y movimiento a cada pieza.
function makeArt(art,key){
 if(key==='inicio')return chart(art);
 if(key==='metodo'||key==='situaciones')return glassArt(art,key);
 const find=name=>art.querySelector('.'+name);
 if(key==='gerardo'){
   const photo=art.querySelector('img');
   return (t,a,x,y)=>{photo.style.transform='translate('+(a*x*1.4)+'%,'+(a*y*1.1)+'%) scale('+(1.01+a*.045)+')'}
 }
 const light=find('light'),detail=find('detail'),scene=find('scene');
 const points=[...art.querySelectorAll('.point')];
 const edges=[...art.querySelectorAll('.edge')];
 edges.forEach(edge=>edge.setAttribute('pathLength','1'));
 function shimmer(t,a){
   edges.forEach((edge,i)=>{
     const u=(t*(.36+i*.055)+.13+.27*i)%1;
     edge.style.strokeDashoffset=(.16-u*1.22).toFixed(3);
     edge.style.opacity=((.64+.36*a)*sin(PI*u)).toFixed(3)
   })
 }
 function glow(node,x,y,brightness){
   node.setAttribute('cx',x.toFixed(2));node.setAttribute('cy',y.toFixed(2));
   node.style.opacity=brightness.toFixed(3)
 }
 // Cada gesto se escala en las coordenadas originales de la ilustración.
 if(key==='servicios')return (t,a,x,y)=>{
   shimmer(t,a);
   const u=.5+.48*sin(t*1.65+x*a*1.2);
   glow(light,85+138*u,99+18*u,.48+a*.52);
   detail.style.strokeDashoffset=(1-smooth(a*1.25)).toFixed(3);
   detail.style.opacity=(a*.94).toFixed(3);
   glow(points[0],300,90+(1-u)*162,.28+a*.64)
 };
 if(key==='estrategia')return (t,a,x,y)=>{
   shimmer(t,a);
   const u=.5+.5*sin(t*1.9+x*a);
   scene.style.transform='translate(-50%,-50%) translateX('+(-3*u+a*x*7)+'px)';
   find('beam').style.opacity=(.25+.24*u+.44*a).toFixed(2);
   glow(light,83,198,.58+.2*u+.22*a);
   glow(detail,119+222*u,184-21*u,.6+.38*a)
 };
 if(key==='cuentas')return (t,a,x,y)=>{
   shimmer(t,a);
   // La hoja se levanta por la esquina exterior y gira alrededor del lomo.
   const u=smooth(((.27*t+.19)%1)/.8),angle=PI*u;
   const lift=sin(angle),side=cos(angle),top=193+126*side,foot=193+152*side;
   const leaf=find('leaf');
   leaf.setAttribute('d','M193 176 Q'+(193+20*side+23*lift)+' '+(132-61*lift)+' '+top+' '+(120-61*lift)+' Q'+(top+31*lift+10*side)+' '+(144-58*lift)+' '+foot+' '+(198-72*lift)+' Q'+(193+33*side+46*lift)+' '+(187-54*lift)+' 193 246Z');
   leaf.style.opacity=(.8*lift).toFixed(3);
   glow(light,top,120-61*lift,.52+.41*a);
   glow(detail,65+123*u,121+51*u*u,.44+.51*a)
 };
 if(key==='contacto')return (t,a,x,y)=>{
   shimmer(t,a);
   points.forEach((dot,i)=>{
     const pulse=Math.max(0,cos(5*t-i*1.05))**4;
     dot.style.opacity=(.06+pulse*(.44+.5*a)).toFixed(3)
   });
   const u=.5+.5*sin(1.6*t+x*a*1.25);
   glow(light,74+133*u,98,.2+.66*a);
   glow(detail,291,253+y*a*17,.22+a*.66)
 }
}

const scenes=[...document.querySelectorAll('main .tile')].map(el=>{
 const state={el,render:makeArt(el.querySelector('.art'),el.dataset.open),a:0,t:0,x:0,y:0,tx:0,ty:0,last:0,hover:false,focus:false};
 state.render(0,0,0,0);
 function point(e){const r=el.getBoundingClientRect();state.tx=2*(e.clientX-r.left)/r.width-1;state.ty=2*(e.clientY-r.top)/r.height-1}
 el.onpointerenter=e=>{if(e.pointerType!=='touch'){state.hover=true;point(e)}};
 el.onpointermove=point;
 el.onpointerdown=e=>{point(e);state.hover=true};
 el.onpointerleave=el.onpointercancel=()=>{state.hover=false;state.tx=state.ty=0};
 el.onpointerup=e=>{if(e.pointerType==='touch')state.hover=false};
 el.onfocus=()=>state.focus=el.matches(':focus-visible');el.onblur=()=>state.focus=false;
 return state
});
function frame(now){
 if(paused||d.open||document.hidden||overlayOpen){loop=0;return}
 // La exploración personal tiene prioridad sobre el recorrido automático.
 const exploring=scenes.some(s=>s.hover||s.focus);
 if(!exploring&&previousFrame)tourTime+=Math.min(100,now-previousFrame);
 previousFrame=now;
 const q=(tourTime/3600)%scenes.length;
 const current=exploring?-1:Math.floor(q);
 scenes.forEach((s,i)=>{
   const active=current===-1?s.hover||s.focus:i===current;
   const dt=Math.min(.09,(now-s.last)/1000);
   if(dt<((active||s.a>.02) ? (i===3||i===4 ? .023:.012) : (i===3||i===4 ? .035:.062)))return;
   s.last=now;s.el.classList.toggle('active',active);
   const k=1-exp(-dt*6.7);
   s.a+=((active?1:0)-s.a)*(1-exp(-dt*(active?4.2:2.65)));
   const auto=current===i;
   s.x+=((auto ? .86*sin(T*q):s.tx)-s.x)*k;s.y+=((auto ? .7*cos(T*q):s.ty)-s.y)*k;
   s.t+=dt*([.24,.35,.26,.17,.36,.38,.43,.27][i]+s.a*[.81,.68,.6,.8,.71,.87,.82,.76][i]);
   s.render(s.t,s.a,s.x,s.y)
 });
 loop=requestAnimationFrame(frame)
}
function sync(){
 if(paused||d.open||document.hidden||overlayOpen){
   cancelAnimationFrame(loop);loop=0;previousFrame=0;
   scenes.forEach(s=>{
     s.el.classList.remove('active');
     if(d.open||document.hidden){s.hover=false;s.focus=false}
     if(paused){s.a=0;s.render(s.t,0,0,0)}
   });
   if(paused||document.hidden){finishTurn();if(raf)move(goal)}
   return
 }
 if(!loop)loop=requestAnimationFrame(frame)
}
function applyMotion(){
 paused=pref.matches||manualPause;
 document.documentElement.classList.toggle('paused',paused);
 pause.disabled=pref.matches;pause.checked=paused;
 $('#pause-label').textContent=pref.matches?'Movimiento reducido por el sistema':'Pausar animaciones';
 sync()
}
pause.onchange=()=>{manualPause=pause.checked;applyMotion()};
pref.addEventListener('change',applyMotion);
document.addEventListener('visibilitychange',sync);

const concepts={
 isr:['Impuesto sobre la renta','¿Por qué pago ISR?','Es un impuesto sobre los ingresos. Para saber cómo se calcula, primero hay que identificar qué tipo de ingresos tienes y bajo qué régimen tributas.'],
 iva:['Impuesto al valor agregado','¿Todo lo que cobré es mío?','Cuando una venta lleva IVA, parte de lo que cobras corresponde a ese impuesto. Separarlo te ayuda a saber con cuánto dinero cuentas.'],
 deduccion:['Deducción','¿Puedo restar este gasto?','Es un gasto o una inversión que la ley permite restar al calcular un impuesto, si cumples los requisitos. Pedir factura es solo una parte.'],
 retencion:['Retención','¿Por qué me depositaron menos?','En ciertos pagos, quien te paga separa una parte por concepto de impuestos y la entrega a la autoridad. Esa cantidad puede explicar la diferencia.']
};
const pesos=value=>'$'+value.toLocaleString('es-MX');
function selectFrom(selector,render){
 const options=[...b.querySelectorAll(selector)];
 const show=option=>{
   options.forEach(node=>node.setAttribute('aria-pressed',String(node===option)));
   render(option)
 };
 options.forEach(node=>node.onclick=()=>show(node));show(options[0])
}
function showAmounts(numbers,limit,copy){
 b.querySelectorAll('.bars div').forEach((row,i)=>{
   row.querySelector('b').textContent=pesos(numbers[i]);
   row.querySelector('i').style.width=(numbers[i]*100/limit)+'%'
 });
 b.querySelector('.reading').textContent=copy
}
const guideExamples={
 isr:['¿Por qué cambió el pago de ISR?', 'Imagina dos meses con ventas parecidas. Pide que te muestren los ingresos que se tomaron en cuenta, las deducciones que aplicaron y las cantidades que ya te retuvieron.','LISR','Ley del ISR'],
 iva:['De un depósito de $1,160, ¿qué parte es tu precio?', 'Si cobraste $1,000 más $160 de IVA, el precio de tu trabajo sigue siendo $1,000. Para calcular el IVA que corresponde pagar se revisa también el que puedes acreditar.','LIVA','Ley del IVA, artículos 1 y 5'],
 deduccion:['¿Basta con pedir factura?', 'Antes de comprar un auto para el negocio, compara el uso que le darás y las condiciones de cada contrato. Revisa con tu contador qué se puede deducir según tu régimen y en qué periodo.','LISR','Ley del ISR'],
 retencion:['¿Por qué recibí menos de lo que facturé?', 'Busca la línea de retenciones en tu factura. Compara el total final con el depósito y consulta cualquier diferencia. Una parte del importe puede haberse separado para entregarla a la autoridad.','LIVA','Ley del IVA, artículo 1-A']
};
function wireQuiz(correct,text,wrong){
 b.querySelectorAll('[data-answer]').forEach(option=>option.onclick=()=>{
   b.querySelectorAll('[data-answer]').forEach(o=>{
     o.setAttribute('aria-pressed',String(o===option));
     o.classList.toggle('correct',o.dataset.answer===correct)
   });
   $('.feedback').textContent=(option.dataset.answer===correct?'¡Exacto! ':wrong)+text
 })
}
function setUpExercises(){
 const saving=$('#saving'),margin=$('#margin');
 function calculate(){
   const value=+saving.value,rate=+margin.value;
   $('#savings').textContent=pesos(value);$('#profit').textContent=pesos(rate);
   saving.setAttribute('aria-valuetext',pesos(value)+' al mes');
   margin.setAttribute('aria-valuetext',pesos(rate)+' de cada cien pesos');
   for(const slider of [saving,margin])slider.style.setProperty('--fill',100*(slider.value-slider.min)/(slider.max-slider.min)+'%');
   const sales=value*100/rate;
   $('#sales-more').textContent=(Number.isInteger(sales)?'':'≈ ')+pesos(Math.round(sales));
   $('#annual').textContent=pesos(12*value)
 }
 saving.oninput=margin.oninput=calculate;calculate();
 wireQuiz('16000','Ganó $4,000 menos que en enero. Antes de crecer, revisa cuánto queda de cada venta.','Le quedaron $16,000. ');
 selectFrom('[data-month]',node=>{
   const later=node.dataset.month==='1';
   const [sales,costs]=later?[100000,84000]:[50000,30000];
   showAmounts([sales,costs,sales-costs],100000,later?'Le quedaron $16 de cada $100 vendidos. Sus gastos crecieron más que sus ventas.':'De cada $100 que vendió, le quedaron $40 antes de impuestos.')
 })
}
function displayPanel(key){
 b.replaceChildren(document.getElementById(key).content.cloneNode(true));
 if(key==='inicio')selectFrom('[data-aud]',node=>{
   const [title,text]=aud[+node.dataset.aud];
   $('#aud-title').textContent=title;$('#aud-text').textContent=text;
 });

 if(key==='estrategia')selectFrom('[data-term]',node=>{
   const months=+node.dataset.term;
   showAmounts([360000,30000+months*9500],372000,{
     0:'Al arrendar, conservas $330,000 de efectivo al inicio. Quedan 36 rentas por pagar.',
     12:'Tras 12 rentas habrás desembolsado $216,000 menos. Aún faltan dos años de pagos.',
     36:'Las 36 rentas más el anticipo suman $12,000 más que la compra. Al final devuelves el auto.'
   }[months])
 });
 if(key==='cuentas')selectFrom('[data-term-id]',node=>{
   const id=node.dataset.termId,info=concepts[id],example=guideExamples[id];
   ['.eyebrow','h3','p'].forEach((selector,i)=>$('.definition '+selector).textContent=info[i]);
   $('.example .eyebrow').textContent=node.innerText+' · Ejemplo';
   $('.example h2').textContent=example[0];$('.example p').textContent=example[1];
   $('.source').href='https://www.diputados.gob.mx/LeyesBiblio/pdf/'+example[2]+'.pdf';
   $('.source').textContent='Consultar '+example[3]+' · PDF'
 });
 if(key==='situaciones'){
   mode=d.dataset.mode='caras';
   chosen=0;
   faces.forEach(face=>face.setAttribute('aria-pressed','false'));
   b.replaceChildren();
   return
 }
 setupBook()
}

// La lectura y el pie de acciones permanecen inmóviles mientras la hoja pasa.
const reader=$('.reader-foot'),previous=$('#previous'),next=$('#next'),count=$('#page-count'),contactSlot=$('.end-slot');
let pages=[],pageNumber=0,turn=0,swipe=null;
function setupBook(){
 finishTurn();
 pages=[...b.querySelectorAll(':scope > .page')];pageNumber=0;
 contactSlot.replaceChildren();
 const link=b.querySelector('.end-link');
 if(link){
   link.append($('#message-icon').cloneNode(true));
   link.lastElementChild.removeAttribute('id');
   contactSlot.append(link)
 }
 reader.hidden=!pages.length;
 if(!pages.length)return;
 pages.forEach((page,i)=>{
   page.hidden=i!==0;
   page.setAttribute('role','group');
   page.setAttribute('aria-label','Página '+(i+1)+' de '+pages.length)
 });
 showControls()
}
function showControls(){
 const many=pages.length>1,final=pageNumber===pages.length-1;
 const menu=unfold&&mode!=='casos'&&pageNumber===0;
 previous.hidden=!menu&&(!many||pageNumber===0);count.hidden=!many;
 const label=menu?(mode==='ejemplos'?'Volver al cubo':'Casos prácticos'):'Anterior';
 previous.querySelector('span').textContent=label;
 previous.setAttribute('aria-label',label);
 previous.classList.toggle('back-to-list',menu);
 reader.classList.toggle('first',!menu&&many&&pageNumber===0);
 previous.setAttribute('aria-disabled',String(!menu&&pageNumber===0));
 next.hidden=final;
 next.querySelector('span').textContent=pages[pageNumber].dataset.forward||'Siguiente';
 count.textContent=(pageNumber+1)+' de '+pages.length;
 contactSlot.hidden=!final;
 reader.classList.toggle('single',!many&&!menu)
}
function finishTurn(){
 if(!turn)return;
 cancelAnimationFrame(turn);turn=0;
 b.querySelector('.turning-leaf')?.remove();
 pages.forEach((page,i)=>{
   page.style.removeProperty('clip-path');page.style.removeProperty('z-index');
   page.classList.remove('leaving');page.inert=false;page.hidden=i!==pageNumber
 })
}
function goToPage(index){
 if(index<0||index>=pages.length||index===pageNumber||!goal)return;
 finishTurn();
 const from=pages[pageNumber],to=pages[index],back=index<pageNumber;
 const transferFocus=from.contains(document.activeElement)||(next===document.activeElement&&index===pages.length-1)||(previous===document.activeElement&&index===0);
 pageNumber=index;to.hidden=false;to.scrollTop=0;showControls();
 if(transferFocus)(index===0?next:previous).focus({preventScroll:true});
 if(paused||document.hidden){from.hidden=true;return}
 from.inert=true;from.classList.add('leaving');
 const curl=document.createElement('div');curl.className='turning-leaf';curl.setAttribute('aria-hidden','true');b.append(curl);
 const start=performance.now();
 const edge=x=>(back?100-x:x).toFixed(2)+'%';
 function draw(time){
   const t=clamp((time-start)/610,0,1),p=smooth(t);
   if(t===1){finishTurn();return}
   const curve=sin(PI*p),top=100*(1-p)+6*curve,bottom=100*(1-p)-8*curve;
   const width=19*curve;
   from.style.clipPath='polygon('+edge(0)+' 0,'+edge(top)+' 0,'+edge(bottom)+' 100%,'+edge(0)+' 100%)';
   curl.style.clipPath='polygon('+edge(top-width*.48)+' 0,'+edge(top)+' 0,'+edge(bottom)+' 100%,'+edge(bottom-width)+' 100%)';
   curl.style.background='linear-gradient('+(back?262:98)+'deg,var(--paper-fold) '+(97-100*p-width)+'%,var(--paper) '+(97-100*p-width*.56)+'%,var(--paper-line) '+(100-100*p)+'%,var(--paper-fold))';
   turn=requestAnimationFrame(draw)
 }
 turn=requestAnimationFrame(draw)
}
function backToBook(){
 if(pageNumber>0){goToPage(pageNumber-1);return}
 if(unfold&&mode!=='casos'){
   useCube(mode==='ejemplos'?'casos':'ejemplos');
   if(mode==='casos')faces[chosen].focus({preventScroll:true});
   else b.querySelector('[data-mode]').focus({preventScroll:true})
 }
}
previous.onclick=backToBook;
b.addEventListener('click',e=>{
 const button=e.target.closest('button[data-mode]');
 if(button){useCube(button.dataset.mode);exit.focus({preventScroll:true})}
});
next.onclick=()=>goToPage(pageNumber+1);
d.addEventListener('keydown',e=>{
 if(!pages.length||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return;
 const dir={ArrowLeft:-1,PageUp:-1,ArrowRight:1,PageDown:1}[e.key];
 if(dir){e.preventDefault();if(dir<0)backToBook();else goToPage(pageNumber+dir)}
});
b.addEventListener('touchstart',e=>{
 swipe=pages.length>1&&e.touches.length===1&&!e.target.closest('input,button,a,label')?e.touches[0]:null
},{passive:true});
b.addEventListener('touchend',e=>{
 if(!swipe)return;
 const end=e.changedTouches[0],x=end.clientX-swipe.clientX,y=end.clientY-swipe.clientY;
 swipe=null;
 if(Math.abs(x)>44&&Math.abs(x)>Math.abs(y)*1.5)x<0?goToPage(pageNumber+1):backToBook()
},{passive:true});
b.addEventListener('touchcancel',()=>swipe=null);

// La cruz se despliega desde la tarjeta. La sexta consulta tiene acceso bajo la cruz.
const net=$('.net'), faces=[...d.querySelectorAll('[data-case]')];
const portrait=matchMedia('(max-aspect-ratio:11/10)');
const stories=[
 ['Correo del SAT','¿Y ahora qué hice?','«Tienes un nuevo mensaje en tu Buzón Tributario». Leer eso puede bastar para asustarte.','Primero, veamos el mensaje.','Entra directamente al portal del SAT y revisa tu Buzón. Identifica qué te piden y si hay una fecha límite. Podemos leerlo contigo.'],
 ['Sin respuesta','¿Otra vez tengo que insistir?','Mandaste tus facturas hace días y sigues sin saber si llegaron o si falta alguna.','Ponle fecha al siguiente paso.','Pide confirmar qué documentos llegaron, cuáles faltan y cuándo tendrás una respuesta. Así sabes a quién le toca actuar.'],
 ['Declaraciones','¿Ya la presentaron?','Entregaste los documentos. Pasaron dos semanas y no sabes qué se hizo con ellos.','Pide el acuse del periodo.','Revisa qué declaración se presentó y en qué fecha. Si había un pago, comprueba también que tienes el recibo.'],
 ['Impuestos','¿De dónde salió esa cifra?','Tu negocio vendió casi lo mismo que el mes pasado y esta vez el monto cambió.','Compara los dos meses.','Revisa con tu contador los ingresos, gastos que pudieron deducirse y retenciones de cada periodo. Pídele que te muestre qué cambió.'],
 ['Fechas','¿Vence hoy?','Estás por pagar a un proveedor y apenas te enteras de que también vencen tus impuestos.','Prepara un calendario.','Anota cuándo entregar documentos, cuándo revisar el cálculo y cuándo pagar. Así puedes prever cuánto necesitas.'],
];
const actions=['Cómo revisarlo','Qué preguntar','Cómo comprobarlo','Ver qué cambió','Cómo anticiparte','Cómo aclararlo'];
const figures=[
 '<rect x="11" y="23" width="58" height="40" rx="6"/><path class="flap" d="M12 27 40 46 68 27"/><circle class="alert" cx="64" cy="20" r="8"/>',
 '<path d="M11 18h43q5 0 5 5v20q0 5-5 5H28L12 59V23Q12 18 17 18Z"/><path class="pencil" d="M28 55h24l15 10V32"/> <g class="typing"><circle cx="26" cy="33" r="1.7"/><circle cx="36" cy="33" r="1.7"/><circle cx="46" cy="33" r="1.7"/></g>',
 '<path d="M49 69H21q-5 0-5-5V16q0-5 5-5h24l16 16v14M44 12v16h16"/><path d="M26 38h23M26 47h12"/><path class="pencil" d="m43 57 8 8 18-20"/>',
 '<circle cx="40" cy="40" r="29"/><g class="pencil"><path d="M49 27H36a7 7 0 0 0 0 14h8a7 7 0 0 1 0 14H30M40 18v44"/></g>',
 '<g class="timer"><path d="M18 10h44M18 70h44M23 11c0 27 15 23 15 29S23 44 23 69M57 11c0 27-15 23-15 29s15 4 15 29"/><path class="sand-up" d="M29 24h22L40 36Z"/><path class="drop" d="M40 40v12"/><path class="sand-down" d="M27 65h26L40 53Z"/></g>',
];
function caseArt(i,answer){
 const result=answer?'<circle class="seal" cx="40" cy="40" r="29"/><path class="checked" d="m25 40 10 10 21-22"/>':figures[i];
 return '<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">'+result+'</svg>'
}
let chosen=0,mode='casos',foldSize,initialSize,initialPose,position;
function showStory(index){
 chosen=index;
 b.replaceChildren($('#situaciones').content.cloneNode(true));
 const [topic,problem,before,heading,after]=stories[index];
 faces.forEach((face,i)=>face.setAttribute('aria-pressed',String(index===i)));
 b.querySelectorAll('.situation').forEach((page,i)=>{
   page.querySelector('.vignette').innerHTML=caseArt(index,i);
   page.querySelector('.eyebrow').textContent=i?'Qué puedes hacer':topic;
   page.querySelector('h2').textContent=i?heading:problem;
   const paragraph=page.querySelector('p');
   paragraph.textContent=i?after:before;
   if(!i)page.dataset.forward=actions[index];
   if(index===0&&i){
     const link=document.createElement('a');link.className='portal';
     link.textContent='portal del SAT';link.href='https://www.sat.gob.mx/minisitio/BuzonTributario/';
     link.target='_blank';link.rel='noopener';
     const [intro,rest]=after.split(link.textContent);
     paragraph.replaceChildren(intro,link,rest)
   }
 });
 b.querySelector('.end-link').dataset.chat=index===0?'sat':'general'
}
function useCube(view,index=chosen){
 finishTurn();mode=view;d.dataset.mode=view;
 $('#label').textContent={casos:'¿Te ha pasado?',ejemplos:'Casos prácticos',reto:'La tienda de Ana',luis:'La factura de Luis',simular:'El taller de Clara'}[view];
 if(mode==='casos')showStory(index);
 else{
   faces.forEach((face,i)=>face.setAttribute('aria-pressed',String(i===5)));
   const id=mode==='luis'||mode==='ejemplos'?mode:'pruebas';
   b.replaceChildren(document.getElementById(id).content.cloneNode(true));
   if(mode==='luis')wireQuiz('1000','El resto corresponde al IVA. Conviene separar los dos importes antes de gastar.','Son $1,000. ');
   if(id==='pruebas'){
     setUpExercises();
     if(mode==='simular'){b.querySelector('.quiz').remove();b.querySelector('.compare').remove()}
     else b.querySelector('.calculator').remove()
   }
 }
 setupBook();
 if(d.open){measureNet();paintNet(progress)}
}
function chooseFace(i){
 useCube(i===5?'ejemplos':'casos',i===5?chosen:i);
 if(net.hidden)b.querySelector('.case-options button')?.focus({preventScroll:true})
}
faces.forEach((face,i)=>{
 face.onclick=()=>chooseFace(i);
 face.onkeydown=e=>{
   const dir={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
   if(!dir)return;
   e.preventDefault();
   const pos=(i+dir+faces.length)%faces.length;
   faces[pos].focus({preventScroll:true})
 }
});
function measureNet(){
 const rect=trigger.querySelector('.object').getBoundingClientRect();
 const w=d.clientWidth,h=d.clientHeight,vertical=portrait.matches;
 const pad=Math.max(8,Math.min(w,h)*.024),gap=Math.max(10,Math.min(w,h)*.03);
 initialSize=rect.width;
 position={x:rect.left+rect.width/2,y:rect.top+rect.height/2};
 if(mode==='caras'){
   foldSize=Math.floor(Math.min(234,(w-2*pad)/(vertical?3:4),(h-2*pad-52)/(vertical?4:3)));
   position.endX=(w-(vertical?0:foldSize))/2;
   position.endY=(h+52-(vertical?foldSize:0))/2;
   net.style.setProperty('--edge',foldSize+'px');
   return
 }
 const lab=mode!=='casos'&&(vertical||h<530||w<880);
 d.classList.toggle('lab',lab);net.hidden=lab;
 const place=(x,y,width,height)=>Object.assign(sheet.style,{left:Math.round(x)+'px',top:Math.round(y)+'px',width:Math.round(width)+'px',height:Math.round(height)+'px'});
 if(lab){
   const width=Math.min(h<530?720:590,w-2*pad),height=Math.min(585,h-2*pad);
   place((w-width)/2,(h-height)/2,width,height);return
 }
 const tuck=!vertical&&w>=880&&h>=530;
 net.classList.toggle('behind',tuck);
 net.classList.toggle('extended',tuck&&mode!=='casos');
 if(vertical){
   const width=Math.min(620,w-2*pad),available=h-2*pad-gap;
   foldSize=Math.max(44,Math.floor(Math.min(width/3,available*.118,160)));
   const height=Math.min(560,available-foldSize*4);
   const top=pad+(available-height-4*foldSize)/2;
   place((w-width)/2,top,width,height);
   position.endX=w/2;position.endY=top+height+gap+1.5*foldSize
 }else{
   const width=Math.min(500,Math.max(w*.424,Math.min(310,w*.5)));
   const height=Math.min(600,h-2*pad,Math.max(500,h*.86));
   const lip=tuck?clamp(w*.048,50,68):gap;
   const room=w-width-lip-2*pad;
   foldSize=Math.floor(Math.min(234,room/(tuck?3:4),h*.282));
   const space=(tuck?3:4)*foldSize,left=(w-width-space-lip)/2;
   place(w-width-left,(h-height)/2,width,height);
   position.endX=left+1.5*foldSize;position.endY=h/2;
   net.style.setProperty('--lip',lip+'px');
   net.style.setProperty('--compact',Math.min(1,(3*foldSize+lip-14)/(4*foldSize)))
 }
 net.style.setProperty('--edge',foldSize+'px')
}
function paintNet(t){
 const grow=smooth(t/.55),angle=1-smooth((t-.22)/.55),lid=1-smooth((t-.44)/.43);
 const visible=smooth((t-.87)/.13);
 const {x,y,endX,endY}=position;
 if(!net.hidden){
   net.style.left=x+grow*(Math.round(endX-foldSize/2)+foldSize/2-x)+'px';
   net.style.top=y+grow*(Math.round(endY-foldSize/2)+foldSize/2-y)+'px'
 }

 const unit=initialSize+(foldSize-initialSize)*grow;
 const cube=net.firstElementChild;
 const art=net.querySelector('.solid');
 if(art)art.style.opacity=1-smooth(t/.23);
 cube.style.opacity=smooth(t/.23);
 net.style.setProperty('--side',unit+'px');
 net.style.setProperty('--depth',(.5*unit*angle)+'px');
 net.style.setProperty('--open',angle*90+'deg');
 net.style.setProperty('--lid',lid*90+'deg');
 net.style.setProperty('--legend',visible);
 cube.style.transform='rotateX('+initialPose[0]*(1-grow)+'deg) rotateY('+initialPose[1]*(1-grow)+'deg)';
 net.inert=t!==1;
 sheet.style.opacity=smooth((t-.57)/.35);
 sheet.inert=t!==1;
 d.style.setProperty('--shade',smooth(t/.62));
}

// El texto y el cierre quedan fuera de las superficies que giran.
const reverse=$('.reverse');
let geometry,unfold=false;
function smooth(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
function clamp(value,low,high){return Math.max(low,Math.min(value,high))}
function measure(){
 if(unfold){measureNet();return}
 const r=trigger.getBoundingClientRect(),box=sheet.getBoundingClientRect();
 const W=d.clientWidth,H=d.clientHeight;
 const cx=r.left+r.width/2,cy=r.top+r.height/2;
 const left=clamp(cx-box.width/2,Math.min(26,.035*W),W-box.width-Math.min(26,.035*W));
 const top=clamp(cy-box.height/2,Math.min(24,.04*H),H-box.height-Math.min(24,.04*H));
 sheet.style.left=left+'px';sheet.style.top=top+'px';
 geometry={dx:cx-W/2,dy:cy-H/2,travelX:left+box.width/2-cx,travelY:top+box.height/2-cy,
   width:r.width,height:r.height,endWidth:box.width,endHeight:box.height};
 for(const [face,rect] of [[front,r],[reverse,box]]){
   face.style.width=rect.width+'px';face.style.height=rect.height+'px'
 }
}
function paint(){
 const t=progress;
 if(unfold){paintNet(t);return}
 const {dx,dy,travelX,travelY,width,height,endWidth,endHeight}=geometry;
 // La tarjeta gira en su sitio. Al mostrar el reverso, deja espacio al folleto.
 const q=smooth((t-.08)/.67),angle=(dx<0?180:-180)*q,grow=smooth((t-.42)/.46);
 const x=dx+travelX*grow,y=dy+travelY*grow;
 const face=q<.5?front:reverse;
 front.hidden=q>=.5;reverse.hidden=q<.5||t===1;
 if(q>=.5){
   reverse.style.width=(width+(endWidth-width)*grow)+'px';
   reverse.style.height=(height+(endHeight-height)*grow)+'px'
 }
 face.style.transform='translate3d('+x+'px,'+y+'px,0) rotateY('+(q<.5?angle:angle-Math.sign(angle)*180)+'deg)';
 front.style.setProperty('--letters',1-smooth(t/.1));
 d.style.setProperty('--shade',smooth(t));
 sheet.style.opacity=smooth((t-.82)/.18);sheet.inert=t!==1;
}
function tick(now){
 const step=clamp(now-last,0,50)/(goal?(unfold?1300:1060):860);last=now;
 progress=paused||document.hidden?goal:clamp(progress+(goal?step:-step),0,1);
 paint();
 if(progress!==goal){raf=requestAnimationFrame(tick);return}
 raf=0;
 if(goal){
   (unfold&&mode==='caras'?faces[0]:exit).focus({preventScroll:true});
 }else{
   trigger.style.visibility='';trigger.classList.remove('unfolding');
   d.close();trigger.focus({preventScroll:true});
   front.replaceChildren();b.replaceChildren();contactSlot.replaceChildren();pages=[];swipe=null;net.querySelector('.solid')?.remove();net.hidden=true;trigger=null;sync()
 }
}
function move(to){
 measure();goal=to;
 if(paused||document.hidden){cancelAnimationFrame(raf);tick(performance.now());return}
 if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}
}
function closePanel(){if(d.open&&goal){finishTurn();net.classList.remove('extended');move(0)}}
for(const el of document.querySelectorAll('main .tile'))el.onclick=()=>{
 if(d.open)return;
 if(chat.open)closeChat(true);
 closeSettings();trigger=el;const key=el.dataset.open;
 unfold=key==='situaciones';
 d.classList.remove('lab');delete d.dataset.mode;net.classList.remove('extended','behind');
 d.classList.toggle('unfold',unfold);d.dataset.section=key;
 $('#label').textContent=({inicio:'Inicio',gerardo:'Conoce a Gerardo'})[key]||el.querySelector('strong').innerText.replace(/\s+/g,' ').trim();
 sheet.removeAttribute('style');sheet.inert=true;
 net.hidden=!unfold;net.inert=true;front.hidden=true;reverse.hidden=true;
 displayPanel(key);
 if(unfold){
   const shape=el.querySelector('.object');
   initialPose=shape.pose;
   const glass=shape.querySelector('canvas');
   const copy=glass.cloneNode();copy.getContext('2d').drawImage(glass,0,0);
   net.append(copy);
   el.classList.add('unfolding')
 }else{
   const clone=el.cloneNode(true),copy=clone.querySelector('canvas');
   if(copy)copy.getContext('2d').drawImage(el.querySelector('canvas'),0,0);
   front.replaceChildren(clone);el.style.visibility='hidden'
 }
 d.showModal();b.scrollTop=0;sync();move(1);if(raf)paint()
};
exit.onclick=closePanel;
d.oncancel=e=>{e.preventDefault();closePanel()};
d.onclick=e=>{if(e.target===d)closePanel()};
function adjustPanel(){
 if(d.open){measure();if(raf||unfold)paint()}
}
addEventListener('resize',adjustPanel);
new ResizeObserver(adjustPanel).observe(sheet);

// Herramienta de revisión local. El sitio público no carga marcos ni enseña el botón.
const previewPhone=$('#phone-view'),mobilePreview=$('#mobile-preview');
let overlayOpen=false;
if(window===window.top&&['127.0.0.1','localhost','[::1]'].includes(location.hostname)){
 mobilePreview.hidden=false;
 const phoneBox=$('.phone-box');
 function fitPhone(){
   const scale=Math.min(1,(innerWidth-28)/390,(innerHeight-85)/844);
   phoneBox.style.transform='translate(-50%,-50%) scale('+scale+')'
 }
 mobilePreview.onclick=()=>{
   overlayOpen=true;sync();fitPhone();
   const frame=document.createElement('iframe');
   frame.title='GCG Consultoría en celular';frame.src='prisma.html?movil';
   frame.width=390;frame.height=844;
   phoneBox.replaceChildren(frame);previewPhone.showModal()
 };
 previewPhone.querySelector('button').onclick=()=>previewPhone.close();
 previewPhone.onclick=e=>{if(e.target===previewPhone)previewPhone.close()};
 previewPhone.onclose=()=>{
   phoneBox.replaceChildren();overlayOpen=false;
   try{const value=localStorage.getItem(themeKey);if(['system','light','dark'].includes(value))choice=value}catch{}
   applyTheme();updateChoice();sync()
 };
 addEventListener('resize',()=>{if(overlayOpen)fitPhone()})
}
applyMotion();
// Se contesta en el navegador. Solo se abre WhatsApp por decisión del visitante.
const topics={
 inicio:['Cuéntale a Gerardo qué vendes, cómo cobras y si ya emites facturas. Así podrá orientarte sobre los primeros pasos.', 'Estoy empezando un negocio y quisiera orientación.'],
 sat:['Entra a tu Buzón Tributario y revisa qué te piden y para cuándo. Gerardo puede ayudarte a entender el aviso.', 'Quisiera revisar un aviso del SAT.'],
 costo:['Los honorarios dependen de tu actividad y tus operaciones. Pídele a Gerardo una cotización para tu caso.', 'Me gustaría pedir una cotización.'],
 cita:['Proponle dos horarios por WhatsApp. La cita queda pendiente hasta que Gerardo te confirme.', 'Quisiera acordar una cita. ¿Qué horarios tienes disponibles?'],
 ahorro:['Abre «¿Te ha pasado?», entra en «Casos prácticos» y elige el taller de Clara. Verás cuánto tendrías que vender para ganar lo mismo que al reducir un gasto.', 'Quiero revisar los gastos de mi negocio.'],
 servicios:['GCG te ayuda a ordenar tu contabilidad, preparar tus declaraciones y comparar decisiones como comprar o arrendar un auto.', 'Me interesa conocer tus servicios de contabilidad.'],
 otro:['Puedo orientarte sobre servicios, costos, avisos del SAT y citas. Gerardo puede atender tu caso por WhatsApp.', 'Tengo una pregunta sobre mi negocio.']
};
const chat=$('#chat'),ask=$('#help'),message=$('.chat-form input');
function identifyTopic(text){
 const query=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const routes=[[/cita|agend|reunion|horario|contact|hablar|telefono|whatsapp/,'cita'],[/costo|cuanto (cuesta|cobran|cobras)|precio|honorario|cotiza|tarifa/,'costo'],[/\bsat\b|buzon|notifica|aviso|correo/,'sat'],[/inici|empez|abri|emprend|alta|primer/,'inicio'],[/ahorr|simula|vender|margen/,'ahorro'],[/servicio|contab|declar|impuesto|factura|arrend|comprar/,'servicios']];
 return routes.find(([re])=>re.test(query))?.[1]||'otro'
}
const thread=$('.thread'),resume=$('#resume-chat'),chatBody=$('.chat-content');
function bubble(text,visitor=false){
 const item=document.createElement('div'),stamp=document.createElement('time');
 item.className=visitor?'chat-question':'chat-reply';
 item.textContent=text;
 const now=new Date();
 stamp.dateTime=now.toISOString();
 stamp.textContent=now.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit',hour12:false});
 item.append(stamp);thread.append(item)
}
function updateChat(answers){
 $('.questions').hidden=answers;$('.chat-back').hidden=!answers;
 chatBody.scrollTop=chatBody.scrollHeight
}
function chatReply(topic,label){
 bubble(label,true);bubble(topics[topic][0]);
 $('#chat a').href='https://wa.me/526121674579?text='+encodeURIComponent('Hola Gerardo. '+topics[topic][1]);
 message.value='';updateChat(true)
}
function openChat(topic='general'){
 if(chat.open){message.focus();return}
 closeSettings();
 resume.hidden=true;ask.setAttribute('aria-expanded','true');
 if(!thread.childElementCount)bubble('¡Hola! Soy el asistente de GCG. ¿Qué te gustaría resolver?');
 if(d.open){chat.showModal()}else{chat.show()}
 if(Object.hasOwn(topics,topic)){
   const prompt={sat:'Tengo un aviso del SAT',inicio:'Quiero orientación para empezar',servicios:'Quiero consultar un servicio',ahorro:'Quiero revisar mis gastos'};
   chatReply(topic,prompt[topic])
 }
 chatBody.scrollTop=chatBody.scrollHeight;
 if(matchMedia('(pointer:fine)').matches)message.focus({preventScroll:true});
}
function closeChat(keep){

 if(!keep){
   thread.replaceChildren();message.value='';updateChat(false);
   $('#chat a').href='https://wa.me/526121674579'
 }
 ask.setAttribute('aria-expanded','false');
 chat.close();resume.hidden=!keep;
 if(d.open)contactSlot.querySelector('button')?.focus({preventScroll:true});
 else (keep?resume:ask).focus({preventScroll:true})
}
ask.setAttribute('aria-expanded','false');
resume.prepend($('#message-icon').cloneNode(true));resume.firstChild.removeAttribute('id');
ask.onclick=resume.onclick=()=>openChat();
reader.addEventListener('click',event=>{
 const button=event.target.closest('[data-chat]');
 if(button)openChat(button.dataset.chat)
});
$('.chat-close').onclick=()=>closeChat(false);
$('.chat-min').onclick=()=>closeChat(true);
chat.oncancel=e=>{e.preventDefault();closeChat(true)};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&chat.open&&!chat.matches(':modal')){
   e.preventDefault();closeChat(true)
 }
});
chat.querySelectorAll('[data-topic]').forEach(button=>button.onclick=()=>chatReply(button.dataset.topic,button.textContent));
$('.chat-form').onsubmit=e=>{
 e.preventDefault();const value=message.value.trim();
 if(value)chatReply(identifyTopic(value),value)
};
$('.chat-back').onclick=()=>{updateChat(false);$('.questions button').focus({preventScroll:true})};
if(location.hash==='#chat')openChat();
