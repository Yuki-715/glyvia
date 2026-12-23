// Illustrative cutaway. Units on the strip follow its nominal 36 × 6 mm outline.
// All movement derives from the time slider. There is no simulated clinical reading.
window.buildStrip=(canvas)=>{
 const T=window.THREE;
 if(!T)return null;
 const options={alpha:true,antialias:true,powerPreference:'low-power'};
 const gl=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
 if(!gl)return null;
 const renderer=new T.WebGLRenderer({canvas,context:gl,...options});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-20,20,10,-10,.1,700);
 const pi=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),sat=x=>Math.min(1,Math.max(0,x));
 const smooth=x=>(x=sat(x),x*x*(3-2*x)),ramp=(t,a,b)=>smooth((t-a)/(b-a));
 function group(p=scene){const o=new T.Group();p.add(o);return o}
 const strip=group(),base=group(strip),electro=group(strip),opt=group(strip),wand=group(strip),reader=group(),phone=group(reader);
 function mesh(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
 function plate(p,m,w,d,h,r,x,y,z,b=.03){
   const a=w*.5,c=d*.5,s=new T.Shape();
   s.moveTo(-a+r,-c);s.lineTo(a-r,-c);s.absarc(a-r,-c+r,r,-pi/2,0,false);
   s.lineTo(a,c-r);s.absarc(a-r,c-r,r,0,pi/2,false);s.lineTo(-a+r,c);
   s.absarc(-a+r,c-r,r,pi/2,pi,false);s.lineTo(-a,-c+r);s.absarc(-a+r,-c+r,r,pi,pi*1.5,false);
   const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:10});
   geo.translate(0,0,-h/2);geo.rotateX(-pi/2);return mesh(p,geo,m,x,y,z)
 }
 const disk=(p,m,x,y,z,r,h)=>mesh(p,new T.CylinderGeometry(r,r,h,64),m,x,y,z);
 const bead=(p,m,x,y,z,r)=>mesh(p,new T.SphereGeometry(r,24,16),m,x,y,z);
 const rim=(p,m,x,y,z,r,a,arc=2*pi,rot=0)=>{let o=mesh(p,new T.TorusGeometry(r,a,10,58,arc),m,x,y,z);o.rotation.set(pi/2,0,rot);return o};
 const solid=(color,shine=58,spec=0x535d62)=>new T.MeshPhongMaterial({color,shininess:shine,specular:spec});
 const flat=color=>new T.MeshBasicMaterial({color});
 const glass=(color,opacity)=>new T.MeshPhongMaterial({color,transparent:true,opacity,depthWrite:false,shininess:90,specular:0xffffff});
 // Procedural strip lights. A bright edge stays visible at grazing angles.
 function enamel(color,power=.8,opacity=1){
  const m=solid(color,56,0x45433d);m.transparent=opacity<1;m.opacity=opacity;m.depthWrite=opacity>=1;
  m.onBeforeCompile=s=>{
   s.uniforms.polish={value:power};
   s.vertexShader='varying vec3 part;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npart=position;');
   s.fragmentShader='varying vec3 part; uniform float polish;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 norm=inverseTransformDirection(normal,viewMatrix);
    vec3 look=inverseTransformDirection(vec3(0.,0.,1.),viewMatrix);
    vec3 refl=reflect(-look,norm);
    float phase=dot(refl,vec3(1.39,.38,.55))+dot(part,vec3(.069,.04,.035));
    float panel=0.5+0.5*cos(phase*6.28318);
    float streak=pow(panel,18.);
    float side=1.-abs(norm.y);
    float f=pow(1.-abs(normal.z),2.8);
    outgoingLight*=1.+polish*((panel-.5)*(.32+.86*side)+.25*streak);
    outgoingLight+=polish*vec3(.79,.92,.94)*(.115*streak+.44*f+.21*side*panel);
    #include <opaque_fragment>`);
  };return m
 }
 const brass=enamel(0xe2aa56),edge=enamel(0xffdf99,.95),gold=enamel(0xc4a079,1),pearl=enamel(0xf3e4ce,.62);
 const aqua=enamel(0x5eb9bb,.86,.32),sky=enamel(0xadf5ec,.85,.50),clear=enamel(0xc4edec,.7,.18);
 const graphite=solid(0x162829,35,0x3d514e),carbon=solid(0x172221,62,0x273334),ceramic=enamel(0xeef5eb,.4),silver=enamel(0xbec6c5),sea=solid(0x077a72);
 const water=enamel(0x12d5cf,.68,.93),silk=flat(0xc1fff5),green=flat(0x42efc1);
 const fillM=glass(0x1bb9c2,.52);
 scene.add(new T.HemisphereLight(0xfaffff,0x86a39d,1.3));
 function key(x,y,z,color,a){const l=new T.DirectionalLight(color,a);l.position.set(x,y,z);scene.add(l)}
 key(-25,40,15,0xfff6df,1.22);key(35,15,-30,0xbfe5ff,1.06);key(-18,-20,8,0xffead6,.65);
 function curve(points){const path=new T.CurvePath();for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(V(...points[i-1]),V(...points[i])));return path}
 const tube=(g,path,rad,m,N=72)=>mesh(g,new T.TubeGeometry(path,N,rad,10,false),m);
 const wire=(g,pts,w,m)=>tube(g,curve(pts),w,m,Math.max(20,pts.length*8));
 const aura=document.createElement('canvas');aura.width=aura.height=128;
 const ctx=aura.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
 [[0,1],[.18,.55],[.5,.16],[1,0]].forEach(([v,a])=>grad.addColorStop(v,'rgba(255,255,255,'+a+')'));ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const glowmap=new T.CanvasTexture(aura);
 function glow(p,x,y,z,color,w,a=.65){
  const o=new T.Sprite(new T.SpriteMaterial({map:glowmap,color,transparent:true,opacity:a,blending:T.AdditiveBlending,depthWrite:false}));
  o.position.set(x,y,z);o.scale.setScalar(w);p.add(o);return o
 }
 function lettering(p,text,x,y,z,w,h,color='#685135'){
   const c=document.createElement('canvas');c.width=768;c.height=192;let cx=c.getContext('2d');cx.fillStyle=color;cx.textAlign='center';cx.font='142px Arial';cx.fillText(text,384,138);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
   const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z);o.rotation.x=-pi/2;return o
 }
 // Laminated strip, liquid inlet, isolated dry contacts and the vent.
 plate(base,aqua,36,6,.53,1.65,0,-.13,0,.105);
 plate(base,clear,35.94,5.93,.2,1.65,0,.36,0,.075);
 plate(base,sky,35.79,5.76,.07,1.55,0,-.46,0);
 for(const d of [-1,1]){
  plate(base,sky,32.92,.075,.05,.031,0,.25,d*2.95,.021);
  wire(base,[[-16,.47,2.75*d],[15.7,.47,2.75*d]],.019,ceramic)
 }
 for(let i=0;i<6;i++){
  plate(base,brass,3.14,.62,.105,.17,15.86,.32,(i-2.5)*.92,.04);
  plate(base,edge,2.92,.045,.02,.02,15.86,.41,(i-2.5)*.92-.22,.008)
 }
 plate(base,ceramic,.95,6,.13,.16,13.31,.39,0);
 wire(base,[[14.6,.3,1.38],[13.88,.3,1.38],[13.88,.3,2.3],[14.6,.3,2.3]],.06,brass);
 disk(base,graphite,-15.64,.14,0,1.43,.19);disk(base,sea,-15.64,.265,0,1.27,.08);
 rim(base,sky,-15.64,.39,0,1.33,.129);rim(base,silver,-15.64,.23,0,1.47,.042);
 disk(base,silver,-12.72,.32,2.08,.42,.1);disk(base,ceramic,-12.72,.41,2.08,.32,.07);
 const drop=bead(base,enamel(0x2de9e0,.94,.86),-15.64,.48,0,.88);
 const dropShine=bead(drop,flat(0xeaffff),-.32,.35,.72,.105);dropShine.scale.set(.82,1.8,.85);
 const reservoir=disk(base,water,-15.64,.34,0,1.22,.08);
 const wool=bead(wand,solid(0xfff7df,8,0x222219),0,1.32,0,.78);wool.scale.set(1,1.93,1);
 disk(wand,ceramic,0,12,0,.285,20);wand.rotation.z=.91;wand.rotation.x=.28;
 const routes=[curve([[-15.64,.26,0],[-13,.26,0]]),curve([[-13,.26,0],[-11.56,.26,-.86],[-7.9,.26,-.86],[-6.61,.26,0]]),curve([[-13,.26,0],[-10.42,.26,2.1],[2.97,.26,2.1],[5.2,.26,.42]])];
 const streams=routes.map((path,i)=>{
  const g=group(base);
  tube(g,path,.36,graphite);tube(g,path,.33,sky);
  const liquid=tube(g,path,.301,enamel(0x11c7c4,.64),100);liquid.position.y=.06;
  const n=[2,4,9][i],dots=Array.from({length:n},()=>bead(g,silk,0,0,0,.085));
  return {path,liquid,dots,head:glow(g,0,0,0,0x19ffdc,1.65,.54)}
 });
 // Four electrodes. Both counter arcs share one connection.
 electro.position.x=-4.01;
 plate(electro,graphite,5.96,3.54,.21,1.66,0,.08,0,.055);
 plate(electro,sky,5.75,3.3,.22,1.55,0,.21,0,.04);
 const bath=plate(electro,fillM,5.51,3.12,.15,1.5,0,.395,0,.05);
 const terminals=[];
 for(const x of [-.94,.94]){
   disk(electro,brass,x,.392,-.12,.729,.105);
   disk(electro,carbon,x,.473,-.12,.675,.125);
   const ring=rim(electro,green,x,.542,-.12,.693,.04);
   terminals.push(ring)
 }
 const arcs=group(electro);
 for(const side of [-1,1]){
   rim(electro,graphite,side*1.2,.41,0,1.15,.19,pi*.89,side===-1?pi*.555:-pi*.445);
   rim(arcs,green,side*1.2,.51,0,1.15,.128,pi*.89,side===-1?pi*.555:-pi*.445)
 }
 plate(electro,silver,1.68,.47,.12,.11,0,.46,1.05);
 const ref=plate(electro,green,1.68,.48,.12,.1,0,.51,1.05);terminals.push(ref,arcs);
 const leads=[[-4.95,-.12],[-3.07,-.12],[-4.01,1.05],[-5.43,-1.08]].map(([x,z],i)=>{
   const lane=-2.45+.19*i;
   const path=curve([[x,.37,z],[x,.37,lane+.36],[x+.52,.37,lane],[11.2-i*.32,.37,lane],[12.1,.37,(i-2.5)*.92],[14.7,.37,(i-2.5)*.92]]);
   wire(electro,[[x+4.01,.49,z],[x+4.01,.49,-1.46]],.043,brass).visible=i<2;
   tube(base,path,.049,brass);
   const moving=tube(base,path,.064,flat(0xffec99),96);
   return moving
 });
 // Reflector, clear base film, two LEDs and the AS7341 on the reader below.
 opt.position.set(7.34,0,.34);
 const opticalBase=group(opt),roof=group(opt),module=group(opt);
 plate(opticalBase,sky,5.78,3.45,.14,.74,0,-.18,0,.09);
 const pool=plate(opticalBase,glass(0x19dbde,.68),5.47,3.22,.72,.64,0,.29,0,.045);
 plate(opticalBase,clear,5.82,3.46,.83,.74,0,.31,0,.07);
 plate(roof,ceramic,5.69,3.34,.16,.72,0,.81,0,.06);
 plate(roof,silver,5.66,3.31,.08,.72,0,.95,0,.035);
 plate(module,solid(0x10483b),6.13,2.95,.185,.23,0,-2.53,0,.04);
 for(let x of [-2.61,-2.29,2.29,2.61])for(let z of [-.95,.95])plate(module,brass,.18,.5,.1,.03,x,-2.4,z);
 plate(module,graphite,1.06,1.13,.54,.12,0,-2.16,0);
 rim(module,silver,0,-1.88,0,.344,.044);disk(module,flat(0x414558),0,-1.85,0,.314,.03);
 const sensor=glow(module,0,-1.76,0,0xa6fff2,1.8);
 const beams=[-1,1].map((s,i)=>{
   const x=1.95*s,col=i?0xff495b:0xa26cff,spot=.79*s;
   plate(module,ceramic,.86,.97,.32,.12,x,-2.26,0);
   plate(module,flat(col),.58,.69,.07,.095,x,-2.04,0);
   plate(module,graphite,.125,1.63,1.14,.055,s*1.05,-1.85,0);
   const light=group(opt),path=curve([[x,-1.98,0],[spot,.716,0],[0,-1.82,0]]);
   const line=tube(light,path,.029,flat(col),100);
   const air=tube(light,path,.102,glass(col,.18),100);
   const front=bead(light,flat(0xffffff),0,0,0,.056);
   const flash=glow(light,x,-1.92,0,col,2.05);
   const scatter=glow(light,spot,.61,0,col,1.8);
   return {light,line,air,path,front,flash,scatter}
 });
 // The transparent assembly becomes a phone-connected reader in the final wide view.
 // A split shell surrounds a recessed, open-ended slot along X.
 plate(reader,gold,54,20.5,3.47,4.75,29,-2.56,0,.43);
 plate(reader,gold,54,20.5,2.08,4.75,29,2.42,0,.39);
 plate(reader,graphite,39,20.71,1.72,4.2,37.5,.27,0,.18);
 for(const side of [-1,1]){
   plate(reader,gold,24,6.92,1.73,2.92,14.19,.29,side*7.18,.18);
   plate(reader,graphite,23.96,6.98,.13,2.9,14.17,.29,side*7.18,.23);
   plate(reader,graphite,19,.52,1.91,.23,11.59,.28,side*3.53,.08)
 }
 plate(reader,graphite,19.1,6.91,.14,.44,11.42,1.06,0,.036);
 plate(reader,graphite,19.1,6.91,.14,.44,11.42,-.45,0,.036);
 plate(reader,graphite,1.3,7,1.6,.31,19.25,.28,0);
 plate(reader,edge,53,19.8,.3,4.8,29,3.75,0,.18);
 plate(reader,pearl,52,18.7,.23,4.6,29,4.12,0,.12);
 plate(reader,green,1,7,.08,.48,11,4.39,0);
 lettering(reader,'glyvia',33,4.405,0,26,7);
 plate(reader,silver,10,8.3,2.62,1.3,59.6,0,0,.23);
 phone.position.set(112.7,0,0);
 plate(phone,silver,101,47,4.7,6.9,0,0,0,.8);
 plate(phone,graphite,101,47,.8,6.9,0,2.77,0,.44);
 plate(phone,solid(0x103d37),98.4,44.4,.15,6,0,3.64,0);
 const screen=document.createElement('canvas');screen.width=1024;screen.height=448;
 const st=new T.CanvasTexture(screen);st.colorSpace=T.SRGBColorSpace;st.anisotropy=4;
 mesh(phone,new T.PlaneGeometry(94,41),new T.MeshBasicMaterial({map:st}),0,3.81,0).rotation.x=-pi/2;
 let previous='';
 function paint(en,saved){
   const id=[en,saved].join();if(id===previous)return;previous=id;
   const c=screen.getContext('2d');c.fillStyle='#103d37';c.fillRect(0,0,1024,448);
   function label(s,x,y,sz,col){c.font='500 '+sz+'px Arial, sans-serif';c.fillStyle=col;c.fillText(s,x,y)}
   label('glyvia',60,81,63,'#f2d69e');label('07:20',807,81,48,'#bdede1');
   c.fillStyle='#67dbc3';c.fillRect(62,115,897,3);
   label(en?'Current':'电流',65,210,52,'#bcf8e3');label('+',382,210,52,'#e3d5bd');label(en?'Reflected light':'反射光强',516,210,52,'#bcf8e3');
   c.fillStyle='#a1f3d8';c.beginPath();c.roundRect(56,265,907,130,58);c.fill();
   label(saved?(en?'✓  Sample saved':'✓  已保存采样记录'):(en?'Signals received':'已接收两路信号'),112,352,61,'#0c372f');st.needsUpdate=true
 }
 const pulses=[0,1].map(i=>{const g=group(reader),z=i?2:-2;const path=curve([[9,4.9,z],[50,4.9,z],[58,3.7,z],[66,3.7,z]]);
  tube(g,path,.16,flat(i?0xffe4aa:0x8cffe0));const head=glow(g,0,0,0,i?0xffd791:0x52ffcd,10,1.3);
  return {g,path,head}
 });
 const refs={inlet:[-15.64,.6,0],fork:[-13,.6,0],ec:[-4,.62,0],op:[7.34,.93,.34],a:[-4.95,.56,-.12],b:[-3.07,.56,-.12],ce:[-6.37,.5,0],re:[-4,.5,1.05],violet:[5.39,-2,.34],red:[9.29,-2,.34],chip:[7.34,-1.81,.34],film:[7.34,.96,.34],usb:[59,1,0],device:[25,4,0],record:[112,3,0]};
 let W=0,H=0;
 function project(key){
   const v=V(...refs[key]).project(camera);return [(v.x+1)*W*.5,(1-v.y)*H*.5]
 }
 function draw({t,stage,choice,az,el,zoom,en,saved}){
   const w=canvas.clientWidth,h=canvas.clientHeight;if(w<2||h<2)return;
   if(w!==W||h!==H){W=w;H=h;renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1));renderer.setSize(w,h,false)}
   const at=(a,b)=>ramp(t,a,b),pulse=.5+.5*Math.sin(t*5);
   const near=at(1.1,3.6)-at(5.45,8.1),ec=at(12.6,15.55)-at(20.3,22.16),optic=at(22.06,24.5)-at(29.4,31.75),end=at(34.56,36.12), fit=at(31.62,32.48)-end;
   const aspect=w/h;
   let aimX= -14*near-4*ec+7.35*optic+73*end-4.8*fit;
   let angle=.86+.19*near+.19*ec-.77*optic+.42*end-.51*fit+el;
   const yaw=.21-.09*near-.34*ec-.31*optic-.19*end-.69*fit+az;
   const size=43-33*near-32.7*ec-32.9*optic+166*end+24*fit;
   const minHeight=16-7.5*near-7.4*ec-8.35*optic+63*end+8*fit;
   const width=Math.max(size,minHeight*aspect)/zoom;
   const target=V(aimX,-.27-.55*optic+.44*near,0);angle=Math.max(-1.48,Math.min(1.551,angle));
   camera.left=-width/2;camera.right=width/2;camera.top=width/aspect/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();
   camera.position.copy(target).addScaledVector(V(Math.sin(yaw)*Math.cos(angle),Math.sin(angle),Math.cos(yaw)*Math.cos(angle)),245);
   camera.lookAt(target);camera.updateMatrixWorld();
   const touch=at(1.35,3.97),lift=at(4.28,6.9);
   wand.visible=t<6.92;
   wand.position.set(-15.64-3.6*(1-touch)-8*lift,.93+3.78*(1-touch)+7*lift,0);
   drop.visible=t<8.5;drop.position.y=wand.position.y-.05-((t>4.25)?7*lift:0);
   if(t>4.25){drop.position.x=-15.64;drop.position.y=.8}
   else drop.position.x=wand.position.x;
   drop.scale.setScalar(.47+.38*at(1.9,4.26)-.84*at(5.1,7.5));
   drop.scale.y*=1.16-.68*at(4,6);
   reservoir.scale.setScalar(.001+.999*at(4,5.95));
   const inspectPath=stage===1&&!!choice;
   const fills=inspectPath?[1,1,1]:[at(5.35,7.6),at(7.45,10.18),at(7.45,12.62)];
   streams.forEach(({liquid,head,dots,path},i)=>{
    const show=!(stage===1&&((choice==='ec'&&i===2)||(choice==='op'&&i===1))),f=show?fills[i]:0;
    liquid.geometry.setDrawRange(0,Math.floor(f*100)*60);
    head.visible=f>0&&f<1;head.position.copy(path.getPoint(f));head.position.y=.68;
    dots.forEach((o,j)=>{const q=(t*(i===2?.24:i===1?.43:.67)+j/dots.length)%1;
      o.visible=q<f&&stage===1;o.position.copy(path.getPoint(q));o.position.y=.624})
   });
   bath.visible=fills[1]>.55&&!(stage===1&&choice==='op');pool.visible=fills[2]>.67&&!(stage===1&&choice==='ec');
   bath.scale.x=inspectPath?1:Math.max(.04,at(9.11,10.8));pool.scale.x=inspectPath?1:Math.max(.04,at(11,13));
   pool.position.x=-(1-pool.scale.x)*2.55;bath.position.x=-(1-bath.scale.x)*2.65;
   terminals.forEach((o,i)=>{
    const f=['a','b','re','ce'][i];
    const lit=stage===2&&(choice?choice===f:(i===0?t<17.4:i===1?t>=17.4&&t<19.3:t>=19.3));
    o.visible=lit;const geo=leads[i].geometry;
    const count=lit?Math.floor(38+28*((t*.6)%1)):0;
    geo.setDrawRange(0,count*60)
   });
   module.visible=(t>21.6&&t<31.61);
   // Light and chip are in the reader. The plate is cut away to expose the optical cell.
   base.visible=optic<.88;roof.visible=t>20.6&&t<31.61;
   electro.visible=optic<.88;
   beams.forEach(({light,line,air,front,flash,scatter,path},i)=>{
    let on=stage===3&&(!choice||choice==='film'||choice==='chip'||choice==='both'||choice===(i?'red':'violet'));
    light.visible=on;
    const f=choice?1:at(23.3+i*1.45,25.32+i*1.45);
    line.geometry.setDrawRange(0,Math.floor(f*100)*60);air.geometry.setDrawRange(0,Math.floor(f*100)*60);
    front.visible=f>.01;front.position.copy(path.getPoint(f<1?f:(t*.68)%1));
    flash.material.opacity=f*(.78+.16*pulse);scatter.material.opacity=f>.49?.58:0
   });
   sensor.material.opacity=stage===3&&(choice||t>24.45)?.48+.31*pulse:0;
   // The assembly replay uses only axial motion. Contacts seat at the back of the slot.
   const align=at(31.62,32.48),insert=at(32.66,34.82);
   strip.position.x=-20.8*align*(1-insert);
   reader.visible=t>=31.62;
   reader.position.x=21*(1-align);
   paint(en,saved);
   pulses.forEach(({g,path,head},i)=>{g.visible=stage===4&&t>=35.12&&!saved;head.position.copy(path.getPoint((t*.75+i*.19)%1))});
   renderer.render(scene,camera)
 }
 return {draw,project,three:true}
}
