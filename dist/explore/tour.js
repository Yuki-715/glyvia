(()=>{
'use strict';
const $=q=>document.querySelector(q),stageEl=$('#frame'),view=$('#theater'),pins=$('#pins'),range=$('input'),play=$('#play');
let canvas=$('#world'),host=null,model=null;
try{if(parent!==window)host=parent.document.documentElement}catch{}
if(host)document.body.classList.add('embed');
let en=host?host.lang==='en':new URLSearchParams(location.search).get('lang')!=='zh';
let t=0,chapter=0,choice='',playing=false,first=true,raf=0,prev=0,az=0,el=0,zoom=1,wide=false;
const txt=(zh,eng)=>en?eng:zh;
const tr=pair=>pair[Number(en)];
const steps=[
 {at:0,pose:3.74,name:['送样','Sample'],title:['采集棒轻触吸样口','From swab to strip'],body:['采集棒只需接触试纸末端的圆孔。唾液润湿入口后，毛细作用把样本引入狭窄的流道。','A swab touches the round inlet at the tip of the strip. As saliva wets the inlet, capillary action draws the sample into a narrow channel.'],options:['inlet'],pins:[['inlet',1]]},
 {at:7,pose:12.56,name:['分流','Split'],title:['一份唾液，两条路径','One sample, two paths'],body:['在分岔口，一部分唾液进入电化学腔，另一部分沿旁路抵达光学腔。点选腔室，单独查看通往它的流道。','At the fork, part of the sample enters the electrode chamber. The rest follows the bypass to the optical chamber. Choose a path to trace it.'],options:['all','ec','op'],pins:[['fork',1],['ec',-1],['op',1]]},
 {at:14,pose:17,name:['电化学','Current'],title:['检测电极与空白电极','Sensing and blank electrodes'],body:['读出器对照检测电流与空白电流，了解背景信号的影响。点选四枚电极，查看它们如何配合。','The reader compares the sensing current with a blank to study the background signal. Select any of the four electrodes to explore its role.'],options:['a','b','re','ce'],pins:[['a',-1],['b',-1],['ce',1],['re',1]]},
 {at:22,pose:27.73,name:['光学','Light'],title:['光穿过唾液，又折返回来','Light travels through saliva and back'],body:['两束光从透明底膜下方照入样本。顶部白色漫反射层将部分光送回下方的 AS7341 传感器。切换波长，跟着光束走一遍。','Light enters through the clear base. The white layer above the sample scatters some light back to the AS7341 sensor below. Select a wavelength to trace its path.'],options:['both','violet','red'],pins:[['film',-1],['violet',1],['chip',1],['red',1]]},
 {at:31.5,pose:36.15,name:['记录','Record'],title:['两路信号，同一次取样','One record for both signals'],body:['读出器将这次采样的电流与反射光强数字化，通过 USB-C 传给手机。点按保存，看看这次采样会怎样记录。','The reader digitises the current and reflected light intensity and sends them to the phone over USB-C. Tap Save to make a sample entry.'],options:['insert','save'],pins:[['device',-1],['usb',1]]}
];
const detail={
 insert:[['查看试纸插入','See insertion']],
 inlet:[['吸样口','Inlet'],['入口位于试纸的干触点对侧。采集棒把唾液带到圆孔，读出器和手机留在口腔外。','The inlet sits opposite the electrical contacts. Only the swab touches the mouth. The electronics stay outside.']],
 fork:[['分岔口','Fork'],['分岔口把同一次采集的唾液分给两个腔室，无需为每一路分别取样。','A single inlet feeds both chambers, so both signals come from the same collection.']],
 ec:[['电化学腔','Electrodes'],['较短的流道将样本引向四枚电极。亮起的部分显示这一路经过的位置。','The shorter branch leads to four electrodes. The highlighted path shows how the saliva gets there.']],
 op:[['光学腔','Optics'],['这条旁路绕开电极区，把同一份唾液送到透明的光学腔。','This channel bypasses the electrodes and carries saliva to the transparent optical chamber.']],
 a:[['WE_A','WE_A'],['检测工作电极接触样本，读出器采集这一路的电流，并与空白电极的电流对照。','The sensing electrode contacts the sample. The reader measures its current for comparison with the blank.']],
 b:[['WE_B','WE_B'],['空白工作电极与检测电极接触同一份样本。它的电流提供背景参照。','The blank electrode contacts the same saliva. Its current gives a reference for the background response.']],
 re:[['RE','RE'],['参比电极提供稳定的电位基准，读出器据此控制工作电极的电位。','The reference electrode provides the potential against which the reader controls the working electrodes.']],
 ce:[['CE','CE'],['两侧弧形部分属于同一枚对电极。它与工作电极形成电流回路。','Both arcs are part of the counter electrode. It completes the current path with the working electrodes.']],
 film:[['漫反射层','Reflector'],['上方白色材料把入射光散射到多个方向。其中一部分再次穿过唾液，抵达下方的接收器。','The white surface scatters light in many directions. Some passes back through the sample to the detector.']],
 violet:[['405 nm','405 nm'],['紫光从左侧光源出发，穿过透明底膜和唾液层。白色漫反射层将部分光反射到中央的接收器。','Violet light travels from the left LED through the clear film and saliva. Some returns to the central detector after scattering.']],
 red:[['660 nm','660 nm'],['红光从右侧照入同一份样本。光源和接收器之间的遮光板用于减少直射光的干扰。','The right LED sends red light through the same sample. A light shield limits direct light reaching the detector.']],
 chip:[['AS7341','AS7341'],['光学传感器位于两个光源之间，记录穿过样本再反射回来的光强。','The optical sensor between the LEDs records the intensity of light returning through the sample.']],
 usb:[['USB-C','USB-C'],['USB-C 接口把读出器和手机连接起来，传输两路数字信号。','The USB-C connector carries both digitised signals from the reader to the phone.']],
 device:[['读出器','Reader'],['六枚干触点连接电极和电路板。光源与光学传感器装在读出器里，对准试纸的透明窗口。','Six dry contacts connect the strip to the circuit board. The LEDs and detector align with the clear window in the strip.']],
 save:[['保存示例记录','Save example'],['早餐前 · 07:20。手机把两路信号和采样时间放在同一条记录中。这是界面演示，刷新后重置。','Before breakfast · 07:20. Both signals and the collection time share one entry. This demonstration resets when the page reloads.']],
 all:[['两条路径','Both paths']],both:[['双光源','Both LEDs']]
};
const headings={a:['WE_A · 检测工作电极','WE_A · Sensing electrode'],b:['WE_B · 空白工作电极','WE_B · Blank electrode'],re:['RE · 参比电极','RE · Reference electrode'],ce:['CE · 对电极','CE · Counter electrode'],save:['示例记录已保存','Example saved'],chip:['AS7341 · 光学传感器','AS7341 · Optical sensor']};
const coupling=()=>chapter===4&&t<35.16;
const automatic=()=>chapter===4&&t>=37.75&&!choice;
function resetView(){az=0;el=0;zoom=1}
function pause(){playing=false;cancelAnimationFrame(raf);buttons()}
function buttons(){
 $('#glyph').setAttribute('d',playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4v16l13-8z');
 label(play,playing?txt('暂停','Pause'):t>=39?txt('重新播放','Replay'):txt('播放','Play'))
}
function label(b,name){b.setAttribute('aria-label',name);b.title=name}
function button(container,name,fn){const b=document.createElement('button');b.textContent=name;b.onclick=fn;container.appendChild(b);return b}

let currentUI='';
function ui(force=false){
 const id=[chapter,choice,en,automatic(),coupling()].join('|');if(!force&&id===currentUI)return;
 currentUI=id;
 const s=steps[chapter],key=automatic()?'save':choice;
 const line=key&&detail[key][1];
 $('h2').textContent=tr(line?(headings[key]||detail[key][0]):s.title);
 $('p').textContent=tr(line||s.body);
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===chapter));
 if(coupling()){
   $('h2').textContent=txt('插接示意 · 触点端先插入','How the strip fits');
   $('p').textContent=txt('沿侧面的插槽推入金色触点端，吸样口留在外面。实际使用时，先插好试纸，再用采集棒送样。','Slide the gold contacts into the side slot, leaving the inlet exposed. In use, insert the strip before applying saliva.');
 }
 const modes=$('#modes'),focus=document.activeElement?.dataset?.key;
 modes.replaceChildren();pins.replaceChildren();
 for(const k of coupling()?[]:s.options){
  const name=k==='inlet'?txt('再送一滴','Apply a drop'):k==='save'&&key==='save'?txt('重新演示','Start over'):tr(detail[k][0]);
  const b=button(modes,name,()=>select(k));b.dataset.key=k;
  if(!['inlet','insert','save'].includes(k))b.setAttribute('aria-pressed',k===choice||(!choice||!s.options.includes(choice))&&['all','both'].includes(k));
  if(k==='violet'||k==='red')b.style.setProperty('--dot',k==='violet'?'#af87ff':'#ff7073');
  if(k===focus)b.focus({preventScroll:true})
 }
 for(const [k,side] of s.pins){
  const b=button(pins,tr(detail[k][0]),()=>select(k,true));b.dataset.point=k;b.dataset.side=side;b.classList.toggle('under',side===1);b.setAttribute('aria-pressed',key===k);
 }
}
function select(k,pin=false){
 first=false;
 if(k==='insert'){start(32.48);return}
 if(k==='inlet'&&!pin){start(1.28);return}
 if(k==='save'&&(choice==='save'||automatic())){start(0);return}
 // Inspecting a part never seeks the timeline or changes the camera.
 pause();
 choice=k==='both'||k==='all'?'':k;
 render()
}
function setStep(i){first=false;pause();resetView();choice='';t=steps[i].pose;render()}
function showPins(){
 const w=stageEl.clientWidth,h=stageEl.clientHeight;
 const ready=chapter===0?t<6.35:chapter===1?t>=7.74&&t<13.4:chapter===2?t>15.3&&t<20.76:chapter===3?t>24.26&&t<29.9:t>35.18;
 pins.hidden=!ready||dragged;
 if(pins.hidden)return;
 const boxes=[];
 for(const b of pins.children){
  const [x,y]=model.project(b.dataset.point),side=+b.dataset.side;
  b.hidden=false;const half=b.offsetWidth/2,bh=b.offsetHeight;
  const end=side>0&&x>w-176?h-46:h-6;
  const stagger=chapter===2&&w<760&&b.dataset.point==="b";
  const stem=Math.min(stagger?65:w<600?24:46,side>0?end-y-bh:y-bh-5);
  const top=y+stem*side;
  const center=top+bh*side/2;
  b.hidden=stem<9||x-half<2||x+half>w-2||y<0||y>h||boxes.some(q=>Math.abs(q.x-x)<half+q.half+4&&Math.abs(center-q.center)<bh+3);
  if(!b.hidden){boxes.push({x,center,half});b.style.left=x+'px';b.style.top=top+'px';b.style.setProperty('--stem',stem+'px')}
 }
}
function render(){
 chapter=steps.findLastIndex(s=>s.at<=t);
 ui();
 model.draw({t,stage:chapter,choice,az,el,zoom,en,saved:choice==='save'||automatic()});
 showPins();
 range.value=t;range.style.setProperty('--progress',(100*t/39)+'%');
 $('time').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:39';
}
function tick(now){
 if(!playing)return;
 const stop=39;
 t=Math.min(stop,t+Math.max(0,Math.min(.5,(now-prev)*.001)));prev=now;
 render();
 if(t>=stop){pause();return}
 raf=requestAnimationFrame(tick)
}
function start(at,reset=true){
 first=false;pause();if(reset)resetView();choice='';t=at;playing=true;prev=performance.now();buttons();render();raf=requestAnimationFrame(tick)
}
play.onclick=()=>playing?pause():start(t>=39?0:t,t>=39);
$('#restart').onclick=()=>start(0);
range.oninput=()=>{first=false;pause();resetView();choice='';t=+range.value;render()};
steps.slice(1).forEach(s=>{const n=document.createElement('i');n.style.left=(s.at/39*100)+'%';$('#cuts').append(n)});
function language(){
 document.documentElement.lang=en?'en':'zh-CN';document.title=txt('糖序｜一滴唾液的旅程','Glyvia | Follow the sample');
 $('header a').href=en?'../':'../?lang=zh';$('#language').textContent=txt('EN','中文');
 $('nav').replaceChildren();steps.forEach((s,i)=>{
  const b=button($('nav'),tr(s.name),()=>setStep(i));let no=document.createElement('span');no.textContent='0'+(i+1);b.prepend(no);
 });
 for(const [sel,c,e] of [['nav','动画章节','Chapters'],['#home','复位视角','Reset view'],['#wide','切换全屏','Toggle full screen'],['#minus','缩小','Zoom out'],['#plus','放大','Zoom in'],['#restart','从头播放','Restart'],['input','动画进度','Timeline'],['canvas','拖动或用方向键旋转','Drag or use arrow keys to rotate']])label($(sel),txt(c,e));
 buttons();render()
}
function expand(v){
 wide=v;document.body.classList.toggle('big',v);
 if(host)parent.postMessage({theater:v},location.origin)
}
$('#wide').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(wide)return expand(false);
 try{await view.requestFullscreen()}catch{expand(true)}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wide)expand(false);if(e.code==='Space'&&e.target===canvas){e.preventDefault();play.click()}});
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent)return;if(e.data==='exitTour')expand(false);if(e.data==='pauseTour')pause()});
$('#language').onclick=()=>{en=!en;history.replaceState(null,'',en?'?lang=en':'?lang=zh');language()};
if(host)new MutationObserver(()=>{en=host.lang==='en';language()}).observe(host,{attributes:true,attributeFilter:['lang']});
let dragged=false,drag=null,gap=0,pts=new Map();
function inspect(){first=false;pause()}
function size(f){inspect();zoom=Math.max(.67,Math.min(2.75,zoom*f));render()}
$('#minus').onclick=()=>size(.82);$('#plus').onclick=()=>size(1/.82);
$('#home').onclick=()=>{resetView();render()};
function bind(){
 canvas.onpointerdown=e=>{inspect();canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);dragged=false;drag=pts.size===1?[e.clientX,e.clientY,az,el]:null;gap=0};
 canvas.onpointermove=e=>{
  if(!pts.has(e.pointerId))return;
  pts.set(e.pointerId,e);
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(gap)size(d/gap);gap=d;return}
  if(!drag)return;
  const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
  if(Math.hypot(dx,dy)<4&&!dragged)return;
  dragged=true;az=drag[2]-dx*.009;el=Math.max(-2.45,Math.min(1.35,drag[3]+dy*.009));render()
 };
 canvas.onpointercancel=canvas.onpointerup=e=>{pts.delete(e.pointerId);drag=null;dragged=false;showPins()};
 canvas.ondblclick=$('#home').onclick;
 canvas.onwheel=e=>{if(!e.ctrlKey&&!e.shiftKey)return;e.preventDefault();size(Math.exp(-.001*e.deltaY))};
 canvas.onkeydown=e=>{if(e.key==='Home')$('#home').click();if(!e.key.startsWith('Arrow'))return;e.preventDefault();inspect();az+=e.key==='ArrowRight'?-.12:e.key==='ArrowLeft'?.12:0;el+=e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0;render()}
}
function init(){
 bind();language();
 new ResizeObserver(()=>{render()}).observe(stageEl);
 new ResizeObserver(()=>{if(host&&!wide&&!document.fullscreenElement)parent.postMessage({glyviaHeight:Math.ceil($('main').getBoundingClientRect().height)},location.origin)}).observe($('main'));
 new IntersectionObserver(([e])=>{
   if(e.intersectionRatio>.5&&first&&!document.hidden){first=false;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)start(0)}
   if(!e.isIntersecting&&playing)pause()
 },{threshold:[0,.5]}).observe(stageEl);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()})
}
try{model=window.buildStrip(canvas);if(model)init()}catch(err){console.warn(err);model=null}
if(!model){let fresh=canvas.cloneNode();canvas.replaceWith(fresh);canvas=fresh;const s=document.createElement('script');s.src='fallback.js?v=morning2';s.onload=()=>{model=window.planarStrip(canvas);init()};document.body.appendChild(s)}
})();
