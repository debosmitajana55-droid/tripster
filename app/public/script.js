// =============================================================
// TRIPSTER website: plain JavaScript.
// Every button talks to the database through run().
// =============================================================

// ---------- 1. Talk to the database ----------
// run("listUsers", "%", "%") sends the action name and the values to the server.
// The server runs that SQL (from actions.js) on MySQL and sends back the result.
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
const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");
const clean = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const formValues = (form) => Object.fromEntries(new FormData(form));
const badge = (text) => `<span class="badge ${text}">${text}</span>`;

function showMessage(text, isError = false) {
  $("message").textContent = text;
  $("message").className = isError ? "error" : "ok";
  clearTimeout(window.msgTimer);
  window.msgTimer = setTimeout(() => ($("message").className = ""), 3000);
}

// Draws a table. columns = [["Heading", row => value], ...]
function makeTable(rows, columns) {
  if (rows.length === 0) return "<p class='hint'>Nothing here yet.</p>";
  return "<table><tr>" + columns.map((c) => `<th>${c[0]}</th>`).join("") + "</tr>" +
    rows.map((r) => "<tr>" + columns.map((c) => `<td>${c[1](r)}</td>`).join("") + "</tr>").join("") +
    "</table>";
}

// ---------- 3. Menu: show one page at a time ----------
function showPage(id) {
  document.querySelectorAll(".page").forEach((p) => (p.hidden = p.id !== id));
  document.querySelectorAll("nav button").forEach((b) =>
    b.classList.toggle("active", b.dataset.page === id || (id === "tripDetail" && b.dataset.page === "trips")));
  window.scrollTo(0, 0);
}
document.querySelectorAll("nav button").forEach((b) => {
  b.onclick = () => {
    showPage(b.dataset.page);
    if (b.dataset.page === "trips") loadTrips();
    if (b.dataset.page === "users") loadUsers();
    if (b.dataset.page === "reports") loadReports();
  };
});

// =============================================================
// PAGE 1: ALL TRIPS
// =============================================================
async function loadTrips() {
  const trips = await run("listTrips", $("tripFilter").value);
  $("tripCards").innerHTML = trips.map((t) => `
    <div class="card trip" onclick="openTrip(${t.trip_id})">
      <b>${clean(t.trip_name)}</b>
      ${badge(t.status)}
      <p class="info">📅 ${t.start_date} to ${t.end_date}</p>
      <p class="info">👥 ${t.members} member${t.members == 1 ? "" : "s"} · 💸 ${rupees(t.total_spent)} spent</p>
    </div>`).join("") || "<p class='hint'>No trips.</p>";
  const users = await run("listUsers", "%", "%");
  $("creatorSelect").innerHTML = users.map((u) => `<option value="${u.user_id}">${clean(u.name)}</option>`).join("");
  $("friendBoxes").innerHTML = users.map((u) =>
    `<label><input type="checkbox" name="friends" value="${u.user_id}" /> ${clean(u.name)}</label>`).join("");
}
$("tripFilter").onchange = loadTrips;

// ADD a trip: the creator joins it (Accepted) and the ticked friends are invited
$("tripForm").onsubmit = async (e) => {
  e.preventDefault();
  const f = formValues(e.target);
  const friends = [...e.target.querySelectorAll("[name=friends]:checked")].map((c) => c.value)
    .filter((id) => id !== f.created_by);
  const result = await run("addTrip", f.trip_name, f.created_by, f.start_date, f.end_date);
  await run("addMember", result.insertId, f.created_by, "Accepted");
  for (const id of friends) await run("addMember", result.insertId, id, "Invited");
  showMessage(`Trip created, ${friends.length} friend(s) invited`);
  e.target.reset();
  loadTrips();
};

// =============================================================
// PAGE 2: ONE TRIP
// =============================================================
let tripId = null;

async function openTrip(id) {
  tripId = id;
  const trip = (await run("listTrips", "%")).find((t) => t.trip_id === id);
  $("tripTitle").innerHTML = `${clean(trip.trip_name)} <small class="hint">${trip.start_date} to ${trip.end_date}</small>`;
  $("tripStatus").value = trip.status;
  showPage("tripDetail");
  loadTripDetail();
}

