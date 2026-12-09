/* ============================================================
   app.js
   User interface orchestration for the Ethiopian & Gregorian Calendar.
   Plain vanilla JavaScript.
   ============================================================ */

(function (global) {
  'use strict';

  var EC = global.EthiopianCalendar;
  var Store = global.CalendarStorage;
  var Events = global.EventManager;
  var Repeat = global.RecurringEvents;
  var I18N = global.I18N;

  var state = {
    settings: null,
    categories: [],
    currentDateKey: EC.todayGregorianKey(),
    selectedDateKey: EC.todayGregorianKey(),
    viewType: 'month',
    activeView: 'dashboard',
    modalMode: 'series',
    notifications: []
  };

  var selfTest = EC.runSelfTest();
  if (!selfTest.passed) {
    console.error('Ethiopian calendar self-test failed', selfTest.failures);
  }

  function $(id) { return document.getElementById(id); }
  function t(key) { return I18N.t(key, state.settings.language); }
  function pad(value) { return String(value).padStart(2, '0'); }

  function escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function refreshState() {
    var data = Store.load();
    state.settings = data.settings;
    state.categories = data.categories;
    state.viewType = data.settings.view || 'month';
    return data;
  }

  function saveSettings(patch) {
    Store.update(function (data) {
      Object.keys(patch).forEach(function (key) { data.settings[key] = patch[key]; });
    });
    refreshState();
  }

  function showToast(message) {
    var toast = $('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    global.clearTimeout(showToast._timer);
    showToast._timer = global.setTimeout(function () { toast.hidden = true; }, 3200);
  }

  function updateConnectionStatus() {
    var status = $('connectionStatus');
    if (!status) return;

    var online = !global.navigator || navigator.onLine !== false;
    var label = online ? t('online') : t('offline');

    status.classList.toggle('is-offline', !online);
    status.setAttribute('title', label);
    if ($('connectionStatusText')) $('connectionStatusText').textContent = label;
    if ($('offlineBanner')) $('offlineBanner').hidden = online;
  }

  function formatTime(value) {
    var match = String(value || '').match(/T(\d{2}):(\d{2})/);
    if (!match) return '';
    var hour = parseInt(match[1], 10);
    var minute = match[2];
    if (state.settings.timeFormat === '24h') return hour + ':' + minute;
    var suffix = hour >= 12 ? 'PM' : 'AM';
    var h12 = hour % 12 || 12;
    return h12 + ':' + minute + ' ' + suffix;
  }

  function formatDateKey(key, longForm) {
    var g = EC.fromKey(key);
    if (!g) return key;
    if (state.settings.calendar === 'ethiopian') {
      var e = EC.fromGregorian(g.year, g.month, g.day);
      var text = EC.formatEthiopian(e, state.settings.language);
      if (longForm) {
        var weekday = I18N.weekdays(state.settings.language)[EC.weekdayFromKey(key)];
        return weekday + ', ' + text;
      }
      return text;
    }
    var textG = EC.formatGregorian(g, state.settings.language);
    if (longForm) {
      var weekdayG = I18N.weekdays(state.settings.language)[EC.weekdayFromKey(key)];
      return weekdayG + ', ' + textG;
    }
    return textG;
  }

  function secondaryDateKey(key) {
    var g = EC.fromKey(key);
    if (!g) return '';
    if (state.settings.calendar === 'ethiopian') {
      return (state.settings.language === 'am' ? '' : '') + EC.formatGregorian(g, state.settings.language).replace(/, \d{4}$/, '');
    }
    var e = EC.fromGregorian(g.year, g.month, g.day);
    var months = I18N.ethiopianMonths(state.settings.language);
    return e.day + ' ' + months[e.month - 1];
  }

  function categoryById(id) {
    return state.categories.filter(function (category) { return category.id === id; })[0] || { id: 'other', color: '#8a8f98' };
  }

  function categoryLabel(id) {
    var category = categoryById(id);
    return category.name || I18N.categoryName(id, state.settings.language);
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    var icon = $('globalThemeIcon');
    if (icon) icon.setAttribute('href', state.settings.theme === 'dark' ? '#i-sun' : '#i-moon');
  }

  function applyLanguage() {
    I18N.translatePage(state.settings.language);
    var code = $('languageCode');
    if (code) code.textContent = state.settings.language.toUpperCase();
    document.title = state.settings.language === 'am' ? 'የኢትዮጵያና የጎርጎርዮሽ ቀን መቁጠሪያ' : 'Ethiopian & Gregorian Calendar';
  }

  function renderHeaderDates() {
    var key = state.selectedDateKey;
    var g = EC.fromKey(key);
    var e = EC.fromGregorian(g.year, g.month, g.day);
    $('headerEthiopianDate').textContent = EC.formatEthiopian(e, state.settings.language);
    $('headerGregorianDate').textContent = EC.formatGregorian(g, state.settings.language);
  }

  function renderPageHeading() {
    var map = {
      dashboard: ['dashboard', 'tagline'],
      calendar: ['calendar', 'monthView'],
      events: ['myEvents', 'eventsCount'],
      today: ['today', 'dayView'],
      upcoming: ['upcoming', 'upcoming'],
      categories: ['categories', 'categories'],
      settings: ['settings', 'settings']
    };
    var entry = map[state.activeView] || map.dashboard;
    $('pageTitle').textContent = t(entry[0]);
    $('pageSubtitle').textContent = t(entry[1]);
  }

  function showPanels() {
    var view = state.activeView;
    $('overviewPanel').hidden = view !== 'dashboard';
    $('calendarPanel').hidden = !(view === 'dashboard' || view === 'calendar' || view === 'today');
    $('eventsPanel').hidden = view !== 'events';
    $('upcomingPanel').hidden = view !== 'upcoming';
    $('categoriesPanel').hidden = view !== 'categories';
    $('settingsPanel').hidden = view !== 'settings';
    if (view === 'today') {
      state.viewType = 'day';
      state.selectedDateKey = EC.todayGregorianKey();
    }
    document.querySelectorAll('.side-link').forEach(function (button) {
      button.classList.toggle('is-active', button.getAttribute('data-view') === view);
    });
    document.querySelectorAll('[data-viewtype]').forEach(function (button) {
      button.classList.toggle('is-active', button.getAttribute('data-viewtype') === state.viewType);
    });
    $('monthView').hidden = state.viewType !== 'month';
    $('weekView').hidden = state.viewType !== 'week';
    $('dayView').hidden = state.viewType !== 'day';
  }

  function periodLabel() {
    var g = EC.fromKey(state.currentDateKey);
    if (state.settings.calendar === 'ethiopian') {
      var e = EC.fromGregorian(g.year, g.month, g.day);
      return I18N.ethiopianMonths(state.settings.language)[e.month - 1] + ' ' + e.year;
    }
    return I18N.gregorianMonths(state.settings.language)[g.month - 1] + ' ' + g.year;
  }

  function eventPill(event, className) {
    var color = categoryById(event.categoryId).color;
    var label = formatTime(event.start) + ' ' + escapeHtml(event.title);
    return '<button type="button" class="' + (className || 'event-pill') + '" data-event-id="' + escapeHtml(event.id) +
      '" data-occurrence-key="' + escapeHtml(event._occurrenceKey || '') + '" style="--event-color:' + escapeHtml(color) + ';border-left-color:' + escapeHtml(color) + '">' +
      label + '</button>';
  }

  function groupedOccurrences(startKey, endKey) {
    var map = {};
    Events.getOccurrences(startKey, endKey).forEach(function (event) {
      var key = Repeat.keyFromISO(event.start);
      if (!map[key]) map[key] = [];
      map[key].push(event);
    });
    Object.keys(map).forEach(function (key) {
      map[key].sort(function (a, b) { return String(a.start).localeCompare(String(b.start)); });
    });
    return map;
  }

  function renderMonthView() {
    var g = EC.fromKey(state.currentDateKey);
    var year, month, firstKey;

    if (state.settings.calendar === 'ethiopian') {
      var e = EC.fromGregorian(g.year, g.month, g.day);
      year = e.year;
      month = e.month;
      var firstG = EC.toGregorian(year, month, 1);
      firstKey = EC.toKey(firstG);
    } else {
      year = g.year;
      month = g.month;
      firstKey = year + '-' + pad(month) + '-01';
    }

    var weekday = EC.weekdayFromKey(firstKey);
    var startKey = Repeat.addDaysKey(firstKey, -weekday);
    var endKey = Repeat.addDaysKey(startKey, 41);
    var eventsByDay = groupedOccurrences(startKey, endKey);
    var weekdays = I18N.weekdays(state.settings.language);
    var html = '<div class="month-grid">';

    weekdays.forEach(function (day) {
      html += '<div class="month-weekday">' + escapeHtml(day.slice(0, state.settings.language === 'am' ? 3 : 3)) + '</div>';
    });

    for (var i = 0; i < 42; i += 1) {
      var key = Repeat.addDaysKey(startKey, i);
      var gg = EC.fromKey(key);
      var ee = EC.fromGregorian(gg.year, gg.month, gg.day);
      var outside = state.settings.calendar === 'ethiopian' ? ee.month !== month : gg.month !== month;
      var primary = state.settings.calendar === 'ethiopian' ? ee.day : gg.day;
      var secondary = secondaryDateKey(key);
      var isToday = key === EC.todayGregorianKey();
      var isSelected = key === state.selectedDateKey;
      var dayEvents = eventsByDay[key] || [];
      var pills = dayEvents.slice(0, 3).map(function (event) { return eventPill(event); }).join('');
      if (dayEvents.length > 3) pills += '<div class="cell-secondary">+' + (dayEvents.length - 3) + '</div>';

      html += '<div class="month-cell' + (outside ? ' is-outside' : '') + (isToday ? ' is-today' : '') +
        (isSelected ? ' is-selected' : '') + '" data-date-key="' + key + '" tabindex="0" role="button">' +
        '<div class="cell-primary">' + primary + '</div>' +
        '<div class="cell-secondary">' + escapeHtml(secondary) + '</div>' +
        '<div class="cell-events">' + pills + '</div></div>';
    }

    html += '</div>';
    $('monthView').innerHTML = html;
    bindCalendarEvents($('monthView'));
  }

  function renderWeekView() {
    var selectedWeekday = EC.weekdayFromKey(state.selectedDateKey);
    var startKey = Repeat.addDaysKey(state.selectedDateKey, -selectedWeekday);
    var eventsByDay = groupedOccurrences(startKey, Repeat.addDaysKey(startKey, 6));
    var weekdays = I18N.weekdays(state.settings.language);
    var html = '<div class="week-grid"><div class="week-head"></div>';

    for (var d = 0; d < 7; d += 1) {
      var dayKey = Repeat.addDaysKey(startKey, d);
      html += '<div class="week-head">' + escapeHtml(weekdays[d].slice(0, 3)) + '<br><small>' + escapeHtml(secondaryDateKey(dayKey)) + '</small></div>';
    }

    for (var hour = 7; hour <= 20; hour += 1) {
      html += '<div class="week-time">' + pad(hour) + ':00</div>';
      for (var dayIndex = 0; dayIndex < 7; dayIndex += 1) {
        var key = Repeat.addDaysKey(startKey, dayIndex);
        var hourEvents = (eventsByDay[key] || []).filter(function (event) {
          var match = String(event.start).match(/T(\d{2}):/);
          return match && parseInt(match[1], 10) === hour;
        });
        html += '<div class="week-slot">' + hourEvents.map(function (event) { return eventPill(event); }).join('') + '</div>';
      }
    }

    html += '</div>';
    $('weekView').innerHTML = html;
    bindCalendarEvents($('weekView'));
  }

  function renderDayView() {
    var key = state.selectedDateKey;
    var events = Events.getOccurrences(key, key);
    var html = '<div class="day-view"><div class="day-head"><h3>' + escapeHtml(formatDateKey(key, true)) + '</h3><p>' +
      escapeHtml(state.settings.calendar === 'ethiopian' ? EC.formatGregorian(EC.fromKey(key), state.settings.language) : EC.formatEthiopian(EC.fromGregorian(EC.fromKey(key).year, EC.fromKey(key).month, EC.fromKey(key).day), state.settings.language)) +
      '</p></div>';

    for (var hour = 7; hour <= 20; hour += 1) {
      var hourEvents = events.filter(function (event) {
        var match = String(event.start).match(/T(\d{2}):/);
        return match && parseInt(match[1], 10) === hour;
      });
      html += '<div class="day-row"><div class="day-time">' + pad(hour) + ':00</div><div class="day-events">' +
        hourEvents.map(function (event) { return eventPill(event); }).join('') + '</div></div>';
    }

    html += '</div>';
    $('dayView').innerHTML = html;
    bindCalendarEvents($('dayView'));
  }

  function bindCalendarEvents(container) {
    if (!container) return;

    container.querySelectorAll('.month-cell').forEach(function (cell) {
      cell.addEventListener('click', function (event) {
        if (event.target.closest('[data-event-id]')) return;
        state.selectedDateKey = cell.getAttribute('data-date-key');
        renderCalendar();
        renderAgenda();
      });
      cell.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          cell.click();
        }
      });
    });

    container.querySelectorAll('[data-event-id]').forEach(function (pill) {
      pill.addEventListener('click', function (event) {
        event.stopPropagation();
        var occurrenceKey = pill.getAttribute('data-occurrence-key');
        var occurrence = Events.getOccurrences('1900-01-01', '2100-12-31').filter(function (item) {
          return item.id === pill.getAttribute('data-event-id');
        })[0];
        if (occurrence) openDetails(occurrence, occurrenceKey);
      });
    });
  }

  function updatePeriodTitle() {
    if (state.viewType === 'day') {
      $('periodTitle').textContent = formatDateKey(state.selectedDateKey, false);
      return;
    }
    if (state.viewType === 'week') {
      var startKey = Repeat.addDaysKey(state.selectedDateKey, -EC.weekdayFromKey(state.selectedDateKey));
      var endKey = Repeat.addDaysKey(startKey, 6);
      $('periodTitle').textContent = formatDateKey(startKey, false) + ' – ' + formatDateKey(endKey, false);
      return;
    }
    $('periodTitle').textContent = periodLabel();
  }

  function renderCalendar() {
    renderMonthView();
    renderWeekView();
    renderDayView();
    updatePeriodTitle();
    renderAgenda();
  }

  function renderAgenda() {
    var events = Events.getForDate(state.selectedDateKey);
    $('agendaTitle').textContent = formatDateKey(state.selectedDateKey, false);
    if (!events.length) {
      $('agendaList').innerHTML = '<div class="empty-note">' + escapeHtml(t('noEvents')) + '</div>';
      return;
    }
    $('agendaList').innerHTML = events.map(function (event) {
      return '<article class="agenda-card" data-event-id="' + escapeHtml(event.id) + '" data-occurrence-key="' + escapeHtml(event._occurrenceKey || '') + '">' +
        '<span class="event-dot" style="background:' + escapeHtml(categoryById(event.categoryId).color) + '"></span>' +
        '<strong>' + escapeHtml(event.title) + '</strong><small>' + escapeHtml(formatTime(event.start)) + ' · ' + escapeHtml(categoryLabel(event.categoryId)) + '</small></article>';
    }).join('');

    $('agendaList').querySelectorAll('.agenda-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var id = card.getAttribute('data-event-id');
        var occurrence = Events.getOccurrences('1900-01-01', '2100-12-31').filter(function (item) { return item.id === id; })[0];
        if (occurrence) openDetails(occurrence, card.getAttribute('data-occurrence-key'));
      });
    });
  }

  function renderStats() {
    var all = Events.getOccurrences('1900-01-01', '2100-12-31');
    var today = Events.getForDate(EC.todayGregorianKey());
    var upcoming = Events.getUpcoming(1)[0];
    $('statTotal').textContent = String(all.length);
    $('statToday').textContent = String(today.length);
    $('statNext').textContent = upcoming ? upcoming.title + ' · ' + formatDateKey(Repeat.keyFromISO(upcoming.start), false) : t('noNextEvent');
  }

  function renderEventRow(event) {
    var category = categoryById(event.categoryId);
    return '<article class="event-row' + (event.completed ? ' is-completed' : '') + '">' +
      '<span class="event-color-bar" style="background:' + escapeHtml(category.color) + '"></span>' +
      '<div class="event-main"><strong>' + escapeHtml(event.title) +
        (event._isSeries ? '<span class="badge">' + escapeHtml(t('repeat')) + '</span>' : '') +
        (event.completed ? '<span class="badge">' + escapeHtml(t('completed')) + '</span>' : '') + '</strong>' +
        '<small>' + escapeHtml(formatDateKey(Repeat.keyFromISO(event.start), true)) + ' · ' + escapeHtml(formatTime(event.start)) +
        ' · ' + escapeHtml(categoryLabel(event.categoryId)) + (event.location ? ' · ' + escapeHtml(event.location) : '') + '</small></div>' +
      '<div class="event-row-actions">' +
        '<button type="button" class="row-icon" data-action="complete" data-event-id="' + escapeHtml(event.id) + '" data-occurrence-key="' + escapeHtml(event._occurrenceKey || '') + '" aria-label="' + escapeHtml(t('markCompleted')) + '"><svg class="icon"><use href="#i-check"></use></svg></button>' +
        '<button type="button" class="row-icon" data-action="edit" data-event-id="' + escapeHtml(event.id) + '" data-occurrence-key="' + escapeHtml(event._occurrenceKey || '') + '" aria-label="' + escapeHtml(t('editEvent')) + '"><svg class="icon"><use href="#i-edit"></use></svg></button>' +
        '<button type="button" class="row-icon" data-action="delete" data-event-id="' + escapeHtml(event.id) + '" data-occurrence-key="' + escapeHtml(event._occurrenceKey || '') + '" aria-label="' + escapeHtml(t('deleteEvent')) + '"><svg class="icon"><use href="#i-trash"></use></svg></button>' +
      '</div></article>';
  }

  function bindEventList(container) {
    if (!container) return;
    container.querySelectorAll('[data-action]').forEach(function (button) {
      button.addEventListener('click', function () {
        var id = button.getAttribute('data-event-id');
        var occurrenceKey = button.getAttribute('data-occurrence-key');
        var occurrence = Events.getOccurrences('1900-01-01', '2100-12-31').filter(function (item) { return item.id === id; })[0];
        if (!occurrence) return;
        var action = button.getAttribute('data-action');
        if (action === 'edit') openDetails(occurrence, occurrenceKey);
        if (action === 'complete') {
          Events.toggleComplete(id, occurrenceKey);
          renderAll();
          showToast(t('successSaved'));
        }
        if (action === 'delete') {
          if (!global.confirm(t('confirmDelete'))) return;
          Events.remove(id, occurrence._isSeries ? 'series' : 'single', occurrenceKey);
          renderAll();
          showToast(t('successDeleted'));
        }
      });
    });
  }

  function renderEventsList() {
    var categorySelect = $('filterCategory');
    var current = categorySelect.value;
    categorySelect.innerHTML = '<option value="">' + escapeHtml(t('allCategories')) + '</option>' +
      state.categories.map(function (category) {
        return '<option value="' + escapeHtml(category.id) + '">' + escapeHtml(category.name || I18N.categoryName(category.id, state.settings.language)) + '</option>';
      }).join('');
    categorySelect.value = current;

    var results = Events.search({
      query: $('eventSearch').value,
      categoryId: $('filterCategory').value,
      dateKey: $('filterDate').value,
      status: $('filterStatus').value,
      sort: $('sortEvents').value
    });

    $('eventList').innerHTML = results.length
      ? results.map(renderEventRow).join('')
      : '<div class="empty-note">' + escapeHtml(t('noEvents')) + '</div>';
    bindEventList($('eventList'));
  }

  function renderUpcoming() {
    var results = Events.getUpcoming(30);
    $('upcomingList').innerHTML = results.length
      ? results.map(renderEventRow).join('')
      : '<div class="empty-note">' + escapeHtml(t('noUpcoming')) + '</div>';
    bindEventList($('upcomingList'));
  }

  function renderCategories() {
    $('categoryGrid').innerHTML = state.categories.map(function (category) {
      var label = category.name || I18N.categoryName(category.id, state.settings.language);
      return '<div class="category-card"><strong><span class="category-swatch" style="background:' + escapeHtml(category.color) + '"></span>' + escapeHtml(label) + '</strong>' +
        (category.isDefault ? '' : '<button type="button" class="row-icon" data-category-id="' + escapeHtml(category.id) + '" aria-label="' + escapeHtml(t('deleteCategory')) + '"><svg class="icon"><use href="#i-trash"></use></svg></button>') +
        '</div>';
    }).join('');

    $('categoryGrid').querySelectorAll('[data-category-id]').forEach(function (button) {
      button.addEventListener('click', function () {
        if (!global.confirm(t('confirmDelete'))) return;
        var result = Events.deleteCategory(button.getAttribute('data-category-id'));
        if (!result.ok) { showToast(t('cannotDeleteDefault')); return; }
        refreshState();
        renderAll();
      });
    });
  }

  function renderSettings() {
    $('settingLanguage').value = state.settings.language;
    $('settingTheme').value = state.settings.theme;
    $('settingCalendar').value = state.settings.calendar;
    $('settingTimeFormat').value = state.settings.timeFormat;
    $('settingShowCompleted').checked = Boolean(state.settings.showCompleted);
    $('settingCustomReminder').value = state.settings.customReminderMinutes || 60;
    $('calendarSystem').value = state.settings.calendar;
  }

  function renderAll() {
    refreshState();
    applyTheme();
    applyLanguage();
    updateConnectionStatus();
    renderHeaderDates();
    renderPageHeading();
    showPanels();
    renderCalendar();
    renderStats();
    renderEventsList();
    renderUpcoming();
    renderCategories();
    renderSettings();
    renderNotifications();
  }

  function navigate(delta) {
    if (state.viewType === 'month') {
      var g = EC.fromKey(state.currentDateKey);
      if (state.settings.calendar === 'ethiopian') {
        var e = EC.fromGregorian(g.year, g.month, g.day);
        var next = EC.shiftEthiopianMonth(e.year, e.month, delta);
        var day = Math.min(e.day, EC.monthLength(next.year, next.month));
        state.currentDateKey = EC.toKey(EC.toGregorian(next.year, next.month, day));
      } else {
        var nextG = EC.shiftGregorianMonth(g.year, g.month, delta);
        var maxDay = new Date(Date.UTC(nextG.year, nextG.month, 0)).getUTCDate();
        state.currentDateKey = nextG.year + '-' + pad(nextG.month) + '-' + pad(Math.min(g.day, maxDay));
      }
    } else {
      state.currentDateKey = Repeat.addDaysKey(state.currentDateKey, delta * (state.viewType === 'week' ? 7 : 1));
    }
    state.selectedDateKey = state.currentDateKey;
    renderCalendar();
    renderHeaderDates();
  }

  function fillCategoryOptions() {
    $('eventCategory').innerHTML = state.categories.map(function (category) {
      var label = category.name || I18N.categoryName(category.id, state.settings.language);
      return '<option value="' + escapeHtml(category.id) + '">' + escapeHtml(label) + '</option>';
    }).join('');
  }

  function openEventModal(occurrence, mode, presetDateKey) {
    state.modalMode = mode || 'series';
    fillCategoryOptions();
    var form = $('eventForm');
    form.reset();
    $('eventFormError').hidden = true;
    $('eventCustomReminder').value = state.settings.customReminderMinutes || 60;
    $('customReminderWrap').hidden = true;
    $('repeatIntervalWrap').hidden = true;
    $('repeatUntilWrap').hidden = true;
    $('deleteFromForm').hidden = true;

    if (occurrence) {
      $('eventId').value = occurrence.id;
      $('eventTitle').value = occurrence.title || '';
      $('eventDescription').value = occurrence.description || '';
      $('eventStart').value = occurrence.start || '';
      $('eventEnd').value = occurrence.end || '';
      $('eventCategory').value = occurrence.categoryId || 'other';
      $('eventColor').value = /^#[0-9a-f]{6}$/i.test(occurrence.color) ? occurrence.color : '#d4af37';
      $('eventLocation').value = occurrence.location || '';
      $('eventCompleted').checked = Boolean(occurrence.completed);
      $('eventRepeat').value = (occurrence.repeat && occurrence.repeat.type) || 'none';
      $('eventRepeatInterval').value = (occurrence.repeat && occurrence.repeat.interval) || 1;
      $('eventRepeatUntil').value = (occurrence.repeat && occurrence.repeat.until) || '';
      var minutes = occurrence.reminder;
      var known = ['0','5','10','15','30','60','1440'];
      if (known.indexOf(String(minutes)) !== -1) $('eventReminder').value = String(minutes);
      else { $('eventReminder').value = 'custom'; $('eventCustomReminder').value = minutes || 60; $('customReminderWrap').hidden = false; }
      $('deleteFromForm').hidden = false;
      $('eventModalTitle').textContent = t('editEvent');
    } else {
      var dateKey = presetDateKey || state.selectedDateKey;
      $('eventId').value = '';
      $('eventStart').value = dateKey + 'T09:00';
      $('eventEnd').value = dateKey + 'T10:00';
      $('eventCategory').value = 'personal';
      $('eventColor').value = '#d4af37';
      $('eventModalTitle').textContent = t('addEvent');
    }

    toggleRepeatFields();
    $('eventModal').hidden = false;
    $('eventTitle').focus();
  }

  function toggleRepeatFields() {
    var type = $('eventRepeat').value;
    $('repeatIntervalWrap').hidden = type === 'none';
    $('repeatUntilWrap').hidden = type === 'none';
    $('customReminderWrap').hidden = $('eventReminder').value !== 'custom';
  }

  function readEventForm() {
    var reminderValue = $('eventReminder').value;
    return {
      id: $('eventId').value,
      title: $('eventTitle').value,
      description: $('eventDescription').value,
      location: $('eventLocation').value,
      categoryId: $('eventCategory').value,
      color: $('eventColor').value,
      start: $('eventStart').value,
      end: $('eventEnd').value,
      reminder: reminderValue === 'custom' ? parseInt($('eventCustomReminder').value, 10) : parseInt(reminderValue, 10),
      repeatType: $('eventRepeat').value,
      repeatInterval: $('eventRepeatInterval').value,
      repeatUntil: $('eventRepeatUntil').value,
      completed: $('eventCompleted').checked,
      _seriesId: state.modalMode === 'single' ? Events.splitOccurrenceId($('eventId').value).seriesId : null
    };
  }

  function saveEventFromForm(event) {
    event.preventDefault();
    var data = readEventForm();
    var check = Events.validate(data);
    if (!check.ok) {
      var box = $('eventFormError');
      box.textContent = check.errors.map(function (key) { return t(key); }).join(' ');
      box.hidden = false;
      return;
    }

    var result;
    if (data.id) result = Events.update(data.id, data, state.modalMode, Repeat.keyFromISO(data.start));
    else result = Events.create(data);

    if (!result.ok) {
      var errorBox = $('eventFormError');
      errorBox.textContent = result.errors.map(function (key) { return t(key); }).join(' ');
      errorBox.hidden = false;
      return;
    }

    $('eventModal').hidden = true;
    refreshState();
    renderAll();
    showToast(t('successSaved'));
  }

  function openDetails(occurrence, occurrenceKey) {
    var key = occurrenceKey || occurrence._occurrenceKey || Repeat.keyFromISO(occurrence.start);
    var category = categoryById(occurrence.categoryId);
    var repeatText = '';
    if (occurrence.repeat && occurrence.repeat.type !== 'none') {
      repeatText = t(occurrence.repeat.type) + ' · ' + t('repeatInterval') + ' ' + occurrence.repeat.interval;
    }

    $('detailsTitle').textContent = t('eventDetails');
    $('detailsBody').innerHTML = '<h3>' + escapeHtml(occurrence.title) + '</h3>' +
      '<div class="details-meta">' +
      '<span><svg class="icon"><use href="#i-calendar"></use></svg>' + escapeHtml(formatDateKey(key, true)) + '</span>' +
      '<span><svg class="icon"><use href="#i-clock"></use></svg>' + escapeHtml(formatTime(occurrence.start)) + ' – ' + escapeHtml(formatTime(occurrence.end)) + '</span>' +
      '<span><svg class="icon"><use href="#i-tag"></use></svg>' + escapeHtml(categoryLabel(occurrence.categoryId)) + '</span>' +
      (occurrence.location ? '<span><svg class="icon"><use href="#i-pin"></use></svg>' + escapeHtml(occurrence.location) + '</span>' : '') +
      (repeatText ? '<span><svg class="icon"><use href="#i-repeat"></use></svg>' + escapeHtml(repeatText) + '</span>' : '') +
      (occurrence.completed ? '<span><svg class="icon"><use href="#i-check"></use></svg>' + escapeHtml(t('completed')) + '</span>' : '') +
      '</div>' +
      (occurrence.description ? '<p class="details-desc">' + escapeHtml(occurrence.description) + '</p>' : '');

    var actions = '';
    if (occurrence._isSeries) {
      actions += '<button type="button" class="btn btn-outline" data-detail-action="editSingle">' + escapeHtml(t('editSingle')) + '</button>';
      actions += '<button type="button" class="btn btn-outline" data-detail-action="editSeries">' + escapeHtml(t('editSeries')) + '</button>';
      actions += '<button type="button" class="btn btn-danger" data-detail-action="deleteSingle">' + escapeHtml(t('deleteSingle')) + '</button>';
      actions += '<button type="button" class="btn btn-danger" data-detail-action="deleteSeries">' + escapeHtml(t('deleteSeries')) + '</button>';
    } else {
      actions += '<button type="button" class="btn btn-outline" data-detail-action="edit">' + escapeHtml(t('editEvent')) + '</button>';
      actions += '<button type="button" class="btn btn-danger" data-detail-action="delete">' + escapeHtml(t('deleteEvent')) + '</button>';
    }
    actions += '<button type="button" class="btn btn-quiet" data-detail-action="complete">' + escapeHtml(t('markCompleted')) + '</button>';
    actions += '<button type="button" class="btn btn-quiet" data-detail-action="print">' + escapeHtml(t('print')) + '</button>';
    $('detailsActions').innerHTML = actions;

    $('detailsActions').querySelectorAll('[data-detail-action]').forEach(function (button) {
      button.addEventListener('click', function () {
        var action = button.getAttribute('data-detail-action');
        if (action === 'edit' || action === 'editSingle' || action === 'editSeries') {
          $('detailsModal').hidden = true;
          openEventModal(occurrence, action === 'editSeries' ? 'series' : 'single', key);
          return;
        }
        if (action === 'delete' || action === 'deleteSingle' || action === 'deleteSeries') {
          var message = action === 'deleteSeries' ? t('confirmDeleteSeries') : t('confirmDelete');
          if (!global.confirm(message)) return;
          Events.remove(occurrence.id, action === 'deleteSeries' ? 'series' : 'single', key);
          $('detailsModal').hidden = true;
          renderAll();
          showToast(t('successDeleted'));
          return;
        }
        if (action === 'complete') {
          Events.toggleComplete(occurrence.id, key);
          $('detailsModal').hidden = true;
          renderAll();
          showToast(t('successSaved'));
          return;
        }
        if (action === 'print') global.print();
      });
    });

    $('detailsModal').hidden = false;
  }

  function renderNotifications() {
    var list = $('notificationList');
    if (!list) return;
    if (!state.notifications.length) {
      list.innerHTML = '<div class="empty-note">' + escapeHtml(t('noUpcoming')) + '</div>';
      $('notificationDot').hidden = true;
      return;
    }
    list.innerHTML = state.notifications.map(function (item) {
      return '<div class="notification-item"><strong>' + escapeHtml(item.title) + '</strong><small>' + escapeHtml(item.body) + '</small></div>';
    }).join('');
    $('notificationDot').hidden = false;
  }

  function switchView(view) {
    state.activeView = view;
    if (view === 'today') state.viewType = 'day';
    refreshState();
    showPanels();
    renderPageHeading();
    renderCalendar();
    renderAll();
    $('sidebar').classList.remove('is-open');
    $('mobileMenu').setAttribute('aria-expanded', 'false');
  }

  function handleSettingsChange(key, value) {
    var patch = {};
    patch[key] = value;
    saveSettings(patch);
    if (key === 'view') state.viewType = value;
    renderAll();
    showToast(t('settingsSaved'));
  }

  function bindEvents() {
    document.querySelectorAll('.side-link').forEach(function (button) {
      button.addEventListener('click', function () { switchView(button.getAttribute('data-view')); });
    });

    $('mobileMenu').addEventListener('click', function () {
      var open = $('sidebar').classList.toggle('is-open');
      $('mobileMenu').setAttribute('aria-expanded', String(open));
    });

    global.addEventListener('online', updateConnectionStatus);
    global.addEventListener('offline', updateConnectionStatus);

    $('addEventButton').addEventListener('click', function () { openEventModal(null, 'series', state.selectedDateKey); });
    $('prevPeriod').addEventListener('click', function () { navigate(-1); });
    $('nextPeriod').addEventListener('click', function () { navigate(1); });
    $('todayButton').addEventListener('click', function () {
      state.currentDateKey = EC.todayGregorianKey();
      state.selectedDateKey = state.currentDateKey;
      renderCalendar();
      renderHeaderDates();
    });

    document.querySelectorAll('[data-viewtype]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.viewType = button.getAttribute('data-viewtype');
        handleSettingsChange('view', state.viewType);
      });
    });

    $('calendarSystem').addEventListener('change', function () { handleSettingsChange('calendar', this.value); });
    $('printCalendar').addEventListener('click', function () { global.print(); });
    $('printUpcoming').addEventListener('click', function () { global.print(); });

    $('globalThemeToggle').addEventListener('click', function () {
      handleSettingsChange('theme', state.settings.theme === 'dark' ? 'light' : 'dark');
    });
    $('languageToggle').addEventListener('click', function () {
      handleSettingsChange('language', state.settings.language === 'en' ? 'am' : 'en');
    });

    $('eventSearch').addEventListener('input', renderEventsList);
    $('filterCategory').addEventListener('change', renderEventsList);
    $('filterDate').addEventListener('change', renderEventsList);
    $('filterStatus').addEventListener('change', renderEventsList);
    $('sortEvents').addEventListener('change', renderEventsList);

    $('eventRepeat').addEventListener('change', toggleRepeatFields);
    $('eventReminder').addEventListener('change', toggleRepeatFields);
    $('eventForm').addEventListener('submit', saveEventFromForm);
    $('deleteFromForm').addEventListener('click', function () {
      var id = $('eventId').value;
      if (!id || !global.confirm(t('confirmDelete'))) return;
      Events.remove(id, state.modalMode === 'single' ? 'single' : 'series', Repeat.keyFromISO($('eventStart').value));
      $('eventModal').hidden = true;
      renderAll();
      showToast(t('successDeleted'));
    });

    document.querySelectorAll('[data-close]').forEach(function (button) {
      button.addEventListener('click', function () { $(button.getAttribute('data-close')).hidden = true; });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        $('eventModal').hidden = true;
        $('detailsModal').hidden = true;
        $('notificationDropdown').hidden = true;
      }
    });

    $('categoryForm').addEventListener('submit', function (event) {
      event.preventDefault();
      var result = Events.addCategory($('newCategoryName').value, $('newCategoryColor').value);
      if (!result.ok) return;
      $('newCategoryName').value = '';
      refreshState();
      renderAll();
      showToast(t('customCategoryAdded'));
    });

    $('settingLanguage').addEventListener('change', function () { handleSettingsChange('language', this.value); });
    $('settingTheme').addEventListener('change', function () { handleSettingsChange('theme', this.value); });
    $('settingCalendar').addEventListener('change', function () { handleSettingsChange('calendar', this.value); });
    $('settingTimeFormat').addEventListener('change', function () { handleSettingsChange('timeFormat', this.value); });
    $('settingShowCompleted').addEventListener('change', function () { handleSettingsChange('showCompleted', this.checked); });
    $('settingCustomReminder').addEventListener('change', function () { handleSettingsChange('customReminderMinutes', parseInt(this.value, 10) || 60); });

    $('enableNotifications').addEventListener('click', function () {
      global.Reminders.requestPermission().then(function (permission) {
        if (permission === 'granted') {
          handleSettingsChange('remindersEnabled', true);
          showToast(t('settingsSaved'));
        } else {
          showToast(t('permissionDenied'));
        }
      });
    });

    $('exportButton').addEventListener('click', function () {
      global.DataExport.downloadJSON('aberehame-calendar-' + EC.todayGregorianKey() + '.json', global.CalendarStorage.exportData());
      showToast(t('exportDone'));
    });

    $('importButton').addEventListener('click', function () { $('importFile').click(); });
    $('importFile').addEventListener('change', function () {
      var file = this.files && this.files[0];
      global.DataExport.readJSONFile(file, function (result) {
        if (!result.ok) { showToast(t('importInvalid')); return; }
        var replace = global.confirm(t('importConfirm'));
        global.CalendarStorage.importData(result.data, replace);
        refreshState();
        renderAll();
        showToast(t('importDone'));
      });
      this.value = '';
    });

    $('clearDataButton').addEventListener('click', function () {
      if (!global.confirm(t('confirmClear'))) return;
      Store.clearAll();
      refreshState();
      renderAll();
    });

    $('notificationButton').addEventListener('click', function () {
      var dropdown = $('notificationDropdown');
      dropdown.hidden = !dropdown.hidden;
      $('notificationButton').setAttribute('aria-expanded', String(!dropdown.hidden));
    });
    $('clearNotifications').addEventListener('click', function () {
      state.notifications = [];
      renderNotifications();
    });
  }

  function init() {
    refreshState();
    bindEvents();
    renderAll();

    global.Reminders.onInApp(function (notification) {
      state.notifications.unshift(notification);
      state.notifications = state.notifications.slice(0, 20);
      renderNotifications();
      showToast(notification.title + ' — ' + notification.body);
    });
    global.Reminders.start();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
