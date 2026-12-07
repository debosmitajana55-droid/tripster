// =============================================================
// TRIPSTER website: plain JavaScript.
// Every list and every button talks to the database through run().
// =============================================================

// ---------- 1. Talk to the database ----------
// run("listUsers", "%", "%") sends the action name and values to the server,
// the server runs that SQL (from actions.js) on MySQL and sends back the result.
async function run(action, ...values) {
  const res = await fetch("api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values }),
  });
  const data = await res.json();
  if (!res.ok) {
    showMessage(data.error, true);
    throw new Error(data.error);
  }
  return data;
}

// ---------- 2. Small helpers ----------
const $ = (id) => document.getElementById(id);
const clean = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const formValues = (form) => Object.fromEntries(new FormData(form));

function showMessage(text, isError = false) {
  const box = $("message");
  box.textContent = text;
  box.className = isError ? "error" : "ok";
  clearTimeout(box.timer);
  box.timer = setTimeout(() => (box.className = ""), 3000);
}

// Draws an HTML table from database rows. Columns ending in "_id" are hidden.
// buttons(row) can return extra HTML (like a Delete button) for each row.
function makeTable(rows, buttons) {
  if (!rows.length) return "<p class='hint'>No records.</p>";
  const cols = Object.keys(rows[0]).filter((c) => !c.endsWith("_id"));
  let html = "<table><tr>" + cols.map((c) => `<th>${c}</th>`).join("") + (buttons ? "<th></th>" : "") + "</tr>";
  for (const row of rows) {
    html += "<tr>" + cols.map((c) => `<td>${cellHtml(c, row[c])}</td>`).join("");
    if (buttons) html += `<td>${buttons(row)}</td>`;
    html += "</tr>";
  }
  return html + "</table>";
}
function cellHtml(col, value) {
  if (col === "balance") {
    const n = Number(value);
    return `<span class="${n > 0 ? "plus" : n < 0 ? "minus" : ""}">${n > 0 ? "+" : ""}${n}</span>`;
  }
  return value === null ? "" : clean(value);
}

// ---------- 3. Page switching ----------
document.querySelectorAll("nav button").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll("nav button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".page").forEach((p) => (p.hidden = p.id !== btn.dataset.page));
    loadPage(btn.dataset.page);
  };
});

function loadPage(page) {
  if (page === "trips") loadTrips();
  if (page === "users") loadUsers();
  if (page === "destinations") loadDestinations();
  if (page === "reports") loadReports();
  if (page === "sql") loadQueries();
}

// fill every <select class="userSelect"> / "destSelect" with fresh data
async function fillDropdowns() {
  const users = await run("listUsers", "%", "%");
  document.querySelectorAll(".userSelect").forEach((s) =>
    (s.innerHTML = users.map((u) => `<option value="${u.user_id}">${clean(u.name)}</option>`).join("")));
  const dests = await run("listDestinations");
  document.querySelectorAll(".destSelect").forEach((s) =>
    (s.innerHTML = dests.map((d) => `<option value="${d.destination_id}">${clean(d.name)}</option>`).join("")));
}

// =============================================================
// TRIPS
// =============================================================
let currentTrip = null;

async function loadTrips() {
  await fillDropdowns();
  const trips = await run("listTrips", $("tripFilter").value);
  $("tripList").innerHTML = makeTable(trips, (t) =>
    `<button class="small" onclick="openTrip(${t.trip_id}, '${clean(t.trip_name).replace(/'/g, "")}', '${t.status}')">Open</button>`);
}
$("tripFilter").onchange = loadTrips;

$("tripForm").onsubmit = async (e) => {
  e.preventDefault();
  const f = formValues(e.target);
  const result = await run("addTrip", f.trip_name, f.created_by, f.start_date, f.end_date);
  await run("addMember", result.insertId, f.created_by, "Accepted"); // creator is a member
  showMessage("Trip created");
  e.target.reset();
  loadTrips();
};

