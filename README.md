# Baby Log

A free, private newborn tracker for tired parents. Log feeds, diapers, sleep, pumping, medicines and doctor visits in a couple of taps, and see how your baby is doing at a glance.

No account. No ads. Nothing to pay for. Your data stays on your phone. If you want both parents to see the same log, you can link your phones through a Google Sheet that you own.

**Try the demo:** [zafinar.github.io/babylog](https://zafinar.github.io/babylog/). It's open to everyone, so it can be slow, limited by bandwidth, or taken down at any time. For your family's real log, **[make your own free copy](#make-your-own-copy-iphone-and-computer)** (about 5 minutes, no coding), or install the Android app.

**Contents**
1. [Get the app](#get-the-app)
2. [Make your own copy (iPhone and computer)](#make-your-own-copy-iphone-and-computer)
3. [The first minute](#the-first-minute)
4. [Everyday use](#everyday-use)
5. [Share Baby Log between two phones](#share-baby-log-between-two-phones) (optional)
6. [If something isn't working](#if-something-isnt-working)
7. [Privacy, safety and license](#privacy)

---

## Get the app

### Android
The Android app runs entirely on your phone, so it doesn't need a website.

1. On your phone, open this page and tap **[Download BabyLog.apk](https://github.com/zafinar/babylog/raw/main/BabyLog.apk)**.
2. If Chrome asks whether to keep the file, tap **Download anyway**.
3. When it finishes, tap **Open** (or find **BabyLog.apk** in your **Downloads**).
4. If your phone says it can't install apps from this source: tap **Settings**, switch on **Allow from this source**, then go back.
5. Tap **Install**. If Google Play Protect shows a warning, tap **More details → Install anyway**. It warns only because the app isn't from the Play Store.
6. Open **Baby Log**.

> Updates: Baby Log shows a card on the Today screen when a new version is out. Tap it, then **Install**. Your data is kept.

> **Installed Baby Log before version 1.6?** Version 1.6 installs as a new app next to the old one (its app ID changed). Open the new one, connect it to your Google Sheet with the code from **Share connection** (everything comes back), then uninstall the old Baby Log. Not using Google Sheets? In the old app tap **Settings → Export**, then **Import & merge** in the new one.

### iPhone
On iPhone, Baby Log runs from a website. Use **your own copy** ([make one first](#make-your-own-copy-iphone-and-computer), about 5 minutes on a computer); the demo is only for trying it out.

1. Open **Safari**. It has to be Safari, not Chrome.
2. Go to your copy's address, like **yourname.github.io/babylog**
3. Tap the **Share** button (the square with an arrow pointing up) at the bottom of the screen.
4. Scroll down and tap **Add to Home Screen**, then **Add**.
5. Close Safari and open **Baby Log from the new icon** on your Home Screen.

> Always open it from the icon. Safari keeps its own separate copy, so anything you log in a Safari tab won't show up in the icon version.

### Computer
Open your copy's address (like **yourname.github.io/babylog**) in Chrome, Edge or Safari. In Chrome or Edge you can also click the **install icon** at the right end of the address bar to give it its own window.

---

## Make your own copy (iPhone and computer)

On iPhones and computers, Baby Log runs from a website. Your own copy is your own free website: it's fast, it's yours, and it can't disappear on you. **Your baby's log is never on the website.** It stays on your phones (and in your Google Sheet, if you use sharing). The website only holds the app.

**You need:** a computer and about **5 minutes**. You only do this once. Only one parent needs to do it.

1. Make a free GitHub account at **[github.com/signup](https://github.com/signup)** (skip this if you have one). Your username becomes part of your address.
2. Open **[github.com/zafinar/babylog](https://github.com/zafinar/babylog)** and click **Fork** near the top right. On the next page, leave the name as **babylog** and click **Create fork**. You now have your own copy.
3. In your copy, click **Settings** (the tab with the gear, near the top of the page).
4. In the menu on the left, click **Pages**.
5. Under **Build and deployment**, set **Source** to **Deploy from a branch**. Under **Branch**, pick **main** and **/ (root)**, then click **Save**.
6. Wait about 2 minutes and refresh the page. At the top it now says **"Your site is live at https://yourname.github.io/babylog/"**. That's your Baby Log address.
7. Send that address to your phones (email or text it to yourself and your partner), then follow the [iPhone steps](#iphone) above.

> Your copy is public, like any website. That's fine: it contains only the app's code, never your log.

**Keeping your copy up to date:** when Baby Log shows **"Baby Log … is out"**, tap the card (or open **github.com/yourname/babylog**) and click **Sync fork → Update branch**. About 2 minutes later your site has the new version and Baby Log offers to load it.

**Were you using the demo?** Each website address keeps its own data on your phone. To bring your log over: connect your copy to the same Google Sheet (**Settings → Google Sheets sync**, paste your link or the code from the other phone), or tap **Settings → Export** on the demo and **Import & merge** in your copy.

---

## The first minute

1. Type your baby's **name**, **birth date and time**, and **birth weight**.
2. Pick your units: lb/oz or kg, oz or ml, °F or °C.
3. Tap **Get started**. That's it.

If your partner already set up Baby Log and linked it to Google Sheets, tap **"Already set up on another phone?"** instead and paste the code they sent you. Everything they've logged shows up.

---

## Everyday use

| You want to... | Do this |
|---|---|
| **Log a diaper, feed, meds or sleep in one go** | Tap the big **+ Check in** button. Tick everything that just happened, then tap **Save**. "Same as last time" fills in your usual round. |
| **Know when baby last ate, pooped or slept** | Look at the **Today** screen. |
| **Time a breastfeed** | Tap **Breast**, then **Left** or **Right**. Tap the other side to switch, and **Done** to finish. |
| **Never miss a medicine dose** | **Health → Medicines → Add schedule.** Enter the medicine, the dose and the times. Doses still due appear at the top of every check-in. |
| **Get feeding reminders** | Tap the **Next feed** card on Today. Notifications work in the Android app. |
| **Get reminded about a to-do** | **Health → To-dos**, tap one (or **Add**). Set a **Deadline** and **Remind me**: "1 day before" and the other buttons fill in the time. |
| **Get reminded about an appointment** | **Health → Appointments.** Pick **Remind me: 1 hour, 3 hours or 1 day before.** |
| **Silence reminders on one phone** | **Settings → Notifications on this phone.** Reminders stay on for the other phone. |
| **Plan pumping sessions** | Tap **Pump → Set up a pumping schedule.** |
| **Prepare for a doctor visit** | **Health → Share summary for the pediatrician.** Questions you jot down are included. |
| **See patterns** | Open **Trends**. |
| **Back up without Google** | **Settings → Export.** Keep the file somewhere safe. |

On an iPhone, web apps can't send notifications by themselves. Use **Add to Calendar** on the pumping, medicine, to-do and appointment screens, and your Calendar will remind you instead.

---

## Share Baby Log between two phones

This links both parents' phones to the same log, using a free Google Sheet that you own. Anything either of you logs shows up on the other phone within seconds, and so do reminders, the pumping plan and a feed or nap timer that's running.

**You need:** a computer, a Google account (Gmail works), Baby Log on both phones, and about **10 minutes**. You only do this once.

> Don't need sharing? Skip this whole section. Baby Log works fully on one phone.

> **Shortcut:** on your computer, open your Baby Log (your copy's address), then **Settings** (the gear) **→ Google Sheets sync → Set up a new Google Sheet**. It shows these same steps with a **Copy script** button. On a phone, **Send to computer** emails you the script and the steps.

### Part 1: Make the Sheet (1 minute)
1. On your **computer**, sign in to your Google account.
2. In the address bar, type **sheets.new** and press Enter. A new, empty spreadsheet opens. (The script names it **Baby Log** for you.)

### Part 2: Add the Baby Log script (3 minutes)
1. In the Sheet's menu, click **Extensions → Apps Script**. A new tab opens with some code in it.
2. Click **"Untitled project"** at the top and name it **Baby Log sync**.
3. Click inside the code area. Press **Ctrl+A** (Mac: **Cmd+A**) to select everything, then **Delete**. The area is now empty.
4. Copy the script: in Baby Log's **Set up a new Google Sheet** screen, tap **Copy script**. Or, below this list, click **"Click here to show the Baby Log sync script"**, hover over the code and click the **copy icon** (two small squares) at its top-right corner.
5. Go back to the Apps Script tab, click in the empty area, and paste with **Ctrl+V** (Mac: **Cmd+V**).
6. Click the **Save** icon (the little disk) above the code.

You don't need to change anything in the script. Its three options at the top (passphrase, time zone, spreadsheet name) are all optional; the app's **Copy script** fills them in for you.

<details>
<summary><b>Click here to show the Baby Log sync script</b></summary>

<!-- SYNC-SCRIPT:START -->
```javascript
/**
 * Baby Log sync for Google Sheets (script version 4)
 *
 * Step-by-step guide: https://github.com/zafinar/babylog#share-baby-log-between-two-phones
 * Easiest: in Baby Log, open Settings > Google Sheets sync > Set up a new Google Sheet. It copies this
 * script for you with the options below filled in.
 *
 * Short version:
 *  1. In a new Google Sheet: Extensions > Apps Script. Delete what is there, paste this whole file, click Save.
 *  2. Deploy > New deployment > gear icon > Web app. "Execute as: Me", "Who has access: Anyone".
 *     Click Deploy and allow access.
 *  3. Copy the Web app URL (it ends in /exec). In Baby Log: Settings > Google Sheets sync > paste it > Connect.
 *  4. Second phone: on the first phone tap "Share connection", send the code, paste it on the second phone.
 *
 * You don't need to change anything in this file. The first phone that connects locks this Sheet with a
 * random passphrase that only your phones know. To start over (for example, if both phones were reset),
 * pick forgetPassphrase in the menu next to "Debug" above, click Run, then connect again.
 *
 * Updating to a newer version of this script: paste it over the old one, click Save, then
 * Deploy > Manage deployments > pencil icon > Version: New version > Deploy. The URL stays the same and
 * your phones keep working. The app is the main copy: edits typed into the tabs are not sent back to the
 * phones. Don't rename, delete or reorder the columns.
 */

// ----- Options (all optional) -----
const SECRET = 'CHANGE ME';       // Leave as is: the first phone that connects sets the passphrase.
const TIME_ZONE = '';             // Time zone for dates in the tabs, like 'America/New_York'. Blank: your Google account's.
const SHEET_TITLE = 'Baby Log';   // Renames the spreadsheet if it is still called "Untitled spreadsheet".
// ----- End of options -----

const SCRIPT_VERSION = 4;

const TABS = {
  entries:   { name: 'Log',          view: ['When', 'Type', 'Details', 'Note', 'Logged by'] },
  appts:     { name: 'Appointments', view: ['When', 'Appointment', 'Where', 'Notes', 'Done'] },
  vaccines:  { name: 'Vaccines',     view: ['Date', 'Vaccine', 'Dose', 'Notes'] },
  questions: { name: 'Questions',    view: ['Question', 'Answer', 'Answered'] },
  todos:     { name: 'To-dos',       view: ['To-do', 'Due', 'Done', 'Note'] },
  rx:        { name: 'Medicines',    view: ['Medicine', 'Dose', 'Times', 'Start', 'Last day', 'Active', 'Notes'] }
};
const META = ['id', 'updated', 'server_time', 'deleted', 'json'];

function doGet() {
  return out_({ ok: true, app: 'babylog-sync', v: SCRIPT_VERSION });
}

function doPost(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return out_({ ok: false, error: 'Bad request' });
  }
  if (!req.secret || String(req.secret).length < 8) return out_({ ok: false, error: 'Missing passphrase. Update Baby Log and try again' });

  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const props = PropertiesService.getScriptProperties();

    // A passphrase typed into SECRET wins. Otherwise the first phone that connects sets it.
    const fixed = SECRET && SECRET !== 'CHANGE ME' ? SECRET : '';
    let expected = fixed || props.getProperty('secret') || '';
    if (!expected) {
      expected = String(req.secret);
      props.setProperty('secret', expected);
    }
    if (String(req.secret) !== expected) {
      return out_({ ok: false, error: fixed ? 'Wrong passphrase'
        : 'This Sheet is already linked to Baby Log on another phone. On that phone, open Settings > Google Sheets sync > Share connection, and paste that code here instead.' });
    }

    // Strictly increasing server clock, so "changes since" never misses a write.
    let now = Date.now();
    const lastNow = Number(props.getProperty('lastNow') || 0);
    if (now <= lastNow) now = lastNow + 1;
    props.setProperty('lastNow', String(now));

    setup_(ss, props);
    const all = props.getProperties();

    // Baby profile: newest edit wins.
    let baby = JSON.parse(all.baby || 'null');
    if (req.baby && (req.baby.u || 0) > ((baby && baby.u) || 0)) {
      baby = req.baby;
      props.setProperty('baby', JSON.stringify(baby));
    }

    // Shared settings (feeding reminder, pumping plan, units, running timers): newest edit wins, per setting.
    const conf = {};
    Object.keys(all).forEach(function (p) {
      if (p.indexOf('conf.') === 0) { try { conf[p.slice(5)] = JSON.parse(all[p]); } catch (err) { /* skip */ } }
    });
    const inConf = req.conf && typeof req.conf === 'object' ? req.conf : {};
    Object.keys(inConf).forEach(function (k) {
      const it = inConf[k];
      if (!/^[a-zA-Z0-9_]{1,40}$/.test(k) || !it || typeof it !== 'object') return;
      if ((Number(it.u) || 0) > ((conf[k] && Number(conf[k].u)) || 0)) {
        conf[k] = it;
        props.setProperty('conf.' + k, JSON.stringify(it));
      }
    });

    // Which phones use this Sheet, and their app versions (shown in Baby Log's sync screen).
    if (req.did && /^[a-z0-9]{6,40}$/.test(String(req.did))) {
      props.setProperty('dev.' + req.did, JSON.stringify({ name: String(req.device || '').slice(0, 60), app: String(req.app || '').slice(0, 12), at: now }));
      all['dev.' + req.did] = props.getProperty('dev.' + req.did);
    }
    const devices = [];
    Object.keys(all).forEach(function (p) {
      if (p.indexOf('dev.') !== 0) return;
      try {
        const d = JSON.parse(all[p]);
        if (now - d.at < 90 * 86400000) devices.push({ id: p.slice(4), name: d.name, app: d.app, at: d.at });
      } catch (err) { /* skip */ }
    });

    const changes = req.changes || {};
    const since = Number(req.since || 0);
    const data = {};
    let written = 0;
    Object.keys(TABS).forEach(function (k) {
      const sh = sheetFor_(ss, k);
      const items = Array.isArray(changes[k]) ? changes[k] : [];
      const pushed = {};
      items.forEach(function (it) { if (it && it.id) pushed[it.id] = Number(it.u) || 0; });
      if (items.length) written += upsert_(sh, k, items, now);
      data[k] = readSince_(sh, k, since, pushed);
    });
    return out_({ ok: true, v: SCRIPT_VERSION, now: now, written: written, data: data, baby: baby, conf: conf, devices: devices });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/** Applies TIME_ZONE and SHEET_TITLE once, and again whenever they change. */
function setup_(ss, props) {
  const want = JSON.stringify([TIME_ZONE, SHEET_TITLE]);
  if (props.getProperty('setup') === want) return;
  try {
    if (TIME_ZONE && ss.getSpreadsheetTimeZone() !== TIME_ZONE) ss.setSpreadsheetTimeZone(TIME_ZONE);
    if (SHEET_TITLE && /^Untitled/i.test(ss.getName())) ss.rename(SHEET_TITLE);
  } catch (err) { /* a typo in the options shouldn't stop syncing */ }
  props.setProperty('setup', want);
}

function sheetFor_(ss, k) {
  const t = TABS[k];
  let sh = ss.getSheetByName(t.name);
  if (!sh) {
    sh = ss.insertSheet(t.name);
    const head = t.view.concat(META);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
    const vc = t.view.length;
    sh.getRange(1, vc + 1, sh.getMaxRows(), 1).setNumberFormat('@');      // id as plain text
    sh.getRange(1, vc + 5, sh.getMaxRows(), 1).setNumberFormat('@');      // json as plain text
    sh.hideColumns(vc + 1, META.length);
    const blank = ss.getSheetByName('Sheet1');
    if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);
  }
  return sh;
}

function cell_(v) {
  if (v && typeof v === 'object' && v.d) return new Date(v.d);
  if (v === null || v === undefined) return '';
  return v;
}

function upsert_(sh, k, items, now) {
  const vc = TABS[k].view.length, width = vc + META.length;
  const last = sh.getLastRow();
  const index = {};
  if (last > 1) {
    sh.getRange(2, vc + 1, last - 1, 2).getValues().forEach(function (r, i) {
      if (r[0] !== '') index[String(r[0])] = { row: i + 2, u: Number(r[1]) || 0 };
    });
  }
  const appends = [], strike = [], unstrike = [];
  let n = 0;
  items.forEach(function (it) {
    if (!it || !it.id) return;
    const view = (it._view || []).slice(0, vc).map(cell_);
    while (view.length < vc) view.push('');
    const clean = Object.assign({}, it);
    delete clean._view;
    const row = view.concat([String(it.id), it.u || 0, now, it.x ? true : '', JSON.stringify(clean)]);
    const cur = index[it.id];
    if (!cur) {
      appends.push(row);
      index[it.id] = { row: -1, u: it.u || 0 };
      n++;
    } else if ((it.u || 0) > cur.u) {
      if (cur.row > 0) {
        sh.getRange(cur.row, 1, 1, width).setValues([row]);
        (it.x ? strike : unstrike).push(cur.row);
      }
      cur.u = it.u || 0;
      n++;
    }
  });
  if (appends.length) {
    const start = sh.getLastRow() + 1;
    const missing = start + appends.length - 1 - sh.getMaxRows();
    if (missing > 0) sh.insertRowsAfter(sh.getMaxRows(), missing);
    sh.getRange(start, vc + 1, appends.length, 1).setNumberFormat('@');
    sh.getRange(start, vc + 5, appends.length, 1).setNumberFormat('@');
    sh.getRange(start, 1, appends.length, width).setValues(appends);
    appends.forEach(function (r, i) { if (r[vc + 3] === true) strike.push(start + i); });
  }
  strike.forEach(function (r) { sh.getRange(r, 1, 1, vc).setFontLine('line-through').setFontColor('#9a9ca3'); });
  unstrike.forEach(function (r) { sh.getRange(r, 1, 1, vc).setFontLine('none').setFontColor(null); });
  return n;
}

function readSince_(sh, k, since, pushed) {
  const vc = TABS[k].view.length;
  const last = sh.getLastRow();
  if (last < 2) return [];
  const out = [];
  sh.getRange(2, vc + 1, last - 1, META.length).getValues().forEach(function (r) {
    const id = String(r[0]);
    if (!id) return;
    if (id in pushed) {
      // The phone just sent this item. Only send ours back if it is newer (the phone lost a conflict).
      if (Number(r[1]) <= pushed[id]) return;
    } else if (Number(r[2]) <= since) {
      return;
    }
    try { out.push(JSON.parse(r[4])); } catch (err) { /* skip damaged row */ }
  });
  return out;
}

/**
 * Start over: unlinks every phone. Run it once from the editor (pick it next to "Debug", click Run),
 * then connect from Baby Log again. Your data in the tabs stays.
 */
function forgetPassphrase() {
  PropertiesService.getScriptProperties().deleteProperty('secret');
  Logger.log('Done. The next phone that connects will lock this Sheet again.');
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
```
<!-- SYNC-SCRIPT:END -->

</details>

### Part 3: Publish it (3 minutes)
1. Click the blue **Deploy** button at the top right, then **New deployment**.
2. Next to "Select type", click the **gear icon** and choose **Web app**.
3. Check the settings:
   - **Execute as:** **Me** (your email)
   - **Who has access:** **Anyone**. It must say exactly *Anyone*, not "Only myself" and not "Anyone with Google account".
4. Click **Deploy**.
5. Google asks for permission. Click **Authorize access** and choose your Google account.
6. You'll see **"Google hasn't verified this app"**. This is normal: the script is yours, not something from an app store. Click **Advanced**, then **Go to Baby Log sync (unsafe)**, then **Allow**.
7. Google shows a **Web app URL** that ends in **/exec**. Click **Copy**.
8. Send that link to your phone, for example by emailing it to yourself.

### Part 4: Connect your phone (1 minute)
1. On your phone, open **Baby Log → Settings** (the gear) **→ Google Sheets sync**.
2. Paste the link and tap **Connect**.
3. You should see **"Connected"**, and a **green cloud** appears at the top of the app.

### Part 5: Add the other parent's phone (1 minute)
1. On **your** phone: **Settings → Google Sheets sync → Share connection.** A QR code appears.
2. On **their** phone, open the **camera**, point it at the code and tap the link that pops up. (Not side by side? Tap **Send as a message** instead and they open the link.)
3. The page that opens walks them through it: tap **Copy code**, open Baby Log, tap **"Already set up on another phone?"** (or **Settings → Google Sheets sync**), tap **Paste**, then **Connect**. Done: you're both on the same log.

> Treat that QR code and link like a house key. Anyone who has them can read and add to your baby's log. Only share them with your partner.

**Who's connected:** **Settings → Google Sheets sync** lists the phones on your Sheet and the Baby Log version each runs.

**What you get:** your Google Sheet fills up with readable tabs (Log, Medicines, Appointments, Vaccines, Questions, To-dos) that you can view, sort or share with grandparents (view only). The phones are the main copy, so edits typed into the Sheet aren't sent back to the phones.

---

## If something isn't working

| The app says... | Fix |
|---|---|
| **"Got a web page instead of data"** | "Who has access" isn't set to Anyone. In Apps Script: **Deploy → Manage deployments → pencil icon → Who has access: Anyone → Deploy.** |
| **"This Sheet is already linked to Baby Log on another phone"** | You're the second phone. Ask your partner for the code from **Share connection** and paste that instead of the link. |
| **"Link not found"** | The link got cut off. Copy it again from Apps Script (**Deploy → Manage deployments**). It must end in **/exec**. |
| **"Wrong passphrase"** | Someone typed their own passphrase into the script. Tap **"I typed my own passphrase into the script"** and enter it. |
| **"No connection"** | You're offline. Keep logging: everything syncs when you're back online. |
| **"Update your Google Sheets script"** | Your Sheet's script is older than the app. Tap the message: it shows 4 steps and a **Copy script** button. In short: paste the new script over the old one, **Save**, then **Deploy → Manage deployments → pencil icon → Version: New version → Deploy.** The link stays the same, and both phones keep working. Tap **Check again** when done. |
| **"Update Baby Log on this phone"** or **"… runs Baby Log 1.5"** | One phone has an older app. Android: tap the update card, or [download the latest BabyLog.apk](https://github.com/zafinar/babylog/raw/main/BabyLog.apk). iPhone: close Baby Log completely and open it again (if you host your own copy, **Sync fork** it first). |
| **Both phones were reset, or nobody has the code** | In Apps Script, pick **forgetPassphrase** in the menu next to **Debug**, click **Run**, then connect again from Part 4. Your data in the Sheet stays. |
| **The cloud at the top is red** | Open **Settings → Google Sheets sync** to see the reason, then check this table. |
| **I logged something by mistake** | Tap it in the **Log** tab and tap the trash icon. Right after saving, you can also tap **Undo**. |

---

## Privacy

Baby Log has no server and no account. Your log lives on your phone (in the Android app or your browser). If you turn on sharing, it's also stored in the Google Sheet in **your own** Google account, and nowhere else. Backup files you export never include your sharing code.

## Not medical advice

Baby Log is a tracking tool. It doesn't diagnose anything, check medicine doses or replace your pediatrician. If you're worried about your baby, call your pediatrician, or emergency services in an emergency.

## Ideas or problems?

In Baby Log: **Settings → Ideas or problems?** It opens a short form on GitHub with your app version already filled in. Or go straight to [github.com/zafinar/babylog/issues](https://github.com/zafinar/babylog/issues). Posting needs a free GitHub account. Posts are public, so leave out your baby's name, health details and your Google Sheets link or code.

## License

Baby Log is free to use, copy, change and share for any **noncommercial** purpose, under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). Noncommercial purposes include personal and family use, study and hobby projects, and use by charities, schools and public health organizations. Commercial use isn't permitted. Copies you share must include the license and its Required Notice line.

---

## For developers

| Path | What it is |
|---|---|
| `index.html`, `app.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `icons/` | The app: a self-contained offline web app, served by GitHub Pages from the repo root. |
| `android/` | A small native Android shell (WebView, file storage, notifications, backups, HTTPS for sync) that packages the same web files. |
| `sheets/Code.gs` | The Google Apps Script sync endpoint. After changing it, run `python3 sheets/embed.py`: it copies the script into `sync-script.js` (the app's Copy script button) and into this README. Bump `SCRIPT_VERSION` there and `SCRIPT_V` in `app.js` together. |

**Android build** (no Android Studio needed):
```
sudo apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk
NEW_KEY=1 android/build.sh     # first time only: creates android/keystore/ (keep it private, never commit it)
android/build.sh               # -> android/dist/BabyLog.apk
```
The signing key's password lives in `android/keystore/password.txt` (or set `KS_PASS`). Updates only install over an existing app when they're signed with the same key. For each release, bump `android:versionCode` and copy the new `android/dist/BabyLog.apk` to the repo root, which is where the download link points.

**Releasing a new version:**
1. Bump `APP_VERSION` in `app.js`, `VERSION` in `sw.js`, `android:versionCode`/`versionName` in `android/AndroidManifest.xml` and `version()` in `MainActivity.java`.
2. Build, then copy `android/dist/BabyLog.apk` to the repo root.
3. Last, set `version` (and a one-line `notes`) in `version.json`. The Android app and people's own copies check it (from this repository, not the demo site) every few hours. Android users get a download card; copies hosted on a fork get a "Sync fork" card; the demo and up-to-date copies offer to reload.

**Third-party code:** `qrcode.js` is [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase, MIT license (notice kept at the top of the file).

**Android app ID:** `io.github.zafinar.babylog`. If you publish a fork, change it (and the Java package) so it doesn't clash.

**Sync model:** the app is the source of truth. Every item has an id and an `updated` time; the newest edit wins and deletions travel as tombstones. The script keeps a strictly increasing server clock, so each phone asks only for changes since its last sync. The first phone to connect sets the passphrase, unless `SECRET` is set in the script. Shared settings (feeding reminder, pumping plan, units, running timers) are stored per setting in the script's properties, also newest-edit-wins; notification mutes, theme and the phone's name stay on each phone. Each sync reports the script version (`v`) and the phones on the Sheet, which drives the in-app update prompts.
