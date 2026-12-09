/* ============================================================
   export.js
   JSON export/import only. No unsupported calendar formats.
   ============================================================ */

(function (global) {
  'use strict';

  function downloadJSON(filename, data) {
    var text = JSON.stringify(data, null, 2);
    var blob = new Blob([text], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename || 'aberehame-calendar-export.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    global.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function looksValid(raw) {
    if (!raw || typeof raw !== 'object') return false;
    if (!Array.isArray(raw.events)) return false;
    if (raw.settings && typeof raw.settings !== 'object') return false;
    if (raw.categories && !Array.isArray(raw.categories)) return false;
    return true;
  }

  function readJSONFile(file, callback) {
    if (!file) {
      callback({ ok: false });
      return;
    }

    var reader = new FileReader();
    reader.onload = function () {
      try {
        var raw = JSON.parse(String(reader.result));
        if (!looksValid(raw)) {
          callback({ ok: false });
          return;
        }
        callback({ ok: true, data: raw });
      } catch (error) {
        callback({ ok: false });
      }
    };
    reader.onerror = function () { callback({ ok: false }); };
    reader.readAsText(file);
  }

  global.DataExport = {
    downloadJSON: downloadJSON,
    readJSONFile: readJSONFile,
    looksValid: looksValid
  };
})(window);
