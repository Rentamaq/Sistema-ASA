/* Descarga para usar el sistema sin internet (botón de la primera página).
 * Guarda los formularios y las áreas de Concentradora. Después, cada vez que
 * se abre con internet, se actualiza solo.
 * Si se agrega un archivo nuevo al sitio, sumarlo a ARCHIVOS.
 * Caché y marcas propias de Concentradora: no se mezclan con el sistema TMF. */
(function () {
  'use strict';
  const CACHE = 'asa-conc-offline-v1';
  const KEY_LISTO = 'asaConc.offline.listo.v1';
  const KEY_REVISADO = 'asaConc.offline.revisado.v1';
  const ARCHIVOS = [
    'index.html', 'liderazgo.html', 'acciones-subestandar.html', 'liderazgo-valiente.html', 'biblioteca.html',
    'liderazgo.css', 'config.js', 'cola.js', 'offline.js', 'detalle.js', 'pdf-asa.js', 'liderazgo.js', 'acciones.js',
    'logo-rentamaq.png', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png', 'catalogo.json'
  ];
  // La biblioteca de Concentradora aún no tiene documentos (brief §6): no hay PDF que bajar.

  const hayServicio = 'serviceWorker' in navigator && 'caches' in window;
  const instalada = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const esIphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  const dir = (f) => new URL(f, location.href).href;
  const marca = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };

  // Se guarda sin cabeceras de descarga por partes: el visor de PDF leería mal un archivo guardado.
  async function traer(f) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 90000);
    try {
      const r = await fetch(dir(f), { cache: 'no-cache', headers: { 'X-ASA-Directo': '1' }, signal: ctl.signal });
      if (!r.ok) throw new Error(`${f}: ${r.status}`);
      const datos = await r.arrayBuffer();
      return { f, datos, tipo: r.headers.get('Content-Type') || 'application/octet-stream' };
    } finally { clearTimeout(t); }
  }
  async function traerConReintento(f) {
    for (let i = 0; ; i++) { try { return await traer(f); } catch (e) { if (i >= 2) throw e; } }
  }
  const respuesta = (x) => new Response(x.datos, { headers: { 'Content-Type': x.tipo } });
  const texto = (x) => new TextDecoder().decode(x.datos);

  async function traerTodos(lista, avance) {
    const res = []; let i = 0;
    await Promise.all([0, 1, 2, 3].map(async () => {
      while (i < lista.length) { const x = await traerConReintento(lista[i++]); res.push(x); avance(); }
    }));
    return res;
  }

  // Formularios: se baja todo antes de guardar, para no mezclar versiones.
  async function bajarFormularios(avance) {
    const cat = await traerConReintento('catalogo.json');
    const detalles = Object.values(JSON.parse(texto(cat)).detalles || {});
    const lista = [...ARCHIVOS.filter((f) => f !== 'catalogo.json'), ...detalles];
    avance(0, lista.length + 1); avance(1);
    return [cat, ...await traerTodos(lista, () => avance(1))];
  }
  async function guardar(nombre, archivos) {
    const c = await caches.open(nombre);
    let cambio = false;
    for (const x of archivos) {
      const previo = await c.match(dir(x.f));
      if (previo) {
        const a = new Uint8Array(await previo.arrayBuffer()), b = new Uint8Array(x.datos);
        if (a.length === b.length && a.every((v, i) => v === b[i])) continue;
      }
      await c.put(dir(x.f), respuesta(x));
      cambio = true;
    }
    return cambio;
  }

  async function descargar(alAvanzar) {
    let hechos = 0, total = 0;
    const avance = (n, mas) => { hechos += n; total += mas || 0; alAvanzar(total ? Math.min(99, Math.round(hechos / total * 100)) : 0); };
    await navigator.serviceWorker.register('sw.js', { scope: './' });
    await navigator.serviceWorker.ready;
    if (navigator.storage && navigator.storage.persist) { try { await navigator.storage.persist(); } catch (e) { /* opcional */ } }
    const cambio = await guardar(CACHE, await bajarFormularios(avance));
    // Sin biblioteca/ que guardar: con los formularios queda todo listo.
    marca(KEY_LISTO, 'todo');
    marca(KEY_REVISADO, String(Date.now()));
    return cambio;
  }

  // El teléfono puede borrar lo guardado: se comprueba que siga ahí.
  async function estado() {
    if (!hayServicio || !marca(KEY_LISTO)) return '';
    const c = await caches.open(CACHE);
    const cat = await c.match(dir('catalogo.json'));
    if (!cat) return '';
    const lista = [...ARCHIVOS, ...Object.values((await cat.json()).detalles || {})];
    for (const f of lista) if (!(await c.match(dir(f)))) return '';
    if (!(await navigator.serviceWorker.getRegistration(dir('./')))) return '';
    return marca(KEY_LISTO);
  }

  // ---------- botón de la primera página ----------
  const caja = document.getElementById('cajaOffline');
  let instalar = null, trabajando = false;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instalar = e; if (!trabajando) pintar(); });
  window.addEventListener('appinstalled', () => { instalar = null; if (!trabajando) pintar(); });

  const msg = document.getElementById('msgOffline');
  const boton = (id, t) => `<button type="button" class="btn-offline" id="${id}">${t}</button>`;
  function mostrar(corto, detalle, clase) {
    caja.hidden = false;
    caja.className = `offline ${clase || ''}`;
    caja.innerHTML = corto;
    msg.hidden = !detalle;
    msg.innerHTML = detalle;
  }
  function ponerIcono() {
    if (instalada) return '';
    if (instalar) return boton('btnIcono', 'Poner el ícono en mi pantalla');
    if (esIphone) return 'Para abrirlo más fácil: toca <b>Compartir</b>, luego <b>Agregar a inicio</b>. Después abre ese ícono <b>una vez con internet</b>: se descargará solo.';
    return '';
  }
  async function pintar(error) {
    if (!caja) return;
    if (!hayServicio) {
      mostrar('', 'Para usarlo sin internet, abre esta página en <b>Chrome</b> (Android) o <b>Safari</b> (iPhone).');
      caja.hidden = true;
      return;
    }
    const e = await estado();
    if (e === 'todo') {
      mostrar('✓ Listo sin internet', ponerIcono(), 'listo');
    } else {
      mostrar(boton('btnOffline', e ? 'Terminar descarga' : 'Descargar para uso offline'),
        error ? `No se pudo terminar la descarga. Revisa tu internet y presiona de nuevo.${e ? ' Los formularios ya funcionan sin internet.' : ''}`
          : e ? 'Los formularios ya funcionan sin internet. Faltan los documentos de la biblioteca.' : '');
      document.getElementById('btnOffline').onclick = iniciar;
    }
    const b = document.getElementById('btnIcono');
    if (b) b.onclick = async () => { const p = instalar; instalar = null; try { await p.prompt(); } catch (x) { /* el usuario canceló */ } pintar(); };
  }
  async function iniciar() {
    if (trabajando) return;
    trabajando = true;
    mostrar('<span id="pctOff" role="status">0 %</span><div class="barra-offline"><i id="barraOff"></i></div>', 'Descargando… no cierres esta página.');
    let error = null;
    try {
      await descargar((p) => {
        document.getElementById('barraOff').style.width = `${p}%`;
        document.getElementById('pctOff').textContent = `${p} %`;
      });
    } catch (e) { error = e; }
    trabajando = false;
    pintar(error);
  }

  // Actualización silenciosa al abrir con internet (máximo una vez cada 10 minutos).
  async function actualizar() {
    if (!navigator.onLine || Date.now() - Number(marca(KEY_REVISADO) || 0) < 600000) return;
    try {
      const cambio = await descargar(() => {});
      // La primera página no tiene datos por llenar: se puede recargar sola.
      if (caja && cambio) location.reload(); else if (caja) pintar();
    } catch (e) { /* se intenta la próxima vez */ }
  }

  (async () => {
    if (!hayServicio) { pintar(); return; }
    const e = await estado();
    await pintar();
    if (e) actualizar();
    // Abierta desde el ícono: se descarga sola.
    else if (caja && instalada && navigator.onLine) iniciar();
  })();
})();