async function loadTripDetail() {
  // Who owes whom (balance = paid - share + paid back - got back)
  const balances = await run("balances", tripId);
  $("balanceList").innerHTML = makeTable(balances, [
    ["Member", (b) => clean(b.name)],
    ["Paid", (b) => rupees(b.paid)],
    ["Share", (b) => rupees(b.share)],
    ["Result", (b) => b.balance > 0 ? `<span class="gets">gets back ${rupees(b.balance)}</span>`
                    : b.balance < 0 ? `<span class="owes">owes ${rupees(-b.balance)}</span>` : "settled ✓"],
  ]);
  const payments = await run("listPayments", tripId);
  $("paymentText").textContent = payments.length
    ? "Already paid back: " + payments.map((p) => `${p.paid_by} → ${p.paid_to} ${rupees(p.amount)}`).join(", ")
    : "";

  // Expenses
  const expenses = await run("listExpenses", tripId);
  $("expenseList").innerHTML = makeTable(expenses, [
    ["Date", (x) => x.expense_date],
    ["What for", (x) => clean(x.description)],
    ["Paid by", (x) => clean(x.paid_by)],
    ["Amount", (x) => rupees(x.amount)],
    ["", (x) => `<button class="small grey" onclick="deleteExpense(${x.expense_id})">✕</button>`],
  ]);

  // Members (accept / decline an invitation = UPDATE)
  const members = await run("listMembers", tripId);
  $("memberList").innerHTML = makeTable(members, [
    ["Name", (m) => clean(m.name)],
    ["Status", (m) => badge(m.invite_status) + (m.invite_status === "Invited"
      ? ` <button class="small" onclick="answer(${m.user_id}, 'Accepted')">Accept</button>
         <button class="small grey" onclick="answer(${m.user_id}, 'Declined')">Decline</button>` : "")],
  ]);
  // invite anyone who is not in the trip yet
  const users = await run("listUsers", "%", "%");
  const notInTrip = users.filter((u) => !members.some((m) => m.user_id === u.user_id));
  $("inviteSelect").innerHTML = notInTrip.map((u) => `<option value="${u.user_id}">${clean(u.name)}</option>`).join("");
  $("inviteForm").hidden = notInTrip.length === 0;
  $("payerSelect").innerHTML = members.filter((m) => m.invite_status === "Accepted")
    .map((m) => `<option value="${m.user_id}">${clean(m.name)}</option>`).join("");

  // Itinerary and bookings (view only)
  $("itineraryList").innerHTML = makeTable(await run("listItinerary", tripId), [
    ["Date", (i) => i.visit_date], ["Place", (i) => clean(i.place)], ["Activity", (i) => clean(i.activity)],
  ]);
  $("bookingList").innerHTML = makeTable(await run("listBookings", tripId), [
    ["Type", (b) => b.booking_type], ["Name", (b) => clean(b.provider)],
    ["Details", (b) => clean(b.details)], ["Cost", (b) => rupees(b.cost)],
  ]);
}

// ADD an expense: this is a TRANSACTION on the server (expense + shares together)
$("expenseForm").onsubmit = async (e) => {
  e.preventDefault();
  const f = formValues(e.target);
  await run("addExpense", tripId, f.paid_by, f.description, Number(f.amount), f.expense_date);
  showMessage("Expense added and split");
  e.target.reset();
  loadTripDetail();
};
// INVITE a friend to this trip
$("inviteForm").onsubmit = async (e) => {
  e.preventDefault();
  await run("addMember", tripId, $("inviteSelect").value, "Invited");
  showMessage("Friend invited");
  loadTripDetail();
};
async function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;
  await run("deleteExpense", id);
  showMessage("Expense deleted");
  loadTripDetail();
}
async function answer(userId, status) {
  await run("answerInvite", status, tripId, userId);
  showMessage("Invitation " + status.toLowerCase());
  loadTripDetail();
}
$("saveStatus").onclick = async () => {
  await run("updateTripStatus", $("tripStatus").value, tripId);
  showMessage("Status saved");
};
$("deleteTrip").onclick = async () => {
  if (!confirm("Delete this trip and everything in it?")) return;
  await run("deleteTrip", tripId);
  showMessage("Trip deleted");
  showPage("trips");
  loadTrips();
};
$("backBtn").onclick = () => { showPage("trips"); loadTrips(); };

// =============================================================
// PAGE 3: USERS (search, add, edit, delete)
// =============================================================
async function loadUsers() {
  const text = "%" + $("userSearch").value + "%";
  const users = await run("listUsers", text, text);
  $("userList").innerHTML = makeTable(users, [
    ["Name", (u) => clean(u.name)], ["Email", (u) => clean(u.email)],
    ["Phone", (u) => clean(u.phone)], ["City", (u) => clean(u.city)],
    ["", (u) => `<button class="small" onclick="editUser(${u.user_id})">Edit</button>
                 <button class="small danger" onclick="deleteUser(${u.user_id})">Delete</button>`],
  ]);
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
async function editUser(id) {
  const phone = prompt("New phone number:");
  if (phone === null) return;
  const city = prompt("New city:");
  if (city === null) return;
  await run("updateUser", phone, city, id);
  showMessage("User updated");
  loadUsers();
}
async function deleteUser(id) {
  if (!confirm("Delete this user?")) return;
  await run("deleteUser", id);
  showMessage("User deleted");
  loadUsers();
}

// =============================================================
// PAGE 4: REPORTS
// =============================================================
async function loadReports() {
  const c = (await run("reportCounts"))[0];
  $("tiles").innerHTML = `
    <div class="card tile">Users<b>${c.users}</b></div>
    <div class="card tile">Trips<b>${c.trips}</b></div>
    <div class="card tile">Total spent<b>${rupees(c.total_spent)}</b></div>`;
  $("rTotals").innerHTML = makeTable(await run("reportTripTotals"), [
    ["Trip", (r) => clean(r.trip_name)], ["Spent", (r) => rupees(r.total_spent)]]);
  $("rPayers").innerHTML = makeTable(await run("reportTopPayers"), [
    ["Name", (r) => clean(r.name)], ["Paid", (r) => rupees(r.total_paid)]]);
  $("rRatings").innerHTML = makeTable(await run("reportRatings"), [
    ["Trip", (r) => clean(r.trip_name)], ["Rating", (r) => "⭐ " + r.rating + " / 5"]]);
}

// start on the Trips page
loadTrips();
