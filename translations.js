/* ============================================================
   translations.js
   English and Amharic interface strings.
   Loaded as a normal script so the app works from file://.
   ============================================================ */

(function (global) {
  'use strict';

  var ETHIOPIAN_MONTHS_EN = [
    'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit',
    'Megabit', 'Miazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'
  ];

  var ETHIOPIAN_MONTHS_AM = [
    'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት',
    'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሃሴ', 'ጳጉሜን'
  ];

  var GREGORIAN_MONTHS_EN = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  var GREGORIAN_MONTHS_AM = [
    'ጥር', 'ፈብርዋሪ', 'መጋቢት', 'ኤፕሪል', 'ሜይ', 'ጁን',
    'ጁላይ', 'ኦገስት', 'ሴፕቴምበር', 'ኦክቶበር', 'ኖቬምበር', 'ታኅሣሥ'
  ];

  var WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var WEEKDAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];

  var en = {
    appName: 'Ethiopian & Gregorian Calendar',
    altName: 'My Calendar',
    tagline: 'All-in-one schedule manager',
    dashboard: 'Dashboard',
    calendar: 'Calendar',
    myEvents: 'My Events',
    today: 'Today',
    upcoming: 'Upcoming Events',
    categories: 'Categories',
    settings: 'Settings',
    addEvent: 'Add Event',
    editEvent: 'Edit Event',
    eventDetails: 'Event Details',
    deleteEvent: 'Delete Event',
    saveEvent: 'Save Event',
    cancel: 'Cancel',
    close: 'Close',
    title: 'Title',
    description: 'Description',
    location: 'Location',
    category: 'Category',
    startTime: 'Start time',
    endTime: 'End time',
    reminder: 'Reminder',
    repeat: 'Repeat',
    repeatInterval: 'Every',
    repeatUntil: 'Repeat until',
    none: 'None',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    yearly: 'Yearly',
    custom: 'Custom',
    atTime: 'At event time',
    minutes5: '5 minutes before',
    minutes10: '10 minutes before',
    minutes15: '15 minutes before',
    minutes30: '30 minutes before',
    hour1: '1 hour before',
    day1: '1 day before',
    customMinutes: 'Custom (minutes before)',
    completed: 'Completed',
    markCompleted: 'Mark as completed',
    searchPlaceholder: 'Search title, description or location...',
    allCategories: 'All categories',
    allStatus: 'All statuses',
    upcomingOnly: 'Upcoming',
    completedOnly: 'Completed',
    sortBy: 'Sort by',
    date: 'Date',
    titleLabel: 'Title',
    month: 'Month',
    week: 'Week',
    day: 'Day',
    ethiopian: 'Ethiopian',
    gregorian: 'Gregorian',
    prev: 'Previous',
    next: 'Next',
    goToday: 'Today',
    print: 'Print',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    clearData: 'Clear all data',
    language: 'Language',
    theme: 'Theme',
    dark: 'Dark',
    light: 'Light',
    timeFormat: 'Time format',
    hour12: '12-hour',
    hour24: '24-hour',
    calendarSystem: 'Calendar system',
    weekStarts: 'Week starts',
    sunday: 'Sunday',
    notifications: 'Notifications',
    enableNotifications: 'Enable browser notifications',
    notificationNote: 'Browser notifications need permission and may not work while the browser is closed. In-app reminders still work while this page is open.',
    noEvents: 'No events found.',
    noUpcoming: 'No upcoming events.',
    eventsCount: 'events',
    personal: 'Personal',
    education: 'Education',
    work: 'Work',
    meetings: 'Meetings',
    health: 'Health',
    family: 'Family',
    other: 'Other',
    addCategory: 'Add category',
    categoryName: 'Category name',
    categoryColor: 'Category color',
    deleteCategory: 'Delete category',
    editSingle: 'Edit this occurrence',
    editSeries: 'Edit the whole series',
    deleteSingle: 'Delete this occurrence',
    deleteSeries: 'Delete the whole series',
    reminderTitle: 'Reminder',
    reminderBody: 'is coming up',
    errorTitle: 'Please enter a title.',
    errorDates: 'End time must be after start time.',
    errorCategory: 'Please choose a category.',
    successSaved: 'Event saved.',
    successDeleted: 'Event deleted.',
    confirmDelete: 'Delete this event?',
    confirmDeleteSeries: 'Delete the entire recurring series?',
    confirmClear: 'Clear ALL events, categories and settings? This cannot be undone.',
    importConfirm: 'Replace all current data with the imported file? Choose OK to replace, Cancel to merge.',
    importInvalid: 'The selected file is not a valid calendar export.',
    importDone: 'Data imported successfully.',
    exportDone: 'Export downloaded.',
    permissionDenied: 'Notification permission was not granted.',
    reminderSoon: 'Upcoming reminders',
    settingsSaved: 'Settings saved.',
    overview: 'Overview',
    totalEvents: 'Total events',
    todayEvents: 'Today’s events',
    nextEvent: 'Next event',
    monthView: 'Monthly view',
    weekView: 'Weekly view',
    dayView: 'Daily view',
    noNextEvent: 'No upcoming event',
    customCategoryAdded: 'Custom category added.',
    cannotDeleteDefault: 'Default categories cannot be deleted.',
    save: 'Save',
    eventColor: 'Event color',
    showCompleted: 'Show completed events',
    snoozeNote: 'Reminders are checked while this page is open.',
    online: 'Online',
    offline: 'Offline',
    offlineNotice: 'You are offline. Your saved calendar and local features still work.',
    appBy: 'Built with HTML, CSS and vanilla JavaScript'
  };

  var am = {
    appName: 'የኢትዮጵያና የጎርጎርዮሽ ቀን መቁጠሪያ',
    altName: 'የእኔ ቀን መቁጠሪያ',
    tagline: 'ሁሉንም የጊዜ ሰሌዳዎን በአንድ ቦታ',
    dashboard: 'ዳሽቦርድ',
    calendar: 'የቀን መቁጠሪያ',
    myEvents: 'የእኔ ዝግጅቶች',
    today: 'ዛሬ',
    upcoming: 'መጪ ዝግጅቶች',
    categories: 'ምድቦች',
    settings: 'ቅንብሮች',
    addEvent: 'ዝግጅት ጨምር',
    editEvent: 'ዝግጅት አርም',
    eventDetails: ' ዝግጅት ዝርዝር',
    deleteEvent: 'ዝግጅት ሰርዝ',
    saveEvent: 'ዝግጅት አስቀምጥ',
    cancel: 'ተወ',
    close: 'ዝግ',
    title: 'ርዕስ',
    description: 'መግለጫ',
    location: 'ቦታ',
    category: 'ምድብ',
    startTime: 'መጀመሪያ ሰዓት',
    endTime: 'መጨረሻ ሰዓት',
    reminder: 'ማስታወሻ',
    repeat: 'ተደጋጋሚ',
    repeatInterval: 'በየ',
    repeatUntil: 'እስከ',
    none: 'ምንም',
    daily: 'በየቀኑ',
    weekly: 'በየሳምንቱ',
    monthly: 'በየወሩ',
    yearly: 'በየዓመቱ',
    custom: 'ብጁ',
    atTime: 'በዝግጅቱ ሰዓት',
    minutes5: 'ከ 5 ደቂቃ በፊት',
    minutes10: 'ከ 10 ደቂቃ በፊት',
    minutes15: 'ከ 15 ደቂቃ በፊት',
    minutes30: 'ከ 30 ደቂቃ በፊት',
    hour1: 'ከ 1 ሰዓት በፊት',
    day1: 'ከ 1 ቀን በፊት',
    customMinutes: 'ብጁ (ደቂቃዎች)',
    completed: 'ተጠናቅቋል',
    markCompleted: 'እንደተጠናቀቀ ምልክት አድርግ',
    searchPlaceholder: 'ርዕስ፣ መግለጫ ወይም ቦታ ፈልግ...',
    allCategories: 'ሁሉም ምድቦች',
    allStatus: 'ሁሉም ሁኔታዎች',
    upcomingOnly: 'መጪ',
    completedOnly: 'የተጠናቀቁ',
    sortBy: 'ደርድር',
    date: 'ቀን',
    titleLabel: 'ርዕስ',
    month: 'ወር',
    week: 'ሳምንት',
    day: 'ቀን',
    ethiopian: 'ኢትዮጵያዊ',
    gregorian: 'ጎርጎርዮሽ',
    prev: 'ቀዳሚ',
    next: 'ቀጣይ',
    goToday: 'ዛሬ',
    print: 'አትም',
    exportJson: 'JSON ወጣ ውሰድ',
    importJson: 'JSON አስገባ',
    clearData: 'ሁሉንም ውሂብ አጽዳ',
    language: 'ቋንቋ',
    theme: 'ገጽታ',
    dark: 'ጥቁር',
    light: 'ነጭ',
    timeFormat: 'የሰዓት ቅርጸት',
    hour12: '12-ሰዓት',
    hour24: '24-ሰዓት',
    calendarSystem: 'የቀን መቁጠሪያ',
    weekStarts: 'ሳምንት የሚጀምረው',
    sunday: 'እሑድ',
    notifications: 'ማሳወቂያዎች',
    enableNotifications: 'የአሳሽ ማሳወቂያ አንቃ',
    notificationNote: 'የአሳሽ ማሳወቂያ ፈቃድ ይፈልጋል፤ አሳሹ ሲዘጋ ሊሰራ አይችልም። የውስጠ-ገጽ ማሳወቂያ ይህ ገጽ ክፍት እስከሆነ ድረስ ይሰራል።',
    noEvents: 'ዝግጅት አልተገኘም።',
    noUpcoming: 'መጪ ዝግጅት የለም።',
    eventsCount: 'ዝግጅቶች',
    personal: 'ግል',
    education: 'ትምህርት',
    work: 'ሥራ',
    meetings: 'ስብሰባዎች',
    health: 'ጤና',
    family: 'ቤተሰብ',
    other: 'ሌላ',
    addCategory: 'ምድብ ጨምር',
    categoryName: 'የምድብ ስም',
    categoryColor: 'የምድብ ቀለም',
    deleteCategory: 'ምድብ ሰርዝ',
    editSingle: 'ይህን ክስተት አርም',
    editSeries: 'ሙሉውን ተከታታይ አርም',
    deleteSingle: 'ይህን ክስተት ሰርዝ',
    deleteSeries: 'ሙሉውን ተከታታይ ሰርዝ',
    reminderTitle: 'ማስታወሻ',
    reminderBody: 'ይመጣል',
    errorTitle: 'እባክዎ ርዕስ ያስገቡ።',
    errorDates: 'የመጨረሻ ሰዓት ከመጀመሪያው በኋላ መሆን አለበት።',
    errorCategory: 'እባክዎ ምድብ ይምረጡ።',
    successSaved: 'ዝግጅት ተቀምጧል።',
    successDeleted: 'ዝግጅት ተሰርዟል።',
    confirmDelete: 'ይህን ዝግጅት ሰርዝ?',
    confirmDeleteSeries: 'ሙሉውን ተደጋጋሚ ተከታታይ ሰርዝ?',
    confirmClear: 'ሁሉንም ዝግጅቶች፣ ምድቦችና ቅንብሮች አጽዳ? ይህ መመለስ አይቻልም።',
    importConfirm: 'አሁን ያለውን ውሂብ በሰነዱ ይተካል? እሺ ለመተካት፣ ተወ ለማዋሃድ።',
    importInvalid: 'የተመረጠው ፋይል ትክክለኛ የቀን መቁጠሪያ ወጣ ውሰድ አይደለም።',
    importDone: 'ውሂብ በማስገባት ተጠናቀቀ።',
    exportDone: 'ወጣ ውሰድ ተዘርግቷል።',
    permissionDenied: 'የማሳወቂያ ፈቃድ አልተሰጠም።',
    reminderSoon: 'መጪ ማሳወቂያዎች',
    settingsSaved: 'ቅንብሮች ተቀምጠዋል።',
    overview: 'አጠቃላይ እይታ',
    totalEvents: 'ጠቅላላ ዝግጅቶች',
    todayEvents: 'የዛሬ ዝግጅቶች',
    nextEvent: 'ቀጣይ ዝግጅት',
    monthView: 'የወር እይታ',
    weekView: 'የሳምንት እይታ',
    dayView: 'የቀን እይታ',
    noNextEvent: 'መጪ ዝግጅት የለም',
    customCategoryAdded: 'ብጁ ምድብ ተጨምሯል።',
    cannotDeleteDefault: 'ነባሪ ምድቦች ሊሰርዙ አይችሉም።',
    save: 'አስቀምጥ',
    eventColor: 'የዝግጅት ቀለም',
    showCompleted: 'የተጠናቀቁ ዝግጅቶችን አሳይ',
    snoozeNote: 'ማሳወቂያዎች ይህ ገጽ ክፍት ሆኖ ሲሆኑ ይፈተሻሉ።',
    online: 'በመስመር ላይ',
    offline: 'ከመስመር ውጭ',
    offlineNotice: 'ከመስመር ውጭ ነዎት። የተቀመጠው ቀን መቁጠሪያዎ እና የአካባቢ ባህሪዎች አሁንም ይሰራሉ።',
    appBy: 'በ HTML፣ CSS ና ራሱ በሚተዳደር JavaScript የተሰራ'
  };

  var dictionaries = { en: en, am: am };

  global.I18N = {
    languages: ['en', 'am'],
    ethiopianMonths: function (lang) {
      return lang === 'am' ? ETHIOPIAN_MONTHS_AM : ETHIOPIAN_MONTHS_EN;
    },
    gregorianMonths: function (lang) {
      return lang === 'am' ? GREGORIAN_MONTHS_AM : GREGORIAN_MONTHS_EN;
    },
    weekdays: function (lang) {
      return lang === 'am' ? WEEKDAYS_AM : WEEKDAYS_EN;
    },
    categoryName: function (id, lang) {
      var dictionary = dictionaries[lang] || en;
      var key = String(id || 'other');
      if (dictionary[key] !== undefined) return dictionary[key];
      if (en[key] !== undefined) return en[key];
      return key;
    },
    t: function (key, lang) {
      var dictionary = dictionaries[lang] || en;
      return dictionary[key] !== undefined ? dictionary[key] : (en[key] !== undefined ? en[key] : key);
    },
    translatePage: function (lang) {
      var dictionary = dictionaries[lang] || en;
      var nodes = document.querySelectorAll('[data-i18n]');
      Array.prototype.forEach.call(nodes, function (node) {
        var key = node.getAttribute('data-i18n');
        if (dictionary[key] !== undefined) node.textContent = dictionary[key];
      });

      var placeholders = document.querySelectorAll('[data-i18n-placeholder]');
      Array.prototype.forEach.call(placeholders, function (node) {
        var key = node.getAttribute('data-i18n-placeholder');
        if (dictionary[key] !== undefined) node.placeholder = dictionary[key];
      });

      var titles = document.querySelectorAll('[data-i18n-title]');
      Array.prototype.forEach.call(titles, function (node) {
        var key = node.getAttribute('data-i18n-title');
        if (dictionary[key] !== undefined) node.title = dictionary[key];
      });

      document.documentElement.lang = lang === 'am' ? 'am' : 'en';
    }
  };
})(window);
