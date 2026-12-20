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
  const attributes = ['aria-label', 'alt', 'content', 'title'].flatMap((attribute) => {
    const key = attribute === 'aria-label' ? 'data-zh-label' : `data-zh-${attribute}`;
    return [...document.querySelectorAll(`[${key}]`)].map((element) => ({
      element, attribute, original: element.getAttribute(attribute), translation: element.getAttribute(key),
    }));
  });
  const sections = [...document.querySelectorAll('main > section, #explore, #app')];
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
    showMoment(selectedMoment);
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
      const section = sections.filter(item => item.getBoundingClientRect().top <= readingLine).pop() || sections[0];
      const previousTop = section?.getBoundingClientRect().top;
      renderLanguage(language);

      const url = new URL(window.location.href);
      if (language === 'zh-CN') url.searchParams.set('lang', 'zh');
      else url.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', url);
      if (section) window.scrollBy(0, section.getBoundingClientRect().top - previousTop);
    });
  }

  renderLanguage(languageFromUrl());
  window.addEventListener('popstate', () => renderLanguage(languageFromUrl()));
  group.hidden = false;
}
// The three selectable points belong to one illustrative session.
const moments = [...document.querySelectorAll('.moments button')];
const samples = [
  { x: 10, y: 94, value: '112.4' },
  { x: 117, y: 29, value: '130.5' },
  { x: 250, y: 66, value: '120.2' },
];
let selectedMoment = 2;
function showMoment(index) {
  selectedMoment = index;
  const {x, y, value} = samples[index];
  const point = document.getElementById('cursor');
  point.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
  point.querySelector('path').setAttribute('d', 'M0 0V' + (122 - y));
  document.querySelector('.reading span').textContent = value;
  document.querySelector('.moment time').textContent = moments[index].querySelector('time').textContent;
  document.querySelector('.moment span').textContent = moments[index].querySelector('span').textContent;
  moments.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
}
moments.forEach((button,i) => button.addEventListener('click', () => showMoment(i)));

const frame = document.querySelector('#explore iframe');
window.addEventListener('message', event => {
  const height = event.data?.glyviaHeight;
  if (event.source === frame.contentWindow && event.origin === location.origin && Number.isFinite(height)) {
    frame.style.height = Math.max(300, Math.min(1500, height)) + 'px';
  }
});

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
const aliases = { '#solution': '#product', '#validation': '#science', '#alternatives': '#problem' };
if (Object.hasOwn(aliases, location.hash)) location.replace(aliases[location.hash]);
