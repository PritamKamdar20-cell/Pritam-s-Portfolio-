/* PRITAM'S PORTFOLIO — UI INTERACTIONS
   Complete replacement for script.js.
   Includes theme toggle, mobile navigation, scroll progress,
   back-to-top, section reveal and full-size illustration preview. */
(() => {
  'use strict';

  const body = document.body;
  const header = document.querySelector('header');
  const nav = header?.querySelector('nav');
  if (!header) return;

  body.classList.add('js-enhanced');

  const icon = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.7 8.7 0 1 0 20.9 13Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 6-6 6 6"/></svg>'
  };

  /* Theme preference: System -> Light -> Dark -> System */
  const themeButton = document.createElement('button');
  themeButton.type = 'button';
  themeButton.className = 'icon-button theme-toggle';
  themeButton.setAttribute('aria-label', 'Theme preference: system');
  themeButton.title = 'Theme: System';

  const themeMedia = window.matchMedia('(prefers-color-scheme: light)');
  let themePreference = 'system';

  try {
    const saved = localStorage.getItem('pritam-portfolio-theme');
    if (['light', 'dark', 'system'].includes(saved)) themePreference = saved;
  } catch (_) {
    // Use system appearance if local storage is unavailable.
  }

  const resolvedTheme = () => {
    if (themePreference === 'system') return themeMedia.matches ? 'light' : 'dark';
    return themePreference;
  };

  const paintTheme = () => {
    const resolved = resolvedTheme();
    body.classList.toggle('light-theme', resolved === 'light');
    body.dataset.theme = resolved;
    document.documentElement.removeAttribute('data-initial-theme');

    const next = themePreference === 'system'
      ? 'light'
      : themePreference === 'light' ? 'dark' : 'system';

    themeButton.innerHTML = resolved === 'light' ? icon.moon : icon.sun;
    themeButton.setAttribute('aria-label', `Theme preference: ${themePreference}`);
    themeButton.title = `Theme: ${themePreference[0].toUpperCase() + themePreference.slice(1)} (tap for ${next})`;
  };

  paintTheme();

  themeButton.addEventListener('click', () => {
    themePreference = themePreference === 'system'
      ? 'light'
      : themePreference === 'light' ? 'dark' : 'system';

    try {
      localStorage.setItem('pritam-portfolio-theme', themePreference);
    } catch (_) {
      // The theme still changes for this page session.
    }
    paintTheme();
  });

  const onSystemThemeChange = () => {
    if (themePreference === 'system') paintTheme();
  };
  if (themeMedia.addEventListener) {
    themeMedia.addEventListener('change', onSystemThemeChange);
  } else if (themeMedia.addListener) {
    themeMedia.addListener(onSystemThemeChange);
  }

  /* Header controls */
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

    const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    nav.querySelectorAll('a').forEach((link) => {
      const href = link.getAttribute('href') || '';
      const targetFile = href.split('#')[0].split('/').pop().toLowerCase();
      const isHome = (currentFile === '' || currentFile === 'index.html') &&
        (href === '/' || href === 'index.html' || href === '#home');

      if ((targetFile && targetFile === currentFile) || isHome) {
        link.classList.add('active');
      }
    });

    actions.append(menuButton);
  }

  header.append(actions);

  /* Reading progress */
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  body.append(progress);

  /* Back to top */
  const topButton = document.createElement('button');
  topButton.type = 'button';
  topButton.className = 'back-to-top';
  topButton.innerHTML = icon.up;
  topButton.setAttribute('aria-label', 'Back to top');
  topButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  body.append(topButton);

  let scrollTicking = false;
  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    topButton.classList.toggle('visible', window.scrollY > 420);
    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollUI();

  /* Reveal sections on scroll */
  const sections = document.querySelectorAll('main section');
  if ('IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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

  /* Illustration gallery: tap an image to open it at full size */
  const gallery = document.querySelector('#illustration');

  if (gallery) {
    const viewer = document.createElement('div');
    viewer.className = 'illustration-viewer';
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'Full-size illustration preview');

    viewer.innerHTML = `
      <figure>
        <img alt="">
        <figcaption></figcaption>
      </figure>
      <button type="button" aria-label="Close image preview">&times;</button>
    `;

    body.append(viewer);

    const previewImage = viewer.querySelector('img');
    const caption = viewer.querySelector('figcaption');
    const closeButton = viewer.querySelector('button');
    let previouslyFocused = null;

    const closeViewer = () => {
      viewer.classList.remove('is-open');
      body.style.overflow = '';
      previewImage.removeAttribute('src');

      if (previouslyFocused) previouslyFocused.focus();
    };

    gallery.addEventListener('click', (event) => {
      const clickedImage = event.target.closest('.project-card img');
      if (!clickedImage) return;

      previouslyFocused = clickedImage;
      previewImage.src = clickedImage.currentSrc || clickedImage.src;
      previewImage.alt = clickedImage.alt || 'Full-size illustration';

      const title = clickedImage.closest('.project-card')?.querySelector('.title');
      caption.textContent = title?.textContent || clickedImage.alt || '';

      viewer.classList.add('is-open');
      body.style.overflow = 'hidden';
      closeButton.focus();
    });

    closeButton.addEventListener('click', closeViewer);

    viewer.addEventListener('click', (event) => {
      if (event.target === viewer) closeViewer();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && viewer.classList.contains('is-open')) {
        closeViewer();
      }
    });
  }
})();
