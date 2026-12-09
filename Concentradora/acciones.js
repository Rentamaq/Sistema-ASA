/* ASA Acciones sub estándar Concentradora · Renta Maq
 * Declaración AL FINAL de las operaciones de las acciones subestándar
 * efectivamente observadas. Módulo independiente de «ASA Liderazgo».
 * Flujo: Identificación, vínculo, área y operación → Acciones → Cierre y declaración.
 */
(function () {
  'use strict';

  const APP_VERSION = '1.0.0-conc';
  const MODULO = 'ASA Acciones sub estándar';
  // Claves propias de Concentradora: no se mezclan con el sistema TMF si comparten dominio.
  const KEY_BORRADOR = 'asaConc.acciones.borrador.v1';
  const KEY_LIDER = 'asaConc.ultimoLider';
  const KEY_HISTORIAL_LIDERAZGO = 'asaConc.liderazgo.historial.v1';
  // A17–A19 están reservados en la matriz para nuevas acciones detectadas en terreno.
  const CODIGOS_RESERVADOS = ['A17', 'A18', 'A19'];

  const DECL_VERSION = '8.2 · propuesta brief v2.0 (26-11-2026)';
  const DECL_TEXTO = [
    'Como líder ASA, declaro que al finalizar las operaciones he registrado las acciones subestándar efectivamente observadas durante mi supervisión, indicando sus detalles, fecha, hora, ubicación, medidas adoptadas y condición de cierre. Declaro que las situaciones de riesgo no controlado fueron intervenidas e informadas cuando correspondía, sin esperar a este registro de cierre, y que toda desviación pendiente permanece identificada para su seguimiento. Las acciones señaladas como no observadas solo reflejan el alcance de mi observación.'
  ];
  const DECL_ACEPTA = 'He leído, comprendo y acepto esta declaración, y confirmo que la información registrada corresponde a lo observado durante mi supervisión.';

  const ESTADOS = { si: 'Sí, observada', no_observada: 'No observada durante mi supervisión', no_aplica: 'No aplica' };
  const RESULTADOS = { verificado: 'Control verificado', pendiente: 'Pendiente de cierre' };

  const PASOS = [
    { clave: 'identificacion', titulo: 'Identificación', bajada: 'Quién declara y a qué operación corresponde.' },
    { clave: 'acciones', titulo: 'Acciones del área', bajada: 'Para cada acción, indica si la observaste durante tu supervisión.' },
    { clave: 'cierre', titulo: 'Cierre y declaración', bajada: 'Revisa el resumen, acepta la declaración y guarda.' }
  ];

  let CAT = null;
  let S = null;
  let paso = 0;
  let mostrarErrores = false;

  // ---------- utilidades ----------
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ahora = () => new Date().toISOString();
  const p2 = (n) => String(n).padStart(2, '0');
  function hoyLocal() { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; }
  function ahoraLocalInput() { const d = new Date(); return `${hoyLocal()}T${p2(d.getHours())}:${p2(d.getMinutes())}`; }
  function fechaHora(iso) { if (!iso) return ''; const d = new Date(iso); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; }
  function hora(iso) { if (!iso) return ''; const d = new Date(iso); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; }
  function fechaLarga(ymd) { if (!ymd) return ''; const [y, m, d] = ymd.split('-'); return `${d}-${m}-${y}`; }
  function legibleInput(v) { return v ? v.replace('T', ' ') : ''; }
  function aleatorio(n) {
    return (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(16).slice(2) + Date.now().toString(16))
      .replace(/-/g, '').slice(0, n).toUpperCase();
  }
  function nuevoId() {
    const d = new Date();
    return `ASAA-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}-${aleatorio(6)}`;
  }
  function nivelClase(n) { n = (n || '').toLowerCase(); return n.startsWith('alt') ? 'alto' : n.startsWith('med') ? 'medio' : ''; }
  function textoNivel(n) { return nivelClase(n) ? `Riesgo ${n}` : (n || ''); }

  function nuevoRegistro() {
    return {
      id: nuevoId(),
      modulo: MODULO,
      division: CAT.division || 'Concentradora',
      operacion: '',    // código de la hoja «Operaciones» (SP-R, SP-T, TR-01, CA-01)
      version_app: APP_VERSION,
      lider: localStorage.getItem(KEY_LIDER) || '',
      fecha: hoyLocal(),
      hora_apertura: ahora(),
      vinculo: { tipo: '', id_liderazgo: '', hora_apertura_liderazgo: '' }, // tipo: equipo | manual | ninguno
      area: '',
      area_otra: '',
      respuestas: {},   // código -> { estado, justificacion, eventos: [], historial: [] }
      adicionales: [],  // acciones no listadas: { codigo, accion, eventos: [] }
      declaracion: null,
      hora_cierre: null,
      estado_cierre: null,
      paso: 0
    };
  }
  function nuevoEvento() {
    return { eid: aleatorio(8), descripcion: '', lugar: '', fecha_hora: '', medida: '', responsable: '', resultado: '', pendiente: '', creado: ahora() };
  }

  function guardarBorrador() { if (S && !S.hora_cierre) { S.paso = paso; localStorage.setItem(KEY_BORRADOR, JSON.stringify(S)); } }
  function leerJSON(k, def) { try { return JSON.parse(localStorage.getItem(k) || 'null') || def; } catch (e) { return def; } }
  const historialLiderazgo = () => leerJSON(KEY_HISTORIAL_LIDERAZGO, []);

  const esOtra = () => S.area === 'Otra';
  const nombreArea = () => (esOtra() ? `Otra: ${S.area_otra.trim()}` : S.operacion ? `${S.area} · ${S.operacion}` : S.area);
  const operacionesDe = (area) => (CAT.operaciones || []).filter((o) => o.area === area);
  const operacionActual = () => (CAT.operaciones || []).find((o) => o.codigo === S.operacion) || null;
  const acciones = () => (esOtra() || !S.area || !S.operacion ? []
    : CAT.acciones.filter((a) => a.area === S.area && (a.ops || []).includes(S.operacion)));
  const resp = (cod) => S.respuestas[cod] || (S.respuestas[cod] = { estado: '', justificacion: '', eventos: [], historial: [] });
  const vinculoBloqueaArea = () => S.vinculo.tipo === 'equipo';

  // ---------- validación ----------
  function errorEvento(e) {
    if (!e.descripcion.trim()) return 'Describe objetivamente la conducta observada.';
    if (!e.lugar.trim()) return 'Indica el lugar o frente.';
    if (!e.fecha_hora) return 'Indica la fecha y hora del hecho.';
    if (e.fecha_hora > ahoraLocalInput()) return 'La fecha y hora del hecho no puede ser futura.';
    if (!e.medida.trim()) return 'Indica la intervención o medida inmediata aplicada.';
    if (!e.resultado) return 'Indica el resultado de la intervención.';
    if (e.resultado === 'pendiente' && !e.pendiente.trim()) return 'Describe el pendiente y su seguimiento.';
    return null;
  }
  function errorAccion(a) {
    const r = S.respuestas[a.codigo];
    if (!r || !r.estado) return 'Falta responder.';
    if (r.estado === 'no_aplica' && !r.justificacion.trim()) return 'Justifica por qué no aplica.';
    if (r.estado === 'si') {
      if (!r.eventos.length) return 'Agrega al menos un evento observado.';
      const i = r.eventos.findIndex(errorEvento);
      if (i >= 0) return `Evento ${i + 1}: ${errorEvento(r.eventos[i])}`;
    }
    return null;
  }
  function errorAdicional(x) {
    if (!x.accion.trim()) return 'Describe la acción observada.';
    if (!x.eventos.length) return 'Agrega al menos un evento.';
    const i = x.eventos.findIndex(errorEvento);
    if (i >= 0) return `Evento ${i + 1}: ${errorEvento(x.eventos[i])}`;
    return null;
  }

  const V = {
    identificacion: () => {
      if (S.lider.trim().split(/\s+/).filter(Boolean).length < 2) return 'Ingresa nombre y apellido del líder ASA.';
      if (!S.fecha) return 'Ingresa la fecha.';
      if (!S.vinculo.tipo) return 'Indica a qué ASA Liderazgo corresponde, o marca «Sin vínculo».';
      if (S.vinculo.tipo === 'manual' && !S.vinculo.id_liderazgo.trim()) return 'Escribe el identificador del ASA Liderazgo.';
      if (!S.area) return 'Selecciona el área operacional.';
      if (esOtra() && !S.area_otra.trim()) return 'Escribe el nombre del área.';
      if (!esOtra() && !S.operacion) return 'Selecciona la operación ejecutada.';
      return null;
    },
    acciones: () => {
      const malas = acciones().filter(errorAccion).length;
      const malasAd = S.adicionales.filter(errorAdicional).length;
      if (malas) return `Faltan datos en ${malas} acción(es) del área.`;
      if (malasAd) return `Faltan datos en ${malasAd} acción(es) no listada(s).`;
      return null;
    },
    cierre: () => (!S.declaracion || !S.declaracion.aceptada_en ? 'Acepta la declaración para cerrar el registro.' : null)
  };

  // ---------- conteos ----------
  function todosLosEventos() {
    const out = [];
    acciones().forEach((a) => {
      const r = S.respuestas[a.codigo];
      if (r && r.estado === 'si') r.eventos.forEach((e) => out.push({ codigo: a.codigo, accion: a.accion, tipo: 'Listada', e }));
    });
    S.adicionales.forEach((x) => x.eventos.forEach((e) => out.push({ codigo: x.codigo, accion: x.accion, tipo: 'No listada', e })));
    return out;
  }
  function conteo() {
    const acc = acciones();
    const r = { total: acc.length, respondidas: 0, si: 0, no_observada: 0, no_aplica: 0 };
    acc.forEach((a) => { const x = S.respuestas[a.codigo]; if (x && x.estado) { r.respondidas++; r[x.estado]++; } });
    const ev = todosLosEventos();
    r.eventos = ev.length;
    r.verificados = ev.filter((x) => x.e.resultado === 'verificado').length;
    r.pendientes = ev.filter((x) => x.e.resultado === 'pendiente').length;
    r.adicionales = S.adicionales.length;
    return r;
  }

  // ---------- render ----------
  function htmlEvento(e, i, dueño, tipo) {
    const err = mostrarErrores ? errorEvento(e) : null;
    const d = `data-dueno="${esc(dueño)}" data-tipo="${tipo}" data-eid="${esc(e.eid)}"`;
    return `<div class="evento ${err ? 'con-error' : ''}">
      <div class="evento-cab"><b>Evento ${i + 1}</b>
        <button type="button" class="btn-texto" data-quitar-evento ${d}>Quitar evento</button></div>
      <div class="campo"><label>Descripción objetiva de la conducta</label>
        <textarea data-ev-campo="descripcion" ${d} placeholder="Qué se observó, sin juicios ni nombres si no es necesario">${esc(e.descripcion)}</textarea></div>
      <div class="fila-2">
        <div class="campo"><label>Lugar / frente</label>
          <input type="text" data-ev-campo="lugar" ${d} value="${esc(e.lugar)}"></div>
        <div class="campo"><label>Fecha y hora del hecho</label>
          <input type="datetime-local" data-ev-campo="fecha_hora" ${d} value="${esc(e.fecha_hora)}" max="${ahoraLocalInput()}"></div>
      </div>
      <div class="campo"><label>Intervención y medida inmediata aplicada</label>
        <textarea data-ev-campo="medida" ${d} placeholder="Medida inmediata y corrección realizada">${esc(e.medida)}</textarea></div>
      <div class="campo"><label>Responsable o derivación <span class="ayuda">(si corresponde)</span></label>
        <input type="text" data-ev-campo="responsable" ${d} value="${esc(e.responsable)}"></div>
      <div class="campo"><span class="etq">Resultado de la intervención</span>
        <div class="segmento dos">
          <button type="button" class="seg cumple" data-resultado="verificado" ${d} aria-pressed="${e.resultado === 'verificado'}">Control verificado</button>
          <button type="button" class="seg no_cumple" data-resultado="pendiente" ${d} aria-pressed="${e.resultado === 'pendiente'}">Pendiente de cierre</button>
        </div></div>
      ${e.resultado === 'pendiente' ? `<div class="campo"><label>Pendiente y seguimiento</label>
        <textarea data-ev-campo="pendiente" ${d} placeholder="Qué falta, quién lo sigue y cuándo">${esc(e.pendiente)}</textarea></div>` : ''}
      ${err ? `<div class="alerta"><b>${esc(err)}</b></div>` : ''}
    </div>`;
  }

  function tarjetaAccion(a) {
    const r = S.respuestas[a.codigo] || {};
    const err = mostrarErrores ? errorAccion(a) : null;
    const b = (v, txt) => `<button type="button" class="seg ${v}" data-estado="${v}" data-cod="${esc(a.codigo)}" aria-pressed="${r.estado === v}">${txt}</button>`;
    let cuerpo = '';
    if (r.estado === 'si') {
      cuerpo = `${r.eventos.map((e, i) => htmlEvento(e, i, a.codigo, 'lista')).join('')}
        <button type="button" class="btn btn-sec btn-peq" style="margin-top:10px" data-agregar-evento data-dueno="${esc(a.codigo)}" data-tipo="lista">+ Registrar otro evento de ${esc(a.codigo)}</button>`;
    } else if (r.estado === 'no_aplica') {
      cuerpo = `<div class="bloque"><div class="campo"><label>Justificación</label>
        <textarea data-just="${esc(a.codigo)}">${esc(r.justificacion)}</textarea></div></div>`;
    }
    return `<div class="peligro ${r.estado ? 'estado-' + r.estado : ''} ${err ? 'con-error' : ''}" data-tarjeta="${esc(a.codigo)}">
      <div class="peligro-cab"><span class="chip id">${esc(a.codigo)}</span><span class="chip ${nivelClase(a.nivel)}">${esc(textoNivel(a.nivel))}</span><span class="chip">${esc(a.grupo)}</span></div>
      <h3>${esc(a.accion)}</h3>
      ${a.aplicabilidad ? `<p class="aplicabilidad"><b>Aplicabilidad:</b> ${esc(a.aplicabilidad)}</p>` : ''}
      <details class="ref"><summary>Ver riesgo e intervención sugerida</summary>
        <p><b>Peligro asociado:</b> ${esc(a.peligro)}</p>
        <p><b>Riesgo / consecuencia:</b> ${esc(a.riesgo)}</p>
        ${a.criterio ? `<p><b>Cómo reconocerla:</b> ${esc(a.criterio)}</p>` : ''}
        <p><b>Intervención sugerida:</b> ${esc(a.intervencion)}</p>
        ${a.hprc ? `<p><b>HPRC:</b> ${esc(a.hprc)}</p>` : ''}
        ${window.ASADET.html(a.area, a.codigo)}</details>
      <span class="etq" style="margin-top:12px">¿Se observó?</span>
      <div class="segmento" style="margin-top:0">${b('si', 'Sí')}${b('no_observada', 'No observada')}${b('no_aplica', 'No aplica')}</div>
      ${cuerpo}
      ${err && !(r.estado === 'si' && r.eventos.length) ? `<div class="alerta"><b>${esc(err)}</b></div>` : ''}
    </div>`;
  }

  function tarjetaAdicional(x) {
    const err = mostrarErrores ? errorAdicional(x) : null;
    return `<div class="peligro estado-si ${err ? 'con-error' : ''}" data-tarjeta="${esc(x.codigo)}">
      <div class="peligro-cab"><span class="chip id">${esc(x.codigo)}</span><span class="chip">No listada</span>
        <button type="button" class="btn-texto" style="margin-left:auto" data-quitar-adicional="${esc(x.codigo)}">Quitar</button></div>
      <div class="campo"><label>Acción subestándar observada</label>
        <textarea data-adicional="${esc(x.codigo)}" placeholder="Describe la conducta observada">${esc(x.accion)}</textarea></div>
      ${x.eventos.map((e, i) => htmlEvento(e, i, x.codigo, 'adicional')).join('')}
      <button type="button" class="btn btn-sec btn-peq" style="margin-top:10px" data-agregar-evento data-dueno="${esc(x.codigo)}" data-tipo="adicional">+ Registrar otro evento</button>
      ${err && !x.eventos.length ? `<div class="alerta"><b>${esc(err)}</b></div>` : ''}
    </div>`;
  }

  function contador() {
    const c = conteo();
    return `<div class="contador" id="contador"><b>${c.respondidas} de ${c.total}</b> respondidas · ${c.si} observada(s)${c.pendientes ? ` · <span style="color:var(--rojo)">${c.pendientes} pendiente(s) de cierre</span>` : ''}</div>`;
  }

  const R = {};

  R.identificacion = () => {
    const hist = historialLiderazgo();
    const delDia = hist.filter((h) => h.fecha === S.fecha);
    const otros = hist.filter((h) => h.fecha !== S.fecha).slice(0, 5);
    const opcion = (h) => `<button type="button" class="vinculo" data-vincular="${esc(h.id)}" aria-pressed="${S.vinculo.tipo === 'equipo' && S.vinculo.id_liderazgo === h.id}">
        <b>${esc(h.area_nombre)} · apertura ${esc(hora(h.hora_apertura))}</b>
        <small>${esc(fechaLarga(h.fecha))} · ${esc(h.lider)} · <span class="num">${esc(h.id)}</span>${h.pendientes ? ` · ${h.pendientes} pendiente(s)` : ''}</small></button>`;
    const areas = CAT.areas.map((a) => `<button type="button" class="opcion-area" data-area="${esc(a)}" aria-pressed="${S.area === a}" ${vinculoBloqueaArea() ? 'disabled' : ''}>${esc(a)}</button>`).join('');
    const opsArea = esOtra() || !S.area ? [] : operacionesDe(S.area);
    const op = operacionActual();
    return `
      <div class="nota"><b>Este registro se completa al final de las operaciones.</b> Una acción peligrosa observada durante la jornada exige intervención inmediata, sin esperar a este registro.</div>
      <div class="tarjeta">
        <div class="campo"><label for="fLider">Nombre de líder ASA</label>
          <input type="text" id="fLider" data-k="lider" value="${esc(S.lider)}" placeholder="Nombre y apellido" autocomplete="name"></div>
        <div class="fila-2">
          <div class="campo"><label for="fFecha">Fecha</label>
            <input type="date" id="fFecha" data-k="fecha" data-repintar value="${esc(S.fecha)}"></div>
          <div class="campo"><span class="etq">Hora de inicio del registro</span>
            <div class="solo-lectura">${esc(hora(S.hora_apertura))} <span class="num">(automática)</span></div></div>
        </div>
      </div>
      <div class="tarjeta">
        <h2>¿A qué ASA Liderazgo corresponde?</h2>
        <p class="sub">El registro de inicio de las operaciones que estás cerrando. Puede haber varios el mismo día.</p>
        <div class="vinculos">
          ${delDia.length ? delDia.map(opcion).join('') : `<p class="sub" style="margin:0">No hay ASA Liderazgo de esta fecha cerrados en este equipo.</p>`}
          ${otros.length ? `<details class="ref"><summary>Ver registros de otras fechas</summary><div class="vinculos" style="margin-top:8px">${otros.map(opcion).join('')}</div></details>` : ''}
          <button type="button" class="vinculo" data-vinculo-tipo="manual" aria-pressed="${S.vinculo.tipo === 'manual'}">
            <b>Escribir el identificador</b><small>Si el ASA Liderazgo se hizo en otro teléfono (ej.: ASAL-20261126-0815-A1B2C3)</small></button>
          ${S.vinculo.tipo === 'manual' ? `<input type="text" data-k="vinculo.id_liderazgo" value="${esc(S.vinculo.id_liderazgo)}" placeholder="ASAL-…" style="font-family:Consolas,monospace">` : ''}
          <button type="button" class="vinculo" data-vinculo-tipo="ninguno" aria-pressed="${S.vinculo.tipo === 'ninguno'}">
            <b>Sin vínculo a ASA Liderazgo</b><small>El registro quedará identificado como «sin vínculo a ASA Liderazgo».</small></button>
        </div>
      </div>
      <div class="tarjeta">
        <h2>Área operacional</h2>
        ${vinculoBloqueaArea() ? '<p class="sub">Tomada del ASA Liderazgo vinculado.</p>' : '<p class="sub">Carga solo la lista de acciones de esta área.</p>'}
        <div class="areas">${areas}
          <button type="button" class="opcion-area" data-area="Otra" aria-pressed="${esOtra()}" ${vinculoBloqueaArea() ? 'disabled' : ''}>Otra<small>Escribir el nombre</small></button></div>
        ${esOtra() ? `<div class="campo" style="margin-top:14px"><label for="fOtra">Nombre del área</label>
          <input type="text" id="fOtra" data-k="area_otra" value="${esc(S.area_otra)}" ${vinculoBloqueaArea() ? 'disabled' : ''}></div>
          <div class="nota" style="margin:12px 0 0">Área no homologada: no tiene lista predeterminada. Podrás registrar las acciones observadas como acciones no listadas.</div>` : ''}
        ${opsArea.length > 1 ? `<span class="etq" style="margin-top:16px">Operación</span>
          <div class="vinculos">${opsArea.map((o) => `<button type="button" class="vinculo" data-op="${esc(o.codigo)}" aria-pressed="${S.operacion === o.codigo}" ${vinculoBloqueaArea() ? 'disabled' : ''}>
            <b><span class="num">${esc(o.codigo)}</span> · ${esc(o.operacion)}</b><small>${esc(o.procedimiento)}</small></button>`).join('')}</div>`
          : op ? `<p class="sub" style="margin:14px 0 0"><b>Operación:</b> <span class="num">${esc(op.codigo)}</span> · ${esc(op.operacion)}</p>` : ''}
      </div>`;
  };

  R.acciones = () => {
    const acc = acciones();
    const grupos = {};
    acc.forEach((a) => { (grupos[a.grupo] = grupos[a.grupo] || []).push(a); });
    const lista = acc.length
      ? Object.keys(grupos).map((g) => `<div class="seccion-titulo">${esc(g)}</div>${grupos[g].map(tarjetaAccion).join('')}`).join('')
      : `<div class="nota">El área «${esc(nombreArea())}» no tiene lista predeterminada de acciones.</div>`;
    return `
      <div class="nota">Responde cada acción según lo que <b>tú observaste</b>. «No observada» no certifica que la conducta no haya ocurrido; solo refleja el alcance de tu observación.</div>
      ${acc.length ? contador() : ''}
      ${lista}
      <div class="seccion-titulo">Acciones no listadas</div>
      <p class="sub" style="color:var(--gris);font-size:14px;margin-bottom:10px">Conductas observadas que no están en la lista del área. Usan los códigos reservados A17, A18 y A19.</p>
      ${S.adicionales.map(tarjetaAdicional).join('')}
      <button type="button" class="btn btn-sec" style="width:100%" id="btnAgregarAdicional">+ Agregar acción no listada</button>`;
  };

  R.cierre = () => {
    const c = conteo();
    const ev = todosLosEventos();
    const vinc = S.vinculo.tipo === 'ninguno' ? 'Sin vínculo a ASA Liderazgo' : S.vinculo.id_liderazgo;
    const ok = S.declaracion && S.declaracion.aceptada_en;
    return `
      <div class="estado-final ${c.pendientes ? 'pend' : 'ok'}">
        ${c.pendientes ? `${c.pendientes} hallazgo(s) quedan pendientes de cierre y se mantendrán identificados para su seguimiento.`
          : c.eventos ? 'Todos los hallazgos registrados tienen control verificado.' : 'No se registraron acciones observadas durante tu supervisión.'}
      </div>
      <div class="tarjeta"><table class="resumen-tabla">
        <tr><th>Registro</th><td class="num">${esc(S.id)}</td></tr>
        <tr><th>Nombre de líder ASA</th><td>${esc(S.lider)}</td></tr>
        <tr><th>Fecha</th><td>${esc(fechaLarga(S.fecha))}</td></tr>
        <tr><th>ASA Liderazgo</th><td class="${S.vinculo.tipo === 'ninguno' ? '' : 'num'}">${esc(vinc)}</td></tr>
        <tr><th>Área</th><td>${esc(nombreArea())}</td></tr>
      </table>
      ${c.total ? `<div class="cifras">
        <div class="cifra rojo"><b>${c.si}</b><span>Observadas</span></div>
        <div class="cifra"><b>${c.no_observada}</b><span>No observadas</span></div>
        <div class="cifra"><b>${c.no_aplica}</b><span>No aplica</span></div>
        <div class="cifra"><b>${c.adicionales}</b><span>No listadas</span></div>
      </div>` : ''}</div>
      ${ev.length ? `<div class="tarjeta"><h2>Hallazgos registrados (${ev.length})</h2>${ev.map((x) => `
        <div class="${x.e.resultado === 'pendiente' ? 'alerta' : 'recordatorio'}" style="font-weight:400">
          <b>${esc(x.codigo)} · ${esc(x.accion)}</b><br>
          ${esc(legibleInput(x.e.fecha_hora))} · ${esc(x.e.lugar)} — ${esc(RESULTADOS[x.e.resultado] || '')}
          ${x.e.resultado === 'pendiente' ? `<br>Pendiente: ${esc(x.e.pendiente)}` : ''}</div>`).join('')}</div>` : ''}
      <div class="declaracion">
        <h2>Declaración del líder ASA al cierre</h2>
        ${DECL_TEXTO.map((p) => `<p>${esc(p)}</p>`).join('')}
        <p class="version">Versión del texto: ${esc(DECL_VERSION)}</p>
        <label class="acepta"><input type="checkbox" id="chkDeclaracion" ${ok ? 'checked' : ''}>
          <span>${esc(DECL_ACEPTA)}${ok ? `<br><small style="font-weight:400;color:#CFCFCF">Aceptada a las ${esc(hora(S.declaracion.aceptada_en))}</small>` : ''}</span></label>
      </div>`;
  };

  // ---------- pintar ----------
  function pintar(scrollArriba) {
    const p = PASOS[paso];
    $('#registroId').textContent = S.id;
    $('#progresoBarra').style.width = `${((paso + 1) / PASOS.length) * 100}%`;
    $('#pasoCab').innerHTML = `<div class="paso-num">Paso ${paso + 1} de ${PASOS.length}${S.area && paso > 0 ? ` · ${esc(nombreArea())}` : ''}</div>
      <h1>${esc(p.titulo)}</h1><p>${esc(p.bajada)}</p>`;
    if (!esOtra() && S.area) window.ASADET.cargar(CAT, S.area); // textos largos del área
    $('#contenido').innerHTML = R[p.clave]();
    $('#navegacion').hidden = false;
    $('#btnAtras').textContent = paso === 0 ? 'Inicio' : 'Atrás';
    $('#btnSiguiente').textContent = paso === PASOS.length - 1 ? 'Guardar y cerrar' : 'Siguiente';
    $('#btnSiguiente').disabled = false;
    actualizarError();
    if (scrollArriba) window.scrollTo(0, 0);
  }
  function repintar() { const y = window.scrollY; pintar(false); window.scrollTo(0, y); }
  function actualizarError() {
    const msg = mostrarErrores ? V[PASOS[paso].clave]() : null;
    $('#errorPaso').hidden = !msg;
    $('#errorPaso').textContent = msg || '';
  }
  function repintarTarjeta(cod) {
    const el = document.querySelector(`[data-tarjeta="${CSS.escape(cod)}"]`);
    if (!el) return repintar();
    const a = acciones().find((x) => x.codigo === cod);
    const ad = S.adicionales.find((x) => x.codigo === cod);
    el.outerHTML = a ? tarjetaAccion(a) : tarjetaAdicional(ad);
    const c = document.getElementById('contador');
    if (c) c.outerHTML = contador();
    if (mostrarErrores) actualizarError();
  }

  // ---------- eventos ----------
  function setRuta(obj, ruta, valor) {
    const partes = ruta.split('.');
    let o = obj;
    for (let i = 0; i < partes.length - 1; i++) o = o[partes[i]];
    o[partes[partes.length - 1]] = valor;
  }
  function eventosDe(t) {
    const d = t.dataset.dueno;
    return t.dataset.tipo === 'adicional' ? S.adicionales.find((x) => x.codigo === d).eventos : resp(d).eventos;
  }
  function eventoDe(t) { return eventosDe(t).find((e) => e.eid === t.dataset.eid); }
  function registrarCambio(cod, campo, valor) { resp(cod).historial.push({ t: ahora(), campo, valor }); }

  function onInput(evt) {
    const t = evt.target;
    if (t.dataset.k) setRuta(S, t.dataset.k, t.value);
    else if (t.dataset.evCampo) { const e = eventoDe(t); e[t.dataset.evCampo] = t.value; e.modificado = ahora(); }
    else if (t.dataset.just) resp(t.dataset.just).justificacion = t.value;
    else if (t.dataset.adicional) S.adicionales.find((x) => x.codigo === t.dataset.adicional).accion = t.value;
    else return;
    guardarBorrador();
    if (mostrarErrores) actualizarError();
  }

  function onChange(evt) {
    const t = evt.target;
    if (t.hasAttribute('data-repintar')) { repintar(); return; }
    if (t.id === 'chkDeclaracion') {
      S.declaracion = t.checked ? { version: DECL_VERSION, texto: DECL_TEXTO.join('\n\n'), aceptacion: DECL_ACEPTA, aceptada_en: ahora(), lider: S.lider.trim(), area: nombreArea() } : null;
      guardarBorrador(); repintar();
    }
  }

  function siguienteCodigoAdicional() {
    const usados = new Set(S.adicionales.map((x) => x.codigo));
    const libre = CODIGOS_RESERVADOS.find((c) => !usados.has(c));
    if (libre) return libre;
    let n = 1;
    while (usados.has(`AX-${p2(n)}`)) n++;
    return `AX-${p2(n)}`;
  }

  function onClick(evt) {
    const b = evt.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.vincular) {
      const h = historialLiderazgo().find((x) => x.id === d.vincular);
      if (!h) return;
      const otra = S.area !== h.area || S.operacion !== (h.operacion || '');
      if (S.area && otra && Object.keys(S.respuestas).length && !window.confirm('El ASA Liderazgo elegido es de otra área u operación. Se descartarán las respuestas ya ingresadas. ¿Continuar?')) return;
      if (otra) { S.respuestas = {}; }
      S.vinculo = { tipo: 'equipo', id_liderazgo: h.id, hora_apertura_liderazgo: h.hora_apertura };
      S.area = h.area; S.area_otra = h.area_otra || ''; S.operacion = h.operacion || '';
      if (!S.lider.trim()) S.lider = h.lider;
      guardarBorrador(); repintar(); return;
    }
    if (d.vinculoTipo) {
      S.vinculo = { tipo: d.vinculoTipo, id_liderazgo: d.vinculoTipo === 'manual' && S.vinculo.tipo === 'manual' ? S.vinculo.id_liderazgo : '', hora_apertura_liderazgo: '' };
      guardarBorrador(); repintar(); return;
    }
    if (d.area || d.op) {
      const area = d.area || S.area;
      const ops = area === 'Otra' ? [] : operacionesDe(area);
      // Si el área tiene una sola operación, queda elegida; si tiene varias, se espera la elección.
      const op = d.op || (ops.length === 1 ? ops[0].codigo : (area === S.area ? S.operacion : ''));
      if (area === S.area && op === S.operacion) return;
      if (Object.keys(S.respuestas).length && !window.confirm('Cambiar de área u operación descarta las respuestas ya ingresadas. ¿Continuar?')) return;
      S.respuestas = {};
      S.area = area; S.operacion = op;
      guardarBorrador(); repintar(); return;
    }
    if (d.estado) {
      const r = resp(d.cod);
      if (r.estado === d.estado) return;
      r.estado = d.estado;
      registrarCambio(d.cod, 'estado', d.estado);
      if (d.estado === 'si' && !r.eventos.length) r.eventos.push(nuevoEvento());
      guardarBorrador(); repintarTarjeta(d.cod); return;
    }
    if (b.hasAttribute('data-agregar-evento')) {
      eventosDe(b).push(nuevoEvento());
      guardarBorrador(); repintarTarjeta(d.dueno); return;
    }
    if (b.hasAttribute('data-quitar-evento')) {
      const lista = eventosDe(b);
      const e = eventoDe(b);
      const tieneDatos = e && (e.descripcion || e.medida || e.lugar);
      if (tieneDatos && !window.confirm('¿Quitar este evento y sus datos?')) return;
      lista.splice(lista.indexOf(e), 1);
      if (d.tipo === 'lista') registrarCambio(d.dueno, 'evento_quitado', e.eid);
      guardarBorrador(); repintarTarjeta(d.dueno); return;
    }
    if (d.resultado) {
      const e = eventoDe(b);
      e.resultado = d.resultado; e.modificado = ahora();
      if (d.tipo === 'lista') registrarCambio(d.dueno, `resultado ${e.eid}`, d.resultado);
      guardarBorrador(); repintarTarjeta(d.dueno); return;
    }
    if (b.id === 'btnAgregarAdicional') {
      const codigo = siguienteCodigoAdicional();
      S.adicionales.push({ codigo, accion: '', eventos: [nuevoEvento()] });
      guardarBorrador(); repintar();
      const ta = document.querySelector(`[data-adicional="${codigo}"]`); if (ta) ta.focus();
      return;
    }
    if (d.quitarAdicional) {
      if (!window.confirm('¿Quitar esta acción no listada y sus eventos?')) return;
      S.adicionales = S.adicionales.filter((x) => x.codigo !== d.quitarAdicional);
      guardarBorrador(); repintar();
    }
  }

  function siguiente() {
    const err = V[PASOS[paso].clave]();
    if (err) {
      mostrarErrores = true;
      repintar();
      const primero = document.querySelector('.con-error');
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
    const c = conteo();
    const filas_respuesta = acciones().map((a) => {
      const r = S.respuestas[a.codigo] || {};
      return {
        codigo: a.codigo, accion: a.accion, grupo: a.grupo, nivel: a.nivel,
        estado: ESTADOS[r.estado] || '', justificacion: r.justificacion || '',
        eventos: r.estado === 'si' ? r.eventos.length : 0,
        historial: (r.historial || []).map((h) => `${fechaHora(h.t)} ${h.campo}=${h.valor}`).join(' | ')
      };
    });
    const filas_evento = todosLosEventos().map((x, i) => ({
      n: i + 1, codigo: x.codigo, accion: x.accion, tipo: x.tipo,
      descripcion: x.e.descripcion, lugar: x.e.lugar, fecha_hora: legibleInput(x.e.fecha_hora),
      medida: x.e.medida, responsable: x.e.responsable,
      resultado: RESULTADOS[x.e.resultado] || '', pendiente: x.e.pendiente,
      registrado: fechaHora(x.e.creado), modificado: fechaHora(x.e.modificado || x.e.creado)
    }));
    return {
      ...S,
      area_nombre: nombreArea(),
      area_homologada: !esOtra(),
      operacion_nombre: (operacionActual() || {}).operacion || '',
      vinculo_texto: S.vinculo.tipo === 'ninguno' ? 'Sin vínculo a ASA Liderazgo' : S.vinculo.id_liderazgo.trim(),
      vinculo_origen: { equipo: 'Registro de este equipo', manual: 'Identificador ingresado a mano', ninguno: 'Sin vínculo' }[S.vinculo.tipo],
      fuentes_catalogo: { acciones: CAT.fuentes.acciones },
      catalogo_generado: CAT.generado,
      resumen: {
        fecha: S.fecha, hora_apertura: fechaHora(S.hora_apertura), hora_cierre: fechaHora(S.hora_cierre),
        acciones_total: c.total, observadas: c.si, no_observadas: c.no_observada, no_aplica: c.no_aplica,
        no_listadas: c.adicionales, eventos: c.eventos, verificados: c.verificados, pendientes: c.pendientes,
        declaracion_aceptada: fechaHora(S.declaracion && S.declaracion.aceptada_en)
      },
      filas_respuesta,
      filas_evento
    };
  }

  async function cerrar() {
    const btn = $('#btnSiguiente');
    btn.disabled = true; btn.textContent = 'Guardando…';
    S.hora_cierre = ahora();
    const c = conteo();
    S.estado_cierre = c.pendientes ? `Cerrado con ${c.pendientes} hallazgo(s) pendiente(s) de cierre`
      : c.eventos ? `Cerrado — ${c.eventos} hallazgo(s) con control verificado` : 'Cerrado — sin acciones observadas';
    const reg = construirEnvio();
    let enviado = false, motivo = '';
    try { ({ enviado, motivo } = await window.ASACOLA.guardarYEnviar(reg, () => localStorage.removeItem(KEY_BORRADOR))); } catch (e) {
      S.hora_cierre = null; S.estado_cierre = null; guardarBorrador();
      btn.disabled = false; btn.textContent = 'Guardar y cerrar';
      window.alert('No queda espacio en este teléfono para guardar el registro. Libera espacio y vuelve a presionar el botón.');
      return;
    }
    localStorage.removeItem(KEY_BORRADOR);
    pantallaFinal(reg, enviado, motivo);
  }

  function descargar(reg) {
    const blob = new Blob([JSON.stringify(reg, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${reg.id}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function pantallaFinal(reg, enviado, motivo) {
    $('#navegacion').hidden = true;
    $('#progresoBarra').style.width = '100%';
    $('#pasoCab').innerHTML = '';
    const sinUrl = motivo === 'sin-configurar';
    $('#contenido').innerHTML = `<div class="tarjeta final">
      <div class="icono-ok ${enviado ? '' : 'cola'}"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${enviado ? '<path d="M20 6 9 17l-5-5"/>' : '<path d="M12 8v5M12 16h.01"/>'}</svg></div>
      <h2>${enviado ? 'Acciones sub estándar guardadas' : 'Registro cerrado en este equipo'}</h2>
      <div class="id-grande">${esc(reg.id)}</div>
      <p style="color:var(--gris)">${esc(reg.estado_cierre)} · cierre ${esc(hora(reg.hora_cierre))}</p>
      ${enviado ? '' : `<div class="nota" style="margin-top:14px;text-align:left">${sinUrl
        ? 'El envío a la planilla aún no está configurado. El registro quedó guardado en este equipo y se enviará cuando se configure.'
        : 'El registro quedó guardado en este teléfono y se enviará solo al recuperar internet. Si cierras la página, ábrela de nuevo cuando tengas señal.'}</div>`}
      <div class="acciones-final">
        <a class="btn btn-pri" href="index.html">Volver al inicio</a>
        <button type="button" class="btn btn-sec btn-peq" id="btnDescargar">Descargar copia del registro</button>
      </div></div>`;
    $('#btnDescargar').onclick = () => descargar(reg);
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
    $('#pasoCab').innerHTML = `<div class="paso-num">Registro sin terminar</div><h1>¿Continuar el registro?</h1>`;
    $('#contenido').innerHTML = `<div class="tarjeta">
      <table class="resumen-tabla">
        <tr><th>Registro</th><td class="num">${esc(b.id)}</td></tr>
        <tr><th>Líder</th><td>${esc(b.lider || '—')}</td></tr>
        <tr><th>Fecha</th><td>${esc(fechaLarga(b.fecha))}</td></tr>
        <tr><th>Área</th><td>${esc(b.area === 'Otra' ? `Otra: ${b.area_otra}` : (b.area ? `${b.area}${b.operacion ? ` · ${b.operacion}` : ''}` : '—'))}</td></tr>
        <tr><th>Avance</th><td>Paso ${(b.paso || 0) + 1} de ${PASOS.length}</td></tr>
      </table>
      <div class="acciones-final">
        <button type="button" class="btn btn-pri" id="btnContinuar">Continuar este registro</button>
        <button type="button" class="btn btn-sec" id="btnDescartar">Empezar uno nuevo (descarta el borrador)</button>
      </div></div>`;
    $('#btnContinuar').onclick = () => { S = b; paso = b.paso || 0; pintar(true); };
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
      cont.innerHTML = '<div class="alerta">No se pudo cargar el catálogo de acciones. Revisa la conexión y recarga la página.</div>';
      return;
    }

    window.ASACOLA.alCambiar(actualizarAvisoCola);

    const borrador = leerJSON(KEY_BORRADOR, null);
    // Solo se ofrece continuar si el borrador tiene avance real (no al solo abrir y salir).
    const conAvance = borrador && borrador.id && !borrador.hora_cierre &&
      ((borrador.paso || 0) > 0 || borrador.area || (borrador.vinculo && borrador.vinculo.tipo));
    if (conAvance) { ofrecerBorrador(borrador); return; }
    S = nuevoRegistro();
    paso = 0;
    guardarBorrador();
    pintar(true);
  }

  window.addEventListener('beforeunload', guardarBorrador);
  iniciar();
})();
