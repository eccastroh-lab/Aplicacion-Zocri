const STORAGE_KEY = "zocri_transactions_v1";
const NAME_KEY = "zocri_name_v1";
let transactions = loadTransactions();

const $ = (id) => document.getElementById(id);
const money = (value) => new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(value);
const today = new Date();
$("date").value = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
$("year").textContent = today.getFullYear();

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); }
function showToast(message) {
  const toast = $("toast"); toast.textContent = message; toast.classList.add("show");
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2300);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function dateLabel(value) {
  if (!value) return "";
  return new Date(value + "T12:00:00").toLocaleDateString("es-EC", { day:"2-digit", month:"short", year:"numeric" });
}
function render() {
  const income = transactions.filter(t => t.type === "income").reduce((s,t) => s+t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((s,t) => s+t.amount, 0);
  $("balance").textContent = money(income-expense);
  $("totalIncome").textContent = money(income);
  $("totalExpense").textContent = money(expense);
  $("balance").style.color = income-expense < 0 ? "#ffe0e5" : "#fff";
  const name = localStorage.getItem(NAME_KEY);
  $("userGreeting").textContent = name ? escapeHTML(name) : "¿cómo estás?";
  renderTransactions(); renderCategories();
}
function renderTransactions() {
  const query = $("searchInput").value.trim().toLowerCase();
  const type = $("filterType").value;
  const visible = [...transactions].filter(t => (type === "all" || t.type === type) &&
    (t.description.toLowerCase().includes(query) || t.category.toLowerCase().includes(query)))
    .sort((a,b) => b.date.localeCompare(a.date) || b.createdAt-a.createdAt);
  $("recordCount").textContent = `${visible.length} ${visible.length === 1 ? "movimiento" : "movimientos"}`;
  if (!visible.length) {
    $("transactionList").innerHTML = `<div class="empty-state"><span>✧</span><strong>${transactions.length ? "No hay resultados" : "Aún no hay movimientos"}</strong><p>${transactions.length ? "Prueba con otro filtro o búsqueda." : "Agrega tu primer ingreso o gasto para comenzar."}</p></div>`;
    return;
  }
  $("transactionList").innerHTML = visible.map(t => `
    <div class="transaction-item">
      <div class="transaction-symbol ${t.type === "expense" ? "expense" : ""}">${t.type === "income" ? "↙" : "↗"}</div>
      <div class="transaction-info"><div class="transaction-title">${escapeHTML(t.description)}</div>
      <div class="transaction-meta">${escapeHTML(t.category)} · ${dateLabel(t.date)}</div></div>
      <div class="transaction-amount ${t.type}">${t.type === "income" ? "+" : "−"}${money(t.amount)}</div>
      <button class="delete-btn" data-delete="${t.id}" aria-label="Eliminar ${escapeHTML(t.description)}" title="Eliminar">×</button>
    </div>`).join("");
}
function renderCategories() {
  const expenses = transactions.filter(t => t.type === "expense");
  const totals = {};
  expenses.forEach(t => totals[t.category] = (totals[t.category] || 0) + t.amount);
  const sorted = Object.entries(totals).sort((a,b) => b[1]-a[1]);
  const max = sorted[0]?.[1] || 1;
  $("categorySummary").innerHTML = sorted.length ? sorted.map(([category,total]) => `
    <div class="category-row"><div class="category-top"><span>${escapeHTML(category)}</span><span>${money(total)}</span></div>
    <div class="bar"><div class="bar-fill" style="width:${Math.max(3,total/max*100)}%"></div></div></div>`).join("") :
    `<p class="category-empty">Cuando registres gastos, aquí verás el resumen por categoría.</p>`;
}
$("transactionForm").addEventListener("submit", event => {
  event.preventDefault();
  const description = $("description").value.trim();
  const amount = Number($("amount").value);
  const date = $("date").value;
  if (!description || !Number.isFinite(amount) || amount <= 0 || !date) { showToast("Revisa los datos e inténtalo de nuevo."); return; }
  transactions.push({ id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+Math.random())), description, amount, type:$("type").value, category:$("category").value, date, createdAt:Date.now() });
  save(); render(); event.target.reset(); $("date").value = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
  showToast("Movimiento agregado correctamente.");
});
$("transactionList").addEventListener("click", event => {
  const button = event.target.closest("[data-delete]"); if (!button) return;
  transactions = transactions.filter(t => t.id !== button.dataset.delete); save(); render(); showToast("Movimiento eliminado.");
});
$("searchInput").addEventListener("input", renderTransactions);
$("filterType").addEventListener("change", renderTransactions);
$("clearBtn").addEventListener("click", () => {
  if (!transactions.length) { showToast("No hay movimientos para borrar."); return; }
  if (confirm("¿Seguro que quieres borrar todos tus movimientos? Esta acción no se puede deshacer.")) {
    transactions = []; save(); render(); showToast("Se borraron todos los movimientos.");
  }
});
$("exportBtn").addEventListener("click", () => {
  if (!transactions.length) { showToast("Agrega movimientos antes de exportar."); return; }
  const rows = [["Descripción","Cantidad","Tipo","Categoría","Fecha"], ...transactions.map(t => [t.description,t.amount,t.type === "income" ? "Ingreso" : "Gasto",t.category,t.date])];
  const csv = "\uFEFF" + rows.map(row => row.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob); const link = document.createElement("a");
  link.href=url; link.download="zocri-movimientos.csv"; link.click(); URL.revokeObjectURL(url);
  showToast("Archivo CSV exportado.");
});
const dialog = $("nameDialog");
$("editNameBtn").addEventListener("click", () => { $("userName").value = localStorage.getItem(NAME_KEY) || ""; dialog.showModal(); });
$("saveNameBtn").addEventListener("click", event => {
  event.preventDefault(); const name = $("userName").value.trim();
  if (name) localStorage.setItem(NAME_KEY,name); else localStorage.removeItem(NAME_KEY);
  dialog.close(); render(); showToast("Nombre actualizado.");
});
render();
