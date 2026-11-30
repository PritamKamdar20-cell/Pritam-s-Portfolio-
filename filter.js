/*
  Portfolio filter + newest-first sorting.
  Keeps the existing .project-card markup and ignores intentionally
  empty starter placeholders so they do not appear as broken cards.
*/
(() => {
  'use strict';

  const CARD_SELECTOR = '.project-card';

  function getText(element, selector) {
    return element.querySelector(selector)?.textContent?.trim() || '';
  }

  function hasRealContent(card) {
    const title = getText(card, '.title');
    const description = getText(card, '.description');
    const image = card.querySelector('img[src]:not([src=""])');
    const video = card.querySelector('video source[src]:not([src=""])');
    const embed = card.querySelector('blockquote.instagram-media[data-instgrm-permalink]');
    const linkedItem = card.querySelector('a[href]:not([href=""]) .title:not(:empty)');
    return Boolean(title || description || image || video || embed || linkedItem);
  }

  function getCardSearchText(card) {
    const image = card.querySelector('img');
    const media = card.querySelector('video source');
    return [
      getText(card, '.title'),
      getText(card, '.description'),
      getText(card, '.date'),
      image?.getAttribute('alt') || '',
      image?.getAttribute('title') || '',
      image?.getAttribute('src') || '',
      media?.getAttribute('src') || '',
      card.querySelector('blockquote.instagram-media')?.getAttribute('data-instgrm-permalink') || ''
    ].join(' ').toLocaleLowerCase();
  }

  function getCardDate(card) {
    const raw = card.getAttribute('data-date') || card.getAttribute('date-date') || getText(card, '.date');
    if (!raw) return Number.NEGATIVE_INFINITY;
    const parsed = Date.parse(raw);
    return Number.isNaN(parsed) ? Number.NEGATIVE_INFINITY : parsed;
  }

  function addStyles() {
    if (document.getElementById('portfolio-filter-styles')) return;
    const style = document.createElement('style');
    style.id = 'portfolio-filter-styles';
    style.textContent = `
      .portfolio-filter-tools{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 2px}
      .portfolio-filter-search{flex:1 1 250px;min-width:0;width:100%;padding:12px 16px;border:1px solid rgba(226,210,255,.24);border-radius:14px;background:rgba(255,255,255,.06);color:#f7f3ff;font:inherit;outline:none}
      .portfolio-filter-search:focus{border-color:rgba(182,109,255,.7);box-shadow:0 0 0 4px rgba(182,109,255,.13)}
      .portfolio-filter-count{color:#b8aecf;font-size:.85rem;white-space:nowrap}
      .portfolio-filter-empty{padding:23px;border:1px dashed rgba(226,210,255,.24);border-radius:15px;color:#b8aecf;text-align:center}
    `;
    document.head.append(style);
  }

  function setupSection(section) {
    const allCards = Array.from(section.querySelectorAll(CARD_SELECTOR));
    allCards.forEach((card) => {
      if (!hasRealContent(card)) card.hidden = true;
    });
    const cards = allCards.filter(hasRealContent);
    if (!cards.length) return;

    cards.sort((a, b) => getCardDate(b) - getCardDate(a));
    cards.forEach((card) => section.append(card));

    const tools = document.createElement('div');
    tools.className = 'portfolio-filter-tools';

    const search = document.createElement('input');
    search.className = 'portfolio-filter-search';
    search.type = 'search';
    search.placeholder = 'Search by title, description or date...';
    search.setAttribute('aria-label', 'Search projects');
    search.autocomplete = 'off';

    const count = document.createElement('span');
    count.className = 'portfolio-filter-count';
    count.setAttribute('aria-live', 'polite');
    tools.append(search, count);
    section.insertBefore(tools, section.firstChild);

    const empty = document.createElement('p');
    empty.className = 'portfolio-filter-empty';
    empty.textContent = 'No matching projects found.';
    empty.hidden = true;
    section.append(empty);

    function filterCards() {
      const query = search.value.trim().toLocaleLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const matches = !query || getCardSearchText(card).includes(query);
        card.hidden = !matches;
        if (matches) visible += 1;
      });
      count.textContent = `${visible} ${visible === 1 ? 'item' : 'items'}`;
      empty.hidden = visible !== 0;
    }

    search.addEventListener('input', filterCards);
    filterCards();
  }

  function init() {
    addStyles();
    document.querySelectorAll('main section').forEach(setupSection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
