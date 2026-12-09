/* ============================================================
   storage.js
   Safe LocalStorage wrapper. Missing or corrupted data is handled
   by returning defaults instead of crashing the application.
   ============================================================ */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'aberehame_calendar_v1';
  var DATA_VERSION = 1;

  var defaultCategories = [
    { id: 'personal', color: '#d4af37', isDefault: true },
    { id: 'education', color: '#5b9bd5', isDefault: true },
    { id: 'work', color: '#c05c5c', isDefault: true },
    { id: 'meetings', color: '#8e6fc7', isDefault: true },
    { id: 'health', color: '#57a773', isDefault: true },
    { id: 'family', color: '#e08a3c', isDefault: true },
    { id: 'other', color: '#8a8f98', isDefault: true }
  ];

  var defaultSettings = {
    language: 'en',
    theme: 'dark',
    calendar: 'ethiopian',
    timeFormat: '12h',
    view: 'month',
    remindersEnabled: false,
    showCompleted: true,
    customReminderMinutes: 60
  };

  function defaults() {
    return {
      version: DATA_VERSION,
      settings: Object.assign({}, defaultSettings),
      categories: defaultCategories.map(function (item) { return Object.assign({}, item); }),
      events: [],
      notified: {}
    };
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function isPlainObject(value) {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  function normalize(raw) {
    var base = defaults();
    if (!isPlainObject(raw)) return base;

    if (isPlainObject(raw.settings)) {
      Object.keys(base.settings).forEach(function (key) {
        if (raw.settings[key] !== undefined) base.settings[key] = raw.settings[key];
      });
    }

    if (Array.isArray(raw.categories)) {
      var seen = {};
      base.categories = raw.categories.filter(function (category) {
        if (!isPlainObject(category) || !category.id || seen[category.id]) return false;
        seen[category.id] = true;
        return true;
      }).map(function (category) {
        return {
          id: String(category.id),
          name: typeof category.name === 'string' ? category.name : '',
          color: /^#[0-9a-f]{6}$/i.test(category.color) ? category.color : '#8a8f98',
          isDefault: Boolean(category.isDefault)
        };
      });
      defaultCategories.forEach(function (fallback) {
        if (!seen[fallback.id]) base.categories.push(Object.assign({}, fallback));
      });
    }

    if (Array.isArray(raw.events)) {
      base.events = raw.events.filter(isPlainObject).map(function (event) {
        return Object.assign({
          id: '',
          title: '',
          description: '',
          location: '',
          categoryId: 'other',
          color: '#d4af37',
          start: '',
          end: '',
          reminder: 15,
          repeat: { type: 'none', interval: 1, until: '' },
          completed: false,
          exceptions: {},
          seriesId: null,
          occurrenceDate: null,
          createdAt: '',
          updatedAt: ''
        }, event);
      }).filter(function (event) { return event.id && event.start && event.end; });
    }

    if (isPlainObject(raw.notified)) base.notified = raw.notified;

    return base;
  }

  function load() {
    try {
      var text = global.localStorage.getItem(STORAGE_KEY);
      if (!text) return defaults();
      return normalize(JSON.parse(text));
    } catch (error) {
      return defaults();
    }
  }

  function save(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      return false;
    }
  }

  function update(mutator) {
    var state = load();
    if (typeof mutator === 'function') mutator(state);
    save(state);
    return state;
  }

  function clearAll() {
    try { global.localStorage.removeItem(STORAGE_KEY); } catch (error) { /* ignore */ }
    return defaults();
  }

  function exportData() {
    return clone(load());
  }

  function importData(raw, replace) {
    var incoming = normalize(raw);
    var current = load();

    if (!replace) {
      var eventIds = {};
      current.events.forEach(function (event) { eventIds[event.id] = true; });
      incoming.events.forEach(function (event) {
        if (!eventIds[event.id]) current.events.push(event);
      });

      var categoryIds = {};
      current.categories.forEach(function (category) { categoryIds[category.id] = true; });
      incoming.categories.forEach(function (category) {
        if (!categoryIds[category.id]) current.categories.push(category);
      });

      Object.keys(incoming.notified || {}).forEach(function (key) {
        current.notified[key] = incoming.notified[key];
      });

      save(current);
      return current;
    }

    save(incoming);
    return incoming;
  }

  global.CalendarStorage = {
    key: STORAGE_KEY,
    defaults: defaults,
    load: load,
    save: save,
    update: update,
    clearAll: clearAll,
    exportData: exportData,
    importData: importData,
    normalize: normalize
  };
})(window);
