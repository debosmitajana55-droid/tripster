// =============================================================
// LIVE DEMO ONLY (GitHub Pages)
// GitHub Pages cannot run Node.js or MySQL. So for the live demo the SAME
// SQL files (database/1_create_tables.sql and 2_insert_data.sql) are loaded
// into SQLite running inside the browser (sql.js), and the website's
// "api/..." calls are answered here with the SAME SQL from app/actions.js.
// On your own computer, app/server.js + MySQL do this job instead.
// Changes are kept in this browser until you press "Reset demo data".
// =============================================================

const STORE_KEY = "tripster-simple-v1";
let db;

// MySQL words that SQLite writes differently
function toSQLite(sql) {
  return sql
    .replace(/DROP DATABASE[^;]*;|CREATE DATABASE[^;]*;|USE tripster;/gi, "")
    .replace(/INT AUTO_INCREMENT PRIMARY KEY/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(/(\w+)\s+ENUM\(([^)]*)\)/g, "$1 TEXT CHECK ($1 IN ($2))")
    .replace(/START TRANSACTION/gi, "BEGIN")
    .replace(/SET @(\w+)\s*=\s*LAST_INSERT_ID\(\);/gi,
      "DROP TABLE IF EXISTS temp.vars; CREATE TEMP TABLE vars AS SELECT last_insert_rowid() AS $1;")
    .replace(/@(\w+)/g, "(SELECT $1 FROM temp.vars)");
}

function save() {
  const bytes = db.export();
  let text = "";
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  try { localStorage.setItem(STORE_KEY, btoa(text)); } catch (e) { /* storage full: still works in memory */ }
  db.run("PRAGMA foreign_keys = ON");
}

const dbReady = (async () => {
  const SQL = await initSqlJs({ locateFile: (f) => "live/" + f });
  const saved = localStorage.getItem(STORE_KEY);
  if (saved) {
    try {
      db = new SQL.Database(Uint8Array.from(atob(saved), (c) => c.charCodeAt(0)));
      db.run("PRAGMA foreign_keys = ON");
      return;
    } catch (e) { localStorage.removeItem(STORE_KEY); }
  }
  db = new SQL.Database();
  db.run("PRAGMA foreign_keys = ON");
  for (const file of ["database/1_create_tables.sql", "database/2_insert_data.sql"]) {
    db.exec(toSQLite(await (await fetch(file)).text()));
  }
  save();
})();

function inTransaction() {
  try { db.run("BEGIN"); db.run("COMMIT"); return false; } catch (e) { return true; }
}

// run one SQL statement with "?" values, like MySQL's db.query()
function query(sql, values = []) {
  const stmt = db.prepare(toSQLite(sql));
  stmt.bind(values.map((v) => (v === undefined || v === "" ? null : v)));
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  if (/^\s*select/i.test(sql)) return rows;
  return { insertId: db.exec("SELECT last_insert_rowid()")[0].values[0][0], affectedRows: db.getRowsModified() };
}

// same TRANSACTION as addExpense() in app/server.js
function addExpense(tripId, paidBy, description, amount, date) {
  if (inTransaction()) db.run("ROLLBACK");
  db.run("BEGIN");
  try {
    const members = query("SELECT user_id FROM trip_members WHERE trip_id = ? AND invite_status = 'Accepted'", [tripId]);
    if (members.length === 0) throw new Error("This trip has no accepted members");
    const r = query("INSERT INTO expenses (trip_id, paid_by, description, amount, expense_date) VALUES (?, ?, ?, ?, ?)",
      [tripId, paidBy, description, amount, date]);
    const share = (amount / members.length).toFixed(2);
    for (const m of members) {
      query("INSERT INTO expense_shares (expense_id, user_id, share_amount) VALUES (?, ?, ?)", [r.insertId, m.user_id, share]);
    }
    db.run("COMMIT");
    return { insertId: r.insertId };
  } catch (e) {
    db.run("ROLLBACK");
    throw e;
  }
}

// same as runSQL() in app/server.js
function runSQL(text) {
  const statements = toSQLite(text.replace(/--.*$/gm, "")).split(";").map((s) => s.trim()).filter(Boolean);
  let rows = null, changed = 0;
  try {
    for (const sql of statements) {
      const res = db.exec(sql);
      if (/^select/i.test(sql)) {
        rows = res.length ? res[0].values.map((v) => Object.fromEntries(res[0].columns.map((c, i) => [c, v[i]]))) : [];
      } else if (!/^(begin|commit|rollback|drop table if exists temp|create temp)/i.test(sql)) {
        changed += db.getRowsModified();
      }
    }
    if (inTransaction()) db.run("COMMIT"); // a Run never leaves a transaction open
  } catch (e) {
    if (inTransaction()) db.run("ROLLBACK");
    throw e;
  }
  return rows ? { rows } : { changed };
}

// make SQLite's error messages look like MySQL's
function friendly(msg) {
  if (/trip_members\.trip_id, trip_members\.user_id/i.test(msg)) return "Duplicate entry: this person is already in the trip";
  if (/FOREIGN KEY/i.test(msg)) return "Cannot delete or update: a foreign key constraint fails (this record is used in another table)";
  if (/UNIQUE constraint failed: (\S+)/i.test(msg)) return "Duplicate entry: " + msg.match(/UNIQUE constraint failed: (\S+)/i)[1] + " must be unique";
  if (/CHECK constraint failed/i.test(msg)) return "Check constraint failed: " + msg.replace(/.*CHECK constraint failed: /i, "");
  return msg;
}

// answer the website's fetch("api/<action>") calls
const realFetch = window.fetch.bind(window);
window.fetch = async (url, options = {}) => {
  if (!String(url).startsWith("api/")) return realFetch(url, options);
  await dbReady;
  const action = String(url).slice(4);
  const values = JSON.parse(options.body || "{}").values || [];
  const reply = (status, data) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  try {
    let result;
    if (action === "addExpense") result = addExpense(...values);
    else if (action === "runSQL") result = runSQL(values[0]);
    else if (ACTIONS[action]) result = query(ACTIONS[action], values);
    else return reply(404, { error: "Unknown action " + action });
    if (!/^(list|travel|balances|report)/.test(action)) save();
    return reply(200, result);
  } catch (e) {
    return reply(400, { error: friendly(e.message) });
  }
};

function resetDemo() {
  if (!confirm("Put the original sample data back?")) return;
  localStorage.removeItem(STORE_KEY);
  location.reload();
}
