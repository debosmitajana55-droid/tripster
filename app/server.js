// =============================================================
// TRIPSTER server: Node.js + Express + MySQL
// Run:  npm install   then   node server.js   then open http://localhost:3000
// =============================================================

const express = require("express");
const mysql = require("mysql2/promise");
const ACTIONS = require("./actions");

// 1. Connect to the MySQL database (change the password to yours)
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "tripster",
  dateStrings: true, // show dates as 2026-05-10
});

const app = express();
app.use(express.json());
app.use(express.static(__dirname + "/public")); // the website files
app.get("/actions.js", (req, res) => res.sendFile(__dirname + "/actions.js"));
app.use("/database", express.static(__dirname + "/../database")); // for the SQL Queries page

// 2. Every button calls POST /api/<actionName> with its values.
//    We look up the SQL in actions.js and run it on MySQL.
app.post("/api/:action", async (req, res) => {
  const name = req.params.action;
  const values = req.body.values || [];
  try {
    if (name === "addExpense") return res.json(await addExpense(...values));
    if (name === "runSQL") return res.json(await runSQL(values[0]));
    const sql = ACTIONS[name];
    if (!sql) return res.status(404).json({ error: "Unknown action " + name });
    const [result] = await db.query(sql, values);
    res.json(result); // rows for SELECT, or { insertId, affectedRows } for INSERT/UPDATE/DELETE
  } catch (err) {
    res.status(400).json({ error: err.sqlMessage || err.message });
  }
});

// 3. TRANSACTION: add an expense and split it equally between the
//    accepted members. Either everything is saved (COMMIT) or nothing (ROLLBACK).
async function addExpense(tripId, paidBy, description, amount, date) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [members] = await conn.query(
      "SELECT user_id FROM trip_members WHERE trip_id = ? AND invite_status = 'Accepted'", [tripId]);
    if (members.length === 0) throw new Error("This trip has no accepted members");
    const [r] = await conn.query(
      "INSERT INTO expenses (trip_id, paid_by, description, amount, expense_date) VALUES (?, ?, ?, ?, ?)",
      [tripId, paidBy, description, amount, date]);
    const share = (amount / members.length).toFixed(2);
    for (const m of members) {
      await conn.query("INSERT INTO expense_shares (expense_id, user_id, share_amount) VALUES (?, ?, ?)",
        [r.insertId, m.user_id, share]);
    }
    await conn.commit();
    return { insertId: r.insertId };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// 4. "SQL Queries" page: run the SQL typed by the user (for practice on your own computer).
//    Statements are run one by one on the same connection (so transactions work).
//    Returns { rows } of the last SELECT, or { changed } = rows changed.
async function runSQL(text) {
  const statements = text.replace(/--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean);
  const conn = await db.getConnection();
  let rows = null, changed = 0;
  try {
    for (const sql of statements) {
      const [result] = await conn.query(sql);
      if (Array.isArray(result)) rows = result;
      else changed += result.affectedRows || 0;
    }
  } finally {
    conn.release();
  }
  return rows ? { rows } : { changed };
}

app.listen(3000, () => console.log("Tripster running at http://localhost:3000"));
