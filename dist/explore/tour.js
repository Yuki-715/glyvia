'use strict';
const $=s=>document.querySelector(s),M=window.model;
let en=document.documentElement.lang==='en',host;
try{if(parent!==window)host=parent.document.documentElement}catch{}
if(host)en=host.lang==='en';else en=!location.search.includes('lang=zh');
const L=(zh,eng)=>en?eng:zh;
let turn=0, tilt=0, zoomScale=1, moved=false;
function resetView(){turn=0;tilt=0;zoomScale=1}
window.inspectCamera=(cam,distance,frame)=>{
 if (!turn && !tilt && zoomScale===1) return;
 const aim=cam.position.clone();
 const fwd=cam.getWorldDirection(aim.clone());
 aim.addScaledVector(fwd,distance);
 const off=cam.position.clone().sub(aim);
 const up=cam.up.clone().normalize();
 const right=fwd.clone().cross(up).normalize();
 off.applyAxisAngle(right,tilt).applyAxisAngle(up,turn);
 cam.position.copy(aim).addScaledVector(off,1/zoomScale);
 cam.lookAt(aim);cam.updateMatrixWorld();
};
function review(){pause();M.renderAt(t);markers()}
function scaleView(delta){zoomScale=Math.max(.58,Math.min(3.7,zoomScale*delta));review()}
const surface=$('#gl');
let press=null;
surface.onpointerdown=e=>{
 moved=false;surface.setPointerCapture(e.pointerId);press=[e.clientX,e.clientY,turn,tilt]
};
surface.onpointermove=e=>{
 if(!press)return;
 const dx=e.clientX-press[0],dy=e.clientY-press[1];
 if(Math.hypot(dx,dy)<4&&!moved)return;
 moved=true;turn=press[2]-dx*.01;tilt=Math.max(-.98,Math.min(.98,press[3]-dy*.008));review();
};
surface.onpointerup=surface.onpointercancel=()=>press=null;
$('#less').onclick=()=>scaleView(.8);$('#more').onclick=()=>scaleView(1.25);
surface.ondblclick=$('#home').onclick=()=>{resetView();review()};
surface.addEventListener('wheel',e=>{if (!e.ctrlKey&&!e.shiftKey)return;e.preventDefault();scaleView(Math.exp(-e.deltaY*.002))},{passive:false});

