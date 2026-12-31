/* ============================================================
   Konsolowy powrót — logika strony
   - pasek postępu czytania
   - scroll-spy w spisie treści (poradniki)
   - karty wpisów na stronie głównej (data/posts.json)
   ============================================================ */

/* ---------- pasek postępu ---------- */
(function () {
  const prog = document.getElementById('progress');
  if (!prog) return;
  addEventListener('scroll', () => {
    const h = document.documentElement;
    const p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    prog.style.width = (Math.min(1, Math.max(0, p)) * 100) + '%';
  }, { passive: true });
})();

/* ---------- scroll-spy w spisie treści ---------- */
(function () {
  const links = [...document.querySelectorAll('nav.toc a')];
  if (!links.length) return;
  const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => obs.observe(s));
})();

/* ---------- karty wpisów (strona główna) ---------- */
(function () {
  const grid = document.getElementById('posts-grid');
  if (!grid) return;
  const filters = document.getElementById('posts-filters');
  let posts = [];

  const LABEL = { poradnik: 'Poradnik', news: 'News', test: 'Test', soon: 'Wkrótce' };

  function card(p) {
    const tag = `<span class="tag ${p.type}">${LABEL[p.type] || p.type}</span>`;
    const thumb = p.image
      ? `<img src="${p.image}" alt="" loading="lazy">`
      : `<span>${p.thumb || 'brak grafiki'}</span>`;
    const body = `
      <div class="thumb">${thumb}</div>
      <div class="body">
        ${tag}
        <h3>${p.title}</h3>
        <p>${p.excerpt || ''}</p>
        <div class="meta">
          ${p.date ? `<span>${p.date}</span>` : ''}
          ${p.read ? `<span>${p.read}</span>` : ''}
        </div>
      </div>`;
    return p.url
      ? `<a class="card" href="${p.url}">${body}</a>`
      : `<div class="card" style="opacity:.55;cursor:default">${body}</div>`;
  }

  function render(type) {
    const list = (type === 'all') ? posts : posts.filter(p => p.type === type);
    grid.innerHTML = list.map(card).join('') || '<p style="color:#8a9ab2">Brak wpisów w tej kategorii.</p>';
  }

  function init(data) {
    posts = data;
    render('all');

    function activate(type) {
      if (!filters) return;
      [...filters.querySelectorAll('button')].forEach(x => x.classList.toggle('active', x.dataset.type === type));
      render(type);
    }

    if (filters) {
      filters.addEventListener('click', e => {
        const b = e.target.closest('button[data-type]');
        if (!b) return;
        activate(b.dataset.type);
      });
    }

    // linki w górnym pasku (Poradniki / Testy / Newsy) też filtrują
    document.querySelectorAll('a[data-type]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        activate(a.dataset.type);
        document.getElementById('posts-grid').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // najpierw posts.json (serwer / hosting), a gdy otwarte lokalnie z dysku (file://) — posts.js
  fetch('data/posts.json')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(init)
    .catch(() => {
      if (window.KP_POSTS) return init(window.KP_POSTS);
      grid.innerHTML = '<p style="color:#8a9ab2">Nie udało się wczytać listy wpisów (data/posts.json).</p>';
    });
})();
