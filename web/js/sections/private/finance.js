// ── FINANCE SECTION ─────────────────────────────────────────────────────────
import { Section } from '../Section.js';
import { apiFetch } from '../../api.js';

const MONTH_NAMES = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
];

const CATEGORY_ICONS = {
  'Arriendo':           '\u{1F3E0}',
  'Suscripcion':        '\u{1F4FA}',
  'Suscripci\u00f3n':   '\u{1F4FA}',
  'Servicios':          '\u{1F4A1}',
  'Adelanto Deel':      '\u{1F4B3}',
  'Otro Ingreso':       '\u{2795}',
};

function formatEUR(n) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);
}

function initFinanceSelectors() {
  const monthSel = document.getElementById('finance-month');
  const yearSel  = document.getElementById('finance-year');
  const now = new Date();

  // Populate months
  MONTH_NAMES.forEach((m, i) => {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = m;
    if (i === now.getMonth()) opt.selected = true;
    monthSel.appendChild(opt);
  });

  // Populate years (current and previous 2)
  for (let y = now.getFullYear(); y >= now.getFullYear() - 2; y--) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    if (y === now.getFullYear()) opt.selected = true;
    yearSel.appendChild(opt);
  }

  // On change, reload data
  const reload = () => fetchFinanceData(monthSel.value, parseInt(yearSel.value));
  monthSel.addEventListener('change', reload);
  yearSel.addEventListener('change', reload);
}

function renderFinanceSummary(data) {
  const salary = data.budget ? data.budget.salary : 0;
  const spent  = data.total_expenses || 0;
  const income = data.total_income || 0;
  const net    = data.budget ? data.budget.net_money : (salary + income - spent);

  document.getElementById('fin-salary').textContent = formatEUR(salary);
  document.getElementById('fin-spent').textContent  = formatEUR(spent);
  document.getElementById('fin-net').textContent    = formatEUR(net);
  document.getElementById('fin-income').textContent = formatEUR(income);

  // Toggle negative class on net money
  const netItem = document.getElementById('fin-net').closest('.finance-stat-item');
  if (netItem) netItem.classList.toggle('is-negative', net < 0);
}

function renderFinanceCategories(categories) {
  const grid = document.getElementById('fin-categories');
  if (!categories || Object.keys(categories).length === 0) {
    grid.innerHTML = '<p style="color:#475569;font-size:12px;">Sin datos de categorias</p>';
    return;
  }

  // Sort by amount descending
  const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]);

  grid.innerHTML = sorted.map(([cat, amount]) => {
    // Strip emojis from category name for clean display
    const cleanCat = cat.replace(/[\u{1F600}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}]/gu, '').trim();
    const icon = CATEGORY_ICONS[cleanCat] || '\u{1F4CB}';
    return `<div class="finance-cat-item">
      <span class="finance-cat-name">${icon} ${cat}</span>
      <span class="finance-cat-amount">${formatEUR(amount)}</span>
    </div>`;
  }).join('');
}

function renderFinanceExpenses(expenses) {
  const tbody = document.getElementById('fin-table-body');
  if (!expenses || expenses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="finance-loading">Sin gastos registrados</td></tr>';
    return;
  }

  tbody.innerHTML = expenses.map(exp => {
    // Status badge class
    let statusClass = 'fin-status';
    const cleanStatus = exp.status.replace(/[\u{1F600}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2705}\u{274C}\u{23F3}]/gu, '').trim().toLowerCase();
    if (cleanStatus === 'pagado')    statusClass += ' fin-status-paid';
    else if (cleanStatus === 'pendiente') statusClass += ' fin-status-pending';
    else if (cleanStatus === 'cancelado') statusClass += ' fin-status-cancelled';

    const amountClass = exp.is_income ? 'fin-amount fin-amount-income' : 'fin-amount fin-amount-expense';
    const prefix = exp.is_income ? '+' : '-';
    const displayName = exp.detail ? `${exp.name} \u2014 ${exp.detail}` : exp.name;

    return `<tr>
      <td>${displayName}</td>
      <td>${exp.category || '\u2014'}</td>
      <td class="${amountClass}">${prefix}${formatEUR(Math.abs(exp.amount))}</td>
      <td><span class="${statusClass}">${exp.status || '\u2014'}</span></td>
    </tr>`;
  }).join('');
}

async function fetchFinanceData(month, year) {
  try {
    const data = await apiFetch(`/api/notion/finance?month=${encodeURIComponent(month)}&year=${year}`);
    renderFinanceSummary(data);
    renderFinanceCategories(data.total_by_category);
    renderFinanceExpenses(data.expenses);
  } catch (err) {
    console.error('Finance error:', err);
    document.getElementById('fin-salary').textContent = '--';
    document.getElementById('fin-spent').textContent  = '--';
    document.getElementById('fin-net').textContent    = '--';
    document.getElementById('fin-income').textContent = '--';
    document.getElementById('fin-categories').innerHTML =
      '<p style="color:#f87171;font-size:12px;">Error al cargar datos financieros</p>';
    document.getElementById('fin-table-body').innerHTML =
      '<tr><td colspan="4" class="finance-loading" style="color:#f87171;">No se pudo conectar con Notion</td></tr>';
  }
}

export const Finance = new Section({
  id: 'finance',
  group: 'private',
  async load() {
    initFinanceSelectors();
    const now = new Date();
    fetchFinanceData(MONTH_NAMES[now.getMonth()], now.getFullYear());
  }
});
