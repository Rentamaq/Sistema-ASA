(function () {
  const { ART, DOCS } = window.ASA_BIB;
  const strip = document.getElementById('strip');
  const pic = document.getElementById('pic');
  const info = document.getElementById('info');
  const count = document.getElementById('count');
  const stage = document.getElementById('stage');
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const pos = { hprc: 0, apoyo: 0 };
  let grupo = 'hprc';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lista() { return DOCS.filter(function (d) { return d.grupo === grupo; }); }
  function svg(doc, label) {
    return '<svg viewBox="0 0 200 140" role="img" aria-label="' + esc(label || '') + '" xmlns="http://www.w3.org/2000/svg">' + ART[doc.art] + '</svg>';
  }
  function porId(id) { return DOCS.find(function (d) { return d.id === id; }); }

  function pintarCinta() {
    const items = lista();
    strip.innerHTML = '';
    items.forEach(function (doc, i) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'thumb';
      b.title = doc.titulo;
      b.innerHTML = svg(doc, '') + '<span>' + esc(doc.codigo) + '</span>';
      b.addEventListener('click', function () { mostrar(i, true); });
      strip.appendChild(b);
    });
  }

  function mostrar(i, conHash) {
    const items = lista();
    pos[grupo] = (i + items.length) % items.length;
    const doc = items[pos[grupo]];
    const href = 'biblioteca/visor.html?doc=' + encodeURIComponent(doc.id);
    pic.href = href;
    pic.removeAttribute('target');
    pic.title = 'Abrir ' + doc.codigo;
    pic.innerHTML = svg(doc, doc.codigo + ': ' + doc.titulo) + '<span class="open">Abrir documento ↗</span>';
    const req = doc.k.map(function (par) {
      return '<li>' + esc(par[0]) + ' <span class="cl">[' + esc(par[1]) + ']</span></li>';
    }).join('');
    const terreno = doc.f.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    const nota = doc.nota ? '<p class="nota">' + esc(doc.nota) + '</p>' : '';
    info.innerHTML =
      '<span class="code">' + esc(doc.codigo) + '</span>' +
      '<h2>' + esc(doc.titulo) + '</h2>' +
      '<div class="rev">' + esc(doc.rev) + '</div>' +
      '<p class="lead">' + esc(doc.lead) + '</p>' +
      '<h3>Requisitos clave</h3><ul>' + req + '</ul>' +
      '<h3>Qué mirar en terreno</h3><div class="field"><ul>' + terreno + '</ul></div>' +
      nota +
      '<a class="abrir" href="' + href + '">Abrir el PDF en el visor</a>';
    [...strip.children].forEach(function (el, j) {
      el.setAttribute('aria-current', j === pos[grupo] ? 'true' : 'false');
    });
    const actual = strip.children[pos[grupo]];
    if (actual) actual.scrollIntoView({ block: 'nearest', inline: 'center' });
    count.textContent = (pos[grupo] + 1) + ' de ' + items.length;
    if (conHash) {
      try { history.replaceState(null, '', '#' + doc.id); } catch (e) {}
    }
  }

  function syncTabs() {
    tabs.forEach(function (btn) {
      const on = btn.dataset.grupo === grupo;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
    });
  }

  function seleccionar(g, enfocar) {
    grupo = g;
    syncTabs();
    pintarCinta();
    mostrar(pos[grupo], true);
    if (enfocar) {
      const btn = tabs.find(function (t) { return t.dataset.grupo === g; });
      if (btn) btn.focus();
    }
  }

  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () { seleccionar(btn.dataset.grupo, false); });
  });
  document.querySelector('.tabs').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const i = tabs.findIndex(function (t) { return t.dataset.grupo === grupo; });
    const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    seleccionar(tabs[n].dataset.grupo, true);
  });

  document.getElementById('prev').addEventListener('click', function () { mostrar(pos[grupo] - 1, true); });
  document.getElementById('next').addEventListener('click', function () { mostrar(pos[grupo] + 1, true); });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest('[role="tablist"],input,textarea,select')) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    mostrar(pos[grupo] + (e.key === 'ArrowRight' ? 1 : -1), true);
  });

  let x0 = null;
  stage.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) mostrar(pos[grupo] + (dx < 0 ? 1 : -1), true);
    x0 = null;
  });

  function desdeHash() {
    const id = (location.hash || '').replace(/^#/, '');
    const doc = porId(id);
    if (!doc) return false;
    grupo = doc.grupo;
    pos[grupo] = lista().findIndex(function (d) { return d.id === doc.id; });
    return true;
  }

  desdeHash();
  syncTabs();
  pintarCinta();
  mostrar(pos[grupo], true);

  window.addEventListener('hashchange', function () {
    if (!desdeHash()) return;
    syncTabs();
    pintarCinta();
    mostrar(pos[grupo], false);
  });
})();
