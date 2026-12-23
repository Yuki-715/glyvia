// Canvas cutaway for browsers without a WebGL context. Shares the same timeline and controls.
window.planarStrip=canvas=>{
 const c=canvas.getContext('2d'),points={},pi=Math.PI;
 const mint='#9fffe0',dark='#092d2d',gold='#f9d89e',aqua='#27d8cb',paper='#f7f3e9';
 const sat=n=>Math.max(0,Math.min(1,n)),ease=n=>(n=sat(n),n*n*(3-2*n));
 function rect(x,y,w,h,r,color,edge){
   c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
   if(edge){c.strokeStyle=edge;c.lineWidth=.23;c.stroke()}
 }
 function circle(x,y,r,color,border,thickness=.22,start=0,end=pi*2){
   c.beginPath();c.arc(x,y,r,start,end);
   if(color){c.fillStyle=color;c.fill()}
   if(border){c.strokeStyle=border;c.lineWidth=thickness;c.stroke()}
 }
 function grad(y,h,...colors){
   const g=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 function line(coords,width,color,amount=1){
   if(!amount)return;
   const lengths=coords.slice(1).map(([x,y],i)=>Math.hypot(x-coords[i][0],y-coords[i][1]));
   let l=lengths.reduce((a,b)=>a+b,0)*amount;
   c.beginPath();c.moveTo(...coords[0]);
   for(let i=0;i<lengths.length;i++){
     const [x,y]=coords[i], [xx,yy]=coords[i+1],q=sat(l/lengths[i]);
     c.lineTo(x+(xx-x)*q,y+(yy-y)*q);l-=lengths[i];if(l<=0)break
   }
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function light(x,y,col,r){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.15,col);g.addColorStop(1,col+'00');circle(x,y,r,g)
 }
 function draw({t,stage,choice,az,el,zoom,en,saved}){
   const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
   if(!w||!h)return;
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=w*d;canvas.height=h*d}
   c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.translate(w/2,h*.476);
   const mark=(key,x,y)=>{let m=c.getTransform();points[key]=[(x*m.a+y*m.c+m.e)/d,(y*m.d+x*m.b+m.f)/d]};
   const at=(a,b)=>ease((t-a)/(b-a)),tip=at(1,3.6)-at(5,7.4),ec=at(12.6,15.6)-at(20.35,22);
   const scale=zoom*Math.min(w/100,h/42);
   c.scale(scale,scale);c.rotate(-az);c.scale(1,Math.max(.35,1-el*.36));c.lineJoin='round';c.lineCap='round';
   if(stage<=2){
     const k=1+tip*.94+1.42*ec;
     c.scale(k,k);c.translate(tip*31+ec*11,0);
     rect(-44,-6.8,88,14.4,4.6,'#578982','#a4e2d9');
     rect(-44,-7.4,88,14,4.5,grad(-7.4,14,'#c8ffefb3','#97eddb59','#bcfff580'),'#d5fff6');
     rect(-43.2,-6.8,86.4,12.55,4,'#1233322c','#c2fff399');
     for(let i=0;i<6;i++){
       const y=-5.05+i*1.89;
       rect(33,y-.47,8.8,1.02,.25,grad(y-.5,1.1,gold,'#fff5ce','#bc8d53'));
       if(i<4)line([[33,y],[30,y],[26+i*.68,-6+i*.46],[-11+i,-6+i*.46],[-13.5+i*1.2,-2.1]],.17,gold)
     }
     rect(28.7,-6.6,1.9,12.55,.2,'#eee7d2d9');
     const paths=[[[-37,0],[-30,0]],[[-30,0],[-26,-2.5],[-19,-2.5],[-16,-1]],[[-30,0],[-23,4.5],[6,4.5],[10,2]]];
     [at(5,7.65),at(7.45,10.1),at(7.45,12.1)].forEach((f,i)=>{
       if(stage===1&&choice)f=1;line(paths[i],1.31,'#112f32');
       if(i===1&&choice==='op'||i===2&&choice==='ec')return;
       line(paths[i],.84,aqua,f);if(stage===1){c.setLineDash([.24,2]);c.lineDashOffset=-t*4;line(paths[i],.29,paper,f);c.setLineDash([])}
     });
     circle(-37,0,3.7,t>=4.1?aqua:'#40645e',paper);circle(-37,0,2.98,'#22575061',mint);
     mark('inlet',-37,0);mark('fork',-30,0);
     rect(-17,-3.72,12,7,3.45,(t>=9.7||choice)&&choice!=='op'?'#66e6da99':'#7caba9',mint);
     const active=k=>stage===2&&(choice?choice===k:t<17.4?k==='a':t<19.3?k==='b':['re','ce'].includes(k));
     for(const sign of [-1,1]){
       let x=-11+sign*2,k=sign<0?'a':'b';
       circle(x,-.6,1.49,dark,active(k)?mint:'#bbb589',active(k)?.42:.12);mark(k,x,-.6);
       let a=sign<0?pi:0;circle(-11+sign*2.75,-.2,2.47,null,active('ce')?mint:dark,.84,a-1.11,a+1.11);
     }
     rect(-12.6,1.47,3.2,.92,.27,active('re')?mint:paper);mark('re',-11,1.95);mark('ce',-16.21,-.2);mark('ec',-11,-1);
     rect(9.3,-3.8,13.4,7.2,1.64,(t>11.5||choice)&&choice!=='ec'?'#29cfca':'#598886',mint);
     rect(10,-3.1,12,.74,.3,'#d8fffcd4');mark('op',16,0);
     if(t<6.9){
       const approach=at(1.25,4),lift=at(4.3,6.9);
       c.save();c.translate(-37-(1-approach)*4-5*lift,-1-6*(1-approach)-9*lift);c.rotate(.65);
       rect(-28,-.5,27,1,.42,paper);rect(-7,-1.54,7.1,3.1,1.55,grad(-1.5,3,paper,'#dacba8'));
       if(t<4.3)circle(.55,0,.89,aqua,paper);c.restore()
     }
   }else if(stage===3){
     rect(-20,-10,40,8,2.2,grad(-10,8,'#e7fffcbf','#4fc7b390','#81ddd777'),mint);
     rect(-20,-11,40,2,1,paper);mark('film',0,-10);
     rect(-24,11,48,1.6,.56,'#056357','#689082');
     for(const x of [-7,7])rect(x-.5,5,1,6,.18,'#071c1e');
     rect(-3.5,8,7,3,.5,'#112128');mark('chip',0,8.4);
     for(const [x,key,col,start] of [[-14,'violet','#ba8aff',23],[14,'red','#ff6361',24.56]]){
       rect(x-2,9,4,2,.32,'#cbc4ae');mark(key,x,9);
       if(['red','violet'].includes(choice)&&choice!==key)continue;
       const f=choice?1:at(start,start+2.1);
       const path=[[x,9],[x*.45,-9],[0,8]];
       line(path,1.7,col+'50',f);line(path,.31,col,f);
       light(x,9,col,3.5);if(f>.5)light(x*.45,-9,col,2.4);
       if(f===1){const q=(t*.68)%1;light(x*(q<.5?1-1.1*q:.9*(1-q)),q<.5?9-36*q:34*q-26,col,1.5)}
     }
   }else{
     const fit=1-at(34.56,36.12),insert=at(32.66,34.82);
     c.scale(1+fit*1.42,1+fit*1.42);c.translate(38*fit,0);
     const tip=-51+insert*6;
     rect(tip,-1.3,14,3,1,'#73d4c9',mint);circle(tip+1.25,.22,.81,dark,mint);
     for(let i=0;i<6;i++)rect(tip+10,-1+i*.43,3.4,.3,.14,gold);
     rect(-36.55,-1.75,1.6,3.9,.32,'#011915',gold);
     rect(-10,-2,12,4,1,paper);mark('usb',-3,0);
     rect(-36,-6,31,12,3.2,grad(-6,12,'#bf9262','#faf2e3','#d6b68f'),paper);mark('device',-22,-4);
     c.textAlign='center';c.font='4.5px Arial';c.fillStyle='#966e45';c.fillText('glyvia',-20.5,1);
     rect(-33,-2,.86,4,.4,mint);
     if(t>35.12&&!saved)light(-32+(t*.67%1)*35,0,mint,2.7);
     rect(-1,-12,48,24,3.8,dark,'#e8d7b8');
     c.font='3px Arial';c.fillStyle=gold;c.fillText('glyvia    ·    07:20',23,-6);
     c.fillStyle=paper;c.fillText(en?'Current  +  Reflected light':'电流   +   反射光强',23,0);
     rect(4,3,38,6,3,mint);c.fillStyle=dark;
     c.fillText(saved?(en?'✓ Sample saved':'✓ 已保存采样记录'):(en?'Signals received':'已接收两路信号'),23,7)
   }
 }
 return {draw,project:k=>points[k]||[-1,-1]}
};