const steps=[
[0,4.65,'结构','Design','传感器由哪些部分组成？','Inside the sensor','薄膜上排列着栅极、源极和漏极。点选发光标记，查看每个部件的作用。','Explore the gate, source and drain on the flexible film. Select a glowing marker to inspect a part.','gate channel chip source drain base'],
[7,9.55,'采样','Sample','唾液接触传感器','Saliva reaches the sensor','这里放大了唾液接触传感器的过程。唾液沿感测面铺开，把葡萄糖带到栅极。','This close-up shows saliva spreading over the sensing surface and carrying glucose to the gate.','sensor tongue water'],
[14,16.25,'识别','Detect','酶识别葡萄糖','Recognising glucose','葡萄糖扩散到栅极附近，葡萄糖氧化酶催化反应，引起栅极界面的电势变化。','Glucose diffuses to the gate. Glucose oxidase catalyses a reaction that changes the potential at the gate interface.','enzyme glucose gate'],
[19,22.1,'转换','Convert','化学变化如何变成电流信号？','From chemistry to current','栅极电势的变化使离子在电解质与有机沟道之间重新分布，改变源极与漏极之间的电流。','A change in gate potential redistributes ions between the electrolyte and the organic channel, changing the source–drain current.','channel ions drain'],
[29.9,35.7,'读数','Readout','记录唾液葡萄糖信号','Recording the signal','读出电路处理电流信号，手机端展示带时间戳的变化趋势。画面中的数值仅作界面示例。','The circuit processes the current signal. The phone shows a time-stamped trend with illustrative values.','chip phone sensor']];
const parts={
base:['柔性基底','Flexible film','这层薄膜支撑电极和走线，让传感器能贴合弯曲的表面。','The film supports the electrodes and traces while allowing the sensor to flex.'],
gate:['栅极','Gate','栅极表面的酶促反应改变界面电势，进而调节有机沟道的导电性。','The enzyme reaction changes the potential at the gate interface, which modulates channel conductivity.'],
channel:['有机沟道','Organic channel','源极和漏极之间的 PEDOT:PSS 薄膜会随离子进入或离开而改变导电性。','Ions move into or out of the PEDOT:PSS film between the source and drain, changing its conductivity.'],
source:['源极','Source','源极是沟道一端的金属接触点，和漏极一起构成测量电流的通路。','This metal contact forms one end of the current path through the channel.'],
drain:['漏极','Drain','读出电路测量漏极电流的变化，从而追踪沟道导电性的变化。','Changes in drain current tell the circuit how the conductivity of the channel has changed.'],
chip:['读出电路','Readout circuit','电路采集微小的电流变化，经过滤波和校准后，将信号传给读数端。','The circuit collects small current changes, filters and calibrates the signal, then sends it to the reader.'],
sensor:['感测面','Sensor','柔性传感器的感测面接触唾液，栅极上的酶与唾液中的葡萄糖发生作用。','Saliva wets the flexible sensor, bringing glucose to the enzyme on its gate.'],
tongue:['口内示意','Oral cavity','动画用舌下的唾液展示芯片如何接触样本。这是我们早期研究的口内采样方式。','The animation uses the area under the tongue to illustrate contact with saliva. This was our early approach to sampling.'],
water:['唾液薄膜','Saliva film','唾液把葡萄糖带到感测层，其中的离子也参与栅极与沟道之间的信号传递。','Saliva carries glucose to the sensing layer. Its ions also help couple the gate to the channel.'],
enzyme:['葡萄糖氧化酶','Glucose oxidase','固定在栅极上的酶催化葡萄糖氧化，使传感器能选择性地响应葡萄糖。','This enzyme on the gate catalyses glucose oxidation, helping the sensor respond selectively to glucose.'],
glucose:['葡萄糖','Glucose','这是唾液中待检测的分子。它扩散到酶的活性位点，参与氧化反应。','This is the molecule being sensed in saliva. It diffuses to the enzyme’s active site and undergoes oxidation.'],
ions:['离子','Ions','离子移动改变有机沟道内可移动电荷的数量，进而改变电流。','Ion movement changes the number of mobile charge carriers in the channel and therefore the current.'],
phone:['手机读数端','Mobile reader','手机界面展示信号随时间的变化。示例数字不用于判断血糖或调整治疗。','The display illustrates a trend over time. Its sample numbers are unsuitable for blood glucose or treatment decisions.']};
let t=4.65,i=0,selected='',playing=false,last=0,raf,langFlag=en;
const slider=$('input'),play=$('#play'),stage=$('#stage'),dots=$('#dots');
const stamp=x=>String(Math.floor(x)).padStart(2,'0');
function btn(parent,label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b}
function text(){
let s=steps[i],p=parts[selected];
$('h3').textContent=p?p[+en]:s[4+Number(en)];
$('article p').textContent=p?p[2+Number(en)]:s[6+Number(en)];
$('article').classList.toggle('open',!!p);$('#close').hidden=!p;
for(const b of document.querySelectorAll('[data-part]')){
b.classList.toggle('active',b.dataset.part===selected);b.setAttribute('aria-pressed',b.dataset.part===selected)}
}
function chapter(){
let s=steps[i];
$('nav').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',i===j));
$('#parts').replaceChildren();
for(const k of s[8].split(' ')){
let b=btn($('#parts'),parts[k][+en],()=>inspect(k,true));b.className='tag';b.dataset.part=k}
text();
}
function inspect(k,focus=false){
pause();
if(focus&&M){resetView();let target=({water:11.48,ions:21.5,drain:22.1,chip:i===4?31:4.65,gate:i===2?17.9:4.65})[k]??steps[i][1];seek(target)}
selected=k;text();markers()
}
function markers(){
dots.replaceChildren();if(playing)return;
let occupied=[];
for(const k of [...new Set([selected,...steps[i][8].split(' ')])]){
if(!k||k==='water'&&t<9.7||k==='glucose'&&t>18.2)continue;
let xy=M?M.point(k,t):fallback.coords[i][k];
if(!xy)continue;let [x,y]=xy;
if(x<.045||x>.955||y<.075||y>.925||occupied.some(([u,v])=>Math.hypot((x-u)*stage.clientWidth,(y-v)*stage.clientHeight)<33))continue;
occupied.push(xy);
let b=btn(dots,'',()=>inspect(k));b.dataset.part=k;b.className='dot'+(selected===k?' active':'');b.classList.toggle('left',x<.25);b.classList.toggle('right',x>.75);b.classList.toggle('low',y<.27);b.style.left=x*100+'%';b.style.top=y*100+'%';b.title=parts[k][+en];b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',k===selected)
}}
function seek(x){
t=Math.min(39.5,Math.max(0,x));let j=steps.findLastIndex(s=>t>=s[0]);
let reset=!!selected;selected='';
if(i!==j){i=j;chapter()}else if(reset)text();
if(M)M.renderAt(t);else $('#still').src=fallback.images[i];
slider.value=t;$('time').textContent='0:'+stamp(t)+' / 0:39.5';markers()
}
function controls(){
play.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3l15 9-15 9z')+'"/></svg>';
play.title=playing?L('暂停','Pause'):L('播放','Play');play.setAttribute('aria-label',play.title)}
function pause(){playing=false;cancelAnimationFrame(raf);controls()}
function loop(now){
if(!playing)return;
seek(t+Math.min(.25,(now-last)/1000));last=now;
if(t>=39.5){pause();markers()}else raf=requestAnimationFrame(loop)}
play.onclick=()=>{if(playing){pause();markers();return}
resetView();if(t>=39.5||t===4.65)seek(0);
selected='';text();playing=true;controls();dots.replaceChildren();last=performance.now();raf=requestAnimationFrame(loop)};
$('#restart').onclick=()=>{pause();resetView();seek(0)};
slider.oninput=()=>{pause();resetView();seek(+slider.value)};
$('#close').onclick=()=>{selected='';text();markers()};
$('#gl').onclick=e=>{if(moved||!M)return;let box=stage.getBoundingClientRect(),key=M.pick((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height);
if(key&&parts[key])inspect(i===1&&!['tongue','water'].includes(key)?'sensor':key);
else {pause();selected='';text();markers()}};
function language(){
$('#orbit').hidden=!M;
for (const [id,zh,label] of [['less','缩小','Zoom out'],['more','放大','Zoom in'],['home','恢复视角','Reset view']]) {
 const el=$('#'+id);el.title=L(zh,label);el.setAttribute('aria-label',el.title);
}
if(!host) document.body.classList.add('standalone');

document.documentElement.lang=en?'en':'zh-CN';$('#lang').textContent=en?'中文':'EN';
$('h2').textContent=L('早期原型 · 口内传感器','Early prototype · Oral sensor');
$('#hint').textContent=M?L('拖动旋转，点选部件查看原理。','Drag to rotate. Select a part to inspect it.'):L('分步图解 · 点选部件查看说明','Still view · Select a part to learn more.');
$('#note').textContent=L('','');
$('nav').replaceChildren();steps.forEach((s,j)=>{
let b=btn($('nav'),s[2+Number(en)],()=>{pause();resetView();seek(s[1])});
let num=document.createElement('span');num.className='num';num.textContent='0'+(j+1);b.prepend(num)});
$('#restart').title=L('回到开头','Return to start');$('#restart').setAttribute('aria-label',$('#restart').title);
slider.setAttribute('aria-label',L('演示进度','Timeline'));$('#close').setAttribute('aria-label',L('关闭说明','Close detail'));
chapter();controls();markers()
}
$('#lang').onclick=()=>{if(host){let b=host.querySelector('[data-language="'+(en?'zh-CN':'en')+'"]');if(b){b.click();return}}
en=!en;language()};
if(host)new MutationObserver(()=>{en=host.lang==='en';language()}).observe(host,{attributes:true,attributeFilter:['lang']});
function start(){
if(!M){$('.bar').hidden=true;$('.bar').style.display='none';$('#gl').hidden=true;$('#still').hidden=false}
language();seek(t);
new ResizeObserver(()=>{M?.resize();M?.renderAt(t);markers()}).observe(stage);
new ResizeObserver(()=>{if(host)parent.postMessage({glyviaHeight:Math.ceil($('main').getBoundingClientRect().height)},location.origin)}).observe($('main'));
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();markers()}});
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&playing){pause();markers()}}).observe(stage)
}
if(M)start();else{let script=document.createElement('script');script.src='fallback.js?v=orbit3';script.onload=start;document.body.append(script)}
