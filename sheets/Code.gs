/**
 * Baby Log sync for Google Sheets (script version 3)
 *
 * Step-by-step guide: https://github.com/zafinar/babylog#share-baby-log-between-two-phones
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
 * Optional: to choose the passphrase yourself, replace 'CHANGE ME' below with it.
 *
 * After changing this script: Deploy > Manage deployments > pencil icon > Version: New version > Deploy.
 * The URL stays the same. The app is the main copy: edits typed into the tabs are not sent back to the
 * phones. Don't rename, delete or reorder the columns.
 */
const SECRET = 'CHANGE ME';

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
  return out_({ ok: true, app: 'babylog-sync', v: 3 });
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

    // Baby profile: newest edit wins.
    let baby = JSON.parse(props.getProperty('baby') || 'null');
    if (req.baby && (req.baby.u || 0) > ((baby && baby.u) || 0)) {
      baby = req.baby;
      props.setProperty('baby', JSON.stringify(baby));
    }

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
    return out_({ ok: true, v: 3, now: now, written: written, data: data, baby: baby });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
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
