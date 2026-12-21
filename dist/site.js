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
  const sections = [...document.querySelectorAll('main > section, #explore, #app, #alternatives, #validation, .plan, .questions')];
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
      const section = sections.filter(item => item.getBoundingClientRect().top <= readingLine).pop() || sections[0];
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
// Keep the original product renders intact. Only the viewport changes.
const app = document.getElementById('app');
const zoom = document.querySelector('#zoom');
const viewButtons = [...app.querySelectorAll('[data-view]')];
const zoomButtons = [...zoom.querySelectorAll('[data-switch]')];
const notes = [...app.querySelectorAll('.insight p')];
let activeView = 0;
function selectView(index) {
  activeView = index;
  app.dataset.page = String(index);
  [viewButtons,zoomButtons].forEach(group => group.forEach((button,i) => {
    button.setAttribute('aria-pressed', String(i === index));
  }));
  notes.forEach((note,i) => { note.hidden = i !== index; });
}
function openPreview(index) {
  selectView(index);
  zoom.showModal();
}
viewButtons.forEach((button,i) => button.addEventListener('click', () => selectView(i)));
zoomButtons.forEach((button,i) => button.addEventListener('click', () => selectView(i)));
app.querySelectorAll('[data-screen]').forEach((button,i) => button.addEventListener('click', () => openPreview(i)));
app.querySelector('.enlarge').addEventListener('click', () => openPreview(activeView));
zoom.querySelector('.close').addEventListener('click', () => zoom.close());
zoom.addEventListener('click', e => { if (e.target === zoom) zoom.close(); });
zoom.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    selectView(1 - activeView);
    zoomButtons[activeView].focus();
  }
});
selectView(0);
const peek = document.querySelector('.peek');
const detail = document.getElementById('pen-detail');
function setDetail(open) {
  peek.setAttribute('aria-expanded', String(open));
  detail.hidden = !open;
}
peek.addEventListener('click', () => setDetail(detail.hidden));
document.addEventListener('click', event => {
  if (!detail.hidden && !event.target.closest('.photo')) setDetail(false);
});
document.addEventListener('keydown', event => {
  if (!detail.hidden && event.key === 'Escape') {
    setDetail(false);
    peek.focus();
  }
});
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
const aliases = { '#solution': '#product' };
if (Object.hasOwn(aliases, location.hash)) location.replace(aliases[location.hash]);

// A sampling schedule, deliberately without simulated glucose concentrations.
function setupComparison() {
  const area = document.querySelector('.comparison');
  const buttons = [...area.querySelectorAll('[data-time]')];
  function refresh() {
    const chosen = buttons.filter(b => b.getAttribute('aria-pressed') === 'true');
    const times = [0, ...chosen.map(b => Number(b.dataset.time)), 120];
    area.querySelectorAll('[data-count]').forEach(n => n.textContent = times.length);
    area.querySelectorAll('[data-point]').forEach(n => {
      n.classList.toggle('on', times.includes(Number(n.dataset.point)));
    });
    area.querySelector('#gap').textContent = Math.max(...times.slice(1).map((end,i) => end - times[i]));
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    refresh();
  }));
  refresh();
}
setupComparison();
