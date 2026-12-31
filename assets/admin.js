/* ============================================================
   Edytor treści (admin.html)
   - tryb BLOKI (bez HTML) i tryb HTML
   - zapis do GitHub (token) albo pobranie plików
   ============================================================ */

const LS = 'kp_cfg';
const state = {
  cfg: {}, posts: [], editing: null, editingHtml: null,
  blocks: [], mode: 'blocks'
};

const $ = id => document.getElementById(id);
const enc = s => btoa(unescape(encodeURIComponent(s)));
const dec = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));

function note(el, msg, cls = '') {
  el.className = 'adm-note ' + cls;
  el.textContent = msg;
  if (msg) setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 7000);
}

/* ---------- konfiguracja ---------- */
function loadCfg() {
  try { state.cfg = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { state.cfg = {}; }
  $('cfg-repo').value = state.cfg.repo || 'geedek/konsolowy-powrot';
  $('cfg-token').value = state.cfg.token || '';
}
const headers = () => {
  const h = { Accept: 'application/vnd.github+json' };
  if (state.cfg.token) h.Authorization = 'Bearer ' + state.cfg.token;
  return h;
};

async function ghGet(path) {
  // no-store + znacznik czasu: bez tego przeglądarka potrafi podać nieaktualny sha (błąd 409 przy zapisie)
  const r = await fetch(`https://api.github.com/repos/${state.cfg.repo}/contents/${path}?ref=main&t=${Date.now()}`,
    { headers: headers(), cache: 'no-store' });
  if (!r.ok) throw new Error(`ODCZYT ${path}: HTTP ${r.status}`);
  const j = await r.json();
  return { text: dec(j.content), sha: j.sha };
}
async function ghPut(path, text, sha, msg) {
  const doPut = (s) => {
    const body = { message: msg, content: enc(text), branch: 'main' };
    if (s) body.sha = s;
    return fetch(`https://api.github.com/repos/${state.cfg.repo}/contents/${path}`, {
      method: 'PUT', headers: { ...headers(), 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
  };
  let r = await doPut(sha);
  if (r.status === 409) {
    // plik zmienił się w międzyczasie → pobierz świeży sha i spróbuj jeszcze raz
    try {
      const fresh = (await ghGet(path)).sha;
      r = await doPut(fresh);
    } catch (e) {}
  }
  if (!r.ok) {
    const hint = r.status === 409 ? ' [odśwież stronę: Cmd+Shift+R — przeglądarka ma stary plik]' : '';
    throw new Error(`ZAPIS ${path}: HTTP ${r.status}${hint} — ${(await r.text()).slice(0, 140)}`);
  }
  return r.json();
}
async function ghDelete(path, sha, msg) {
  const r = await fetch(`https://api.github.com/repos/${state.cfg.repo}/contents/${path}`, {
    method: 'DELETE', headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: msg, sha, branch: 'main' })
  });
  if (!r.ok) throw new Error(`USUWANIE ${path}: HTTP ${r.status}`);
}


async function syncPostsJs(posts) {
  try {
    const txt = '/* Kopia posts.json do lokalnego podglądu (file://) — generowana automatycznie */\nwindow.KP_POSTS = '
      + JSON.stringify(posts, null, 2) + ';\n';
    let sha; try { sha = (await ghGet('data/posts.js')).sha; } catch (e) {}
    await ghPut('data/posts.js', txt, sha, 'Edytor: posts.js');
  } catch (e) { /* nie przerywaj zapisu */ }
}

/* ---------- lista wpisów ---------- */
async function loadPosts(forceRemote) {
  if (state.cfg.token && (forceRemote || !state.posts.length)) {
    try {
      const f = await ghGet('data/posts.json');
      state.posts = JSON.parse(f.text);
      renderPosts();
      return;
    } catch (e) { note($('cfg-state'), e.message, 'err'); }
  }
  try {
    const r = await fetch('data/posts.json?t=' + Date.now());
    state.posts = await r.json();
    renderPosts();
  } catch (e) {
    $('posts-list').innerHTML = '<p class="adm-note err">Nie udało się wczytać data/posts.json</p>';
  }
}

const LABEL = { poradnik: 'Poradnik', test: 'Test', news: 'News', soon: 'Wkrótce' };

function renderPosts() {
  $('posts-count').textContent = `(${state.posts.length})`;
  $('posts-list').innerHTML = state.posts.map((p, i) => `
    <div class="adm-item">
      <div class="t"><b>${p.title || '(bez tytułu)'}</b>
        <span>${p.date || ''} ${p.read ? '· ' + p.read : ''} ${p.url ? '· ' + p.url : ''}</span></div>
      <span class="tag ${p.type}">${LABEL[p.type] || p.type}</span>
      <div class="acts">
        <button class="btn ghost" data-edit="${i}">Edytuj</button>
        <button class="btn danger" data-del="${i}">Usuń</button>
      </div>
    </div>`).join('');
}

/* ---------- artykuł: wyciąganie / wstawianie treści ---------- */
function extractBody(html) {
  const m = html.match(/<main>([\s\S]*?)<section class="comments"/);
  if (!m) return '';
  return m[1].replace(/^\s*<a class="backlink"[\s\S]*?<\/a>\s*/, '').trim();
}
function injectBody(html, body) {
  const bl = html.match(/<a class="backlink"[\s\S]*?<\/a>/);
  const backlink = bl ? bl[0] : '';
  return html.replace(/<main>[\s\S]*?<section class="comments"/,
    `<main>\n    ${backlink}\n\n    ${body}\n\n    <section class="comments"`);
}
async function loadArticle(url) {
  for (const p of [url, '../' + url]) {
    try { const r = await fetch(p + '?t=' + Date.now()); if (r.ok) return await r.text(); } catch (e) {}
  }
  if (state.cfg.token) return (await ghGet(url)).text;
  throw new Error('Nie mogę wczytać pliku ' + url);
}

/* ---------- tryby: bloki / html ---------- */
function setMode(mode) {
  if (mode === state.mode) return;
  if (mode === 'html') {
    // bloki → html
    $('f-body').value = KPBlocks.renderBody(state.blocks);
  } else {
    // html → bloki
    const res = KPBlocks.parseBody($('f-body').value || '');
    state.blocks = res.blocks;
    if (!res.ok) note($('editor-note'), 'Część treści zostało jako „blok HTML" (nie znałem znacznika).', 'ok');
    drawBlocks();
  }
  state.mode = mode;
  document.querySelectorAll('.adm-tabs .tab').forEach(t => t.classList.toggle('on', t.dataset.mode === mode));
  $('blocks-wrap').style.display = mode === 'blocks' ? 'block' : 'none';
  $('body-html-label').style.display = mode === 'html' ? 'flex' : 'none';
}

function currentBody() {
  return state.mode === 'blocks' ? KPBlocks.renderBody(state.blocks) : $('f-body').value;
}

function drawBlocks() {
  KPBlocks.renderUI($('blocks'), state.blocks, () => {});
}

function addBlock(type) {
  const b = { type };
  if (type === 'section') {
    const last = state.blocks.filter(x => x.type === 'section').pop();
    const n = last ? (parseInt(last.num || '0', 10) || 0) + 1 : 1;
    b.num = String(n).padStart(2, '0');
    b.title = 'Nowy krok';
  }
  if (type === 'p') b.text = '';
  if (type === 'ul' || type === 'ol') b.items = [];
  if (type === 'img') { b.src = '../img/'; b.caption = ''; b.alt = ''; }
  if (type === 'note' || type === 'warn') b.text = '';
  if (type === 'code') b.text = '';
  state.blocks.push(b);
  drawBlocks();
  const last = $('blocks').lastElementChild;
  if (last) last.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ---------- edytor ---------- */
async function openEditor(index) {
  const p = index >= 0 ? state.posts[index]
    : { type: 'poradnik', date: new Date().toLocaleDateString('pl-PL'), read: '', url: 'poradniki/nowy-wpis.html' };

  state.editing = index;
  state.mode = 'blocks';
  state.blocks = [];
  $('editor-title').textContent = index >= 0 ? 'Edytuj wpis' : 'Nowy wpis';
  $('f-type').value = p.type || 'poradnik';
  $('f-date').value = p.date || '';
  $('f-read').value = p.read || '';
  $('f-title').value = p.title || '';
  $('f-excerpt').value = p.excerpt || '';
  $('f-url').value = p.url || '';
  $('f-image').value = p.image || '';
  $('f-body').value = '';
  $('preview-box').style.display = 'none';
  $('editor-card').style.display = 'block';
  document.querySelectorAll('.adm-tabs .tab').forEach(t => t.classList.toggle('on', t.dataset.mode === 'blocks'));
  $('blocks-wrap').style.display = 'block';
  $('body-html-label').style.display = 'none';
  $('editor-card').scrollIntoView({ behavior: 'smooth', block: 'start' });

  if (index >= 0 && p.url) {
    try {
      const html = await loadArticle(p.url);
      state.editingHtml = html;
      const body = extractBody(html);
      state.blocks = KPBlocks.parseBody(body).blocks;
      drawBlocks();
      note($('editor-note'), 'Treść wczytana', 'ok');
    } catch (e) { note($('editor-note'), e.message, 'err'); }
  } else {
    state.editingHtml = null;
    state.blocks = [
      { type: 'arttitle', title: '' },
      { type: 'section', num: '01', title: 'Pierwsza sekcja' },
      { type: 'p', text: '' }
    ];
    drawBlocks();
  }
}

async function savePost() {
  const idx = state.editing;
  const post = {
    type: $('f-type').value,
    title: $('f-title').value.trim(),
    excerpt: $('f-excerpt').value.trim(),
    date: $('f-date').value.trim(),
    read: $('f-read').value.trim(),
    url: $('f-url').value.trim(),
    ...(($('f-image').value.trim()) ? { image: $('f-image').value.trim() } : {})
  };
  const body = currentBody().trim();
  if (!post.title || !post.url) return note($('editor-note'), 'Podaj tytuł i ścieżkę pliku', 'err');

  let html = state.editingHtml;
  if (!html) {
    html = await (await fetch('poradniki/_szablon.html?t=' + Date.now())).text();
    html = html.replace(/<title>.*?<\/title>/, `<title>${post.title} | Konsolowy powrót</title>`);
    html = html.replace(/<h1>.*?<\/h1>/, `<h1>${post.title}</h1>`);
    html = html.replace(/<p class="lead">.*?<\/p>/, `<p class="lead">${post.excerpt}</p>`);
    html = html.replace(/<div class="kicker">.*?<\/div>/, `<div class="kicker">${LABEL[post.type] || post.type}</div>`);
  }
  html = injectBody(html, body);

  const posts = state.posts.slice();
  if (idx >= 0) posts[idx] = post; else posts.unshift(post);

  if (!state.cfg.token) {
    download(post.url.split('/').pop(), html);
    download('posts.json', JSON.stringify(posts, null, 2));
    return note($('editor-note'), 'Pobrano 2 pliki — wgraj artykuł do poradniki/, a posts.json do data/', 'ok');
  }

  try {
    note($('editor-note'), 'Zapisuję...');
    let sha; try { sha = (await ghGet(post.url)).sha; } catch (e) {}
    await ghPut(post.url, html, sha, `Edytor: ${post.title}`);
    let psha; try { psha = (await ghGet('data/posts.json')).sha; } catch (e) {}
    await ghPut('data/posts.json', JSON.stringify(posts, null, 2), psha, 'Edytor: lista wpisów');
    await syncPostsJs(posts);
    state.posts = posts;
    renderPosts();
    note($('editor-note'), 'Zapisano w repozytorium — strona zaktualizuje się za ~1 min', 'ok');
  } catch (e) {
    note($('editor-note'), e.message, 'err');
  }
}

function download(name, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

async function deletePost(idx) {
  const p = state.posts[idx];
  if (!confirm(`Usunąć wpis „${p.title}"?`)) return;
  const posts = state.posts.filter((_, i) => i !== idx);
  if (!state.cfg.token) {
    download('posts.json', JSON.stringify(posts, null, 2));
    state.posts = posts; renderPosts();
    return alert('Bez tokenu: pobrano posts.json — wgraj go do data/, a plik artykułu usuń ręcznie.');
  }
  try {
    let sha; try { sha = (await ghGet('data/posts.json')).sha; } catch (e) {}
    await ghPut('data/posts.json', JSON.stringify(posts, null, 2), sha, `Edytor: usunięto wpis ${p.title}`);
    await syncPostsJs(posts);
    if (p.url) { try { await ghDelete(p.url, (await ghGet(p.url)).sha, `Edytor: usunięto ${p.url}`); } catch (e) {} }
    state.posts = posts; renderPosts();
  } catch (e) { alert(e.message); }
}

/* ---------- podpięcia ---------- */
addEventListener('DOMContentLoaded', () => {
  loadCfg();
  loadPosts();

  $('btn-save-cfg').onclick = () => {
    state.cfg = { repo: $('cfg-repo').value.trim(), token: $('cfg-token').value.trim() };
    localStorage.setItem(LS, JSON.stringify(state.cfg));
    note($('cfg-state'), 'Zapisano ustawienia', 'ok');
  };
  $('btn-load').onclick = () => loadPosts(true);
  $('btn-reload').onclick = () => loadPosts(true);
  $('btn-new').onclick = () => openEditor(-1);
  $('btn-cancel').onclick = () => { $('editor-card').style.display = 'none'; state.editing = null; state.editingHtml = null; };
  $('btn-save-post').onclick = savePost;
  $('btn-preview-toggle').onclick = () => {
    const box = $('preview-box');
    if (box.style.display === 'none') {
      box.innerHTML = currentBody();
      box.style.display = 'block';
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else box.style.display = 'none';
  };

  document.querySelectorAll('.adm-tabs .tab').forEach(t => { t.onclick = () => setMode(t.dataset.mode); });
  $('block-add').addEventListener('click', e => {
    const b = e.target.closest('button[data-add]');
    if (b) addBlock(b.dataset.add);
  });

  $('posts-list').addEventListener('click', e => {
    const ed = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-del]');
    if (ed) openEditor(+ed.dataset.edit);
    if (del) deletePost(+del.dataset.del);
  });
});

/* ============================================================
   Edycja strony „O mnie" (bloki — jak wpisy)
   ============================================================ */
(function () {
  const PAGE_FILE = 'o-mnie.html';
  let pageBlocks = [], pageHtml = '', pageTitle = '', pageLead = '';

  function parsePage(html) {
    const t = html.match(/<h1>([\s\S]*?)<\/h1>/);
    const l = html.match(/<p class="lead">([\s\S]*?)<\/p>/);
    const b = html.match(/<div class="homewrap">([\s\S]*?)\n<\/div>\s*\n<footer/);
    return { title: t ? t[1] : '', lead: l ? l[1] : '', body: b ? b[1] : '' };
  }

  function drawPage() {
    KPBlocks.renderUI(document.getElementById('page-blocks'), pageBlocks, () => {});
  }

  async function openPage() {
    const noteEl = document.getElementById('page-note');
    try {
      pageHtml = await loadArticle(PAGE_FILE);
      const p = parsePage(pageHtml);
      pageTitle = p.title; pageLead = p.lead;
      pageBlocks = KPBlocks.parseBody(p.body).blocks;

      document.getElementById('p-title').value = pageTitle;
      document.getElementById('p-lead').value = pageLead;
      document.getElementById('page-card').style.display = 'block';
      drawPage();
      document.getElementById('page-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
      note(noteEl, 'Wczytano stronę', 'ok');
    } catch (e) { note(noteEl, e.message, 'err'); }
  }

  function pageBodyHtml() { return KPBlocks.renderBody(pageBlocks); }

  async function savePage() {
    const noteEl = document.getElementById('page-note');
    let html = pageHtml;
    html = html.replace(/<h1>[\s\S]*?<\/h1>/, '<h1>' + document.getElementById('p-title').value + '</h1>');
    html = html.replace(/<p class="lead">[\s\S]*?<\/p>/, '<p class="lead">' + document.getElementById('p-lead').value + '</p>');
    html = html.replace(/(<div class="homewrap">)[\s\S]*?(\n<\/div>\s*\n<footer)/, '$1\n\n' + pageBodyHtml() + '\n$2');

    if (!state.cfg.token) {
      download(PAGE_FILE, html);
      return note(noteEl, 'Pobrano o-mnie.html — wgraj go do repo (nadpisz)', 'ok');
    }
    try {
      note(noteEl, 'Zapisuję...');
      let sha; try { sha = (await ghGet(PAGE_FILE)).sha; } catch (e) {}
      await ghPut(PAGE_FILE, html, sha, 'Edytor: strona O mnie');
      pageHtml = html;
      note(noteEl, 'Zapisano — strona zaktualizuje się za ~1 min', 'ok');
    } catch (e) { note(noteEl, e.message, 'err'); }
  }

  addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('btn-edit-omnie');
    if (!btn) return;
    btn.onclick = openPage;

    document.querySelectorAll('[data-padd]').forEach(b => {
      b.onclick = () => {
        const t = b.dataset.padd;
        const blk = { type: t };
        if (t === 'section') {
          const last = pageBlocks.filter(x => x.type === 'section').pop();
          const n = last ? (parseInt(last.num || '0', 10) || 0) + 1 : 1;
          blk.num = String(n).padStart(2, '0'); blk.title = 'Nowa sekcja';
        }
        if (t === 'p' || t === 'note' || t === 'warn') blk.text = '';
        if (t === 'ul') blk.items = [];
        pageBlocks.push(blk);
        drawPage();
      };
    });

    document.getElementById('pb-preview').onclick = () => {
      const box = document.getElementById('page-preview');
      if (box.style.display === 'none') {
        box.innerHTML = '<h1>' + document.getElementById('p-title').value + '</h1>'
          + '<p class="lead">' + document.getElementById('p-lead').value + '</p>' + pageBodyHtml();
        box.style.display = 'block';
      } else box.style.display = 'none';
    };
    document.getElementById('pb-save').onclick = savePage;
    document.getElementById('pb-cancel').onclick = () => {
      document.getElementById('page-card').style.display = 'none';
      document.getElementById('page-preview').style.display = 'none';
    };
  });
})();
