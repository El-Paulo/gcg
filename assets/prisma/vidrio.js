'use strict';
// Geometría de GCG. Cada sección tiene profundidad, reflejos y su propia articulación.
function glassArt(art,key){
 const fish=key==='metodo',host=fish?art:art.querySelector('.object');
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 canvas.className=fish?'swimmer':'solid';host.append(canvas);
 const {cos,sin,PI,abs}=Math;
 const gold='#ffd088',ice='#adf3ff';
 let w,h,p,pose=[0,0,0,0];
 const linear=(x,y,X,Y,stops)=>{
   const g=c.createLinearGradient(x,y,X,Y);
   for(const [offset,color] of stops)g.addColorStop(offset,color);
   return g
 };
 function path(points,fill,stroke,line=1,close=true){
   c.beginPath();for(const pt of points)c.lineTo(pt[0],pt[1]);if(close)c.closePath();
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
 }
 function ray(x,y,rx,ry,color,opacity=1){
   c.save();c.translate(x,y);c.scale(rx,ry);
   c.globalAlpha*=opacity;
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,color);g.addColorStop(.24,color+'96');g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function spark(x,y,s,color){
   ray(x,y,s,s,color,.67);ray(x,y,s*1.58,s*.084,'#fff7e0');
   ray(x,y,s*.13,s*.67,'#ffffff')
 }
 const mix=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
 // Proyección en perspectiva, coordenadas centradas en el sólido.
 function cube(t,a,mx,my){
   const pitch=-20+2*sin(t*1.32)+my*a*9,yaw=-34+6*sin(t*1.9)+a*(mx*17+9*sin(t*2.1));
   host.pose=[pitch,yaw];
   const rx=pitch*PI/180,ry=yaw*PI/180;
   c.translate(w/2,h/2);c.scale(w/380,h/300);
   function project(x,y,z){
     const X=x*cos(ry)+z*sin(ry),Z=z*cos(ry)-x*sin(ry);
     const Y=y*cos(rx)-Z*sin(rx),depth=Z*cos(rx)+y*sin(rx);
     const f=750/(750-depth);return [X*f,Y*f,depth]
   }
   const pts=Array.from({length:8},(_,i)=>project(i&1?50:-50,i&2?50:-50,i&4?50:-50));
   const base=Math.max(...pts.map(pt=>pt[1]));
   const wobble=sin(2*t+.7*a*mx);
   ray(-9,-12,148,124,'#53c4ee',.22);
   ray(0,base-5,168,19,'#6cdfff',.47);
   ray(-37,base-10,62,10,'#ffba5c',.76);
   ray(29,base-9,70,8,'#b9f5ff',.58);
   ray(0,base+1,157,1.2,'#eaffff',.55);
   const back=[[0,1,3,2],[0,2,6,4],[2,3,7,6]],front=[[1,3,7,5],[4,5,7,6],[0,1,5,4]];
   const faces=rows=>rows.map(row=>row.map(i=>pts[i]));
   const tint=linear(-40,-66,37,63,[[0,'#8bdaf472'],[.33,'#183c5434'],[.65,'#142d4249'],[1,'#eaf9ff82']]);
   for(const face of faces(back))path(face,tint,'#ccfbffb0',.85);
   const frontFaces=faces(front);
   // Reflejo de la base y caústicas sobre la mesa.
   c.save();c.translate(0,base*1.47);c.scale(1,-.47);
   c.globalAlpha=.21;
   for(const poly of frontFaces)path(poly,'#7cd4ed3f','#dbfbff',1.2);
   c.restore();
   const coatings=[
    [[0,'#d3f8ff83'],[.19,'#32718d6b'],[.53,'#03172791'],[.76,'#13506d60'],[1,'#ffca75a6']],
    [[0,'#edfcff63'],[.15,'#7bd5ff24'],[.45,'#19476439'],[.8,'#22496157'],[1,'#bcecff80']],
    [[0,'#a7e7ff7a'],[.34,'#2464825a'],[.57,'#9deaff88'],[.82,'#d6faff50'],[1,'#fff5cfa1']]
   ];
   frontFaces.forEach((quad,i)=>{
     const [A,B,C,D]=quad;
     const shade=linear(A[0],A[1],C[0],C[1],coatings[i]);
     path(quad,shade,'#efffff9e',1.7);
     c.save();c.clip();
     // Se refractan las aristas opuestas, visibles a través del cristal.
     c.save();c.translate(2.5*wobble,1.6);c.scale(.91,.92);
     for(const q of faces(back))path(q,null,'#c8eeff66',.92);
     c.restore();
     const dx=33*wobble+(i-1)*25;
     const glint=linear(-87+dx,-46,86+dx,12,[[0,'#e9ffff12'],[.23,'#baf7ff18'],[.24,'#ffffff55'],[.33,'#defaff08'],[.57,'#dcfdff06'],[.63,'#ffffff46'],[.636,'#8ee0ff09'],[.88,'#fff4cd2c'],[1,'#74bcde0d']]);
     c.fillStyle=glint;c.fillRect(-100,-100,200,200);
     if(i===1)ray(A[0]+10,A[1]+7,33,73,'#fee1af',.5);
     if(i===0)ray(C[0]-1,C[1]-4,20,68,'#85dbff',.46);
     c.restore();
     const center=mix(A,C,.5);
     path(quad.map(pt=>mix(pt,center,.055)),null,'#e3fcff87',.85);
     path(quad.map(pt=>mix(pt,center,.024)),null,'#0f3e54b5',1);
   });
   const edges=[[0,1],[0,4],[4,5],[1,5],[1,3],[3,7],[5,7],[6,7],[4,6]];
   for(const [i,j] of edges){
     const A=pts[i],B=pts[j],warm=i===4||i===6||i===5;
     const color=warm?gold:ice;
     const pos=.5+.32*sin(t*2.15+i*.7+j);
     const rim=linear(A[0],A[1],B[0],B[1],[[0,'#ffffff'],[pos*.77,color+'8f'],[pos,'#ffffff'],[pos+.09,color],[1,'#ffffff']]);
     path([A,B],null,rim,1.36,false)
   }
   const u=.5+.45*wobble;
   spark(...mix(pts[4],pts[5],u),16+6*a,gold);
   spark(...mix(pts[1],pts[3],1-u),11+6*a,ice);
   spark(pts[4][0],pts[4][1],17,gold);
   spark(pts[7][0],pts[7][1],19,gold)
 }
 const parts=[
  [[50,103],[116,161],[72,180]],
  [[49,271],[72,200],[116,217]],
  [[70,190],[170,153],[194,189],[170,226]],
  [[178,151],[201,144],[231,189],[201,235],[178,228],[201,189]],
  [[186,103],[236,130],[202,132]],[[185,272],[235,252],[203,247]],
  [[206,137],[240,134],[277,189],[240,246],[205,243],[240,189]],
  [[248,130],[288,130],[328,189],[289,249],[248,249],[286,189]]
 ];
 const hues=['#00a5c7','#00aac9','#058caf','#047499','#0986c3','#2867d6','#1744cb','#12377c'];
 function swim(t,a,mx,my){
   const phone=w<245,scale=Math.min(w*(phone?.52:.58)/282,h*.52/168);
   const phase=t*3.05;
   c.translate(w*(phone?.69:.66)+scale*(4*cos(phase*.51)+a*mx*10),h*.415+scale*(3.4*sin(phase*.52)+a*my*7));
   c.scale(scale,scale);
   // Onda del hocico a la cola. La amplitud aumenta hacia las aletas caudales.
   function project(x,y,depth=0){
     const s=(328-x)/280,angle=phase-s*5.2,flex=s*s*(1+.4*a);
     const z=depth+(7+55*flex)*sin(angle),bank=.115*cos(angle)*(s+.18);
     const dx=x-189+13*flex*(1-cos(2*angle))+(y-189)*bank;
     const dy=(y-189)*(1-.085*flex*sin(angle))+(2+18*flex)*sin(angle+.58);
     const f=760/(760-z);
     return [dx*f,dy*f]
   }
   const level=96;
   ray(0,3,210,150,'#0e7ccf',.22);ray(10,level,192,13,'#31c0fa',.34);
   ray(8,level,187,1.1,'#a1edff',.57);
   parts.forEach((part,i)=>{
     const face=part.map(([x,y])=>project(x,y,5));
     const far=part.map(([x,y])=>project(x,y,-9));
     const hue=hues[i],alpha=sin(phase-i*.8);
     // La luz del canto se refleja debajo de cada pieza.
     const [cx]=face[1];
     ray(cx,level+3,26,7,hue,.9);ray(cx,level+22,11,41,hue,.52);
     path(far,hue+'45','#6cddff9c',1.6);
     face.forEach((point,j)=>{
       const k=(j+1)%face.length;
       path([point,face[k],far[k],far[j]],j%2?'#ccf5fe41':hue+'c4','#abf1ff8f',1.1)
     });
     const [x,y]=face[0],stripe=linear(x-20, -65,x+74,64,[[0,'#f9ffffab'],[.16,hue+'ae'],[.46,'#04183169'],[.69,hue+'dd'],[1,'#c0fbffb0']]);
     path(face,stripe,'#defbff',2.4);
     c.save();c.clip();
     const center=part.reduce((v,pt)=>[v[0]+pt[0]/part.length,v[1]+pt[1]/part.length],[0,0]);
     path(part.map(pt=>project(...mix(pt,center,.14),6)),null,'#5cbbffc7',1.3);
     if([2,3,6,7].includes(i))for(let v=142;v<243;v+=17)for(let u=92;u<325;u+=20){
       if(u<Math.min(...part.map(p=>p[0]))||u>Math.max(...part.map(p=>p[0])))continue;
       const dot=project(u+((v-142)%34?8:0),v,7);
       c.beginPath();c.arc(dot[0],dot[1],2.08,0,PI*2);c.fillStyle='#dcfbffed';c.fill()
     }
     const lx=x+alpha*31;
     c.fillStyle=linear(lx-34,-15,lx+56,0,[[0,'#d8feff00'],[.44,'#e1fdff14'],[.55,'#ffffff5c'],[.59,'#e0ffff16'],[1,'#d4ffff00']]);
     c.fillRect(-200,-130,400,260);c.restore();
     if([0,2,6,7].includes(i))spark(...mix(face[0],face[1],.5+.48*alpha),i===2?17:11,gold);
   });
   for(let i=0;i<3;i++){
     const u=(t*.54+i/3)%1,pt=project(322+26*u+5*sin(u*9),161-88*u);
     const [x,y]=pt,r=(3+7*sin(u*PI))*(1-.16*i);
     c.save();c.globalAlpha=sin(u*PI)**.6;c.beginPath();c.arc(x,y,r,0,2*PI);
     c.strokeStyle=linear(x-r,y-r,x+r,y+r,[[0,'#fff6db'],[.4,'#8cdfffb5'],[.63,'#4697ef6a'],[1,'#fff7d8']]);c.lineWidth=1.6;c.stroke();
     ray(x-r*.48,y-r*.55,3,2,'#fff6cd');c.restore()
   }
 }
 function render(...values){
   pose=values;
   if(!w||!h)return;
   c.setTransform(p,0,0,p,0,0);c.clearRect(0,0,w,h);c.lineJoin='round';c.lineCap='round';
   if(fish)swim(...values);else cube(...values)
 }
 function size(){
   w=canvas.clientWidth;h=canvas.clientHeight;p=Math.min(2.5,devicePixelRatio*1.75);
   canvas.width=Math.ceil(w*p);canvas.height=Math.ceil(h*p);render(...pose)
 }
 new ResizeObserver(size).observe(host);size();return render
}
