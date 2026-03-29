// ── GITHUB SECTION ───────────────────────────────────────────────────────────
// Sección pública que muestra información de GitHub (stats, languages, etc.)
import { Section } from '../Section.js';
import { apiFetch } from '../../api.js';
import { GITHUB_USER, langColor } from '../../config.js';

function renderGithubStats(profile, repos) {
  const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forks, 0);
  const languages = [...new Set(repos.map(r => r.language).filter(Boolean))];
  
  document.getElementById('github-repos').textContent = repos.length;
  document.getElementById('github-stars').textContent = totalStars;
  document.getElementById('github-forks').textContent = totalForks;
  
  document.getElementById('github-langs').innerHTML = languages.slice(0, 8).map(lang => {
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
