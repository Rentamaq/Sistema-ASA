/* PDF de ASA Liderazgo · Renta Maq
 * Genera el PDF del levantamiento directamente en el navegador, sin librerías
 * externas (funciona sin conexión). Usa las fuentes estándar Helvetica.
 *
 * Uso:
 *   ASAPDF.descargar(ASAPDF.desdeEnvio(reg))     // registro recién cerrado
 *   ASAPDF.descargar(ASAPDF.desdeHoja(registro)) // registro leído de la planilla
 */
(function () {
  'use strict';

  // ---------- métricas Helvetica (WinAnsi 32–255, unidades /1000) ----------
  const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500];
  const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];
  // Caracteres Unicode que en WinAnsi no coinciden con Latin-1.
  const WIN = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F, 0x2212: 0x2D, 0x2010: 0x2D, 0x2011: 0x2D, 0x00A0: 0x20, 0x2009: 0x20, 0x202F: 0x20 };

  function aWin(str) {
    let out = '';
    for (const ch of String(str == null ? '' : str)) {
      const c = ch.codePointAt(0);
      if (c === 9) out += ' ';
      else if (c < 32) continue;
      else if (c < 127 || (c >= 160 && c <= 255)) out += String.fromCharCode(c);
      else if (WIN[c]) out += String.fromCharCode(WIN[c]);
      else {
        const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
        const b = base.codePointAt(0);
        out += (base.length === 1 && b < 127) ? base : '?';
      }
    }
    return out;
  }
  function ancho(winStr, size, bold) {
    const t = bold ? W_BOLD : W_REG;
    let w = 0;
    for (let i = 0; i < winStr.length; i++) { const c = winStr.charCodeAt(i); w += (c >= 32 ? (t[c - 32] || 556) : 0); }
    return (w * size) / 1000;
  }
  const escPdf = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const n2 = (v) => (Math.round(v * 100) / 100).toString();

  // Corta un texto en líneas que caben en «w» puntos.
  function cortar(texto, size, bold, w) {
    const lineas = [];
    String(texto == null ? '' : texto).split(/\r?\n/).forEach((parrafo) => {
      const palabras = aWin(parrafo).split(' ').filter((x, i, a) => x !== '' || a.length === 1);
      let linea = '';
      palabras.forEach((pal) => {
        const prueba = linea ? linea + ' ' + pal : pal;
        if (ancho(prueba, size, bold) <= w) { linea = prueba; return; }
        if (linea) lineas.push(linea);
        // palabra más larga que la línea: se corta por caracteres
        while (ancho(pal, size, bold) > w) {
          let k = pal.length;
          while (k > 1 && ancho(pal.slice(0, k), size, bold) > w) k--;
          lineas.push(pal.slice(0, k));
          pal = pal.slice(k);
        }
        linea = pal;
      });
      lineas.push(linea);
    });
    return lineas;
  }

  // ---------- colores ----------
  const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const C = {
    naranjo: hex('#E88305'), naranjoSuave: hex('#FDF1E3'), carbon: hex('#3F3F3F'), carbonOsc: hex('#2B2B2B'),
    gris: hex('#6B6B6B'), grisClaro: hex('#9A9A9A'), linea: hex('#E2E2E2'), fondo: hex('#F5F5F4'),
    verde: hex('#2E7D4F'), verdeSuave: hex('#E7F4EC'), rojo: hex('#C62828'), rojoSuave: hex('#FDECEA'), blanco: [1, 1, 1]
  };

  // ---------- documento ----------
  const PW = 595.28, PH = 841.89, M = 40, ANCHO = PW - 2 * M, PIE = 34;

  function Doc(opts) {
    this.paginas = [];
    this.logo = opts.logo || null;
    this.encabezado = opts.encabezado || '';
    this.y = 0;
  }
  Doc.prototype.op = function (s) { this.paginas[this.paginas.length - 1].push(s); };
  Doc.prototype.nuevaPagina = function () {
    this.paginas.push([]);
    if (this.paginas.length > 1) {
      // encabezado corto en páginas siguientes
      this.texto(M, M, this.encabezado, 8, true, C.gris);
      this.rect(M, M + 6, ANCHO, 1.2, C.naranjo);
      this.y = M + 22;
    } else {
      this.y = M;
    }
  };
  Doc.prototype.libre = function () { return PH - PIE - 8 - this.y; };
  Doc.prototype.asegurar = function (h) { if (h > this.libre()) this.nuevaPagina(); };
  Doc.prototype.color = function (c, relleno) { return `${n2(c[0])} ${n2(c[1])} ${n2(c[2])} ${relleno ? 'rg' : 'RG'}`; };
  // y = línea base, medida desde arriba
  Doc.prototype.texto = function (x, y, str, size, bold, color) {
    const s = /^[\x00-\xff]*$/.test(str) ? str : aWin(str);
    this.op(`BT ${this.color(color || C.carbon, true)} /${bold ? 'F2' : 'F1'} ${n2(size)} Tf ${n2(x)} ${n2(PH - y)} Td (${escPdf(s)}) Tj ET`);
  };
  Doc.prototype.textoDer = function (xDer, y, str, size, bold, color) {
    const s = aWin(str);
    this.texto(xDer - ancho(s, size, bold), y, s, size, bold, color);
  };
  Doc.prototype.rect = function (x, y, w, h, relleno, borde) {
    let s = '';
    if (relleno) s += this.color(relleno, true) + ' ';
    if (borde) s += this.color(borde, false) + ' 0.6 w ';
    s += `${n2(x)} ${n2(PH - y - h)} ${n2(w)} ${n2(h)} re ${relleno && borde ? 'B' : relleno ? 'f' : 'S'}`;
    this.op(s);
  };
  // Párrafo con salto de página por línea. Devuelve la altura usada.
  Doc.prototype.parrafo = function (x, w, str, size, bold, color, interlinea) {
    const lh = size * (interlinea || 1.32);
    cortar(str, size, bold, w).forEach((l) => {
      if (lh > this.libre()) this.nuevaPagina();
      this.y += lh;
      this.texto(x, this.y - lh * 0.24, l, size, bold, color);
    });
  };
  Doc.prototype.imagen = function (x, y, w, h, nombre) { this.op(`q ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${n2(PH - y - h)} cm /${nombre || 'Im1'} Do Q`); };
  // Foto JPEG (dataURL) de verificación: se registra como /FtN y se dibuja.
  Doc.prototype.foto = function (f, x, y, w, h) {
    if (!this.fotos) this.fotos = [];
    this.fotos.push({ datos: atob(String(f.d).split(',')[1] || ''), w: f.w, h: f.h });
    this.imagen(x, y, w, h, `Ft${this.fotos.length}`);
  };

  Doc.prototype.pies = function (izq) {
    const total = this.paginas.length;
    const gen = `Generado ${fmtFechaHora(new Date().toISOString())}`;
    this.paginas.forEach((ops, i) => {
      const guardado = this.paginas.length;
      this.paginas.push(ops); // escribir en la página i
      const yl = PH - PIE + 6;
      this.rect(M, yl - 12, ANCHO, 0.6, C.linea);
      this.texto(M, yl, izq, 7.5, false, C.grisClaro);
      this.textoDer(PW - M, yl, `${gen} · Página ${i + 1} de ${total}`, 7.5, false, C.grisClaro);
      this.paginas.length = guardado;
    });
  };

  Doc.prototype.binario = function () {
    const objs = [];
    const add = (s) => { objs.push(s); return objs.length; };
    const catalogo = add(null);
    const paginasId = add(null);
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    let im = 0;
    if (this.logo) {
      im = add(`<< /Type /XObject /Subtype /Image /Width ${this.logo.w} /Height ${this.logo.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${this.logo.datos.length} >>\nstream\n${this.logo.datos}\nendstream`);
    }
    const xobj = [];
    if (im) xobj.push(`/Im1 ${im} 0 R`);
    (this.fotos || []).forEach((f, i) => {
      const n = add(`<< /Type /XObject /Subtype /Image /Width ${f.w} /Height ${f.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${f.datos.length} >>\nstream\n${f.datos}\nendstream`);
      xobj.push(`/Ft${i + 1} ${n} 0 R`);
    });
    const recursos = `<< /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >>${xobj.length ? ` /XObject << ${xobj.join(' ')} >>` : ''} >>`;
    const kids = [];
    this.paginas.forEach((ops) => {
      const cont = ops.join('\n');
      const c = add(`<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`);
      kids.push(add(`<< /Type /Page /Parent ${paginasId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources ${recursos} /Contents ${c} 0 R >>`));
    });
    objs[catalogo - 1] = `<< /Type /Catalog /Pages ${paginasId} 0 R >>`;
    objs[paginasId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;

    let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offs = [];
    objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    offs.forEach((o) => { out += `${String(o).padStart(10, '0')} 00000 n \n`; });
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalogo} 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const bytes = new Uint8Array(out.length);
    for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
    return bytes;
  };

  // ---------- utilidades de fecha ----------
  const p2 = (n) => String(n).padStart(2, '0');
  function fmtFechaHora(v) {
    if (!v) return '';
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(v)) return `${v.slice(8, 10)}-${v.slice(5, 7)}-${v.slice(0, 4)} ${v.slice(11, 16)}`;
    const d = new Date(v);
    if (isNaN(d)) return String(v);
    return `${p2(d.getDate())}-${p2(d.getMonth() + 1)}-${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  }
  function fmtFecha(v) {
    if (!v) return '';
    const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : String(v);
  }
  function soloHora(v) { const f = fmtFechaHora(v); return f.length >= 16 ? f.slice(11, 16) : f; }

  // ---------- normalización ----------
  const clave = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const verdad = (v) => v === true || /^(si|true|1|x|verdadero)$/.test(clave(v));
  const num = (v) => { const n = Number(v); return isFinite(n) ? n : 0; };

  function estadoEval(e) {
    const ini = clave(e.inicial), fin = clave(e.final);
    if (!ini) return { txt: 'Sin evaluar', color: C.grisClaro, fondo: C.fondo };
    if (ini === 'cumple') return { txt: 'Cumple', color: C.verde, fondo: C.verdeSuave };
    if (ini === 'no_aplica') return { txt: 'No aplica', color: C.gris, fondo: C.fondo };
    if (fin === 'cumple') return { txt: 'Corregido en terreno', color: C.verde, fondo: C.verdeSuave };
    return { txt: 'Pendiente', color: C.rojo, fondo: C.rojoSuave };
  }
  function contar(evs) {
    const r = { total: evs.length, cumple: 0, corregido: 0, pendiente: 0, no_aplica: 0 };
    evs.forEach((e) => {
      const t = estadoEval(e).txt;
      if (t === 'Cumple') r.cumple++; else if (t === 'No aplica') r.no_aplica++;
      else if (t === 'Corregido en terreno') r.corregido++; else if (t === 'Pendiente') r.pendiente++;
    });
    return r;
  }
  const etiquetaValor = (v) => ({ cumple: 'Cumple', no_cumple: 'No cumple', no_aplica: 'No aplica' }[clave(v)] || String(v || ''));

  // Registro recién cerrado en liderazgo.js (objeto de construirEnvio).
  function desdeEnvio(reg) {
    const r = reg.resumen || {};
    const evs = (reg.filas_evaluacion || []).map((f) => ({ ...f }));
    return {
      id: reg.id, lider: reg.lider, fecha: reg.fecha,
      apertura: r.hora_apertura || reg.hora_apertura, cierre: r.hora_cierre || reg.hora_cierre,
      area: reg.area_nombre || reg.area, homologada: reg.area_homologada !== false,
      cargos: r.cargos || '', equipos: r.equipos || '', estado: reg.estado_cierre || '',
      criticos: evs.filter((e) => e.tipo !== 'Complementario'),
      complementarios: evs.filter((e) => e.tipo === 'Complementario'),
      lectura: (reg.filas_lectura || []).map((l) => ({ codigo: l.codigo, accion: l.accion, leida: l.leida })),
      acciones_total: r.acciones_total != null ? r.acciones_total : (reg.filas_lectura || []).length,
      decl_version: reg.declaracion ? reg.declaracion.version : '',
      decl_texto: reg.declaracion ? reg.declaracion.texto : '',
      decl_aceptacion: reg.declaracion ? reg.declaracion.aceptacion : '',
      decl_aceptada: r.declaracion_aceptada || (reg.declaracion && reg.declaracion.aceptada_en) || ''
    };
  }

  // Registro leído desde la planilla: { cab: {columna: valor}, peligros: [...], lectura: [...] }.
  function desdeHoja(x) {
    const g = (obj, nombre) => { const k = clave(nombre); for (const c in obj) if (clave(c) === k) return obj[c]; return ''; };
    const cab = x.cab || {};
    const evs = (x.peligros || []).map((p) => ({
      tipo: g(p, 'Tipo'), id: g(p, 'ID peligro'), peligro: g(p, 'Peligro'), nivel: g(p, 'Nivel'),
      condicion: g(p, 'Condición verificable'), inicial: g(p, 'Evaluación inicial'), motivo: g(p, '¿Por qué no cumple?'),
      medida: g(p, 'Medida de control aplicada'), final: g(p, 'Condición final'), evidencia: g(p, 'Evidencia de verificación'),
      restringido: verdad(g(p, 'Actividad detenida/restringida')), gestion: g(p, 'Gestión / autorización'),
      justificacion: g(p, 'Justificación No aplica'), modificado: g(p, 'Última modificación'),
      fotos_enlaces: String(g(p, 'Fotos de verificación') || '').replace(/\s*\n\s*/g, ' · ')
    }));
    return {
      id: g(cab, 'ID registro'), lider: g(cab, 'Nombre de líder ASA'), fecha: g(cab, 'Fecha'),
      apertura: g(cab, 'Hora apertura'), cierre: g(cab, 'Hora cierre'),
      area: g(cab, 'Área'), homologada: !/^(no|false)$/.test(clave(g(cab, 'Área homologada'))),
      cargos: g(cab, 'Cargos'), equipos: g(cab, 'Equipos'), estado: g(cab, 'Estado de cierre'),
      criticos: evs.filter((e) => clave(e.tipo) !== 'complementario'),
      complementarios: evs.filter((e) => clave(e.tipo) === 'complementario'),
      lectura: (x.lectura || []).map((l) => ({ codigo: g(l, 'Código'), accion: g(l, 'Acción subestándar'), leida: g(l, 'Leída y comprendida') })),
      acciones_total: num(g(cab, 'Acciones del área')),
      acciones_leidas: num(g(cab, 'Acciones leídas')),
      // Si los detalles no vinieron, se usan los totales de la fila principal.
      totales: {
        criticos: { total: num(g(cab, 'Críticos: total')), cumple: num(g(cab, 'Críticos: cumple')), corregido: num(g(cab, 'Críticos: corregido')), pendiente: num(g(cab, 'Críticos: pendiente')), no_aplica: num(g(cab, 'Críticos: no aplica')) },
        complementarios: { total: num(g(cab, 'Complem.: total')), cumple: num(g(cab, 'Complem.: cumple')), corregido: num(g(cab, 'Complem.: corregido')), pendiente: num(g(cab, 'Complem.: pendiente')), no_aplica: num(g(cab, 'Complem.: no aplica')) }
      },
      decl_version: g(cab, 'Declaración versión'), decl_texto: '', decl_aceptacion: '',
      decl_aceptada: g(cab, 'Declaración aceptada')
    };
  }

  // ---------- logo ----------
  function cargarLogo() {
    return new Promise((res) => {
      const img = new Image();
      img.onload = () => {
        try {
          const esc = 3, h = 30;
          const w = (img.naturalWidth / img.naturalHeight) * h;
          const cv = document.createElement('canvas');
          cv.width = Math.round(w * esc); cv.height = Math.round(h * esc);
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          const datos = atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]);
          res({ datos, w: cv.width, h: cv.height, ancho: w, alto: h });
        } catch (e) { res(null); }
      };
      img.onerror = () => res(null);
      img.src = 'logo-rentamaq.png';
    });
  }

  // ---------- armado del informe ----------
  function titulo(doc, txt, sub) {
    doc.asegurar(46);
    doc.y += 16;
    doc.rect(M, doc.y, 3, 14, C.naranjo);
    doc.texto(M + 10, doc.y + 11, txt, 12, true, C.carbonOsc);
    if (sub) doc.textoDer(PW - M, doc.y + 11, sub, 8.5, false, C.gris);
    doc.y += 22;
  }

  function tablaDatos(doc, filas) {
    const lw = 138, vw = ANCHO - lw - 16;
    filas.forEach(([k, v], i) => {
      const lineas = cortar(v || '—', 9, false, vw);
      const h = Math.max(1, lineas.length) * 12 + 9;
      doc.asegurar(h);
      if (i % 2 === 0) doc.rect(M, doc.y, ANCHO, h, C.fondo);
      doc.texto(M + 8, doc.y + 14, k, 8.5, true, C.gris);
      lineas.forEach((l, j) => doc.texto(M + lw + 8, doc.y + 14 + j * 12, l, 9, false, C.carbonOsc));
      doc.y += h;
    });
  }

  function tablaCifras(doc, filas) {
    const cols = ['', 'Total', 'Cumple', 'Corregido', 'Pendiente', 'No aplica'];
    const w0 = 170, wc = (ANCHO - w0) / 5;
    doc.asegurar(22 + filas.length * 22);
    doc.rect(M, doc.y, ANCHO, 20, C.carbon);
    cols.forEach((c, i) => { if (i) doc.textoDer(M + w0 + wc * i - 8, doc.y + 13.5, c, 8.5, true, C.blanco); });
    doc.y += 20;
    filas.forEach(([nombre, c], i) => {
      if (i % 2) doc.rect(M, doc.y, ANCHO, 22, C.fondo);
      doc.texto(M + 8, doc.y + 14.5, nombre, 9, true, C.carbonOsc);
      [c.total, c.cumple, c.corregido, c.pendiente, c.no_aplica].forEach((v, j) => {
        const col = j === 3 && v ? C.rojo : (j === 1 || j === 2) && v ? C.verde : C.carbonOsc;
        doc.textoDer(M + w0 + wc * (j + 1) - 8, doc.y + 14.5, String(v), 9.5, true, col);
      });
      doc.y += 22;
    });
    doc.rect(M, doc.y, ANCHO, 0.6, C.linea);
  }

  function tarjetaPeligro(doc, e) {
    const st = estadoEval(e);
    const x = M + 12, w = ANCHO - 28;
    const bloques = [];
    const meta = [e.id, e.nivel ? `Riesgo ${e.nivel}` : '', e.tipo === 'Identificado en terreno' ? 'Identificado en terreno' : ''].filter(Boolean).join(' · ');
    bloques.push({ l: cortar(e.peligro || '(sin descripción)', 9.5, true, w - 120), s: 9.5, b: true, c: C.carbonOsc });
    if (e.condicion) bloques.push({ l: cortar(`Condición verificable: ${e.condicion}`, 8, false, w), s: 8, b: false, c: C.gris });
    const det = [];
    if (clave(e.inicial) === 'no_cumple') {
      det.push(['Condición inicial', 'No cumple']);
      det.push(['¿Por qué no cumple?', e.motivo]);
      det.push(['Medida de control aplicada', e.medida]);
      det.push(['Condición final', etiquetaValor(e.final)]);
      if (clave(e.final) === 'cumple') {
        det.push(['Evidencia de verificación', e.evidencia]);
        // Desde la planilla llegan los enlaces a Drive en vez de las fotos.
        if (e.fotos_enlaces) det.push(['Fotos de verificación', e.fotos_enlaces]);
      }
      if (clave(e.final) === 'no_cumple') {
        det.push(['Actividad detenida/restringida', e.restringido ? 'Sí' : 'No']);
        det.push(['Gestión / autorización pendiente', e.gestion]);
      }
    } else if (clave(e.inicial) === 'no_aplica') {
      det.push(['Justificación', e.justificacion]);
    }
    det.filter((d) => d[1]).forEach(([k, v]) => bloques.push({ l: cortar(`${k}: ${v}`, 8.5, false, w), s: 8.5, b: false, c: C.carbon, k }));

    const fotos = clave(e.final) === 'cumple' ? (e.fotos || []).filter((f) => f && f.d && f.w && f.h) : [];
    const FH = 120, GAP = 8;
    const anchoFoto = fotos.length ? Math.min(...fotos.map((f) => FH * f.w / f.h), (w - GAP * (fotos.length - 1)) / fotos.length) : 0;
    const altoFotos = fotos.length ? FH + 8 : 0;
    const alto = 18 + bloques.reduce((a, b) => a + b.l.length * b.s * 1.3 + 3, 0) + altoFotos + 6;
    doc.asegurar(Math.min(alto, 260));
    const y0 = doc.y;
    const entero = alto <= doc.libre();
    if (entero) {
      doc.rect(M, y0, ANCHO, alto, C.blanco, C.linea);
      doc.rect(M, y0, 3.5, alto, st.color);
    }
    // cabecera: meta + estado
    doc.texto(x, y0 + 12, meta, 7.5, true, C.grisClaro);
    const etq = st.txt.toUpperCase();
    const ew = ancho(aWin(etq), 7, true) + 12;
    doc.rect(PW - M - 8 - ew, y0 + 4, ew, 12, st.fondo);
    doc.texto(PW - M - 8 - ew + 6, y0 + 12.6, etq, 7, true, st.color);
    doc.y = y0 + 16;
    bloques.forEach((b) => {
      b.l.forEach((l, j) => {
        const lh = b.s * 1.3;
        if (lh > doc.libre()) doc.nuevaPagina();
        doc.y += lh;
        if (b.k && j === 0 && l.startsWith(aWin(b.k + ':'))) {
          const pre = aWin(b.k + ':');
          doc.texto(x, doc.y - 2, pre, b.s, true, C.carbonOsc);
          doc.texto(x + ancho(pre, b.s, true), doc.y - 2, l.slice(pre.length), b.s, false, b.c);
        } else {
          doc.texto(x, doc.y - 2, l, b.s, b.b, b.c);
        }
      });
      doc.y += 3;
    });
    if (fotos.length) {
      if (FH + 4 > doc.libre()) doc.nuevaPagina();
      let xx = x;
      fotos.forEach((f) => {
        // cada foto conserva su proporción dentro de una celda anchoFoto × FH
        const k = Math.min(anchoFoto / f.w, FH / f.h);
        const fw = f.w * k, fh = f.h * k;
        doc.foto(f, xx + (anchoFoto - fw) / 2, doc.y + 4 + (FH - fh) / 2, fw, fh);
        xx += anchoFoto + GAP;
      });
      doc.y += altoFotos;
    }
    doc.y = entero ? y0 + alto + 6 : doc.y + 10;
  }

  async function generar(d) {
    const logo = await cargarLogo();
    const doc = new Doc({ logo, encabezado: `ASA Liderazgo · ${d.id} · ${d.area || ''}` });
    doc.nuevaPagina();

    // Encabezado principal
    if (logo) doc.imagen(M, M, logo.ancho, logo.alto);
    doc.textoDer(PW - M, M + 10, 'SISTEMA LIDERAZGO ASA', 8, true, C.naranjo);
    doc.textoDer(PW - M, M + 27, 'Registro ASA Liderazgo', 15, true, C.carbonOsc);
    doc.y = M + 38;
    doc.rect(M, doc.y, ANCHO, 2.5, C.naranjo);
    doc.y += 16;
    doc.texto(M, doc.y + 8, `ID ${d.id}`, 10, true, C.carbonOsc);
    doc.textoDer(PW - M, doc.y + 8, `${fmtFecha(d.fecha)} · ${d.area || ''}`, 10, false, C.gris);
    doc.y += 20;

    // Estado general
    const evsTodos = d.criticos.concat(d.complementarios);
    const cc = d.criticos.length || !d.totales ? contar(d.criticos) : d.totales.criticos;
    const cm = d.complementarios.length || !d.totales ? contar(d.complementarios) : d.totales.complementarios;
    const nPend = cc.pendiente + cm.pendiente;
    const txtEstado = d.estado || (nPend ? `Inicio registrado con ${nPend} pendiente(s) — no conforme` : 'Inicio registrado — condiciones verificadas');
    const lEst = cortar(txtEstado, 10, true, ANCHO - 28);
    const hEst = lEst.length * 13 + 14;
    doc.rect(M, doc.y, ANCHO, hEst, nPend ? C.rojoSuave : C.verdeSuave);
    doc.rect(M, doc.y, 4, hEst, nPend ? C.rojo : C.verde);
    lEst.forEach((l, i) => doc.texto(M + 14, doc.y + 17 + i * 13, l, 10, true, nPend ? C.rojo : C.verde));
    doc.y += hEst + 4;

    titulo(doc, 'Datos del registro');
    const leidas = d.lectura.length ? d.lectura.filter((l) => l.leida).length : (d.acciones_leidas || 0);
    tablaDatos(doc, [
      ['Nombre de líder ASA', d.lider],
      ['Fecha', fmtFecha(d.fecha)],
      ['Hora apertura · cierre', `${soloHora(d.apertura) || '—'} · ${soloHora(d.cierre) || '—'}`],
      ['Área', `${d.area || '—'}${d.homologada ? '' : ' (no homologada)'}`],
      ['Cargos presentes', d.cargos],
      ['Equipos presentes', d.equipos],
      ['Acciones leídas', d.homologada ? `${leidas} de ${d.acciones_total || d.lectura.length}` : 'Sin lista predeterminada'],
      ['Declaración aceptada', fmtFechaHora(d.decl_aceptada)]
    ]);

    titulo(doc, 'Resumen de peligros');
    tablaCifras(doc, d.homologada
      ? [['Peligros críticos', cc], ['Peligros complementarios', cm]]
      : [['Identificados en terreno', cc]]);

    const pend = evsTodos.filter((e) => estadoEval(e).txt === 'Pendiente');
    if (pend.length) {
      titulo(doc, 'Condiciones pendientes', `${pend.length}`);
      pend.forEach((e) => {
        const l = cortar(`${e.id} · ${e.peligro}`, 9, true, ANCHO - 24);
        const l2 = e.gestion ? cortar(`Gestión: ${e.gestion}`, 8.5, false, ANCHO - 24) : [];
        const h = l.length * 12 + l2.length * 11.5 + 12;
        doc.asegurar(h);
        doc.rect(M, doc.y, ANCHO, h, C.rojoSuave);
        doc.rect(M, doc.y, 3.5, h, C.rojo);
        let yy = doc.y + 4;
        l.forEach((t) => { yy += 12; doc.texto(M + 12, yy - 2, t, 9, true, C.rojo); });
        l2.forEach((t) => { yy += 11.5; doc.texto(M + 12, yy - 2, t, 8.5, false, C.carbon); });
        doc.y += h + 5;
      });
    }

    if (d.criticos.length) {
      titulo(doc, d.homologada ? 'Peligros críticos' : 'Peligros identificados en terreno', `${d.criticos.length} evaluados`);
      d.criticos.forEach((e) => tarjetaPeligro(doc, e));
    }
    if (d.complementarios.length) {
      titulo(doc, 'Peligros complementarios', `${d.complementarios.length} evaluados`);
      d.complementarios.forEach((e) => tarjetaPeligro(doc, e));
    }

    if (d.lectura.length) {
      titulo(doc, 'Toma de conocimiento: acciones subestándar', `${leidas} de ${d.lectura.length} leídas`);
      const wc = 46, wh = 62, wa = ANCHO - wc - wh - 16;
      d.lectura.forEach((l, i) => {
        const ls = cortar(l.accion, 8.5, false, wa);
        const h = ls.length * 11 + 8;
        doc.asegurar(h);
        if (i % 2 === 0) doc.rect(M, doc.y, ANCHO, h, C.fondo);
        doc.texto(M + 6, doc.y + 12.5, l.codigo, 8, true, C.gris);
        ls.forEach((t, j) => doc.texto(M + wc + 8, doc.y + 12.5 + j * 11, t, 8.5, false, C.carbonOsc));
        doc.textoDer(PW - M - 6, doc.y + 12.5, l.leida ? `Leída ${soloHora(l.leida)}` : 'No leída', 8, true, l.leida ? C.verde : C.rojo);
        doc.y += h;
      });
    }

    titulo(doc, 'Declaración del líder ASA');
    if (d.decl_texto) {
      d.decl_texto.split(/\n\s*\n/).forEach((p) => { doc.parrafo(M, ANCHO, p, 8.5, false, C.carbon, 1.4); doc.y += 5; });
    }
    if (d.decl_aceptacion) { doc.parrafo(M, ANCHO, d.decl_aceptacion, 8.5, true, C.carbonOsc, 1.4); doc.y += 4; }
    doc.parrafo(M, ANCHO, `Aceptada por ${d.lider || '—'} el ${fmtFechaHora(d.decl_aceptada) || '—'}${d.decl_version ? ` · Versión del texto: ${d.decl_version}` : ''}`, 8.5, false, C.gris, 1.4);

    doc.pies(`Renta Maq · Sistema Liderazgo ASA Concentradora · ${d.id}`);
    return new Blob([doc.binario()], { type: 'application/pdf' });
  }

  async function descargar(d) {
    const blob = await generar(d);
    const nombre = `ASA-Liderazgo_${d.id || 'registro'}.pdf`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return blob;
  }

  window.ASAPDF = { generar, descargar, desdeEnvio, desdeHoja, estadoEval, contar };
})();
