/* ============================================================
   recurring-events.js
   Expands recurring event series into concrete occurrences.
   Dates are kept as Gregorian YYYY-MM-DD keys internally so that
   recurring events behave identically in both calendar systems.
   ============================================================ */

(function (global) {
  'use strict';

  var MS_PER_DAY = 86400000;

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function keyFromISO(iso) {
    return String(iso || '').slice(0, 10);
  }

  function parseKey(key) {
    var parts = String(key || '').split('-');
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (!y || !m || !d) return null;
    return { y: y, m: m, d: d };
  }

  function formatKey(date) {
    return date.getUTCFullYear() + '-' + pad(date.getUTCMonth() + 1) + '-' + pad(date.getUTCDate());
  }

  function addDaysKey(key, days) {
    var p = parseKey(key);
    if (!p) return key;
    var date = new Date(Date.UTC(p.y, p.m - 1, p.d + days));
    return formatKey(date);
  }

  function daysInMonth(year, month) {
    return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  }

  function addMonthsKey(key, months) {
    var p = parseKey(key);
    if (!p) return key;
    var total = (p.y * 12) + (p.m - 1) + months;
    var y = Math.floor(total / 12);
    var m = ((total % 12) + 12) % 12 + 1;
    var d = Math.min(p.d, daysInMonth(y, m - 1));
    return formatKey(new Date(Date.UTC(y, m - 1, d)));
  }

  function addYearsKey(key, years) {
    var p = parseKey(key);
    if (!p) return key;
    var y = p.y + years;
    var d = Math.min(p.d, daysInMonth(y, p.m - 1));
    return formatKey(new Date(Date.UTC(y, p.m - 1, d)));
  }

  function occurrenceId(seriesId, dateKey) {
    return seriesId + '__' + dateKey;
  }

  function makeOccurrence(event, dateKey, key) {
    var occurrence = Object.assign({}, event, {
      id: occurrenceId(event.id, dateKey),
      _occurrenceKey: dateKey,
      _seriesId: event.id,
      _isSeries: event.repeat && event.repeat.type !== 'none',
      _isOverride: false
    });

    if (key && key.override) {
      occurrence = Object.assign(occurrence, key.override, {
        id: occurrenceId(event.id, dateKey),
        _occurrenceKey: dateKey,
        _seriesId: event.id,
        _isOverride: true,
        _isSeries: false
      });
    }

    /* Give each generated occurrence its own date while keeping the
       original start/end times. This makes display, editing, search,
       and reminders work correctly for every date in a series. */
    var startTime = String(occurrence.start || event.start || '').slice(10);
    var endTime = String(occurrence.end || event.end || '').slice(10);
    occurrence.start = dateKey + startTime;
    occurrence.end = dateKey + endTime;

    return occurrence;
  }

  function expandEvent(event, rangeStartKey, rangeEndKey, hardLimit) {
    if (!event || !event.start) return [];
    var startKey = keyFromISO(event.start);
    var limit = hardLimit || 1500;
    var repeat = event.repeat || { type: 'none', interval: 1, until: '' };
    var type = repeat.type || 'none';

    if (type === 'none') {
      return (startKey >= rangeStartKey && startKey <= rangeEndKey)
        ? [Object.assign({}, event, { id: event.id, _occurrenceKey: startKey, _isSeries: false, _isOverride: false })]
        : [];
    }

    var untilKey = repeat.until || '';
    var effectiveEnd = rangeEndKey;
    if (untilKey && untilKey < effectiveEnd) effectiveEnd = untilKey;

    if (startKey > effectiveEnd) return [];

    var results = [];
    var cursor = startKey;
    var count = 0;

    while (cursor <= effectiveEnd && cursor >= startKey && count < limit) {
      if (cursor >= rangeStartKey && cursor <= rangeEndKey) {
        var key = event.exceptions && event.exceptions[cursor];
        if (!(key && key.skipped && !key.override)) {
          results.push(makeOccurrence(event, cursor, key));
        }
      }

      var interval = Math.max(1, parseInt(repeat.interval, 10) || 1);
      if (type === 'daily') cursor = addDaysKey(cursor, interval);
      else if (type === 'weekly') cursor = addDaysKey(cursor, 7 * interval);
      else if (type === 'monthly') cursor = addMonthsKey(cursor, interval);
      else if (type === 'yearly') cursor = addYearsKey(cursor, interval);
      else break;

      count += 1;
    }

    return results;
  }

  function expandAll(events, rangeStartKey, rangeEndKey) {
    var all = [];
    (events || []).forEach(function (event) {
      all = all.concat(expandEvent(event, rangeStartKey, rangeEndKey));
    });
    return all.sort(function (a, b) {
      var startCompare = String(a.start).localeCompare(String(b.start));
      return startCompare;
    });
  }

  function setException(event, dateKey, override) {
    event.exceptions = event.exceptions || {};
    event.exceptions[dateKey] = override
      ? { skipped: false, override: override }
      : { skipped: true, override: null };
    return event;
  }

  global.RecurringEvents = {
    keyFromISO: keyFromISO,
    parseKey: parseKey,
    addDaysKey: addDaysKey,
    addMonthsKey: addMonthsKey,
    addYearsKey: addYearsKey,
    occurrenceId: occurrenceId,
    expandEvent: expandEvent,
    expandAll: expandAll,
    setException: setException
  };
})(window);