async function openTrip(id, name, status) {
  currentTrip = id;
  $("tripDetail").hidden = false;
  $("tripTitle").textContent = "Trip: " + name;
  $("tripStatus").value = status;
  await loadTripDetail();
  $("tripDetail").scrollIntoView({ behavior: "smooth" });
}

async function loadTripDetail() {
  const id = currentTrip;
  const members = await run("listMembers", id);
  $("memberList").innerHTML = makeTable(members, (m) =>
    m.invite_status === "Invited"
      ? `<button class="small" onclick="answer(${m.user_id}, 'Accepted')">Accept</button>
         <button class="small danger" onclick="answer(${m.user_id}, 'Declined')">Decline</button>` : "");
  // only accepted members can pay, book or share expenses
  const accepted = members.filter((m) => m.invite_status === "Accepted");
  document.querySelectorAll(".memberSelect").forEach((s) =>
    (s.innerHTML = accepted.map((m) => `<option value="${m.user_id}">${clean(m.name)}</option>`).join("")));

  $("itineraryList").innerHTML = makeTable(await run("listItinerary", id), (r) =>
    `<button class="small danger" onclick="removeRow('deleteItinerary', ${r.itinerary_id})">Delete</button>`);
  $("bookingList").innerHTML = makeTable(await run("listBookings", id), (r) =>
    `<button class="small danger" onclick="removeRow('deleteBooking', ${r.booking_id})">Delete</button>`);
  $("expenseList").innerHTML = makeTable(await run("listExpenses", id), (r) =>
    `<button class="small danger" onclick="removeRow('deleteExpense', ${r.expense_id})">Delete</button>`);
  $("balanceList").innerHTML = makeTable(await run("balances", id));
  $("paymentList").innerHTML = makeTable(await run("listPayments", id));
}

async function answer(userId, status) {
  await run("answerInvite", status, currentTrip, userId);
  showMessage("Invitation " + status.toLowerCase());
  loadTripDetail();
}
async function removeRow(action, id) {
  if (!confirm("Delete this record?")) return;
  await run(action, id);
  showMessage("Deleted");
  loadTripDetail();
}

$("saveStatus").onclick = async () => {
  await run("updateTripStatus", $("tripStatus").value, currentTrip);
  showMessage("Status updated");
  loadTrips();
};
$("deleteTrip").onclick = async () => {
  if (!confirm("Delete this trip and everything in it?")) return;
  await run("deleteTrip", currentTrip);
  $("tripDetail").hidden = true;
  showMessage("Trip deleted");
  loadTrips();
};

// each form below: read the values, run one action, reload the trip
function tripForm(formId, action, getValues, message) {
  $(formId).onsubmit = async (e) => {
    e.preventDefault();
    await run(action, ...getValues(formValues(e.target)));
    showMessage(message);
    e.target.reset();
    loadTripDetail();
  };
}
tripForm("inviteForm", "addMember", (f) => [currentTrip, f.user_id, "Invited"], "Invitation sent");
tripForm("reviewForm", "addReview", (f) => [f.rating, f.review, currentTrip, f.user_id], "Review saved");
tripForm("itineraryForm", "addItinerary", (f) => [currentTrip, f.destination_id, f.visit_date, f.activity], "Added to itinerary");
tripForm("bookingForm", "addBooking", (f) => [currentTrip, f.booking_type, f.provider, f.details, f.booking_date, f.cost, f.booked_by], "Booking added");
tripForm("expenseForm", "addExpense", (f) => [currentTrip, f.paid_by, f.description, Number(f.amount), f.expense_date], "Expense added and split");
tripForm("paymentForm", "addPayment", (f) => [currentTrip, f.paid_by, f.paid_to, f.amount, f.payment_date], "Payment recorded");

