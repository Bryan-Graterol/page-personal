// ── GITHUB SECTION ───────────────────────────────────────────────────────────
// Sección pública que muestra información de GitHub (stats, languages, etc.)
import { Section } from '../Section.js';
import { apiFetch } from '../../api.js';
import { GITHUB_USER, langColor } from '../../config.js';

function renderGithubStats(profile, repos) {
  const reposEl = document.getElementById('github-repos');
  if (!reposEl) return;

  const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forks, 0);
  const languages = [...new Set(repos.map(r => r.language).filter(Boolean))];

  reposEl.textContent = repos.length;
  const starsEl = document.getElementById('github-stars');
  if (starsEl) starsEl.textContent = totalStars;
  const forksEl = document.getElementById('github-forks');
  if (forksEl) forksEl.textContent = totalForks;

  const langsEl = document.getElementById('github-langs');
  if (langsEl) langsEl.innerHTML = languages.slice(0, 8).map(lang => {
    const color = langColor(lang);
    return `<span class="skill-tag" style="background:${color}18;color:${color};">
      <span class="skill-dot" style="background:${color};"></span>${lang}
    </span>`;
  }).join('');
}

export const Github = new Section({
  id: 'github',
  group: 'public',
  async load() {
    try {
      const [profile, repos] = await Promise.all([
        apiFetch(`/api/github/user/${GITHUB_USER}`),
        apiFetch(`/api/github/user/${GITHUB_USER}/repos`)
      ]);
      renderGithubStats(profile, repos);
    } catch (err) {
      console.error('GitHub error:', err);
    }
  }
});
