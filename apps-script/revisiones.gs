/**
 * Sistema Liderazgo ASA · consulta de revisiones (para revisiones.html)
 *
 * Agregar este archivo al proyecto de Apps Script que ya recibe los registros
 * (el que está en config.js → APPS_SCRIPT_URL). No modifica doPost.
 *
 * 1. En el editor de Apps Script: Archivos → «+» → Secuencia de comandos,
 *    nombre «revisiones», y pegar este contenido.
 *    Si el proyecto YA tiene una función doGet, avisar antes de pegar.
 * 2. Configuración del proyecto → Propiedades de la secuencia de comandos →
 *    agregar CLAVE_REVISIONES con la clave que se usará para entrar.
 * 3. Implementar → Administrar implementaciones → editar (lápiz) la
 *    implementación actual → Versión: «Nueva versión» → Implementar.
 *    Así se mantiene la misma URL /exec.
 */

var ID_PLANILLA_REVISIONES = '1dyu0c4pLLNWzHxVrNk1_r-xs8dsRFJmZ9lyEYU2QRwM';
var ZONA_REVISIONES = 'America/Santiago';

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.accion !== 'revisiones') return jsonRevisiones_({ ok: false, error: 'Acción no válida' });
  var clave = PropertiesService.getScriptProperties().getProperty('CLAVE_REVISIONES');
  if (!clave) return jsonRevisiones_({ ok: false, error: 'Falta configurar CLAVE_REVISIONES' });
  if (String(p.clave || '') !== clave) return jsonRevisiones_({ ok: false, error: 'Clave incorrecta' });

  var ss = SpreadsheetApp.openById(ID_PLANILLA_REVISIONES);
  var cabeceras = filasRevisiones_(ss, 'ASA Liderazgo', ['JSON completo']);
  var peligros = agruparRevisiones_(filasRevisiones_(ss, 'ASA Liderazgo · Peligros', ['Historial de cambios']));
  var lectura = agruparRevisiones_(filasRevisiones_(ss, 'ASA Liderazgo · Lectura', []));

  var registros = cabeceras.map(function (c) {
    var id = c['ID registro'];
    return { cab: c, peligros: peligros[id] || [], lectura: lectura[id] || [] };
  });
  return jsonRevisiones_({ ok: true, generado: new Date().toISOString(), registros: registros });
}

function filasRevisiones_(ss, nombre, omitir) {
  var hoja = ss.getSheetByName(nombre);
  if (!hoja || hoja.getLastRow() < 2) return [];
  var datos = hoja.getRange(1, 1, hoja.getLastRow(), hoja.getLastColumn()).getValues();
  var cab = datos[0].map(String);
  return datos.slice(1).filter(function (f) { return f[0] !== ''; }).map(function (f) {
    var o = {};
    cab.forEach(function (k, i) {
      if (!k || omitir.indexOf(k) >= 0) return;
      var v = f[i];
      if (v instanceof Date) {
        v = Utilities.formatDate(v, ZONA_REVISIONES, k === 'Fecha' ? 'yyyy-MM-dd' : 'yyyy-MM-dd HH:mm');
      }
      o[k] = v;
    });
    return o;
  });
}

function agruparRevisiones_(filas) {
  var g = {};
  filas.forEach(function (f) { var id = f['ID registro']; (g[id] = g[id] || []).push(f); });
  return g;
}

function jsonRevisiones_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
