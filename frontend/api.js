const API_BASE = (window.API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");
const $ = (id) => document.getElementById(id);

const authSection = $("authSection");
const appSection = $("appSection");
const authForm = $("authForm");
const authTitle = $("authTitle");
const authMessage = $("authMessage");
const authSubmit = $("authSubmit");
const authSwitch = $("authSwitch");
const authSwitchText = $("authSwitchText");
const nameField = $("nameField");
const transactionForm = $("transactionForm");
const appMessage = $("appMessage");
const transactionList = $("transactionList");
const filterType = $("filterType");

let authMode = "login";
let token = localStorage.getItem("expenseTrackerToken");
let currentUser = JSON.parse(localStorage.getItem("expenseTrackerUser") || "null");
let transactions = [];

function setMessage(element, message, isError = false) {
  element.textContent = message || "";
  element.classList.toggle("error-message", Boolean(isError));
  element.classList.toggle("success-message", Boolean(message) && !isError);
}
function formatCurrency(value) {
  return "₹" + Number(value || 0).toFixed(2);
}
function setAuthMode(mode) {
  authMode = mode;
  const registering = mode === "register";
  authTitle.textContent = registering ? "Create your account" : "Login to your account";
  authSubmit.textContent = registering ? "Create Account" : "Login";
  nameField.classList.toggle("hidden", !registering);
  $("authName").required = registering;
  $("authPassword").autocomplete = registering ? "new-password" : "current-password";
  authSwitchText.textContent = registering ? "Already have an account?" : "New here?";
  authSwitch.textContent = registering ? "Login" : "Create an account";
  setMessage(authMessage, "");
}
authSwitch.addEventListener("click", () => setAuthMode(authMode === "login" ? "register" : "login"));

async function apiRequest(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch (_) {
    throw new Error(`Cannot reach the backend at ${API_BASE}. Make sure the backend is running.`);
  }
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && path.startsWith("/api/expenses")) {
    logout("Your session expired. Please log in again.");
    throw new Error("Session expired");
  }
  if (!response.ok) throw new Error(data.message || "Something went wrong. Please try again.");
  return data;
}
function showApp() {
  authSection.classList.add("hidden");
  appSection.classList.remove("hidden");
  $("welcomeText").textContent = currentUser?.name ? `Welcome, ${currentUser.name}` : "Welcome!";
}
function showAuth(message = "") {
  appSection.classList.add("hidden");
  authSection.classList.remove("hidden");
  setMessage(authMessage, message);
}
function logout(message = "") {
  token = null;
  currentUser = null;
  transactions = [];
  localStorage.removeItem("expenseTrackerToken");
  localStorage.removeItem("expenseTrackerUser");
  showAuth(message);
}
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  authSubmit.disabled = true;
  setMessage(authMessage, authMode === "register" ? "Creating account…" : "Logging in…");
  const payload = { email: $("authEmail").value.trim().toLowerCase(), password: $("authPassword").value };
  if (authMode === "register") payload.name = $("authName").value.trim();
  try {
    const data = await apiRequest(`/api/auth/${authMode}`, { method: "POST", body: JSON.stringify(payload) });
    token = data.token;
    currentUser = data.user;
    // The API uses a one-day JWT. localStorage keeps the session across refreshes; avoid shared/public devices.
    localStorage.setItem("expenseTrackerToken", token);
    localStorage.setItem("expenseTrackerUser", JSON.stringify(currentUser));
    authForm.reset();
    showApp();
    await loadTransactions();
  } catch (error) {
    setMessage(authMessage, error.message, true);
  } finally {
    authSubmit.disabled = false;
  }
});
$("logoutButton").addEventListener("click", () => logout("You have been logged out."));
function updateDashboard() {
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expense = transactions.filter(t => t.type !== "income").reduce((s, t) => s + Number(t.amount), 0);
  $("totalIncome").textContent = formatCurrency(income);
  $("totalExpense").textContent = formatCurrency(expense);
  $("totalBalance").textContent = formatCurrency(income - expense);
}
function displayTransactions() {
  transactionList.innerHTML = "";
  const selected = filterType.value;
  const filtered = transactions.filter(t => selected === "all" || (t.type || "expense") === selected);
  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "No transactions found.";
    transactionList.appendChild(empty);
    return;
  }
  filtered.forEach(transaction => {
    const item = document.createElement("div");
    item.className = "transaction-item";
    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = transaction.note || transaction.description || transaction.category;
    const info = document.createElement("p");
    info.textContent = `${transaction.category} | ${new Date(transaction.date).toLocaleDateString()}`;
    details.append(title, info);
    const amount = document.createElement("strong");
    amount.textContent = `${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}`;
    amount.style.color = transaction.type === "income" ? "#16a36a" : "#ed5555";
    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.className = "delete-btn";
    remove.addEventListener("click", () => deleteTransaction(transaction._id));
    item.append(details, amount, remove);
    transactionList.appendChild(item);
  });
}
async function loadTransactions() {
  setMessage(appMessage, "Loading your transactions…");
  try {
    const data = await apiRequest("/api/expenses");
    transactions = (data.expenses || []).map(t => ({ ...t, type: t.type || "expense" }));
    updateDashboard();
    displayTransactions();
    setMessage(appMessage, "");
  } catch (error) {
    setMessage(appMessage, error.message, true);
  }
}
transactionForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    note: $("description").value.trim(),
    amount: Number($("amount").value),
    type: $("type").value,
    category: $("category").value,
    date: $("date").value
  };
  if (!payload.note || !Number.isFinite(payload.amount) || payload.amount <= 0 || !payload.category || !payload.date) {
    setMessage(appMessage, "Please enter valid transaction details.", true);
    return;
  }
  const submit = transactionForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    await apiRequest("/api/expenses", { method: "POST", body: JSON.stringify(payload) });
    transactionForm.reset();
    $("type").value = "expense";
    setMessage(appMessage, "Transaction added successfully.");
    await loadTransactions();
  } catch (error) {
    setMessage(appMessage, error.message, true);
  } finally {
    submit.disabled = false;
  }
});
async function deleteTransaction(id) {
  if (!confirm("Are you sure you want to delete this transaction?")) return;
  try {
    await apiRequest(`/api/expenses/${id}`, { method: "DELETE" });
    await loadTransactions();
    setMessage(appMessage, "Transaction deleted.");
  } catch (error) {
    setMessage(appMessage, error.message, true);
  }
}
filterType.addEventListener("change", displayTransactions);
$("date").value = new Date().toISOString().slice(0, 10);

if (token && currentUser) {
  showApp();
  loadTransactions().catch(() => logout("Please log in again."));
} else {
  logout();
}
