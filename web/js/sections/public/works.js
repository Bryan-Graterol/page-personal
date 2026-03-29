// ── WORKS SECTION ───────────────────────────────────────────────────────────
import { Section } from '../Section.js';
import { apiFetch } from '../../api.js';
import { GITHUB_USER, langColor, langInitial } from '../../config.js';
import { initAnimations } from '../../ui.js';

// ── RENDER: REPOS ────────────────────────────────────────────────────────────
function repoCardHTML(repo, desc) {
  const color    = langColor(repo.language);
  const initials = langInitial(repo.language);
  const descHTML = desc
    ? desc
    : '<em style="opacity:.4;font-style:italic;font-size:11.5px;">Sin descripci\u00f3n</em>';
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
            <span class="meta-item">\u2B50 ${repo.stars}</span>
            <span class="meta-item">\u{1F374} ${repo.forks}</span>
          </span>
          <a href="${repo.html_url}" target="_blank" rel="noopener" class="btn-code">Ver c\u00f3digo \u2197</a>
        </div>
      </div>
    </div>`;
}

async function renderRepos(repos) {
  const grid   = document.getElementById('repos-grid');
  const sorted = [...repos].sort((a, b) => a.fork - b.fork || b.stars - a.stars);

  if (sorted.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted);font-size:13px;grid-column:1/-1;">
      No se encontraron repositorios p\u00fablicos.</p>`;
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
    } catch { /* no README -- leave placeholder */ }
  }));
}

export const Works = new Section({
  id: 'works',
  group: 'public',
  async load() {
    try {
      const repos = await apiFetch(`/api/github/user/${GITHUB_USER}/repos`);
      await renderRepos(repos);
    } catch (err) {
      console.error('Repos error:', err);
      document.getElementById('repos-grid').innerHTML = `
        <p style="color:#ef4444;font-size:13px;grid-column:1/-1;">
          \u26A0 No se pudo conectar con el backend.</p>`;
    }
  }
});
