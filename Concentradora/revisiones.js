/* Revisiones ASA Liderazgo agrupadas por área · Renta Maq
 * Lee los registros desde la planilla mediante el doGet de Apps Script
 * (apps-script/revisiones.gs), protegido con una clave.
 */
(function () {
  'use strict';

  const KEY_CLAVE = 'asaConc.revisiones.clave';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const p2 = (n) => String(n).padStart(2, '0');
  const fechaLarga = (ymd) => { const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : String(ymd || ''); };
  const horaDe = (v) => { const m = String(v || '').match(/(\d{2}:\d{2})/); return m ? m[1] : ''; };
  const sinAcentos = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  let REGISTROS = [];   // normalizados con ASAPDF.desdeHoja
  let filtro = { texto: '', desde: '', hasta: '' };
  const abiertas = new Set();

  function pedirClave(msg) {
    $('#contenido').innerHTML = `<div class="tarjeta clave-caja">
      <h2>Acceso restringido</h2>
      <p class="sub">Ingresa la clave para ver las revisiones.</p>
      ${msg ? `<div class="alerta" style="margin-bottom:12px"><b>${esc(msg)}</b></div>` : ''}
      <form id="fClave">
        <div class="campo"><label for="iClave">Clave</label>
          <input type="password" id="iClave" autocomplete="current-password" required></div>
        <button class="btn btn-pri" style="width:100%" type="submit">Ingresar</button>
      </form></div>`;
    $('#iClave').focus();
    $('#fClave').onsubmit = (e) => {
      e.preventDefault();
      localStorage.setItem(KEY_CLAVE, $('#iClave').value.trim());
      cargar();
    };
  }

  async function cargar() {
    const clave = localStorage.getItem(KEY_CLAVE);
    if (!clave) { pedirClave(); return; }
    const url = (window.ASA_CONFIG || {}).APPS_SCRIPT_URL;
    $('#contenido').innerHTML = '<p class="cargando">Cargando revisiones desde la planilla…</p>';
    let j;
    try {
      const r = await fetch(`${url}?accion=revisiones&clave=${encodeURIComponent(clave)}&t=${Date.now()}`);
      j = await r.json();
    } catch (e) {
      $('#contenido').innerHTML = `<div class="alerta"><b>No se pudo leer la planilla.</b><br>
        Revisa la conexión. Si el problema sigue, el servicio de consulta (apps-script/revisiones.gs) aún no está instalado en Apps Script.</div>
        <button class="btn btn-sec" style="margin-top:12px" id="btnReint">Reintentar</button>`;
      $('#btnReint').onclick = cargar;
      return;
    }
    if (!j.ok) {
      if (/clave/i.test(j.error || '') && !/configurar/i.test(j.error || '')) { localStorage.removeItem(KEY_CLAVE); pedirClave(j.error); return; }
      $('#contenido').innerHTML = `<div class="alerta"><b>${esc(j.error || 'Error al consultar')}</b><br>
        El servicio de consulta aún no está habilitado o configurado en Apps Script.</div>`;
      return;
    }
    REGISTROS = (j.registros || []).map((x) => {
      const d = window.ASAPDF.desdeHoja(x);
      d._buscar = sinAcentos(`${d.lider} ${d.id} ${d.area}`);
      return d;
    });
    const g = j.generado ? new Date(j.generado) : new Date();
    $('#actualizado').textContent = `Actualizado ${p2(g.getHours())}:${p2(g.getMinutes())}`;
    pintar();
  }

  function conteos(d) {
    const ASAPDF = window.ASAPDF;
    const cc = d.criticos.length ? ASAPDF.contar(d.criticos) : d.totales.criticos;
    const cm = d.complementarios.length ? ASAPDF.contar(d.complementarios) : d.totales.complementarios;
    return { cc, cm, pend: cc.pendiente + cm.pendiente };
  }

  function filtrados() {
    const t = sinAcentos(filtro.texto.trim());
    return REGISTROS.filter((d) => {
      const f = String(d.fecha || '').slice(0, 10);
      if (t && !d._buscar.includes(t)) return false;
      if (filtro.desde && f < filtro.desde) return false;
      if (filtro.hasta && f > filtro.hasta) return false;
      return true;
    });
  }

  function pintar() {
    const lista = filtrados();
    const grupos = {};
    lista.forEach((d) => { const a = d.area || 'Sin área'; (grupos[a] = grupos[a] || []).push(d); });
    const areas = Object.keys(grupos).sort((a, b) => a.localeCompare(b, 'es'));
    const conPend = lista.filter((d) => conteos(d).pend > 0).length;
    const lideres = new Set(lista.map((d) => sinAcentos(d.lider))).size;
    if (!abiertas.size && areas.length <= 3) areas.forEach((a) => abiertas.add(a));

    const filtrosHtml = `<div class="tarjeta">
      <div class="filtros">
        <div class="campo busqueda"><label for="fTexto">Buscar</label>
          <input type="text" id="fTexto" placeholder="Líder, ID o área" value="${esc(filtro.texto)}"></div>
        <div class="campo"><label for="fDesde">Desde</label><input type="date" id="fDesde" value="${esc(filtro.desde)}"></div>
        <div class="campo"><label for="fHasta">Hasta</label><input type="date" id="fHasta" value="${esc(filtro.hasta)}"></div>
        <button type="button" class="btn btn-sec" id="btnActualizar">Actualizar</button>
      </div></div>
      <div class="kpis">
        <div class="kpi"><b>${lista.length}</b><span>Revisiones</span></div>
        <div class="kpi"><b>${areas.length}</b><span>Áreas</span></div>
        <div class="kpi"><b>${lideres}</b><span>Líderes</span></div>
        <div class="kpi ${conPend ? 'rojo' : ''}"><b>${conPend}</b><span>Con pendientes</span></div>
      </div>`;

    const cuerpo = !lista.length
      ? `<div class="tarjeta vacio">${REGISTROS.length ? 'Ninguna revisión coincide con el filtro.' : 'Aún no hay revisiones guardadas en la planilla.'}</div>`
      : areas.map((a) => {
        const regs = grupos[a].slice().sort((x, y) => String(y.apertura || y.fecha).localeCompare(String(x.apertura || x.fecha)));
        const pendArea = regs.filter((d) => conteos(d).pend > 0).length;
        return `<details class="area" data-area="${esc(a)}" ${abiertas.has(a) ? 'open' : ''}>
          <summary><h2>${esc(a)}</h2><span class="cuenta">
            <span class="chip">${regs.length} ${regs.length === 1 ? 'revisión' : 'revisiones'}</span>
            ${pendArea ? `<span class="chip pend">${pendArea} con pendientes</span>` : ''}</span></summary>
          ${regs.map((d) => {
            const { cc, cm, pend } = conteos(d);
            const idx = REGISTROS.indexOf(d);
            return `<div class="rev">
              <div><span class="quien">${esc(d.lider || '—')}</span>
                <span class="chip ${pend ? 'pend' : 'ok'}" style="margin-left:6px">${pend ? `${pend} pendiente${pend === 1 ? '' : 's'}` : 'Conforme'}</span></div>
              <div class="meta">${esc(fechaLarga(d.fecha))} · ${esc(horaDe(d.apertura) || '—')}–${esc(horaDe(d.cierre) || '—')} · <span class="num">${esc(d.id)}</span></div>
              <div class="cifras-mini">Críticos: ${cc.cumple + cc.corregido}/${cc.total} conformes${cc.no_aplica ? ` · ${cc.no_aplica} N/A` : ''}
                ${d.homologada ? ` · Complementarios: ${cm.cumple + cm.corregido}/${cm.total}` : ' · Área no homologada'}
                ${pend ? ` · <span class="rojo">${pend} pendiente(s)</span>` : ''}</div>
              <button type="button" class="btn btn-pri" data-pdf="${idx}">PDF</button>
            </div>`;
          }).join('')}
        </details>`;
      }).join('');

    $('#contenido').innerHTML = filtrosHtml + cuerpo +
      '<p style="margin-top:18px;text-align:center"><button type="button" class="btn-texto" id="btnSalir">Cambiar clave</button></p>';

    $('#fTexto').oninput = (e) => { filtro.texto = e.target.value; repintarConFoco('#fTexto'); };
    $('#fDesde').onchange = (e) => { filtro.desde = e.target.value; pintar(); };
    $('#fHasta').onchange = (e) => { filtro.hasta = e.target.value; pintar(); };
    $('#btnActualizar').onclick = cargar;
    $('#btnSalir').onclick = () => { localStorage.removeItem(KEY_CLAVE); pedirClave(); };
    document.querySelectorAll('details.area').forEach((el) => {
      el.addEventListener('toggle', () => { el.open ? abiertas.add(el.dataset.area) : abiertas.delete(el.dataset.area); });
    });
    document.querySelectorAll('[data-pdf]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true; b.textContent = '…';
        try { await window.ASAPDF.descargar(REGISTROS[Number(b.dataset.pdf)]); }
        catch (e) { window.alert('No se pudo generar el PDF.'); }
        b.disabled = false; b.textContent = 'PDF';
      };
    });
  }

  function repintarConFoco(sel) {
    const el = $(sel); const pos = el ? el.selectionStart : null;
    pintar();
    const n = $(sel); if (n) { n.focus(); if (pos != null) n.setSelectionRange(pos, pos); }
  }

  cargar();
})();
