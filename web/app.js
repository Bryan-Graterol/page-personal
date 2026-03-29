// ── CONFIG ──────────────────────────────────────────────────────────────────
const GITHUB_USER  = 'Bryan-Graterol';
const DISCORD_USER = '983471284270817300';
const API          = '';  // same origin — served from Go backend

// ── LANGUAGE COLORS (GitHub palette) ────────────────────────────────────────
const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
  Go: '#00ADD8', Rust: '#dea584', HTML: '#e34c26', CSS: '#563d7c',
  Java: '#b07219', 'C++': '#f34b7d', C: '#555555', Shell: '#89e051',
  Ruby: '#701516', Swift: '#fa7343', Kotlin: '#A97BFF', Dart: '#00B4AB',
  PHP: '#4F5D95', 'C#': '#178600', Vue: '#41b883', Svelte: '#ff3e00',
  Default: '#6366f1',
};

// ── HTB RANK COLORS ──────────────────────────────────────────────────────────
const HTB_RANK_COLORS = {
  'Noob':          { color: '#9e9e9e', bg: '#9e9e9e22' },
  'Script Kiddie': { color: '#4ade80', bg: '#4ade8022' },
  'Hacker':        { color: '#60a5fa', bg: '#60a5fa22' },
  'Pro Hacker':    { color: '#c084fc', bg: '#c084fc22' },
  'Elite Hacker':  { color: '#fb923c', bg: '#fb923c22' },
  'Guru':          { color: '#f87171', bg: '#f8717122' },
  'Omniscient':    { color: '#fbbf24', bg: '#fbbf2422' },
};

function langColor(lang) { return LANG_COLORS[lang] || LANG_COLORS.Default; }
function langInitial(lang) { return lang ? lang.slice(0, 2).toUpperCase() : '?'; }

// ── FETCH HELPERS ────────────────────────────────────────────────────────────
async function apiFetch(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${path}`);
  return res.json();
}

// ── ANIMATIONS ───────────────────────────────────────────────────────────────
function initAnimations() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
      setTimeout(() => el.classList.add('run'), delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.anim, .anim-down, .anim-fade').forEach(el => observer.observe(el));
}

// Animated number counter (easeOutCubic)
function countUp(el, target, duration = 1400) {
  if (!target) return;
  const start = performance.now();
  const ease  = t => 1 - Math.pow(1 - t, 3);
  const tick  = now => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(ease(t) * target).toLocaleString();
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Trigger countUp for HTB stats when section enters viewport
function initHTBCounters() {
  const section = document.getElementById('htb');
  if (!section) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    document.querySelectorAll('.htb-stat-num[data-target]').forEach(el => {
      countUp(el, parseInt(el.dataset.target) || 0);
    });
    observer.unobserve(section);
  }, { threshold: 0.2 });
  observer.observe(section);
}

// ── RENDER: PROFILE ──────────────────────────────────────────────────────────
function renderProfile(github) {
  document.getElementById('avatar').src       = github.avatar;
  document.getElementById('avatar').alt       = github.name;
  document.getElementById('hero-name').textContent  = (github.name || github.username).toUpperCase();
  document.getElementById('hero-bio').textContent   = github.bio || '';
  document.getElementById('about-bio').textContent  = github.bio || '';
  document.getElementById('stat-repos').textContent = github.public_repos ?? '—';
  const ghLink = document.getElementById('github-link');
  if (github.profile_url) ghLink.href = github.profile_url;
}

// ── RENDER: SKILLS ───────────────────────────────────────────────────────────
function renderSkills(repos) {
  const langs = [...new Set(repos.map(r => r.language).filter(Boolean))];
  document.getElementById('skills').innerHTML = langs.map(lang => {
    const color = langColor(lang);
    return `<span class="skill-tag" style="background:${color}18;color:${color};">
      <span class="skill-dot" style="background:${color};"></span>${lang}
    </span>`;
  }).join('');
}

// ── RENDER: REPOS ────────────────────────────────────────────────────────────
function repoCardHTML(repo, desc) {
  const color    = langColor(repo.language);
  const initials = langInitial(repo.language);
  const descHTML = desc
    ? desc
    : '<em style="opacity:.4;font-style:italic;font-size:11.5px;">Sin descripción</em>';
  const langTag  = repo.language
    ? `<span class="repo-tag" style="background:${color}18;color:${color};">${repo.language}</span>`
    : '';
  const forkBadge = repo.fork
    ? `<span class="repo-tag" style="background:#f1f5f9;color:#64748b;">Fork</span>`
    : '';
  return `
    <div class="repo-card anim" id="repo-${repo.name}">
      <div class="repo-card-header" style="background:${color}12;">
        <div class="repo-lang-icon" style="background:${color};">${initials}</div>
        <span class="repo-card-name-preview">${repo.name}</span>
      </div>
      <div class="repo-card-body">
        <p class="repo-name">${repo.name}</p>
        <p class="repo-desc" id="desc-${repo.name}">${descHTML}</p>
        <div class="repo-tags">${langTag}${forkBadge}</div>
        <div class="repo-footer">
          <span class="repo-meta">
            <span class="meta-item">⭐ ${repo.stars}</span>
            <span class="meta-item">🍴 ${repo.forks}</span>
          </span>
          <a href="${repo.html_url}" target="_blank" rel="noopener" class="btn-code">Ver código ↗</a>
        </div>
      </div>
    </div>`;
}

async function renderRepos(repos) {
  const grid   = document.getElementById('repos-grid');
  const sorted = [...repos].sort((a, b) => a.fork - b.fork || b.stars - a.stars);

  if (sorted.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted);font-size:13px;grid-column:1/-1;">
      No se encontraron repositorios públicos.</p>`;
    return;
  }

  // Staggered animation delay per card
  grid.innerHTML = sorted.map((r, i) => {
    const html = repoCardHTML(r, r.description);
    return html.replace('class="repo-card anim"', `class="repo-card anim" data-delay="${i * 80}"`);
  }).join('');

  // Re-observe new cards
  initAnimations();

  // Fetch README for repos without description
  await Promise.all(sorted.filter(r => !r.description).map(async repo => {
    try {
      const data = await apiFetch(`/api/github/repo/${repo.owner.username}/${repo.name}/readme`);
      if (data.preview) {
        const el = document.getElementById(`desc-${repo.name}`);
        if (el) el.textContent = data.preview;
      }
    } catch { /* no README — leave placeholder */ }
  }));
}

