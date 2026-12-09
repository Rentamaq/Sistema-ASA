/* Registros cerrados que esperan envío a la planilla.
 * Se guardan en la base de datos del navegador (cabe mucho más que antes,
 * incluidas las fotos) y se envían solos cuando hay internet. La planilla
 * descarta los registros repetidos, así que reintentar es seguro. */
(function () {
  'use strict';
  // Base de datos y respaldos propios de Concentradora: no se mezclan con el sistema TMF.
  const VIEJAS = ['asaConc.liderazgo.colaEnvio.v1', 'asaConc.acciones.colaEnvio.v1'];
  const ESPERA = 60000;
  let base = null, enCurso = null, total = 0;
  const oyentes = [];

  function abrir() {
    if (!base) {
      base = new Promise((ok, mal) => {
        const r = indexedDB.open('asa-conc-registros', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('cola', { keyPath: 'id' });
        r.onsuccess = () => ok(r.result);
        r.onerror = () => mal(r.error);
        r.onblocked = () => mal(new Error('bloqueada'));
      });
      base.catch(() => { base = null; });
    }
    return base;
  }
  async function op(modo, f) {
    const db = await abrir();
    return new Promise((ok, mal) => {
      const tx = db.transaction('cola', modo), p = f(tx.objectStore('cola'));
      tx.oncomplete = () => ok(p.result);
      tx.onerror = tx.onabort = () => mal(tx.error || new Error('sin espacio'));
    });
  }

  // Respaldo: si el navegador no permite la base de datos, se usa el guardado anterior.
  const leerVieja = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
  const claveVieja = (reg) => (reg.modulo === 'ASA Liderazgo' ? VIEJAS[0] : VIEJAS[1]);
  function quitarVieja(k, id) {
    const q = leerVieja(k).filter((x) => x.id !== id);
    if (q.length) localStorage.setItem(k, JSON.stringify(q)); else localStorage.removeItem(k);
  }
  async function migrar() {
    for (const k of VIEJAS) {
      for (const reg of leerVieja(k)) {
        try { await op('readwrite', (s) => s.put(reg)); quitarVieja(k, reg.id); } catch (e) { return; }
      }
    }
  }

  async function guardar(reg) {
    try { await op('readwrite', (s) => s.put(reg)); }
    catch (e) {
      const k = claveVieja(reg), q = leerVieja(k).filter((x) => x.id !== reg.id);
      q.push(reg);
      localStorage.setItem(k, JSON.stringify(q)); // si no cabe, lanza error
    }
    await contar();
  }
  async function quitar(id) {
    try { await op('readwrite', (s) => s.delete(id)); } catch (e) { /* estaba en el respaldo */ }
    VIEJAS.forEach((k) => { if (localStorage.getItem(k)) quitarVieja(k, id); });
    await contar();
  }
  async function ids() {
    let r = [];
    try { r = await op('readonly', (s) => s.getAllKeys()); } catch (e) { r = []; }
    VIEJAS.forEach((k) => leerVieja(k).forEach((x) => r.push(x.id)));
    return [...new Set(r)];
  }
  async function leer(id) {
    try { const r = await op('readonly', (s) => s.get(id)); if (r) return r; } catch (e) { /* respaldo */ }
    for (const k of VIEJAS) { const r = leerVieja(k).find((x) => x.id === id); if (r) return r; }
    return null;
  }
  async function contar() {
    total = (await ids()).length;
    oyentes.forEach((f) => { try { f(total); } catch (e) { /* sin efecto */ } });
    return total;
  }

  async function enviar(reg) {
    const url = (window.ASA_CONFIG || {}).APPS_SCRIPT_URL;
    if (!url) throw new Error('sin-configurar');
    if (navigator.onLine === false) throw new Error('sin-internet');
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ESPERA); // con señal muy débil no se queda pegado
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(reg), signal: ctl.signal });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'Error al guardar');
      return j;
    } finally { clearTimeout(t); }
  }
  // Guarda primero en el teléfono y recién después envía: si algo se corta, no se pierde.
  async function guardarYEnviar(reg, yaGuardado) {
    await guardar(reg);
    if (yaGuardado) yaGuardado();
    try { await enviar(reg); } catch (e) { return { enviado: false, motivo: e.message }; }
    await quitar(reg.id);
    return { enviado: true, motivo: '' };
  }
  function reintentar() {
    if (!enCurso) {
      enCurso = (async () => {
        for (const id of await ids()) {
          const reg = await leer(id);
          if (!reg) continue;
          try { await enviar(reg); await quitar(id); }
          catch (e) { if (navigator.onLine === false) break; }
        }
        return contar();
      })().finally(() => { enCurso = null; });
    }
    return enCurso;
  }
  const intentar = () => { if (total && navigator.onLine !== false) reintentar().catch(() => {}); };

  window.addEventListener('online', intentar);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) contar().then(intentar); });
  setInterval(intentar, 60000);

  window.ASACOLA = {
    guardarYEnviar, reintentar,
    get total() { return total; },
    alCambiar(f) { oyentes.push(f); f(total); },
    listo: migrar().then(contar).then(intentar)
  };
})();
