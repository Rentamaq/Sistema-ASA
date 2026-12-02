/* Textos largos de referencia (condición completa y medidas de control).
 * Se descargan aparte, solo los del área elegida, para que el módulo abra
 * rápido con mala señal. Los genera tools/convertir_matrices.py.
 */
(function () {
  'use strict';
  const datos = {};    // área -> textos ya descargados
  const enCurso = {};  // área -> descarga en marcha
  const fallo = {};    // área -> true si la última descarga falló
  let CAT = null;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const archivo = (area) => ((CAT && CAT.detalles) || {})[area];

  function contenido(area, clave) {
    if (datos[area]) {
      const [detalle, control] = datos[area][clave] || ['', ''];
      return (detalle ? `<p class="largo"><b>Condición verificable completa:</b>\n${esc(detalle)}</p>` : '')
        + (control ? `<p class="largo"><b>Medidas de control:</b>\n${esc(control)}</p>` : '');
    }
    return fallo[area]
      ? '<p>No se pudo cargar el texto completo por falta de conexión. Cierra y vuelve a abrir esta sección para reintentar.</p>'
      : '<p>Cargando texto completo…</p>';
  }
  function html(area, clave) {
    return archivo(area) ? `<div data-det="${esc(clave)}" data-det-area="${esc(area)}">${contenido(area, clave)}</div>` : '';
  }
  function rellenar(area) {
    document.querySelectorAll('[data-det]').forEach((el) => {
      if (el.dataset.detArea === area) el.innerHTML = contenido(area, el.dataset.det);
    });
  }
  function cargar(cat, area) {
    CAT = cat;
    const f = archivo(area);
    if (!f || datos[area] || enCurso[area]) return enCurso[area];
    fallo[area] = false;
    rellenar(area);
    enCurso[area] = fetch(`${f}?v=${encodeURIComponent(CAT.generado)}`)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((j) => { datos[area] = j; })
      .catch(() => { fallo[area] = true; })
      .then(() => { delete enCurso[area]; rellenar(area); });
    return enCurso[area];
  }
  // Al abrir una sección cuya descarga falló, se reintenta.
  document.addEventListener('toggle', (e) => {
    const el = e.target.open && e.target.querySelector && e.target.querySelector('[data-det]');
    if (el && fallo[el.dataset.detArea]) cargar(CAT, el.dataset.detArea);
  }, true);

  window.ASADET = { cargar, html };
})();
