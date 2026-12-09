# Ethiopian & Gregorian Calendar

A professional all-in-one calendar application built with **HTML5, CSS3, and vanilla JavaScript only**.

It supports the Ethiopian and Gregorian calendars, events, recurring events, reminders, two languages, dark/light themes, LocalStorage persistence, search, filtering, JSON import/export, and print views.

Alternative display name: **My Calendar | የእኔ ቀን መቁጠሪያ**

## Technologies used

- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage
- Browser Notification API (optional)

No React, Vue, Angular, Node.js, Vite, TypeScript, Bootstrap, Tailwind, jQuery, Supabase, database, server, external font, CDN, or other network dependency is used.

## Folder structure

```text
Aberehame-Calendar/
├── index.html
├── manifest.json             # PWA install metadata
├── service-worker.js         # Versioned offline cache
├── css/
│   └── style.css
├── js/
│   ├── app.js                 # UI orchestration
│   ├── ethiopian-calendar.js  # Conversion engine
│   ├── events.js              # Event CRUD and search
│   ├── storage.js             # Safe LocalStorage wrapper
│   ├── reminders.js           # Browser/in-app reminders
│   ├── translations.js        # English + Amharic strings
│   ├── recurring-events.js    # Recurrence expansion
│   └── export.js              # JSON import/export
├── images/
├── icons/
│   ├── favicon.svg
│   ├── icon-192.png           # Required PWA icon
│   └── icon-512.png           # Required PWA icon
├── README.md
└── .gitignore
```

## How to open

### Direct browser opening

1. Open the `Aberehame-Calendar` folder.
2. Double-click `index.html`.
3. The app opens in your default browser.

### VS Code

1. Open the folder in VS Code.
2. Right-click `index.html` → **Open with Live Server** (optional).
3. Or simply double-click `index.html`.

There is no installation or build step. The app works directly from `file://` as a normal local website. To install it as a PWA or use the service worker, open it from **HTTPS** or **localhost** instead.

## Progressive Web App (PWA)

A Progressive Web App is a website that can be installed on a phone like an app. It uses a manifest for its name, icon and standalone display, and a service worker to cache the app files so they can load without an internet connection.

This calendar is a PWA:

- **Name:** Ethiopian & Gregorian Calendar
- **Short name:** My Calendar
- **Display:** standalone
- **Start URL:** `./index.html`
- **Theme/background:** dark gold design (`#07080a`)

### Run it locally

