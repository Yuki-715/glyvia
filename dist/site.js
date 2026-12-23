function setupMobileMenu() {
  const toggle = document.querySelector('[data-menu-toggle], .menu-toggle');
  const nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  function setOpen(isOpen) {
    document.body.classList.toggle('menu-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  }

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a[href]')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  document.body.classList.add('menu-ready');
  toggle.hidden = false;
}

// English is the source text in the HTML; Chinese lives in data-zh attributes.
function setupLanguageSwitcher() {
  const group = document.querySelector('.language');
  if (!group) return;

  const buttons = [...group.querySelectorAll('[data-language]')];
  const text = [...document.querySelectorAll('[data-zh]')].map((element) => ({
    element, original: element.textContent, translation: element.dataset.zh,
  }));
  const attributes = ['aria-label', 'alt', 'content', 'title', 'src'].flatMap((attribute) => {
    const key = attribute === 'aria-label' ? 'data-zh-label' : `data-zh-${attribute}`;
    return [...document.querySelectorAll(`[${key}]`)].map((element) => ({
      element, attribute, original: element.getAttribute(attribute), translation: element.getAttribute(key),
    }));
  });
  const sections = [...document.querySelectorAll('main > section, .gallery, #explore, #app, #alternatives, #validation, .plan, .questions, .passages>div, .purpose, .belief, #people, #impact')];
  const header = document.querySelector('.site-header');
  let current = 'en';

  function languageFromUrl() {
    return new URLSearchParams(window.location.search).get('lang') === 'zh' ? 'zh-CN' : 'en';
  }

  function renderLanguage(language) {
    if (current === language) return;
    current = language;
    const chinese = language === 'zh-CN';
    document.documentElement.lang = language;
    for (const entry of text) entry.element.textContent = chinese ? entry.translation : entry.original;
    for (const entry of attributes) {
      entry.element.setAttribute(entry.attribute, chinese ? entry.translation : entry.original);
    }

    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const language = button.dataset.language;
      if (current === language) return;

      // Keep the section the reader is looking at in place when text length changes.
      const readingLine = header.getBoundingClientRect().bottom + 24;
      const section = sections.filter(item => item.getClientRects().length && item.getBoundingClientRect().top <= readingLine).pop() || sections[0];
      const previousTop = section?.getBoundingClientRect().top;
      renderLanguage(language);

      const url = new URL(window.location.href);
      if (language === 'zh-CN') url.searchParams.set('lang', 'zh');
      else url.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', url);
      if (section) window.scrollBy({top:section.getBoundingClientRect().top - previousTop,behavior:'instant'});
    });
  }

  renderLanguage(languageFromUrl());
  window.addEventListener('popstate', () => renderLanguage(languageFromUrl()));
  group.hidden = false;
}
function setupNavHighlight() {
  const links = [...document.querySelectorAll('#site-nav a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let current;
  function update() {
    const index = innerHeight + scrollY >= document.documentElement.scrollHeight - 2 ?
      sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .36);
    if (index === current) return;
    current = index;
    links.forEach((link,i) => {
      link.classList.toggle('active', i === index);
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', update);
  new ResizeObserver(update).observe(document.body);
  update();
}

setupMobileMenu();
setupLanguageSwitcher();
setupNavHighlight();

// Keep existing links to the demo and research working.
const aliases = { '#solution': '#product' };
if (Object.hasOwn(aliases, location.hash)) location.replace(aliases[location.hash]);

const all = selector => [...document.querySelectorAll(selector)];
const one = selector => document.querySelector(selector);
function choose(buttons, panels, index) {
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  panels.forEach((panel,i) => panel.hidden = i !== index);
}
all('.step').forEach((btn,i) => btn.onclick = () => choose(all('.step'),all('.screen'),i));
all('.tabs button').forEach((btn,i) => btn.onclick = () => {
  choose(all('.tabs button'),all('.plate'),i);
  all('.gallery article').forEach((el,j) => el.hidden = i !== j);
});
const tour = one('.tour');
const parts = all('.pin');
const play = one('.play');
let current = 0, timer;
function showPart(n) {
  current = (n + parts.length) % parts.length;
  tour.dataset.stage = current;
  choose(parts, all('.stage article'),current);
}
function setPlaying(playing) {
  clearInterval(timer);
  timer = null;
  one('.play i').textContent = playing ? 'Ⅱ' : '▶';
  all('.play span').forEach((el,i) => el.hidden = i !== Number(playing));
  if (playing) {
    timer = setInterval(() => {
      if (current === parts.length-1) setPlaying(false);
      else showPart(current + 1);
    },8000);
  }
  tour.classList.toggle('stopped',!playing);
}
function selectPart(n) { setPlaying(false); tour.classList.remove("stopped"); showPart(n); }
parts.forEach((btn,i) => btn.onclick = () => selectPart(i));
one('.prev').onclick = () => selectPart(current - 1);
one('.next').onclick = () => selectPart(current + 1);
play.onclick = () => {
  if (!timer && current === 3) showPart(0);
  setPlaying(!timer);
};
showPart(0);

document.addEventListener('visibilitychange',() => { if (document.hidden && timer) setPlaying(false); });
new IntersectionObserver(([entry])=>{
  if (!entry.isIntersecting && timer && location.hash!=='#explore') setPlaying(false);
}).observe(tour);
const modal = one('#zoom'), canvas = one('#zoom figure'), photo = one('#zoom img');
function resizeImage(large) {
  canvas.classList.toggle('large',large);
  all('.scale').forEach((el,i) => el.hidden = i !== Number(large));
  canvas.scrollLeft = (canvas.scrollWidth-canvas.clientWidth)/2;
  canvas.scrollTop = (canvas.scrollHeight-canvas.clientHeight)/2;
}
all('.magnify').forEach(btn => btn.onclick = () => {
  const source = btn.parentNode.parentNode.classList.contains('hero-image') ? one('.hero-image img') : btn.parentNode.querySelector('img');
  photo.classList.toggle('silhouette',btn.dataset.photo==='board');
  photo.classList.toggle('lines',btn.dataset.photo==='layout');
  const anatomy=btn.dataset.photo==='strip' && document.documentElement.lang==='en';
  canvas.querySelector('.english-plate')?.remove();
  photo.hidden=anatomy;
  if (anatomy) canvas.append(one('.anatomy .english-plate').cloneNode(true));
  photo.src = source.src;
  photo.alt = source.alt;
  modal.showModal();
  resizeImage(false);
});
all('.scale').forEach((btn,i) => btn.onclick = () => {
  resizeImage(i===0);
  all('.scale')[1-i].focus();
});
one('.close').onclick = () => modal.close();
modal.onclick = event => {if (event.target===modal) modal.close();};


const stripTour=one('#original iframe');
window.addEventListener('message',event=>{
  if(event.origin===location.origin&&event.source===stripTour.contentWindow&&Number.isFinite(event.data?.glyviaHeight))
    stripTour.style.height=Math.min(1600,Math.max(340,event.data.glyviaHeight+2))+'px';
});
one('.expand').onclick=()=>{
 const expanded=one('#viewer').classList.toggle('expanded');
 document.body.classList.toggle('immersive',expanded);
 one('.expand').textContent=expanded?'×':'⛶';
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('immersive'))one('.expand').click()});

window.addEventListener('message',event=>{
 if(event.source!==stripTour.contentWindow||event.origin!==location.origin||typeof event.data?.theater!=='boolean')return;
 document.body.classList.toggle('wideTour',event.data.theater)
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('wideTour'))stripTour.contentWindow.postMessage('exitTour',location.origin)
});

// Two ways to inspect the same strip. Retain each view when switching.
const modes=all('.modes button');
function changeMode(i){
  choose(modes,[one('#motion'),one('#flow')],i);
  if(i===1)stripTour.contentWindow.postMessage('pauseTour',location.origin);
  else setPlaying(false);
}
modes.forEach((button,i)=>button.addEventListener('click',()=>changeMode(i)));
function route(){
  if(location.hash==='#flow'||location.hash==='#pathways'){
    changeMode(1);one('#original').scrollIntoView({block:'start'});
  }else if(location.hash==='#original'||location.hash==='#motion')changeMode(0);
}
window.addEventListener('hashchange',route);
all('a[href="#original"]').forEach(a=>a.addEventListener('click',()=>changeMode(0)));
route();

const morning=one('.morning'),scene=one('.landscape'),ticks=all('.days i'),count=one('.counter b');
let framePending=false,day=1;
function updateMorning(){
  framePending=false;
  const rect=morning.getBoundingClientRect(),picture=scene.getBoundingClientRect();
  if(rect.bottom<0||rect.top>innerHeight)return;
  const top=parseFloat(getComputedStyle(scene).top)||0;
  const finalPassage=one('.passages>div:last-child').getBoundingClientRect();
  // Finish the count as the final paragraph comes into reading position.
  const travel=Math.max(1,Math.min(rect.height-picture.height,
    finalPassage.top-rect.top-(innerWidth<=760?picture.height+65:0))); 
  const fraction=Math.min(1,Math.max(0,(top-rect.top)/travel));
  const next=1+Math.round(99*fraction);
  if(next===day)return;
  for(let i=Math.min(day,next);i<Math.max(day,next);i++)ticks[i].classList.toggle('lit',i<next);
  day=next;count.textContent=day;
  scene.style.setProperty('--east',(-40+48*fraction)+'px');
  scene.style.setProperty('--rise',(116-156*fraction)+'px');
}
function scheduleMorning(){
  if(!framePending){framePending=true;requestAnimationFrame(updateMorning)}
}
window.addEventListener('scroll',scheduleMorning,{passive:true});
window.addEventListener('resize',scheduleMorning);
new ResizeObserver(scheduleMorning).observe(morning);
const enter=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    const el=entry.target;enter.unobserve(el);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate([{opacity:.45,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:620,easing:'ease-out'});
  }
},{threshold:.14});
all('.passages>div,.purpose>div,.meaning>div,.goals a').forEach(el=>enter.observe(el));