// ── RENDER: HTB ──────────────────────────────────────────────────────────────
function renderHTB(profile) {
  const rankStyle = HTB_RANK_COLORS[profile.rank] || { color: '#9fef00', bg: '#9fef0022' };

  document.getElementById('htb-name').textContent    = profile.name;
  document.getElementById('htb-country').textContent = profile.country || '';

  const rankEl = document.getElementById('htb-rank');
  rankEl.textContent = profile.rank;
  rankEl.style.color = rankStyle.color;
  rankEl.style.background = rankStyle.bg;
  rankEl.style.borderColor = rankStyle.color;

  // Set data-target for animated counters
  const stats = {
    'htb-points':        profile.points,
    'htb-ranking':       profile.ranking,
    'htb-user-owns':     profile.user_owns,
    'htb-system-owns':   profile.system_owns,
    'htb-user-bloods':   profile.user_bloods,
    'htb-system-bloods': profile.system_bloods,
  };
  Object.entries(stats).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.dataset.target = val ?? 0;
  });
}

// ── FINANCE (Notion) ─────────────────────────────────────────────────────────
const MONTH_NAMES = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
];

const CATEGORY_ICONS = {
  'Arriendo':           '🏠',
  'Suscripcion':        '📺',
  'Suscripci\u00f3n':   '📺',
  'Servicios':          '💡',
  'Adelanto Deel':      '💳',
  'Otro Ingreso':       '➕',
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
    const icon = CATEGORY_ICONS[cleanCat] || '📋';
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
    const displayName = exp.detail ? `${exp.name} — ${exp.detail}` : exp.name;

    return `<tr>
      <td>${displayName}</td>
      <td>${exp.category || '—'}</td>
      <td class="${amountClass}">${prefix}${formatEUR(Math.abs(exp.amount))}</td>
      <td><span class="${statusClass}">${exp.status || '—'}</span></td>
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

// ── SCROLLSPY NAV ────────────────────────────────────────────────────────────
function initScrollSpy() {
  const sections = ['home', 'about', 'works', 'htb', 'finance', 'built-with'];
  const links    = document.querySelectorAll('.nav-link[data-nav]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting)
        links.forEach(l => l.classList.toggle('is-active', l.dataset.nav === entry.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(id => { const el = document.getElementById(id); if (el) observer.observe(el); });
}

// ── COLLAPSE SECTIONS ───────────────────────────────────────────────────────────
function initCollapse() {
  document.querySelectorAll('.collapse-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const content = document.getElementById(targetId);
      if (!content) return;
      
      btn.classList.toggle('is-collapsed');
      content.classList.toggle('is-collapsed');
    });
  });
}

// ── INIT ─────────────────────────────────────────────────────────────────────
async function init() {
  // Start scroll animations immediately (for elements already visible)
  initAnimations();

  try {
    const [github, repos] = await Promise.all([
      apiFetch(`/api/github/user/${GITHUB_USER}`),
      apiFetch(`/api/github/user/${GITHUB_USER}/repos`),
    ]);
    renderProfile(github);
    renderSkills(repos);
    await renderRepos(repos);
  } catch (err) {
    console.error('GitHub error:', err);
    document.getElementById('repos-grid').innerHTML = `
      <p style="color:#ef4444;font-size:13px;grid-column:1/-1;">
        ⚠ No se pudo conectar con el backend.</p>`;
  }

  // HTB — independent, doesn't block the rest
  try {
    const htb = await apiFetch('/api/htb/profile');
    renderHTB(htb);
    initHTBCounters();
  } catch (err) {
    console.error('HTB error:', err);
    document.getElementById('htb-name').textContent = 'No disponible';
  }

  // Finance (Notion) — independent, doesn't block the rest
  initFinanceSelectors();
  const now = new Date();
  fetchFinanceData(MONTH_NAMES[now.getMonth()], now.getFullYear());

  initScrollSpy();
  initCollapse();
}

document.addEventListener('DOMContentLoaded', init);
