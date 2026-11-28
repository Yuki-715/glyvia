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
  const attributes = ['aria-label', 'alt', 'content'].flatMap((attribute) => {
    const key = attribute === 'aria-label' ? 'data-zh-label' : `data-zh-${attribute}`;
    return [...document.querySelectorAll(`[${key}]`)].map((element) => ({
      element, attribute, original: element.getAttribute(attribute), translation: element.getAttribute(key),
    }));
  });
  const sections = [...document.querySelectorAll('main > section')];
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
      const section = sections.find((item) => item.getBoundingClientRect().bottom > readingLine);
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
function setupNavHighlight() {
  const links = [...document.querySelectorAll('#site-nav a[href^="#"]')];
  const targets = links.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if (!('IntersectionObserver' in window) || targets.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
      }
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  for (const target of targets) observer.observe(target);
}

// Marks today's date on the research-plan chart while the plan is running.
function setupGanttToday() {
  const gantt = document.querySelector('.gantt[data-start]');
  const marker = gantt?.querySelector('.g-today');
  if (!marker) return;

  const start = new Date(`${gantt.dataset.start}T00:00:00`);
  const days = Number(gantt.dataset.weeks) * 7;
  const elapsed = (Date.now() - start.getTime()) / 86400000;
  if (Number.isNaN(elapsed) || elapsed < 0 || elapsed > days) return;

  marker.style.setProperty('--p', (elapsed / days).toFixed(4));
  marker.hidden = false;
}

setupMobileMenu();
setupLanguageSwitcher();
setupNavHighlight();
setupGanttToday();
// First-year revenue scenario: readers ($49) + monthly plans ($19.90 x paid months).
function setupScenario() {
  const homes = document.getElementById('sim-homes');
  const months = document.getElementById('sim-months');
  if (!homes || !months) return;

  const READER = 49;
  const PLAN = 19.9;
  const money = (n) => (n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : `$${(n / 1e3).toFixed(1)}K`);
  const $ = (id) => document.getElementById(id);

  function update() {
    const h = Number(homes.value);
    const m = Number(months.value);
    const readers = h * READER;
    const plans = h * m * PLAN;
    const total = readers + plans;

    $('sim-homes-out').textContent = h.toLocaleString('en-US');
    $('sim-months-out').textContent = String(m);
    $('sim-total').textContent = money(total);
    $('sim-readers').textContent = money(readers);
    $('sim-plans').textContent = money(plans);
    $('sim-bar-readers').style.width = `${(readers / total) * 100}%`;
    $('sim-bar-plans').style.width = `${(plans / total) * 100}%`;
    for (const slider of [homes, months]) {
      const p = (slider.value - slider.min) / (slider.max - slider.min);
      slider.style.setProperty('--fill', `${(p * 100).toFixed(1)}%`);
    }
  }

  homes.addEventListener('input', update);
  months.addEventListener('input', update);
  update();
}

// Content eases in as it scrolls into view. Skipped when the reader prefers reduced motion.
function setupReveal() {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const items = [...document.querySelectorAll('main .section > *, .hero-copy, .hero-figure')];
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  document.documentElement.classList.add('js-reveal');
  for (const item of items) {
    item.classList.add('reveal');
    observer.observe(item);
  }
}

setupScenario();
setupReveal();
