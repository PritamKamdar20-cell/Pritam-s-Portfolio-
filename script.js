/* PRITAM'S PORTFOLIO — lightweight UI interactions */
(() => {
  'use strict';

  const body = document.body;
  const header = document.querySelector('header');
  const nav = header?.querySelector('nav');
  if (!header) return;

  body.classList.add('js-enhanced');

  // Small inline SVG icons keep the page independent of icon libraries.
  const icon = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.7 8.7 0 1 0 20.9 13Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 6-6 6 6"/></svg>'
  };

  // Three-state theme: system (default), light, or dark.
  const themeButton = document.createElement('button');
  themeButton.type = 'button';
  themeButton.className = 'icon-button theme-toggle';
  themeButton.setAttribute('aria-label', 'Theme preference: system');
  themeButton.title = 'Theme: System (tap to choose Light)';

  const themeMedia = window.matchMedia('(prefers-color-scheme: light)');
  let themePreference = 'system';
  try {
    const saved = localStorage.getItem('pritam-portfolio-theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      themePreference = saved;
    }
  } catch (_) { /* Fall back to the operating-system preference. */ }

  const resolvedTheme = () => themePreference === 'system'
    ? (themeMedia.matches ? 'light' : 'dark')
    : themePreference;

  const paintTheme = () => {
    const resolved = resolvedTheme();
    body.classList.toggle('light-theme', resolved === 'light');
    body.dataset.theme = resolved;
    document.documentElement.removeAttribute('data-initial-theme');
    const next = themePreference === 'system' ? 'light' :
      themePreference === 'light' ? 'dark' : 'system';
    themeButton.innerHTML = resolved === 'light' ? icon.moon : icon.sun;
    themeButton.setAttribute('aria-label', `Theme preference: ${themePreference}`);
    themeButton.title = `Theme: ${themePreference[0].toUpperCase() + themePreference.slice(1)} (tap for ${next})`;
  };

  paintTheme();
  themeButton.addEventListener('click', () => {
    themePreference = themePreference === 'system' ? 'light' :
      themePreference === 'light' ? 'dark' : 'system';
    try { localStorage.setItem('pritam-portfolio-theme', themePreference); } catch (_) {}
    paintTheme();
  });

  // Keep System mode synchronized when Android/desktop appearance changes.
  const onSystemThemeChange = () => {
    if (themePreference === 'system') paintTheme();
  };
  if (themeMedia.addEventListener) themeMedia.addEventListener('change', onSystemThemeChange);
  else if (themeMedia.addListener) themeMedia.addListener(onSystemThemeChange);

  const actions = document.createElement('div');
  actions.className = 'header-actions';
  actions.append(themeButton);

  if (nav) {
    const menuButton = document.createElement('button');
    menuButton.type = 'button';
    menuButton.className = 'icon-button menu-toggle';
    menuButton.innerHTML = icon.menu;
    menuButton.setAttribute('aria-label', 'Open navigation menu');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-controls', 'site-navigation');
    nav.id = 'site-navigation';

    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('nav-open');
      menuButton.innerHTML = open ? icon.close : icon.menu;
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        nav.classList.remove('nav-open');
        menuButton.innerHTML = icon.menu;
        menuButton.setAttribute('aria-expanded', 'false');
      }
    });
    actions.append(menuButton);

    // Highlight the link for the current page or section.
    const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    nav.querySelectorAll('a').forEach((link) => {
      const href = link.getAttribute('href') || '';
      const targetFile = href.split('#')[0].split('/').pop().toLowerCase();
      const isHome = (currentFile === '' || currentFile === 'index.html') && (href === '/' || href === 'index.html' || href === '#home');
      if ((targetFile && targetFile === currentFile) || isHome) link.classList.add('active');
    });
  }
  header.append(actions);

  // Reading progress indicator.
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  body.append(progress);

  // Back-to-top control appears after scrolling.
  const topButton = document.createElement('button');
  topButton.type = 'button';
  topButton.className = 'back-to-top';
  topButton.innerHTML = icon.up;
  topButton.setAttribute('aria-label', 'Back to top');
  topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  body.append(topButton);

  let ticking = false;
  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    topButton.classList.toggle('visible', window.scrollY > 420);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  updateScrollUI();

  // Reveal sections as they enter the viewport; content stays visible without JS.
  const sections = document.querySelectorAll('main section');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });

    sections.forEach((section) => {
      if (section.id !== 'home') {
        section.classList.add('reveal-ready');
        observer.observe(section);
      }
    });
  }
})();