// =============================================================
// USERS
// =============================================================
async function loadUsers() {
  const text = "%" + $("userSearch").value + "%";
  const users = await run("listUsers", text, text);
  $("userList").innerHTML = makeTable(users, (u) =>
    `<button class="small" onclick="editUser(${u.user_id}, '${clean(u.phone)}', '${clean(u.city).replace(/'/g, "")}')">Edit</button>
     <button class="small" onclick="showHistory(${u.user_id}, '${clean(u.name)}')">History</button>
     <button class="small danger" onclick="deleteUser(${u.user_id})">Delete</button>`);
}
$("userSearch").oninput = loadUsers;

$("userForm").onsubmit = async (e) => {
  e.preventDefault();
  const f = formValues(e.target);
  await run("addUser", f.name, f.email, f.phone, f.city);
  showMessage("User added");
  e.target.reset();
  loadUsers();
};
async function editUser(id, phone, city) {
  const newPhone = prompt("Phone:", phone);
  if (newPhone === null) return;
  const newCity = prompt("City:", city);
  if (newCity === null) return;
  await run("updateUser", newPhone, newCity, id);
  showMessage("User updated");
  loadUsers();
}
async function deleteUser(id) {
  if (!confirm("Delete this user?")) return;
  await run("deleteUser", id);
  showMessage("User deleted");
  loadUsers();
}
async function showHistory(id, name) {
  $("historyBox").hidden = false;
  $("historyTitle").textContent = "Travel history of " + name;
  $("historyList").innerHTML = makeTable(await run("travelHistory", id));
}

// =============================================================
// DESTINATIONS
// =============================================================
async function loadDestinations() {
  $("destList").innerHTML = makeTable(await run("listDestinations"));
}
$("destForm").onsubmit = async (e) => {
  e.preventDefault();
  const f = formValues(e.target);
  await run("addDestination", f.name, f.state);
  showMessage("Destination added");
  e.target.reset();
  loadDestinations();
};

// =============================================================
// REPORTS
// =============================================================
async function loadReports() {
  $("rTotals").innerHTML = makeTable(await run("reportTripTotals"));
  $("rPayers").innerHTML = makeTable(await run("reportTopPayers"));
  $("rDest").innerHTML = makeTable(await run("reportDestinations"));
  $("rRatings").innerHTML = makeTable(await run("reportRatings"));
}

// =============================================================
// SQL QUERIES page: shows the 25 queries from 3_queries.sql
// =============================================================
let queries = [];
async function loadQueries() {
  if (queries.length) return;
  const text = await (await fetch("database/3_queries.sql")).text();
  queries = text.split(/\n(?=-- (?:Q|T)\d+\.)/).slice(1).map((block) => ({
    title: block.match(/-- ((?:Q|T)\d+\.[^\n]*)/)[1],
    sql: block.split("\n").filter((l) => !/^-- [-=]/.test(l)).join("\n").trim(),
  }));
  $("querySelect").innerHTML = queries.map((q, i) => `<option value="${i}">${clean(q.title)}</option>`).join("");
  $("querySelect").onchange = () => ($("sqlBox").value = queries[$("querySelect").value].sql);
  $("sqlBox").value = queries[0].sql;
}
$("runSql").onclick = async () => {
  try {
    const result = await run("runSQL", $("sqlBox").value);
    $("sqlResult").innerHTML = result.rows
      ? `<p>✓ ${result.rows.length} row(s)</p>` + makeTableAll(result.rows)
      : `<p>✓ Done. Rows changed: ${result.changed}</p>`;
  } catch (e) {
    $("sqlResult").innerHTML = `<p class="minus">✗ ${clean(e.message)}</p>`;
  }
};
// like makeTable but shows every column (including ids)
function makeTableAll(rows) {
  if (!rows.length) return "<p class='hint'>No rows.</p>";
  const cols = Object.keys(rows[0]);
  return "<table><tr>" + cols.map((c) => `<th>${c}</th>`).join("") + "</tr>" +
    rows.map((r) => "<tr>" + cols.map((c) => `<td>${cellHtml(c, r[c])}</td>`).join("") + "</tr>").join("") + "</table>";
}

// start on the Trips page
loadTrips();