From inside the `Aberehame-Calendar` folder, run any simple static server, for example:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/index.html
```

`localhost` and `127.0.0.1` are treated as secure origins by browsers, so the service worker can register there.

### Why HTTPS is required for installation

Service workers and install prompts require a **secure context**. A real phone will only offer **Add to Home screen** when the site is served over **HTTPS** (or from localhost on the device itself). Opening `index.html` directly from the file manager will still run the calendar, but the browser will not install it as a PWA.

### Install on Android

1. Host the folder on any HTTPS static host.
2. Open the hosted `index.html` in Chrome on the Android phone.
3. Tap Chrome's menu.
4. Choose **Install app**, **Add to Home screen**, or **Install page**.
5. Confirm. The **My Calendar** icon appears on the home screen.
6. Launch it. It opens in standalone mode without the browser address bar.

This works on ordinary Android phones, including the TECNO Pop 4, as long as the browser supports PWA installation.

### How offline caching works

`service-worker.js` installs a versioned cache named `aberehame-calendar-pwa-v2`. It caches only the files the app needs:

- `index.html`
- `manifest.json`
- `css/style.css`
- all eight JavaScript modules
- `favicon.svg`, `icon-192.png`, and `icon-512.png`

Navigation requests try the network first and fall back to the cached app shell. Static files are served from cache first and refreshed quietly in the background. When the cache version changes, the service worker removes only old `aberehame-calendar-*` caches. **LocalStorage is never touched by the service worker**, so events and settings survive updates.

The header shows **Online/Offline**. When the browser reports no connection, an offline banner confirms that saved calendar data and local features still work.

### Update the application

1. Change the app files.
2. Increase the cache version in `service-worker.js`, for example `pwa-v2` → `pwa-v3`.
3. Upload the changed files.
4. Reload the app twice or close and reopen the installed PWA. The new service worker installs, cleans the old cache, and the next load uses the new version.

## How to use

### Switch calendars

Use the calendar selector in the calendar toolbar or in Settings. The Ethiopian calendar is the default. Dates in the other calendar remain visible as secondary labels.

### Navigate

- Use the left/right arrows to move between months, weeks, or days.
- Use **Today** to return to the current date.
- Switch between **Month**, **Week**, and **Day** views.

### Manage events

1. Click **Add Event**.
2. Fill in the title, times, category, color, location, description, reminder, and repeat settings.
3. Click **Save Event**.
4. Click an event to view details, edit, delete, complete, or print it.

For recurring events, the details dialog lets you edit or delete either a single occurrence or the entire series.

### Search and filter

Open **My Events** from the sidebar. Search by title, description, or location. Filter by category, date, and status, then sort by date or title.

### Change language

Click the language button in the header, or use Settings. English and Amharic are both supported and the choice is saved.

### Theme

Click the sun/moon button in the header, or use Settings. The selected theme is saved.

## LocalStorage

The app stores the following in your browser:

- Events and recurring series
- Custom categories
- Language
- Theme
- Calendar system
- Time format
- View preference
- Reminder settings
- Reminder delivery markers

Data survives refresh and browser restarts on the same device/browser. Missing or corrupted data is handled safely by resetting only the broken parts to defaults.

Use **Settings → Clear all data** to remove everything. A confirmation is required.

## How reminders work

- Open Settings and click **Enable browser notifications**.
- Grant permission when the browser asks.
- In-app reminders appear in the bell menu while the page is open.
- Reminder options include at event time, 5, 10, 15, 30 minutes, 1 hour, 1 day, and a custom number of minutes.

**Limitations:** Browser notifications require permission and may not work while the browser is closed. This app does not run in the background and does not guarantee delivery. It only checks reminders while the page is open.

## Ethiopian calendar details

- 13 months: Meskerem through Nehase, then Pagume.
- The first 12 months have 30 days.
- Pagume has 5 days, or 6 in a leap year.
- Leap year rule: `year % 4 === 3`, with no century exception.
- Meskerem 1 falls on Gregorian September 11 in an Ethiopian leap year, otherwise September 12.

Known conversion tests are included in `js/ethiopian-calendar.js` and run automatically on startup. Examples:

- Meskerem 1, 2019 EC → September 11, 2026
- Pagume 6, 2015 EC → September 11, 2023
- Tahsas 23, 2019 EC → January 1, 2027

## Export and import

- **Export JSON** downloads a complete backup.
- **Import JSON** validates the file, then asks whether to replace or merge existing data.
- Only JSON is supported. No unsupported calendar export formats are claimed.

## Print

Use the print button in the calendar toolbar or upcoming events panel. Print CSS hides navigation and controls so the calendar or event list prints cleanly.

## Known limitations

- No backend or account system; all data stays in this browser.
- PWA installation requires HTTPS or localhost; `file://` runs the app but cannot register the service worker.
- No guaranteed background notifications.
- Only JSON import/export is supported.
- Recurring event exceptions are stored within the series data.
- Ethiopian civil calendar conversion is implemented; liturgical/EOTC feast calculations are outside this app's scope.

## Verification

The project was checked with JavaScript syntax validation and browser testing, including calendar conversion self-tests, month/week/day navigation, event creation/editing/deletion, recurrence, search/filter, language and theme switching, LocalStorage persistence, and responsive layout.

PWA checks were also performed: manifest fields and icon URLs returned valid responses; the service worker registered and activated; all 15 core assets were cached; the app loaded from cache after the local server was stopped; CSS, JavaScript, conversion, event CRUD, recurring events, search, navigation, language, theme and export validation worked offline; LocalStorage survived service-worker updates; an old versioned cache was removed; and no console errors or horizontal overflow were found at 390px width.
