/* ============================================================
   ethiopian-calendar.js
   Accurate Ethiopian <-> Gregorian date conversion.

   Rules used (well-established civil Ethiopian calendar):
   - 12 months of 30 days + Pagume of 5 days (6 in leap year).
   - Leap year when (ethiopianYear % 4 === 3), no century exception.
   - Meskerem 1 falls on Gregorian Sep 11 in an Ethiopian leap year,
     otherwise Sep 12. This is derived from the Ethiopian year number.
   - All arithmetic uses UTC "midnight" Date objects to avoid DST shifts.
   ============================================================ */

(function (global) {
  'use strict';

  var MS_PER_DAY = 86400000;

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function isLeapYear(year) {
    return ((year % 4) + 4) % 4 === 3;
  }

  function pagumeLength(year) {
    return isLeapYear(year) ? 6 : 5;
  }

  function monthLength(year, month) {
    if (month >= 1 && month <= 12) return 30;
    if (month === 13) return pagumeLength(year);
    return 0;
  }

  function utcDate(year, month, day) {
    return new Date(Date.UTC(year, month - 1, day));
  }

  function dayDiff(start, end) {
    return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  }

  function newYearDayForGregorianYear(gYear) {
    /* Ethiopian year beginning in this Gregorian year is gYear - 7. */
    return isLeapYear(gYear - 7) ? 11 : 12;
  }

  function fromGregorian(gYear, gMonth, gDay) {
    if (!gYear || gMonth < 1 || gMonth > 12 || gDay < 1 || gDay > 31) return null;

    var current = utcDate(gYear, gMonth, gDay);
    var nyDayThis = newYearDayForGregorianYear(gYear);
    var startThis = utcDate(gYear, 9, nyDayThis);
    var eYear;
    var start;

    if (current.getTime() >= startThis.getTime()) {
      eYear = gYear - 7;
      start = startThis;
    } else {
      eYear = gYear - 8;
      start = utcDate(gYear - 1, 9, newYearDayForGregorianYear(gYear - 1));
    }

    var dayOfYear = dayDiff(start, current) + 1;
    var month;
    var day;

    if (dayOfYear <= 360) {
      month = Math.ceil(dayOfYear / 30);
      day = ((dayOfYear - 1) % 30) + 1;
    } else {
      month = 13;
      day = dayOfYear - 360;
    }

    return { year: eYear, month: month, day: day };
  }

  function toGregorian(eYear, eMonth, eDay) {
    if (!eYear || eMonth < 1 || eMonth > 13) return null;
    var maxDay = monthLength(eYear, eMonth);
    if (eDay < 1 || eDay > maxDay) return null;

    var gYear = eYear + 7;
    var nyDay = isLeapYear(eYear) ? 11 : 12;
    var start = utcDate(gYear, 9, nyDay);
    var offset = (eMonth - 1) * 30 + (eDay - 1);
    var result = new Date(start.getTime() + offset * MS_PER_DAY);

    return {
      year: result.getUTCFullYear(),
      month: result.getUTCMonth() + 1,
      day: result.getUTCDate()
    };
  }

  function toKey(g) {
    return g.year + '-' + pad(g.month) + '-' + pad(g.day);
  }

  function fromKey(key) {
    var parts = String(key || '').split('-');
    if (parts.length !== 3) return null;
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10);
    var day = parseInt(parts[2], 10);
    if (!year || !month || !day) return null;
    return { year: year, month: month, day: day };
  }

  function weekdayFromKey(key) {
    var g = fromKey(key);
    if (!g) return 0;
    return utcDate(g.year, g.month, g.day).getUTCDay();
  }

  function shiftEthiopianMonth(year, month, delta) {
    var total = (year * 13) + (month - 1) + delta;
    var nextYear = Math.floor(total / 13);
    var nextMonth = ((total % 13) + 13) % 13 + 1;
    return { year: nextYear, month: nextMonth };
  }

  function shiftGregorianMonth(year, month, delta) {
    var total = (year * 12) + (month - 1) + delta;
    var nextYear = Math.floor(total / 12);
    var nextMonth = ((total % 12) + 12) % 12 + 1;
    return { year: nextYear, month: nextMonth };
  }

  function todayGregorianKey() {
    var now = new Date();
    return toKey({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
  }

  function formatEthiopian(e, lang) {
    if (!e) return '';
    var months = (global.I18N && global.I18N.ethiopianMonths(lang)) ||
      ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];
    return e.day + ' ' + months[e.month - 1] + ' ' + e.year;
  }

  function formatGregorian(g, lang) {
    if (!g) return '';
    if (lang === 'am') return g.day + ' ' + (global.I18N ? global.I18N.gregorianMonths('am')[g.month - 1] : '') + ' ' + g.year;
    return (global.I18N ? global.I18N.gregorianMonths('en')[g.month - 1] : '') + ' ' + g.day + ', ' + g.year;
  }

  /* Known-answer tests used during development and QA. */
  function runSelfTest() {
    var checks = [
      [toKey(toGregorian(2019, 1, 1)), '2026-09-11'],
      [JSON.stringify(fromGregorian(2026, 9, 11)), JSON.stringify({ year: 2019, month: 1, day: 1 })],
      [toKey(toGregorian(2015, 13, 6)), '2023-09-11'],
      [JSON.stringify(fromGregorian(2023, 9, 12)), JSON.stringify({ year: 2016, month: 1, day: 1 })],
      [JSON.stringify(fromGregorian(2026, 12, 9)), JSON.stringify({ year: 2019, month: 3, day: 30 })],
      [String(pagumeLength(2015)), '6'],
      [String(pagumeLength(2016)), '5']
    ];
    var failures = checks.filter(function (pair) { return pair[0] !== pair[1]; });
    return { passed: failures.length === 0, failures: failures };
  }

  global.EthiopianCalendar = {
    isLeapYear: isLeapYear,
    pagumeLength: pagumeLength,
    monthLength: monthLength,
    fromGregorian: fromGregorian,
    toGregorian: toGregorian,
    toKey: toKey,
    fromKey: fromKey,
    weekdayFromKey: weekdayFromKey,
    shiftEthiopianMonth: shiftEthiopianMonth,
    shiftGregorianMonth: shiftGregorianMonth,
    todayGregorianKey: todayGregorianKey,
    formatEthiopian: formatEthiopian,
    formatGregorian: formatGregorian,
    runSelfTest: runSelfTest
  };
})(window);
