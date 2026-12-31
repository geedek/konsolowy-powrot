/* ============================================================
   Edytor bloków — "na klik", bez HTML.
   parseBody(html) → bloki ; renderBody(bloki) → html
   ============================================================ */

(function () {
  const $  = s => document.createElement(s);
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---------- HTML → bloki ---------- */
  function parseBody(html) {
    const doc = new DOMParser().parseFromString('<div id="root">' + html + '</div>', 'text/html');
    const root = doc.getElementById('root');
    const blocks = [];
    let ok = true;

    [...root.children].forEach(sec => {
      if (sec.tagName === 'SECTION' && sec.classList.contains('step')) {
        const head = sec.querySelector('.step-head');
        const numEl = head && head.querySelector('.step-no');
        const h2 = head && head.querySelector('h2');
        blocks.push({ type: 'section', num: numEl ? numEl.textContent.trim() : '', title: h2 ? h2.textContent.trim() : '' });
        if (head) head.remove();
        [...sec.children].forEach(el => pushBlock(el, blocks));
      } else {
        pushBlock(sec, blocks);
      }
    });

    function pushBlock(el, out) {
      const cl = el.classList;
      if (el.tagName === 'P') return out.push({ type: 'p', text: el.innerHTML.trim() });
      if (el.tagName === 'H3') return out.push({ type: 'h3', text: el.innerHTML.trim() });
      if (el.tagName === 'UL') return out.push({ type: 'ul', items: [...el.children].map(li => li.innerHTML.trim()) });
      if (el.tagName === 'OL') return out.push({ type: 'ol', items: [...el.children].map(li => li.innerHTML.trim()) });
      if (el.tagName === 'FIGURE') {
        const img = el.querySelector('img');
        const cap = el.querySelector('figcaption');
        return out.push({
          type: 'img',
          src: img ? img.getAttribute('src') || '' : '',
          alt: img ? img.getAttribute('alt') || '' : '',
          caption: cap ? cap.innerHTML.trim() : ''
        });
      }
      if (el.tagName === 'DIV' && cl.contains('note')) {
        return out.push({
          type: cl.contains('warn') ? 'warn' : 'note',
          text: el.innerHTML.trim()
        });
      }
      if (el.tagName === 'PRE') return out.push({ type: 'code', text: el.textContent.trim() });
      if (el.tagName === 'DIV' && cl.contains('arthead')) {
        const h1 = el.querySelector('h1');
        return out.push({ type: 'arttitle', title: h1 ? h1.textContent.trim() : '' });
      }
      if (el.tagName === 'SECTION' && cl.contains('comments')) return; // nie ruszamy
      if (!el.textContent.trim() && el.tagName !== 'IMG') return;
      ok = false;
      out.push({ type: 'raw', html: el.outerHTML });
    }

    return { blocks, ok };
  }

  /* ---------- bloki → HTML ---------- */
  function renderBody(blocks) {
    let html = '';
    let open = false;
    blocks.forEach(b => {
      if (b.type === 'section') {
        if (open) html += '    </section>\n\n';
        open = true;
        const num = (b.num || '').trim();
        html += `    <section class="step" id="s${num || '00'}">\n`;
        html += `      <div class="step-head"><span class="step-no">${esc(num)}</span><h2>${b.title || ''}</h2></div>\n`;
        return;
      }
      if (!open) { // bloki przed pierwszą sekcją
        open = true; html += '    <section class="step">\n';
      }
      if (b.type === 'p')    html += `      <p>${b.text || ''}</p>\n`;
      if (b.type === 'h3')   html += `      <h3>${b.text || ''}</h3>\n`;
      if (b.type === 'ul')   html += '      <ul>\n' + (b.items || []).map(i => `        <li>${i || ''}</li>\n`).join('') + '      </ul>\n';
      if (b.type === 'ol')   html += '      <ol>\n' + (b.items || []).map(i => `        <li>${i || ''}</li>\n`).join('') + '      </ol>\n';
      if (b.type === 'note' || b.type === 'warn') {
        const cls = b.type === 'warn' ? 'note warn' : 'note';
        html += `      <div class="${cls}">${b.text || ''}</div>\n`;
      }
      if (b.type === 'code') html += `      <pre class="adm-code">${esc(b.text || '')}</pre>\n`;
      if (b.type === 'raw')  html += `      ${b.html || ''}\n`;
      if (b.type === 'img') {
        const cap = b.caption ? `<figcaption>${b.caption}</figcaption>` : '';
        html += `      <figure class="shot">\n`
              + `        <div class="bar"><i></i><i></i><i></i><span>zrzut</span></div>\n`
              + `        <img src="${b.src || ''}" alt="${(b.alt || '').replace(/"/g, '')}" loading="lazy">\n`
              + (cap ? `        ${cap}\n` : '')
              + `      </figure>\n`;
      }
    });
    if (open) html += '    </section>\n';
    return html;
  }

  /* ---------- UI ---------- */
  const TYPE_NAMES = {
    section: 'Nagłówek kroku', p: 'Akapit', ul: 'Lista punktów', ol: 'Lista numerowana',
    img: 'Zdjęcie', note: 'Wskazówka', warn: 'Ostrzeżenie', code: 'Blok kodu',
    h3: 'Podtytuł', raw: 'Blok HTML (surowy)', arttitle: 'Tytuł artykułu'
  };

  function renderUI(container, blocks, onChange) {
    container.innerHTML = blocks.map((b, i) => {
      const head = `
        <div class="blk-head">
          <span class="blk-type">${TYPE_NAMES[b.type] || b.type}</span>
          <span class="blk-tools">
            <button type="button" data-act="up"   data-i="${i}" title="w górę">↑</button>
            <button type="button" data-act="down" data-i="${i}" title="w dół">↓</button>
            <button type="button" data-act="del"  data-i="${i}" title="usuń">✕</button>
          </span>
        </div>`;
      let body = '';

      if (b.type === 'section') {
        body = `<div class="blk-row">
            <label style="max-width:90px">Numer<input data-i="${i}" data-f="num" value="${b.num || ''}"></label>
            <label>Tytuł kroku<input data-i="${i}" data-f="title" value="${(b.title || '').replace(/"/g, '&quot;')}"></label>
          </div>`;
      } else if (b.type === 'p' || b.type === 'h3' || b.type === 'note' || b.type === 'warn') {
        body = `<textarea data-i="${i}" data-f="text" rows="${b.type === 'p' ? 3 : 2}">${b.text || ''}</textarea>`;
      } else if (b.type === 'ul' || b.type === 'ol') {
        body = `<textarea data-i="${i}" data-f="items" rows="4" placeholder="jeden punkt w linii">${(b.items || []).join('\n')}</textarea>`;
      } else if (b.type === 'img') {
        body = `<div class="blk-row">
            <label>Ścieżka do zdjęcia<input data-i="${i}" data-f="src" value="${(b.src || '').replace(/"/g, '&quot;')}" placeholder="../img/nazwa.jpg"></label>
            <label>Podpis<input data-i="${i}" data-f="caption" value="${(b.caption || '').replace(/"/g, '&quot;')}"></label>
          </div>
          <div class="blk-row">
            <label>Opis alternatywny (alt)<input data-i="${i}" data-f="alt" value="${(b.alt || '').replace(/"/g, '&quot;')}"></label>
          </div>`;
      } else if (b.type === 'code') {
        body = `<textarea data-i="${i}" data-f="text" rows="4" spellcheck="false">${esc(b.text || '')}</textarea>`;
      } else {
        body = `<textarea data-i="${i}" data-f="html" rows="4" spellcheck="false">${esc(b.html || '')}</textarea>`;
      }
      return `<div class="blk" data-blk="${i}">${head}${body}</div>`;
    }).join('') || '<p class="adm-note">Brak bloków — dodaj pierwszy powyżej.</p>';

    const reindex = () => renderUI(container, blocks, onChange);

    container.oninput = e => {
      const el = e.target.closest('[data-i]');
      if (!el) return;
      const i = +el.dataset.i, f = el.dataset.f;
      if (f === 'items') blocks[i].items = el.value.split('\n').map(s => s.trim()).filter(Boolean);
      else if (f === 'code') blocks[i].text = el.value;
      else blocks[i][f] = el.value;
      onChange && onChange();
    };

    container.onclick = e => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const i = +btn.dataset.i, act = btn.dataset.act;
      if (act === 'del') blocks.splice(i, 1);
      if (act === 'up' && i > 0) [blocks[i - 1], blocks[i]] = [blocks[i], blocks[i - 1]];
      if (act === 'down' && i < blocks.length - 1) [blocks[i + 1], blocks[i]] = [blocks[i], blocks[i + 1]];
      reindex();
      onChange && onChange();
    };
  }

  window.KPBlocks = { parseBody, renderBody, renderUI, TYPE_NAMES };
})();
