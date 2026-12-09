/* ============================================================
   reminders.js
   Browser and in-app reminders. Notifications are checked only
   while the page is open; no background service is claimed.
   ============================================================ */

(function (global) {
  'use strict';

  var inAppHandler = null;
  var timer = null;
  var CHECK_INTERVAL_MS = 30000;

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function dateKeyFromDate(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function parseLocalDateTime(value) {
    /* Handles YYYY-MM-DDTHH:mm as local time. */
    var match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!match) return null;
    return new Date(
      parseInt(match[1], 10),
      parseInt(match[2], 10) - 1,
      parseInt(match[3], 10),
      parseInt(match[4], 10),
      parseInt(match[5], 10),
      0,
      0
    );
  }

  function requestPermission() {
    if (!('Notification' in global)) return Promise.resolve('unsupported');
    if (global.Notification.permission === 'granted') return Promise.resolve('granted');
    return global.Notification.requestPermission();
  }

  function notify(title, body) {
    var settings = global.CalendarStorage.load().settings;
    var language = settings.language || 'en';

    if (inAppHandler) {
      inAppHandler({
        title: title,
        body: body,
        time: new Date().toISOString()
      });
    }

    if (settings.remindersEnabled && 'Notification' in global && global.Notification.permission === 'granted') {
      try {
        new global.Notification(title || global.I18N.t('reminderTitle', language), {
          body: body,
          tag: 'aberehame-calendar-' + title + '-' + body
        });
      } catch (error) {
        /* Browser may block notification construction; in-app notice still shown. */
      }
    }
  }

  function checkNow() {
    var settings = global.CalendarStorage.load().settings;
    if (!settings.remindersEnabled) return;

    var now = Date.now();
    var startKey = dateKeyFromDate(new Date(now));
    var endKey = dateKeyFromDate(new Date(now + 2 * 86400000));
    var occurrences = global.EventManager.getOccurrences(startKey, endKey);
    var state = global.CalendarStorage.load();
    var changed = false;
    var lang = settings.language || 'en';

    occurrences.forEach(function (event) {
      if (event.completed) return;
      var start = parseLocalDateTime(event.start);
      if (!start) return;

      var minutes = event.reminder;
      if (minutes === undefined || minutes === null || minutes === '') return;
      minutes = parseInt(minutes, 10);
      if (isNaN(minutes) || minutes < 0) return;

      var dueAt = start.getTime() - minutes * 60000;
      var validWindowEnd = minutes === 0 ? start.getTime() + 60000 : start.getTime();
      if (now < dueAt || now > validWindowEnd) return;

      var key = event.id + '|' + minutes + '|' + event.start;
      if (state.notified[key]) return;

      state.notified[key] = new Date().toISOString();
      changed = true;

      var when = minutes === 0
        ? global.I18N.t('atTime', lang)
        : (minutes >= 1440
          ? Math.round(minutes / 1440) + ' ' + global.I18N.t('day1', lang)
          : (minutes >= 60 ? Math.round(minutes / 60) + ' ' + global.I18N.t('hour1', lang) : minutes + 'm'));

      notify(event.title + ' — ' + when, (event.location ? event.location + ' · ' : '') + global.I18N.t('reminderBody', lang));
    });

    if (changed) global.CalendarStorage.save(state);
  }

  function start() {
    if (timer) return;
    timer = global.setInterval(checkNow, CHECK_INTERVAL_MS);
    global.setTimeout(checkNow, 1500);
  }

  function onInApp(handler) {
    inAppHandler = handler;
  }

  global.Reminders = {
    requestPermission: requestPermission,
    checkNow: checkNow,
    start: start,
    onInApp: onInApp
  };
})(window);
