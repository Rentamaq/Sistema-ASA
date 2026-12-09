/* ASA Liderazgo Concentradora · Renta Maq
 * Flujo: Identificación → Área y operación → Personas y equipos → Peligros críticos →
 * Peligros complementarios → Toma de conocimiento + declaración → Cierre.
 * Los catálogos vienen de catalogo.json (generado desde las matrices Excel).
 * Cada fila del catálogo trae `ops`: las operaciones (SP-R, SP-T, TR-01, CA-01) a las que aplica.
 */
(function () {
  'use strict';

  const APP_VERSION = '1.0.0-conc';
  const MAX_FOTOS = 3;          // fotos de verificación por peligro
  const FOTO_LADO = 1280;       // px del lado mayor tras comprimir
  const FOTO_CALIDAD = 0.7;
  // Claves propias de Concentradora: no se mezclan con el sistema TMF si comparten dominio.
  const KEY_BORRADOR = 'asaConc.liderazgo.borrador.v1';
  const KEY_LIDER = 'asaConc.ultimoLider';
  // Lista de registros cerrados en este equipo, para vincularlos desde «ASA Acciones sub estándar».
  const KEY_HISTORIAL = 'asaConc.liderazgo.historial.v1';

  const DECL_VERSION = '8.1 · propuesta brief v2.0 (26-11-2026)';
  const DECL_TEXTO = [
    'Como líder ASA, declaro que he revisado los peligros críticos y complementarios del área seleccionada al inicio de estas operaciones, que he registrado fielmente su condición y que solo he señalado como conformes aquellas condiciones verificadas en terreno. Las desviaciones pendientes quedan identificadas y no autorizaré actividades expuestas a riesgos no controlados sin las medidas y verificaciones correspondientes.',
    'Declaro que he leído y comprendido las acciones subestándar predeterminadas para el área y que mantendré su observación durante el desarrollo de las operaciones, interviniendo oportunamente cualquier situación peligrosa. Reconozco mis deberes de prevención y supervisión y las responsabilidades legales que puedan corresponder, incluidas las de naturaleza administrativa, civil y, cuando proceda, penal, de acuerdo con los hechos y la normativa aplicable. Al término de las operaciones declararé las acciones efectivamente observadas mediante el acceso independiente «ASA Acciones sub estándar».'
  ];
  const DECL_ACEPTA = 'He leído, comprendo y acepto esta declaración, y confirmo que la información registrada corresponde a la verificación efectuada.';
  const RECORDATORIO_CUMPLE = 'No te olvides de verificar que esta condición no cambie durante todo el desarrollo de las operaciones.';

  const CARGOS = [
    'Jefe de Operaciones / jefatura de faena',
    'Supervisor de Operaciones / jefe de turno',
    'Supervisor de Mantención',
    'Asesor en Prevención de Riesgos (APR)',
    'Operador de camión tolva',
    'Operador de equipo de carguío (excavadora / cargador frontal)',
    'Operador de bulldozer (tripulado / radiocontrolado)',
    'Operador de motoniveladora / rodillo compactador',
    'Operador de maquinaria de apoyo (retroexcavadora / horquilla / minicargador)',
    'Operador de camión petrolero / abastecimiento de combustible',
    'Operador de camión aljibe',
    'Conductor de furgón / transporte de personas',
    'Conductor de camioneta / vehículo liviano',
    'Mecánico de maquinaria pesada',
    'Electromecánico',
    'Rigger / señalero de izaje',
    'Personal de piso / apoyo a equipos'
  ];
  const EQUIPOS = [
    'Camión tolva',
    'Excavadora hidráulica',
    'Cargador frontal',
    'Bulldozer tripulado',
    'Bulldozer radiocontrolado',
    'Rodillo compactador',
    'Motoniveladora',
    'Retroexcavadora',
    'Grúa horquilla',
    'Minicargador',
    'Camión petrolero / abastecedor de combustible',
    'Camión aljibe',
    'Camión pluma',
    'Furgón de transporte de personal',
    'Camioneta',
    'Generador eléctrico (auxiliar, cuando exista)',
    'Torre de iluminación / luminaria (auxiliar, cuando exista)'
  ];

  const PASOS = [
    { clave: 'identificacion', titulo: 'Identificación', bajada: 'Quién lidera y cuándo se abre esta operación.' },
    { clave: 'area', titulo: 'Área y operación', bajada: 'El área y la operación definen qué peligros y acciones se cargan.' },
    { clave: 'personas', titulo: 'Personas y equipos presentes', bajada: 'Marca todos los cargos y familias de equipos presentes en la operación.' },
    { clave: 'criticos', titulo: 'Gestión de peligros críticos', bajada: 'Verifica en terreno cada condición antes de operar.' },
    { clave: 'complementarios', titulo: 'Gestión de peligros complementarios', bajada: 'Peligros adicionales del área, sin repetir los críticos.' },
    { clave: 'conocimiento', titulo: 'Toma de conocimiento', bajada: 'Acciones subestándar que observarás durante las operaciones.' },
    { clave: 'cierre', titulo: 'Cierre de ASA Liderazgo', bajada: 'Revisa el resumen y guarda el registro de inicio de operaciones.' }
  ];

  let CAT = null;     // catálogo
  let S = null;       // registro en curso
  let paso = 0;
  let mostrarErrores = false;

  // ---------- utilidades ----------
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ahora = () => new Date().toISOString();
  const p2 = (n) => String(n).padStart(2, '0');
  function hoyLocal() { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; }
  function fechaHora(iso) { if (!iso) return ''; const d = new Date(iso); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; }
  function hora(iso) { if (!iso) return ''; const d = new Date(iso); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; }
  function fechaLarga(ymd) { if (!ymd) return ''; const [y, m, d] = ymd.split('-'); return `${d}-${m}-${y}`; }
  function nuevoId() {
    const d = new Date();
    const r = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(16).slice(2) + Date.now().toString(16))
      .replace(/-/g, '').slice(0, 6).toUpperCase();
    return `ASAL-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}-${r}`;
  }
  function nivelClase(n) { n = (n || '').toLowerCase(); return n.startsWith('alt') ? 'alto' : n.startsWith('med') ? 'medio' : n.startsWith('baj') ? 'bajo' : ''; }
  // «ALTO – propuesto» se lee «Riesgo ALTO – propuesto»; «Revisar por exposición» se muestra tal cual.
  function textoNivel(n) { return nivelClase(n) ? `Riesgo ${n}` : (n || ''); }
  // Tipos que no son el habitual de su matriz (se destacan con una etiqueta).
  const TIPOS_HABITUALES = ['Crítico característico', 'Peligro complementario'];

  function nuevoRegistro() {
    return {
      id: nuevoId(),
      modulo: 'ASA Liderazgo',
      division: CAT.division || 'Concentradora',
      catalogo: CAT.generado,
      version_app: APP_VERSION,
      lider: localStorage.getItem(KEY_LIDER) || '',
      fecha: hoyLocal(),
      hora_apertura: ahora(),
      area: '',
      area_otra: '',
      operacion: '',          // código de la hoja «Operaciones» (SP-R, SP-T, TR-01, CA-01)
      cargos: {},             // nombre -> cantidad ('' si no se indicó)
      cargo_otro: { nombre: '', cantidad: '' },
      equipos: {},            // nombre -> cantidad
      otros_equipos: ['', '', '', ''],
      evaluaciones: {},       // idPeligro -> evaluación
      peligros_terreno: [],   // solo para área «Otra»
      complementarios_otros: [], // otros peligros complementarios agregados por el líder
      lectura: {},            // código acción -> ISO hora de lectura
      declaracion: null,
      hora_cierre: null,
      estado_cierre: null,
      paso: 0
    };
  }

  // Devuelve false si el equipo no tiene espacio (las fotos pesan).
  function guardarBorrador() {
    if (!S || S.hora_cierre) return true;
    S.paso = paso;
    try { localStorage.setItem(KEY_BORRADOR, JSON.stringify(S)); return true; } catch (e) { return false; }
  }

  const esOtra = () => S.area === 'Otra';
  const nombreArea = () => (esOtra() ? `Otra: ${S.area_otra.trim()}` : S.operacion ? `${S.area} · ${S.operacion}` : S.area);
  const operacionesDe = (area) => (CAT.operaciones || []).filter((o) => o.area === area);
  const operacionActual = () => (CAT.operaciones || []).find((o) => o.codigo === S.operacion) || null;
  // Una fila aplica si es del área y de la operación elegidas.
  const aplica = (r) => r.area === S.area && (r.ops || []).includes(S.operacion);

  function itemsCriticos() {
    if (esOtra()) return S.peligros_terreno;
    return CAT.criticos.filter(aplica);
  }
  // Otros peligros complementarios que el líder identifica en terreno (fuera del catálogo).
  function otrosComp() { return S.complementarios_otros || (S.complementarios_otros = []); }
  function itemsComplementarios() {
    return [...(esOtra() ? [] : CAT.complementarios.filter(aplica)), ...otrosComp()];
  }
  function buscarTerreno(id) { return S.peligros_terreno.find((x) => x.id === id) || otrosComp().find((x) => x.id === id); }
  function itemsAcciones() { return esOtra() ? [] : CAT.acciones.filter(aplica); }

  // ---------- evaluación de peligros ----------
  function ev(id) { return S.evaluaciones[id] || (S.evaluaciones[id] = { historial: [] }); }
  function registrarCambio(id, campo, valor) {
    const e = ev(id);
    e[campo] = valor;
    e.modificado = ahora();
    e.historial.push({ t: e.modificado, campo, valor });
  }
  // Lista de fotos de un peligro (tolera borradores de la v1.0.6, que guardaban un número).
  function fotosDe(e) { return e && Array.isArray(e.fotos) ? e.fotos : []; }
  // Deja en el historial cuántas fotos hay, sin tocar la lista de fotos.
  function anotarFotos(id) {
    const e = ev(id);
    e.modificado = ahora();
    e.historial.push({ t: e.modificado, campo: 'fotos', valor: fotosDe(e).length });
  }
  function errorItem(it) {
    const e = S.evaluaciones[it.id];
    if (it.terreno && !(it.peligro || '').trim()) return 'Describe el peligro identificado.';
    if (it.otro && !(it.condicion || '').trim()) return 'Describe la condición verificable.';
    if (!e || !e.inicial) return 'Falta evaluar.';
    if (e.inicial === 'no_aplica' && !(e.justificacion || '').trim()) return 'Justifica por qué no aplica.';
    if (e.inicial === 'no_cumple') {
      if (!(e.motivo || '').trim()) return 'Indica por qué no cumple.';
      if (!(e.medida || '').trim()) return 'Indica la medida de control aplicada.';
      if (!e.final) return 'Indica la condición final.';
      if (e.final === 'cumple' && !(e.evidencia || '').trim()) return 'Registra la evidencia de verificación en terreno.';
      if (e.final === 'cumple' && !fotosDe(e).length) return 'Adjunta al menos una foto de la verificación en terreno.';
      if (e.final === 'no_cumple') {
        if (!e.restringido) return 'Confirma que detuviste o restringiste las actividades expuestas.';
        if (!(e.gestion || '').trim()) return 'Indica la gestión / autorización pendiente.';
      }
    }
    return null;
  }
  function claseEstado(e) {
    if (!e || !e.inicial) return '';
    if (e.inicial === 'no_cumple') return e.final === 'cumple' ? 'estado-corregido' : 'estado-no_cumple';
    return 'estado-' + e.inicial;
  }
  function conteo(items) {
    const r = { total: items.length, cumple: 0, corregido: 0, pendiente: 0, no_aplica: 0, sin: 0 };
    items.forEach((it) => {
      const e = S.evaluaciones[it.id];
      if (!e || !e.inicial) r.sin++;
      else if (e.inicial === 'cumple') r.cumple++;
      else if (e.inicial === 'no_aplica') r.no_aplica++;
      else if (e.final === 'cumple') r.corregido++;
      else r.pendiente++;
    });
    return r;
  }

  // ---------- fotos de verificación (obligatorias al corregir en terreno) ----------
  function bloqueFotos(id, e) {
    const fotos = fotosDe(e);
    const miniaturas = fotos.map((f, i) => `<div class="foto">
        <img src="${esc(f.d)}" alt="Foto de verificación ${i + 1}">
        <button type="button" class="foto-quitar" data-foto-quitar="${esc(id)}" data-i="${i}" aria-label="Quitar foto ${i + 1}">×</button>
      </div>`).join('');
    const agregar = fotos.length < MAX_FOTOS ? `<label class="foto-agregar">
        <input type="file" accept="image/*" data-foto="${esc(id)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/></svg>
        <span>${fotos.length ? 'Agregar otra foto' : 'Tomar o adjuntar foto'}</span>
      </label>` : '';
    return `<div class="campo"><span class="etq">Foto de la verificación <span class="ayuda">(obligatoria · hasta ${MAX_FOTOS})</span></span>
      <div class="fotos">${miniaturas}${agregar}</div></div>`;
  }

  // Reduce la foto para que el registro pese poco (y quepa en el equipo si no hay señal).
  function comprimirFoto(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const k = Math.min(1, FOTO_LADO / Math.max(img.naturalWidth, img.naturalHeight));
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          res({ d: cv.toDataURL('image/jpeg', FOTO_CALIDAD), w: cv.width, h: cv.height, t: ahora() });
        } catch (err) { rej(err); } finally { URL.revokeObjectURL(url); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('imagen')); };
      img.src = url;
    });
  }

  async function agregarFoto(id, input) {
    const file = input.files && input.files[0];
    if (!file) return;
    let foto;
    try { foto = await comprimirFoto(file); }
    catch (err) { window.alert('No se pudo leer la imagen. Intenta con otra foto.'); return; }
    const e = ev(id);
    e.fotos = fotosDe(e).concat(foto).slice(0, MAX_FOTOS);
    anotarFotos(id);
    if (!guardarBorrador()) {
      e.fotos.pop();
      anotarFotos(id);
      guardarBorrador();
      window.alert('No queda espacio en este equipo para guardar más fotos en el borrador. Quita alguna foto o cierra registros pendientes de envío.');
    }
    repintarTarjeta(id); if (mostrarErrores) actualizarError();
  }

  function tarjetaPeligro(it) {
    const e = S.evaluaciones[it.id] || {};
    const err = mostrarErrores ? errorItem(it) : null;
    const sel = (v, campo = 'inicial') => (e[campo] === v ? 'true' : 'false');
    let cuerpo = '';
    if (e.inicial === 'cumple') {
      cuerpo = `<div class="recordatorio">${esc(RECORDATORIO_CUMPLE)}</div>`;
    } else if (e.inicial === 'no_aplica') {
      cuerpo = `<div class="bloque"><div class="campo">
        <label>Justificación <span class="ayuda">(solo si la situación no existe en el área; nunca equivale a «Cumple»)</span></label>
        <textarea data-ev="${esc(it.id)}" data-campo="justificacion">${esc(e.justificacion)}</textarea></div></div>`;
    } else if (e.inicial === 'no_cumple') {
      let fin = '';
      if (e.final === 'cumple') {
        fin = `<div class="campo"><label>Evidencia de verificación en terreno</label>
          <textarea data-ev="${esc(it.id)}" data-campo="evidencia" placeholder="Qué verificaste y cómo, quién lo constató…">${esc(e.evidencia)}</textarea></div>
          ${bloqueFotos(it.id, e)}`;
      } else if (e.final === 'no_cumple') {
        fin = `<div class="alerta"><b>Condición pendiente.</b> Detén o restringe las actividades expuestas a riesgos no controlados y gestiona la autorización antes del reinicio.</div>
          <label class="check-linea"><input type="checkbox" data-ev="${esc(it.id)}" data-campo="restringido" ${e.restringido ? 'checked' : ''}>
            <span>Detuve o restringí las actividades expuestas a este riesgo.</span></label>
          <div class="campo" style="margin-top:12px"><label>Gestión / autorización pendiente</label>
          <textarea data-ev="${esc(it.id)}" data-campo="gestion" placeholder="A quién se informó, qué falta para el reinicio…">${esc(e.gestion)}</textarea></div>
          <div class="aviso-valiente"><p>Si algo / alguien impide que tu puedas ejercer correctamente el Liderazgo Valiente, selecciona el siguiente botón.</p>
            <a class="btn btn-pri" href="liderazgo-valiente.html" target="_blank" rel="noopener">Liderazgo Valiente</a></div>`;
      }
      cuerpo = `<div class="bloque">
        <div class="campo"><label>Condición inicial: ¿por qué no cumple?</label>
          <textarea data-ev="${esc(it.id)}" data-campo="motivo">${esc(e.motivo)}</textarea></div>
        <div class="campo"><label>Medida de control aplicada</label>
          <textarea data-ev="${esc(it.id)}" data-campo="medida">${esc(e.medida)}</textarea></div>
        <div class="campo"><span class="etq">Condición final: ¿cumple luego del control?</span>
          <div class="segmento dos">
            <button type="button" class="seg cumple" data-set="final" data-id="${esc(it.id)}" data-val="cumple" aria-pressed="${sel('cumple', 'final')}">Cumple</button>
            <button type="button" class="seg no_cumple" data-set="final" data-id="${esc(it.id)}" data-val="no_cumple" aria-pressed="${sel('no_cumple', 'final')}">No cumple</button>
          </div></div>
        ${fin}
      </div>`;
    }

    let cab;
    if (it.otro) {
      cab = `<div class="peligro-cab"><span class="chip id">${esc(it.id)}</span><span class="chip">Otro peligro complementario</span>
          <button type="button" class="btn-texto" style="margin-left:auto" data-quitar="${esc(it.id)}">Quitar</button></div>
        <div class="campo"><label>Peligro identificado</label>
          <textarea data-terreno="${esc(it.id)}" data-campo="peligro" placeholder="Describe el peligro que identificaste">${esc(it.peligro)}</textarea></div>
        <div class="campo"><label>Condición verificable</label>
          <textarea data-terreno="${esc(it.id)}" data-campo="condicion" placeholder="Qué condición debe cumplirse y verificarse en terreno para controlarlo">${esc(it.condicion)}</textarea></div>`;
    } else if (it.terreno) {
      cab = `<div class="peligro-cab"><span class="chip id">${esc(it.id)}</span><span class="chip">Identificado en terreno</span>
          <button type="button" class="btn-texto" style="margin-left:auto" data-quitar="${esc(it.id)}">Quitar</button></div>
        <div class="campo"><label>Peligro identificado</label>
          <textarea data-terreno="${esc(it.id)}" data-campo="peligro" placeholder="Describe el peligro">${esc(it.peligro)}</textarea></div>
        <div class="campo"><label>Control de referencia <span class="ayuda">(opcional)</span></label>
          <textarea data-terreno="${esc(it.id)}" data-campo="control">${esc(it.control)}</textarea></div>`;
    } else {
      const tipo = it.tipo && !TIPOS_HABITUALES.includes(it.tipo) ? `<span class="chip tipo">${esc(it.tipo)}</span>` : '';
      cab = `<div class="peligro-cab"><span class="chip id">${esc(it.id)}</span><span class="chip ${nivelClase(it.nivel)}">${esc(textoNivel(it.nivel))}</span>${tipo}${it.familia ? `<span class="chip">${esc(it.familia)}</span>` : ''}${it.hprc ? `<span class="chip">${esc(it.hprc)}</span>` : ''}</div>
        <h3>${esc(it.peligro)}</h3>
        <div class="condicion"><b>Condición verificable</b>${esc(it.condicion)}</div>
        ${it.aplicabilidad ? `<p class="aplicabilidad"><b>Aplicabilidad:</b> ${esc(it.aplicabilidad)}</p>` : ''}
        <details class="ref"><summary>Ver riesgo y medidas de control de referencia</summary>
          <p><b>Riesgo / consecuencia:</b> ${esc(it.riesgo)}</p>
          ${it.respuesta ? `<p><b>Si no cumple:</b> ${esc(it.respuesta)}</p>` : ''}
          ${it.ccfv ? `<p><b>Códigos CCFV:</b> ${esc(it.ccfv)}</p>` : ''}
          ${window.ASADET.html(it.area, it.id)}</details>`;
    }

    return `<div class="peligro ${claseEstado(e)} ${err ? 'con-error' : ''}" data-tarjeta="${esc(it.id)}">
      ${cab}
      <div class="segmento inicial">
        <button type="button" class="seg cumple" data-set="inicial" data-id="${esc(it.id)}" data-val="cumple" aria-pressed="${sel('cumple')}">Cumple las condiciones verificables</button>
        <button type="button" class="seg no_cumple" data-set="inicial" data-id="${esc(it.id)}" data-val="no_cumple" aria-pressed="${sel('no_cumple')}">No cumple con las condiciones verificables</button>
        ${it.otro ? '' : `<button type="button" class="seg no_aplica" data-set="inicial" data-id="${esc(it.id)}" data-val="no_aplica" aria-pressed="${sel('no_aplica')}">No aplica</button>`}
      </div>
      ${cuerpo}
      ${err ? `<div class="alerta" style="margin-top:10px"><b>${esc(err)}</b></div>` : ''}
    </div>`;
  }

  function contadorPeligros(items) {
    const c = conteo(items);
    const ok = c.total - c.sin;
    return `<div class="contador" id="contador"><b>${ok} de ${c.total}</b> evaluados${c.pendiente ? ` · <span style="color:var(--rojo)">${c.pendiente} pendiente(s)</span>` : ''}</div>`;
  }

  // ---------- render de pasos ----------
  const R = {};

  R.identificacion = () => `
    <div class="tarjeta">
      <div class="campo"><label for="fLider">Nombre de líder ASA</label>
        <input type="text" id="fLider" data-k="lider" value="${esc(S.lider)}" placeholder="Nombre y apellido" autocomplete="name"></div>
      <div class="fila-2">
        <div class="campo"><label for="fFecha">Fecha</label>
          <input type="date" id="fFecha" data-k="fecha" value="${esc(S.fecha)}"></div>
        <div class="campo"><span class="etq">Hora de apertura</span>
          <div class="solo-lectura">${esc(hora(S.hora_apertura))} <span class="num">(automática)</span></div></div>
      </div>
      <div class="campo"><span class="etq">Identificador del registro</span>
        <div class="solo-lectura num">${esc(S.id)}</div></div>
    </div>
    <div class="nota">Cada operación distinta durante la jornada requiere un nuevo registro de ASA Liderazgo, aunque se repitan fecha, área o líder.</div>`;

  const cuenta = (lista, area, op) => lista.filter((r) => r.area === area && r.ops.includes(op)).length;

  R.area = () => {
    const areas = CAT.areas.map((a) => {
      const ops = operacionesDe(a);
      const det = ops.length === 1
        ? `${cuenta(CAT.criticos, a, ops[0].codigo)} críticos · ${cuenta(CAT.complementarios, a, ops[0].codigo)} complementarios`
        : `${ops.length} operaciones`;
      return `<button type="button" class="opcion-area" data-area="${esc(a)}" aria-pressed="${S.area === a}">${esc(a)}<small>${det}</small></button>`;
    }).join('');
    const ops = esOtra() || !S.area ? [] : operacionesDe(S.area);
    const elegirOp = ops.length > 1 ? `<div class="tarjeta">
        <h2>Operación en ${esc(S.area)}</h2>
        <p class="sub">Elige la modalidad que se ejecutará. Los peligros y acciones cambian según la operación.</p>
        <div class="vinculos">${ops.map((o) => `<button type="button" class="vinculo" data-op="${esc(o.codigo)}" aria-pressed="${S.operacion === o.codigo}">
          <b><span class="num">${esc(o.codigo)}</span> · ${esc(o.operacion)}</b>
          <small>${cuenta(CAT.criticos, S.area, o.codigo)} críticos · ${cuenta(CAT.complementarios, S.area, o.codigo)} complementarios · ${esc(o.procedimiento)}${o.criterio ? `<br>${esc(o.criterio)}` : ''}</small></button>`).join('')}</div>
      </div>` : '';
    const op = operacionActual();
    return `<div class="tarjeta"><div class="areas">${areas}
        <button type="button" class="opcion-area" data-area="Otra" aria-pressed="${esOtra()}">Otra<small>Escribir el nombre</small></button></div>
      ${op && ops.length === 1 ? `<p class="sub" style="margin:14px 0 0"><b>Operación:</b> <span class="num">${esc(op.codigo)}</span> · ${esc(op.operacion)} <span class="num">(${esc(op.procedimiento)})</span></p>` : ''}
      ${esOtra() ? `<div class="campo" style="margin-top:14px"><label for="fOtra">Nombre del área</label>
        <input type="text" id="fOtra" data-k="area_otra" value="${esc(S.area_otra)}" placeholder="Nombre del área"></div>
        <div class="nota" style="margin:12px 0 0"><b>Área no homologada.</b> No tiene catálogo de peligros aprobado. Deberás identificar en terreno los peligros de la operación. No se copian peligros de otras áreas.</div>` : ''}
    </div>
    ${elegirOp}
    ${mensajeHprc() ? '<button type="button" class="btn btn-sec" style="width:100%" id="btnHprc">Ver HPRC prioritarios de la operación</button>' : ''}`;
  };

  // ---------- mensaje de HPRC prioritarios de la operación ----------
  function mensajeHprc() { return (CAT.mensajes_hprc || {})[S.operacion] || ''; }
  function mostrarHprc() {
    const texto = mensajeHprc();
    if (!texto) return;
    const parrafos = texto.split(/\n\n+/).map((p) => {
      const lineas = p.split('\n');
      if (!/^HPRC-\d+/.test(lineas[0])) return `<p>${lineas.map(esc).join('<br>')}</p>`;
      // La biblioteca de Concentradora aún no tiene los PDF: los HPRC se listan sin enlace.
      return `<ul>${lineas.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
    }).join('');
    const d = document.createElement('dialog');
    d.className = 'dialogo-hprc';
    d.setAttribute('aria-label', 'HPRC prioritarios de la operación');
    d.innerHTML = `<h2>HPRC prioritarios · ${esc(nombreArea())}</h2><div class="dialogo-texto">${parrafos}</div>
      <button type="button" class="btn btn-pri" style="width:100%" autofocus>Entendido</button>`;
    d.querySelector('button').onclick = () => { d.close(); siguiente(); }; // «Entendido» pasa a la página siguiente
    d.addEventListener('close', () => d.remove());
    document.body.appendChild(d);
    d.showModal();
    d.querySelector('.dialogo-texto').scrollTop = 0;
  }

  function listaMulti(lista, obj, tipo) {
    return lista.map((nombre, i) => {
      const on = Object.prototype.hasOwnProperty.call(obj, nombre);
      return `<div class="item-multi ${on ? 'sel' : ''}">
        <label><input type="checkbox" data-multi="${tipo}" data-nombre="${esc(nombre)}" ${on ? 'checked' : ''}>
          <span><span class="num">${p2(i + 1)}</span> ${esc(nombre)}</span></label>
        ${on ? `<input type="number" min="1" inputmode="numeric" class="cant" placeholder="Cant." data-cant="${tipo}" data-nombre="${esc(nombre)}" value="${esc(obj[nombre])}" aria-label="Cantidad (opcional)">` : ''}
      </div>`;
    }).join('');
  }

  R.personas = () => `
    <div class="tarjeta">
      <h2>Personal involucrado: cargos</h2>
      <p class="sub">Selección múltiple. La cantidad por cargo es opcional; no se piden nombres.</p>
      <div class="multi">${listaMulti(CARGOS, S.cargos, 'cargos')}</div>
      <div class="fila-2" style="margin-top:12px">
        <div class="campo"><label for="fCargoOtro">Otro cargo (especificar)</label>
          <input type="text" id="fCargoOtro" data-k="cargo_otro.nombre" value="${esc(S.cargo_otro.nombre)}"></div>
        <div class="campo"><label for="fCargoOtroN">Cantidad <span class="ayuda">(opcional)</span></label>
          <input type="number" min="1" inputmode="numeric" id="fCargoOtroN" data-k="cargo_otro.cantidad" value="${esc(S.cargo_otro.cantidad)}"></div>
      </div>
    </div>
    <div class="tarjeta">
      <h2>Equipos y vehículos presentes</h2>
      <p class="sub">Familias de equipos, no unidades por patente. La cantidad por tipo es opcional.</p>
      <div class="multi">${listaMulti(EQUIPOS, S.equipos, 'equipos')}</div>
      <div class="fila-2" style="margin-top:12px">
        ${[0, 1, 2, 3].map((i) => `<div class="campo"><label for="fOE${i}">Otro equipo ${i + 1}</label>
          <input type="text" id="fOE${i}" data-k="otros_equipos.${i}" value="${esc(S.otros_equipos[i])}"></div>`).join('')}
      </div>
    </div>`;

  R.criticos = () => {
    const items = itemsCriticos();
    if (esOtra()) {
      return `<div class="nota"><b>Área no homologada (${esc(S.area_otra)}).</b> Agrega los peligros críticos que identifiques en terreno y evalúa cada uno.</div>
        ${contadorPeligros(items)}
        ${items.map(tarjetaPeligro).join('')}
        <button type="button" class="btn btn-sec" style="width:100%" id="btnAgregarPeligro">+ Agregar peligro identificado</button>`;
    }
    return contadorPeligros(items) + items.map(tarjetaPeligro).join('');
  };

  R.complementarios = () => {
    const items = itemsComplementarios();
    const otros = `<div class="otros-comp">
        <div class="nota"><b>¿Identificas otro peligro complementario?</b> Es importante que, si consideras otro peligro complementario, se identifique, se evalúe y se tomen las medidas de control adecuadas.</div>
        <button type="button" class="btn btn-sec" style="width:100%" id="btnAgregarOtroComp">+ Agregar otro peligro complementario</button>
      </div>`;
    const intro = esOtra() ? `<div class="nota">El área «${esc(S.area_otra)}» no tiene catálogo de peligros complementarios.</div>` : '';
    return intro + (items.length ? contadorPeligros(items) : '') + items.map(tarjetaPeligro).join('') + otros;
  };

  R.conocimiento = () => {
    const acc = itemsAcciones();
    let lista = '';
    if (esOtra()) {
      lista = `<div class="nota">El área «${esc(S.area_otra)}» no tiene lista predeterminada de acciones subestándar.</div>`;
    } else {
      const leidas = acc.filter((a) => S.lectura[a.codigo]).length;
      const grupos = {};
      acc.forEach((a) => { (grupos[a.grupo] = grupos[a.grupo] || []).push(a); });
      lista = `<div class="nota">Marcar «Leída y comprendida» significa que conoces la conducta y la observarás durante las operaciones. <b>No</b> significa que la hayas observado ni que declares un hallazgo.</div>
        <div class="contador" id="contador"><b>${leidas} de ${acc.length}</b> leídas y comprendidas</div>
        ${Object.keys(grupos).map((g) => `<div class="grupo-acc"><h3>${esc(g)}</h3>${grupos[g].map((a) => {
          const t = S.lectura[a.codigo];
          return `<label class="accion ${t ? 'leida' : ''} ${mostrarErrores && !t ? 'invalido' : ''}">
            <input type="checkbox" data-leer="${esc(a.codigo)}" ${t ? 'checked' : ''}>
            <span class="txt"><span class="cod">${esc(a.codigo)}</span>${esc(a.accion)}
              <small>${esc(textoNivel(a.nivel))} · ${esc(a.riesgo)}</small></span>
            ${t ? `<span class="marca">Leída ${esc(hora(t))}</span>` : ''}
          </label>`;
        }).join('')}</div>`).join('')}`;
    }
    const todas = esOtra() || acc.every((a) => S.lectura[a.codigo]);
    const ok = S.declaracion && S.declaracion.aceptada_en;
    return `${lista}
      <div class="declaracion ${todas ? '' : 'bloqueada'}">
        <h2>Declaración del líder ASA</h2>
        ${DECL_TEXTO.map((p) => `<p>${esc(p)}</p>`).join('')}
        <p class="version">Versión del texto: ${esc(DECL_VERSION)}</p>
        <label class="acepta"><input type="checkbox" id="chkDeclaracion" ${ok ? 'checked' : ''} ${todas ? '' : 'disabled'}>
          <span>${esc(DECL_ACEPTA)}${ok ? `<br><small style="font-weight:400;color:#CFCFCF">Aceptada a las ${esc(hora(S.declaracion.aceptada_en))}</small>` : ''}</span></label>
        ${todas ? '' : '<p class="version" style="margin-top:10px">Marca todas las acciones como leídas para habilitar la aceptación.</p>'}
      </div>`;
  };

  function filasResumen() {
    const cargos = Object.keys(S.cargos).map((k) => S.cargos[k] ? `${k} (${S.cargos[k]})` : k);
    if (S.cargo_otro.nombre.trim()) cargos.push(`Otro: ${S.cargo_otro.nombre.trim()}${S.cargo_otro.cantidad ? ` (${S.cargo_otro.cantidad})` : ''}`);
    const equipos = Object.keys(S.equipos).map((k) => S.equipos[k] ? `${k} (${S.equipos[k]})` : k);
    S.otros_equipos.filter((x) => x.trim()).forEach((x) => equipos.push(`Otro: ${x.trim()}`));
    return { cargos, equipos };
  }

  function pendientes() {
    return [...itemsCriticos(), ...itemsComplementarios()].filter((it) => {
      const e = S.evaluaciones[it.id];
      return e && e.inicial === 'no_cumple' && e.final === 'no_cumple';
    });
  }

  function bloqueCifras(titulo, c) {
    return `<div class="tarjeta"><h2>${titulo}</h2>
      <div class="cifras">
        <div class="cifra verde"><b>${c.cumple}</b><span>Cumple</span></div>
        <div class="cifra verde"><b>${c.corregido}</b><span>Corregido en terreno</span></div>
        <div class="cifra ${c.pendiente ? 'rojo' : ''}"><b>${c.pendiente}</b><span>Pendiente</span></div>
        <div class="cifra"><b>${c.no_aplica}</b><span>No aplica</span></div>
      </div></div>`;
  }

  R.cierre = () => {
    const { cargos, equipos } = filasResumen();
    const pend = pendientes();
    const acc = itemsAcciones();
    return `
      <div class="estado-final ${pend.length ? 'pend' : 'ok'}">
        ${pend.length
          ? `Inicio de operaciones con ${pend.length} condición(es) pendiente(s). No corresponde declarar cierre conforme: las actividades expuestas deben permanecer detenidas o restringidas hasta su control y autorización.`
          : 'Todas las condiciones evaluadas quedaron verificadas, corregidas o justificadas como no aplicables.'}
      </div>
      <div class="tarjeta"><table class="resumen-tabla">
        <tr><th>Registro</th><td class="num">${esc(S.id)}</td></tr>
        <tr><th>Nombre de líder ASA</th><td>${esc(S.lider)}</td></tr>
        <tr><th>Fecha · apertura</th><td>${esc(fechaLarga(S.fecha))} · ${esc(hora(S.hora_apertura))}</td></tr>
        <tr><th>Área</th><td>${esc(esOtra() ? nombreArea() : S.area)}${esOtra() ? ' <span class="chip">No homologada</span>' : ''}</td></tr>
        ${operacionActual() ? `<tr><th>Operación</th><td><span class="num">${esc(S.operacion)}</span> · ${esc(operacionActual().operacion)}</td></tr>` : ''}
        <tr><th>Cargos</th><td>${esc(cargos.join('; ') || '—')}</td></tr>
        <tr><th>Equipos</th><td>${esc(equipos.join('; ') || '—')}</td></tr>
        <tr><th>Acciones leídas</th><td>${esOtra() ? 'Sin lista predeterminada' : `${acc.filter((a) => S.lectura[a.codigo]).length} de ${acc.length}`}</td></tr>
        <tr><th>Declaración</th><td>Aceptada ${esc(hora(S.declaracion && S.declaracion.aceptada_en))}</td></tr>
      </table></div>
      ${bloqueCifras(esOtra() ? 'Peligros identificados en terreno' : 'Peligros críticos', conteo(itemsCriticos()))}
      ${esOtra() ? '' : bloqueCifras('Peligros complementarios', conteo(itemsComplementarios()))}
      ${pend.length ? `<div class="tarjeta"><h2>Condiciones pendientes</h2>${pend.map((it) => {
        const e = S.evaluaciones[it.id];
        return `<div class="alerta"><b>${esc(it.id)} · ${esc(it.peligro)}</b><br>${esc(e.gestion)}</div>`;
      }).join('')}</div>` : ''}
      <p class="sub" style="color:var(--gris);font-size:14px">Al guardar se cierra solo «ASA Liderazgo». Las acciones efectivamente observadas se declaran al final de las operaciones en «ASA Acciones sub estándar».</p>`;
  };

  // ---------- validación ----------
  const V = {
    identificacion: () => {
      if (S.lider.trim().split(/\s+/).filter(Boolean).length < 2) return 'Ingresa nombre y apellido del líder ASA.';
      if (!S.fecha) return 'Ingresa la fecha.';
      return null;
    },
    area: () => {
      if (!S.area) return 'Selecciona el área operacional.';
      if (esOtra() && !S.area_otra.trim()) return 'Escribe el nombre del área.';
      if (!esOtra() && !S.operacion) return 'Selecciona la operación que se ejecutará.';
      return null;
    },
    personas: () => {
      const hayCargo = Object.keys(S.cargos).length || S.cargo_otro.nombre.trim();
      if (!hayCargo) return 'Selecciona al menos un cargo presente.';
      const hayEquipo = Object.keys(S.equipos).length || S.otros_equipos.some((x) => x.trim());
      if (!hayEquipo) return 'Selecciona al menos un equipo o vehículo presente.';
      return null;
    },
    criticos: () => {
      const items = itemsCriticos();
      if (esOtra() && !items.length) return 'Agrega al menos un peligro identificado en terreno.';
      const malos = items.filter(errorItem);
      return malos.length ? `Faltan datos en ${malos.length} peligro(s).` : null;
    },
    complementarios: () => {
      const malos = itemsComplementarios().filter(errorItem);
      return malos.length ? `Faltan datos en ${malos.length} peligro(s).` : null;
    },
    conocimiento: () => {
      const faltan = itemsAcciones().filter((a) => !S.lectura[a.codigo]).length;
      if (faltan) return `Faltan ${faltan} acción(es) por marcar como leídas y comprendidas.`;
      if (!S.declaracion || !S.declaracion.aceptada_en) return 'Acepta la declaración del líder ASA.';
      return null;
    },
    cierre: () => null
  };

  // ---------- pintar ----------
  function pintar(scrollArriba) {
    const p = PASOS[paso];
    $('#registroId').textContent = S.id;
    $('#progresoBarra').style.width = `${((paso + 1) / PASOS.length) * 100}%`;
    $('#pasoCab').innerHTML = `<div class="paso-num">Paso ${paso + 1} de ${PASOS.length}${S.area && paso > 1 ? ` · ${esc(nombreArea())}` : ''}</div>
      <h1>${esc(p.titulo)}</h1><p>${esc(p.bajada)}</p>`;
    if (!esOtra() && S.area) window.ASADET.cargar(CAT, S.area); // textos largos del área
    $('#contenido').innerHTML = R[p.clave]();
    $('#navegacion').hidden = false;
    $('#btnAtras').textContent = paso === 0 ? 'Inicio' : 'Atrás';
    $('#btnSiguiente').textContent = paso === PASOS.length - 1 ? 'Guardar y cerrar ASA Liderazgo' : 'Siguiente';
    $('#btnSiguiente').disabled = false;
    actualizarError();
    if (scrollArriba) window.scrollTo(0, 0);
  }

  function actualizarError() {
    const box = $('#errorPaso');
    const msg = mostrarErrores ? V[PASOS[paso].clave]() : null;
    box.hidden = !msg;
    box.textContent = msg || '';
  }

  function repintarTarjeta(id) {
    const el = document.querySelector(`[data-tarjeta="${CSS.escape(id)}"]`);
    const it = [...itemsCriticos(), ...itemsComplementarios()].find((x) => x.id === id);
    if (el && it) el.outerHTML = tarjetaPeligro(it);
    const c = document.getElementById('contador');
    if (c && (PASOS[paso].clave === 'criticos' || PASOS[paso].clave === 'complementarios')) {
      c.outerHTML = contadorPeligros(PASOS[paso].clave === 'criticos' ? itemsCriticos() : itemsComplementarios());
    }
  }

  // ---------- eventos ----------
  function setRuta(obj, ruta, valor) {
    const partes = ruta.split('.');
    let o = obj;
    for (let i = 0; i < partes.length - 1; i++) o = o[partes[i]];
    o[partes[partes.length - 1]] = valor;
  }

  function onInput(evt) {
    const t = evt.target;
    if (t.dataset.k) { setRuta(S, t.dataset.k, t.value); }
    else if (t.dataset.ev && t.type !== 'checkbox') { const e = ev(t.dataset.ev); e[t.dataset.campo] = t.value; e.modificado = ahora(); }
    else if (t.dataset.cant) { S[t.dataset.cant][t.dataset.nombre] = t.value; }
    else if (t.dataset.terreno) { const it = buscarTerreno(t.dataset.terreno); if (it) it[t.dataset.campo] = t.value; }
    else return;
    guardarBorrador();
    if (mostrarErrores) actualizarError();
  }
  function onChange(evt) {
    const t = evt.target;
    if (t.dataset.foto) { agregarFoto(t.dataset.foto, t); return; }
    if (t.dataset.multi) {
      const obj = S[t.dataset.multi];
      if (t.checked) obj[t.dataset.nombre] = ''; else delete obj[t.dataset.nombre];
      guardarBorrador(); pintarConservandoScroll(); return;
    }
    if (t.dataset.leer) {
      if (t.checked) S.lectura[t.dataset.leer] = ahora(); else delete S.lectura[t.dataset.leer];
      // si se desmarca una acción, la declaración deja de estar aceptada
      if (!t.checked && S.declaracion) S.declaracion = null;
      guardarBorrador(); pintarConservandoScroll(); return;
    }
    if (t.id === 'chkDeclaracion') {
      S.declaracion = t.checked ? {
        version: DECL_VERSION, texto: DECL_TEXTO.join('\n\n'), aceptacion: DECL_ACEPTA,
        aceptada_en: ahora(), lider: S.lider.trim(), area: nombreArea()
      } : null;
      guardarBorrador(); pintarConservandoScroll(); return;
    }
    if (t.dataset.ev && t.type === 'checkbox') {
      registrarCambio(t.dataset.ev, t.dataset.campo, t.checked);
      guardarBorrador(); repintarTarjeta(t.dataset.ev); if (mostrarErrores) actualizarError();
    }
  }

  function pintarConservandoScroll() { const y = window.scrollY; pintar(false); window.scrollTo(0, y); }

  function onClick(evt) {
    const b = evt.target.closest('button');
    if (!b) return;
    if (b.dataset.fotoQuitar) {
      const id = b.dataset.fotoQuitar;
      if (!window.confirm('¿Quitar esta foto de verificación?')) return;
      const e = ev(id);
      e.fotos = fotosDe(e).filter((f, i) => i !== Number(b.dataset.i));
      anotarFotos(id);
      guardarBorrador(); repintarTarjeta(id); if (mostrarErrores) actualizarError();
      return;
    }
    if (b.id === 'btnHprc') { mostrarHprc(); return; }
    if (b.dataset.area || b.dataset.op) {
      const area = b.dataset.area || S.area;
      const ops = area === 'Otra' ? [] : operacionesDe(area);
      // Si el área tiene una sola operación, queda elegida; si tiene varias, se espera la elección.
      const op = b.dataset.op || (ops.length === 1 ? ops[0].codigo : (area === S.area ? S.operacion : ''));
      if (area === S.area && op === S.operacion) return;
      if (Object.keys(S.evaluaciones).length || S.peligros_terreno.length || otrosComp().length) {
        if (!window.confirm('Cambiar de área u operación descarta las evaluaciones ya hechas. ¿Continuar?')) return;
      }
      S.evaluaciones = {}; S.lectura = {}; S.declaracion = null; S.peligros_terreno = []; S.complementarios_otros = [];
      S.area = area; S.operacion = op;
      guardarBorrador(); pintarConservandoScroll();
      if (esOtra()) { const f = $('#fOtra'); if (f) f.focus(); }
      else if (op) mostrarHprc();
      return;
    }
    if (b.dataset.set) {
      const { id, set, val } = b.dataset;
      const e = ev(id);
      if (e[set] === val) return;
      registrarCambio(id, set, val);
      guardarBorrador(); repintarTarjeta(id); if (mostrarErrores) actualizarError();
      return;
    }
    if (b.id === 'btnAgregarPeligro') {
      const n = S.peligros_terreno.length + 1;
      let id = `PT-${p2(n)}`;
      while (S.peligros_terreno.some((x) => x.id === id)) id = `PT-${p2(Math.floor(Math.random() * 90) + 10)}`;
      S.peligros_terreno.push({ id, terreno: true, peligro: '', control: '', condicion: '', nivel: '' });
      guardarBorrador(); pintarConservandoScroll();
      const ta = document.querySelector(`[data-terreno="${id}"]`); if (ta) ta.focus();
      return;
    }
    if (b.id === 'btnAgregarOtroComp') {
      const lista = otrosComp();
      let n = lista.length + 1, id = `CO-${p2(n)}`;
      while (lista.some((x) => x.id === id)) id = `CO-${p2(++n)}`;
      lista.push({ id, terreno: true, otro: true, peligro: '', condicion: '', control: '', nivel: '' });
      guardarBorrador(); pintarConservandoScroll();
      const ta = document.querySelector(`[data-terreno="${id}"]`);
      if (ta) { ta.scrollIntoView({ behavior: 'smooth', block: 'center' }); ta.focus(); }
      return;
    }
    if (b.dataset.quitar) {
      const it = buscarTerreno(b.dataset.quitar);
      if (it && it.otro && (it.peligro || it.condicion || S.evaluaciones[it.id]) && !window.confirm('¿Quitar este peligro y su evaluación?')) return;
      S.peligros_terreno = S.peligros_terreno.filter((x) => x.id !== b.dataset.quitar);
      S.complementarios_otros = otrosComp().filter((x) => x.id !== b.dataset.quitar);
      delete S.evaluaciones[b.dataset.quitar];
      guardarBorrador(); pintarConservandoScroll();
    }
  }

  function siguiente() {
    const err = V[PASOS[paso].clave]();
    if (err) {
      mostrarErrores = true;
      pintarConservandoScroll();
      const primero = document.querySelector('.con-error, .invalido');
      if (primero) primero.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    mostrarErrores = false;
    if (paso === 0) localStorage.setItem(KEY_LIDER, S.lider.trim());
    if (paso === PASOS.length - 1) { cerrar(); return; }
    paso++;
    guardarBorrador();
    pintar(true);
  }

  function atras() {
    if (paso === 0) { window.location.href = 'index.html'; return; }
    mostrarErrores = false;
    paso--;
    guardarBorrador();
    pintar(true);
  }

  // ---------- cierre y envío ----------
  function construirEnvio() {
    const { cargos, equipos } = filasResumen();
    const crit = conteo(itemsCriticos());
    const comp = conteo(itemsComplementarios());
    const pend = pendientes();
    const filas_evaluacion = [];
    const agregar = (tipo, items) => items.forEach((it) => {
      const e = S.evaluaciones[it.id] || {};
      filas_evaluacion.push({
        tipo, id: it.id, peligro: it.peligro, nivel: it.nivel || '', condicion: it.condicion || '', control_referencia: it.terreno ? (it.control || '') : (it.hprc || ''),
        inicial: e.inicial || '', motivo: e.motivo || '', medida: e.medida || '', final: e.final || '',
        evidencia: e.evidencia || '', restringido: !!e.restringido, gestion: e.gestion || '', justificacion: e.justificacion || '',
        // Las fotos solo cuentan si la condición final quedó «Cumple» (corregida y verificada).
        fotos: e.inicial === 'no_cumple' && e.final === 'cumple' ? fotosDe(e) : [],
        modificado: fechaHora(e.modificado),
        historial: (e.historial || []).map((h) => `${fechaHora(h.t)} ${h.campo}=${h.valor}`).join(' | ')
      });
    });
    agregar(esOtra() ? 'Identificado en terreno' : 'Crítico', itemsCriticos());
    agregar('Complementario', itemsComplementarios());
    const filas_lectura = itemsAcciones().map((a) => ({ codigo: a.codigo, accion: a.accion, leida: fechaHora(S.lectura[a.codigo]) }));
    // Las fotos viajan solo en filas_evaluacion, para no enviarlas dos veces.
    const evaluaciones = {};
    Object.keys(S.evaluaciones).forEach((k) => {
      const { fotos, ...resto } = S.evaluaciones[k];
      evaluaciones[k] = { ...resto, n_fotos: Array.isArray(fotos) ? fotos.length : 0 };
    });
    return {
      ...S,
      evaluaciones,
      area_nombre: nombreArea(),
      area_homologada: !esOtra(),
      operacion_nombre: (operacionActual() || {}).operacion || '',
      operacion_procedimiento: (operacionActual() || {}).procedimiento || '',
      fuentes_catalogo: CAT.fuentes,
      catalogo_generado: CAT.generado,
      resumen: {
        fecha: S.fecha,
        hora_apertura: fechaHora(S.hora_apertura),
        hora_cierre: fechaHora(S.hora_cierre),
        cargos: cargos.join('; '),
        equipos: equipos.join('; '),
        criticos: crit, complementarios: comp,
        pendientes: pend.length,
        acciones_leidas: Object.keys(S.lectura).length,
        acciones_total: itemsAcciones().length,
        declaracion_aceptada: fechaHora(S.declaracion && S.declaracion.aceptada_en)
      },
      filas_evaluacion,
      filas_lectura
    };
  }

  async function cerrar() {
    const btn = $('#btnSiguiente');
    btn.disabled = true; btn.textContent = 'Guardando…';
    S.hora_cierre = ahora();
    const pend = pendientes().length;
    S.estado_cierre = pend ? `Inicio registrado con ${pend} pendiente(s) — no conforme` : 'Inicio registrado — condiciones verificadas';
    const reg = construirEnvio();
    let enviado = false, motivo = '';
    try { ({ enviado, motivo } = await window.ASACOLA.guardarYEnviar(reg, () => localStorage.removeItem(KEY_BORRADOR))); } catch (e) {
      S.hora_cierre = null; S.estado_cierre = null; guardarBorrador();
      btn.disabled = false; btn.textContent = 'Guardar y cerrar ASA Liderazgo';
      window.alert('No queda espacio en este teléfono para guardar el registro con sus fotos. Libera espacio y vuelve a presionar «Guardar y cerrar».');
      return;
    }
    localStorage.removeItem(KEY_BORRADOR);
    guardarEnHistorial(reg);
    pantallaFinal(reg, enviado, motivo);
  }

  function guardarEnHistorial(reg) {
    let h = [];
    try { h = JSON.parse(localStorage.getItem(KEY_HISTORIAL) || '[]'); } catch (e) { h = []; }
    h.unshift({
      id: reg.id, lider: reg.lider, fecha: reg.fecha, area: reg.area, area_otra: reg.area_otra, operacion: reg.operacion,
      area_nombre: reg.area_nombre, hora_apertura: reg.hora_apertura, hora_cierre: reg.hora_cierre,
      pendientes: reg.resumen.pendientes
    });
    localStorage.setItem(KEY_HISTORIAL, JSON.stringify(h.slice(0, 40)));
  }

  function pantallaFinal(reg, enviado, motivo) {
    $('#navegacion').hidden = true;
    $('#progresoBarra').style.width = '100%';
    $('#pasoCab').innerHTML = '';
    const sinUrl = motivo === 'sin-configurar';
    $('#contenido').innerHTML = `<div class="tarjeta final">
      <div class="icono-ok ${enviado ? '' : 'cola'}"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${enviado ? '<path d="M20 6 9 17l-5-5"/>' : '<path d="M12 8v5M12 16h.01"/>'}</svg></div>
      <h2>${enviado ? 'ASA Liderazgo guardado' : 'ASA Liderazgo cerrado en este equipo'}</h2>
      <div class="id-grande">${esc(reg.id)}</div>
      <p style="color:var(--gris)">${esc(reg.estado_cierre)} · cierre ${esc(hora(reg.hora_cierre))}</p>
      ${enviado ? '' : `<div class="nota" style="margin-top:14px;text-align:left">${sinUrl
        ? 'El envío a la planilla aún no está configurado. El registro quedó guardado en este equipo y se enviará automáticamente cuando se configure.'
        : 'El registro quedó guardado en este teléfono y se enviará solo al recuperar internet. Si cierras la página, ábrela de nuevo cuando tengas señal.'}</div>`}
      <div class="acciones-final">
        <button type="button" class="btn btn-pri" id="btnPdf">Descargar levantamiento en PDF</button>
        <button type="button" class="btn btn-sec" id="btnNuevo">Nuevo ASA Liderazgo (otra operación)</button>
        <a class="btn btn-osc" href="index.html">Volver al inicio</a>
      </div></div>`;
    $('#btnNuevo').onclick = () => { S = nuevoRegistro(); paso = 0; mostrarErrores = false; guardarBorrador(); pintar(true); };
    $('#btnPdf').onclick = async () => {
      const b = $('#btnPdf');
      b.disabled = true; b.textContent = 'Generando PDF…';
      try { await window.ASAPDF.descargar(window.ASAPDF.desdeEnvio(reg)); }
      catch (e) { window.alert('No se pudo generar el PDF. Inténtalo de nuevo.'); }
      b.disabled = false; b.textContent = 'Descargar levantamiento en PDF';
    };
    actualizarAvisoCola();
    window.scrollTo(0, 0);
  }

  function actualizarAvisoCola() {
    const n = window.ASACOLA.total, box = $('#avisoCola');
    box.hidden = !n;
    if (!n) return;
    box.innerHTML = `Tienes ${n} registro(s) por enviar. Se enviarán solos con internet. <button type="button" class="btn btn-sec btn-peq" id="btnReintentar">Enviar ahora</button>`;
    $('#btnReintentar').onclick = async () => {
      const quedan = await window.ASACOLA.reintentar();
      if (quedan) window.alert(`Aún faltan ${quedan} registro(s) por enviar. Siguen guardados en este teléfono. Revisa tu internet.`);
    };
  }

  // ---------- inicio ----------
  function ofrecerBorrador(b) {
    $('#navegacion').hidden = true;
    $('#pasoCab').innerHTML = `<div class="paso-num">Registro sin terminar</div><h1>¿Continuar ASA Liderazgo?</h1>`;
    $('#contenido').innerHTML = `<div class="tarjeta">
      <table class="resumen-tabla">
        <tr><th>Registro</th><td class="num">${esc(b.id)}</td></tr>
        <tr><th>Líder</th><td>${esc(b.lider || '—')}</td></tr>
        <tr><th>Apertura</th><td>${esc(fechaHora(b.hora_apertura))}</td></tr>
        <tr><th>Área</th><td>${esc(b.area === 'Otra' ? `Otra: ${b.area_otra}` : (b.area ? `${b.area}${b.operacion ? ` · ${b.operacion}` : ''}` : '—'))}</td></tr>
        <tr><th>Avance</th><td>Paso ${(b.paso || 0) + 1} de ${PASOS.length}</td></tr>
      </table>
      <div class="acciones-final">
        <button type="button" class="btn btn-pri" id="btnContinuar">Continuar este registro</button>
        <button type="button" class="btn btn-sec" id="btnDescartar">Empezar uno nuevo (descarta el borrador)</button>
      </div></div>`;
    $('#btnContinuar').onclick = () => {
      S = b; paso = b.paso || 0;
      // Si las matrices cambiaron, lo leído y declarado correspondía a otros textos.
      if (S.catalogo !== CAT.generado) {
        S.catalogo = CAT.generado; S.lectura = {}; S.declaracion = null;
        if (S.area) paso = Math.min(paso, PASOS.findIndex((p) => p.clave === 'criticos'));
        guardarBorrador();
        window.alert('Las matrices del área se actualizaron desde que abriste este registro. Revisa de nuevo las condiciones: hay textos cambiados y peligros nuevos por evaluar.');
      }
      pintar(true);
    };
    $('#btnDescartar').onclick = () => {
      if (!window.confirm('Se descartará el borrador sin guardar. ¿Continuar?')) return;
      localStorage.removeItem(KEY_BORRADOR);
      S = nuevoRegistro(); paso = 0; guardarBorrador(); pintar(true);
    };
  }

  async function iniciar() {
    const cont = $('#contenido');
    cont.addEventListener('input', onInput);
    cont.addEventListener('change', onChange);
    cont.addEventListener('click', onClick);
    $('#btnSiguiente').addEventListener('click', siguiente);
    $('#btnAtras').addEventListener('click', atras);

    try {
      const r = await fetch('catalogo.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error(r.status);
      CAT = await r.json();
    } catch (e) {
      cont.innerHTML = '<div class="alerta">No se pudo cargar el catálogo de peligros. Revisa la conexión y recarga la página.</div>';
      return;
    }

    window.ASACOLA.alCambiar(actualizarAvisoCola);

    let borrador = null;
    try { borrador = JSON.parse(localStorage.getItem(KEY_BORRADOR) || 'null'); } catch (e) { borrador = null; }
    // Solo se ofrece continuar si el borrador tiene avance real (no al solo abrir y salir).
    const conAvance = borrador && borrador.id && !borrador.hora_cierre && ((borrador.paso || 0) > 0 || borrador.area);
    if (conAvance) { ofrecerBorrador(borrador); return; }
    S = nuevoRegistro();
    paso = 0;
    guardarBorrador();
    pintar(true);
  }

  window.addEventListener('beforeunload', guardarBorrador);
  iniciar();
})();
