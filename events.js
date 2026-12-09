/* ============================================================
   events.js
   Event creation, editing, deletion, search and category management.
   Works with CalendarStorage and RecurringEvents.
   ============================================================ */

(function (global) {
  'use strict';

  function uid(prefix) {
    return (prefix || 'evt') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function nowISO() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function validate(data) {
    var errors = [];
    if (!data || !String(data.title || '').trim()) errors.push('errorTitle');
    if (!data.start) errors.push('errorDates');
    if (!data.end) errors.push('errorDates');
    if (data.start && data.end && String(data.end) <= String(data.start)) errors.push('errorDates');
    if (!data.categoryId) errors.push('errorCategory');

    var repeat = data.repeat || {};
    if (repeat.until && data.start && repeat.until < String(data.start).slice(0, 10)) {
      errors.push('errorDates');
    }

    return { ok: errors.length === 0, errors: errors };
  }

  function listEvents() {
    return global.CalendarStorage.load().events;
  }

  function getById(id) {
    return listEvents().filter(function (event) { return event.id === id; })[0] || null;
  }

  function splitOccurrenceId(id) {
    var parts = String(id || '').split('__');
    if (parts.length === 2) return { seriesId: parts[0], dateKey: parts[1] };
    return { seriesId: id, dateKey: null };
  }

  function normalizeEvent(data, existing) {
    var base = existing || {};
    return {
      id: base.id || data.id || uid(),
      title: String(data.title || '').trim(),
      description: String(data.description || ''),
      location: String(data.location || ''),
      categoryId: data.categoryId || 'other',
      color: /^#[0-9a-f]{6}$/i.test(data.color) ? data.color : '#d4af37',
      start: data.start,
      end: data.end,
      reminder: data.reminder === '' || data.reminder === undefined ? 15 : parseInt(data.reminder, 10),
      repeat: {
        type: data.repeatType || (data.repeat && data.repeat.type) || 'none',
        interval: Math.max(1, parseInt(data.repeatInterval || (data.repeat && data.repeat.interval) || 1, 10)),
        until: data.repeatUntil || (data.repeat && data.repeat.until) || ''
      },
      completed: Boolean(data.completed),
      exceptions: base.exceptions || {},
      seriesId: base.seriesId || null,
      occurrenceDate: base.occurrenceDate || null,
      createdAt: base.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  function create(data) {
    var check = validate(data);
    if (!check.ok) return { ok: false, errors: check.errors };

    var created = normalizeEvent(data, null);
    global.CalendarStorage.update(function (state) {
      state.events.push(created);
    });
    return { ok: true, id: created.id, event: created };
  }

  function update(id, data, mode, occurrenceKey) {
    var check = validate(data);
    if (!check.ok) return { ok: false, errors: check.errors };

    var info = splitOccurrenceId(id);
    var seriesId = info.seriesId;
    var single = mode === 'single';
    var result = { ok: false };

    global.CalendarStorage.update(function (state) {
      var index = state.events.findIndex(function (event) { return event.id === seriesId; });
      if (index === -1) return;

      if (single && data._seriesId) {
        /* Editing a generated occurrence: save it as an override on the series. */
        var override = normalizeEvent(data, {
          id: seriesId,
          exceptions: {},
          createdAt: state.events[index].createdAt
        });
        override.repeat = { type: 'none', interval: 1, until: '' };
        override.seriesId = seriesId;
        override.occurrenceDate = occurrenceKey || info.dateKey || global.RecurringEvents.keyFromISO(data.start);
        global.RecurringEvents.setException(state.events[index], override.occurrenceDate, override);
        result = { ok: true, id: global.RecurringEvents.occurrenceId(seriesId, override.occurrenceDate), mode: 'single' };
        return;
      }

      var merged = normalizeEvent(data, state.events[index]);
      merged.id = seriesId;
      state.events[index] = merged;
      result = { ok: true, id: seriesId, mode: 'series' };
    });

    return result;
  }

  function remove(id, mode, occurrenceKey) {
    var info = splitOccurrenceId(id);
    var seriesId = info.seriesId;
    var result = { ok: false };

    global.CalendarStorage.update(function (state) {
      var index = state.events.findIndex(function (event) { return event.id === seriesId; });
      if (index === -1) return;

      if (mode === 'single') {
        var key = occurrenceKey || info.dateKey;
        global.RecurringEvents.setException(state.events[index], key, null);
        result = { ok: true, mode: 'single' };
        return;
      }

      state.events.splice(index, 1);
      result = { ok: true, mode: 'series' };
    });

    return result;
  }

  function toggleComplete(id, occurrenceKey) {
    var info = splitOccurrenceId(id);
    var seriesId = info.seriesId;
    var result = { ok: false };

    global.CalendarStorage.update(function (state) {
      var index = state.events.findIndex(function (event) { return event.id === seriesId; });
      if (index === -1) return;

      var key = occurrenceKey || info.dateKey;
      if (key) {
        var exceptions = state.events[index].exceptions || {};
        var existing = exceptions[key] && exceptions[key].override;
        var override = Object.assign({}, existing || state.events[index], {
          id: seriesId,
          completed: !((existing && existing.completed) || state.events[index].completed),
          repeat: { type: 'none', interval: 1, until: '' },
          seriesId: seriesId,
          occurrenceDate: key
        });
        global.RecurringEvents.setException(state.events[index], key, override);
      } else {
        state.events[index].completed = !state.events[index].completed;
      }
      result = { ok: true };
    });

    return result;
  }

  function getOccurrences(rangeStartKey, rangeEndKey) {
    return global.RecurringEvents.expandAll(listEvents(), rangeStartKey, rangeEndKey);
  }

  function getForDate(dateKey) {
    return getOccurrences(dateKey, dateKey).filter(function (event) {
      return !event.completed || global.CalendarStorage.load().settings.showCompleted;
    });
  }

  function search(filters) {
    var options = filters || {};
    var query = String(options.query || '').trim().toLowerCase();
    var categoryId = options.categoryId || '';
    var dateKey = options.dateKey || '';
    var status = options.status || 'all';
    var now = nowISO();

    var results = getOccurrences('1900-01-01', '2100-12-31').filter(function (event) {
      var haystack = [event.title, event.description, event.location]
        .join(' ').toLowerCase();
      if (query && haystack.indexOf(query) === -1) return false;
      if (categoryId && event.categoryId !== categoryId) return false;
      if (dateKey && global.RecurringEvents.keyFromISO(event.start) !== dateKey) return false;
      if (status === 'upcoming' && (event.completed || event.start < now)) return false;
      if (status === 'completed' && !event.completed) return false;
      return true;
    });

    if (options.sort === 'title') {
      results.sort(function (a, b) { return String(a.title).localeCompare(String(b.title)); });
    } else {
      results.sort(function (a, b) { return String(a.start).localeCompare(String(b.start)); });
    }

    return results;
  }

  function getUpcoming(limit) {
    return search({ status: 'upcoming', sort: 'date' }).slice(0, limit || 10);
  }

  function getCategories() {
    return global.CalendarStorage.load().categories;
  }

  function addCategory(name, color) {
    var clean = String(name || '').trim();
    if (!clean) return { ok: false };

    var category = {
      id: uid('cat'),
      name: clean,
      color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#d4af37',
      isDefault: false
    };

    global.CalendarStorage.update(function (state) {
      state.categories.push(category);
    });
    return { ok: true, category: category };
  }

  function deleteCategory(id) {
    var category = getCategories().filter(function (item) { return item.id === id; })[0];
    if (!category || category.isDefault) return { ok: false, reason: 'default' };

    global.CalendarStorage.update(function (state) {
      state.categories = state.categories.filter(function (item) { return item.id !== id; });
      state.events.forEach(function (event) {
        if (event.categoryId === id) event.categoryId = 'other';
      });
    });
    return { ok: true };
  }

  function categoryById(id) {
    return getCategories().filter(function (item) { return item.id === id; })[0] || null;
  }

  global.EventManager = {
    validate: validate,
    uid: uid,
    nowISO: nowISO,
    listEvents: listEvents,
    getById: getById,
    splitOccurrenceId: splitOccurrenceId,
    create: create,
    update: update,
    remove: remove,
    toggleComplete: toggleComplete,
    getOccurrences: getOccurrences,
    getForDate: getForDate,
    search: search,
    getUpcoming: getUpcoming,
    getCategories: getCategories,
    addCategory: addCategory,
    deleteCategory: deleteCategory,
    categoryById: categoryById
  };
})(window);
