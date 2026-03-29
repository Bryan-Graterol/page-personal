// ── HERO SECTION ────────────────────────────────────────────────────────────
import { Section } from '../Section.js';
import { apiFetch } from '../../api.js';
import { GITHUB_USER } from '../../config.js';
import { renderAbout } from './about.js';

function renderProfile(github) {
  document.getElementById('avatar').src       = github.avatar;
  document.getElementById('avatar').alt       = github.name;
  document.getElementById('hero-name').textContent  = (github.name || github.username).toUpperCase();
  document.getElementById('hero-bio').textContent   = github.bio || '';
  document.getElementById('about-bio').textContent  = github.bio || '';
  document.getElementById('stat-repos').textContent = github.public_repos ?? '\u2014';
  const ghLink = document.getElementById('github-link');
  if (github.profile_url) ghLink.href = github.profile_url;
}

export const Hero = new Section({
  id: 'home',
  group: 'public',
  async load() {
    try {
      const [github, repos] = await Promise.all([
        apiFetch(`/api/github/user/${GITHUB_USER}`),
        apiFetch(`/api/github/user/${GITHUB_USER}/repos`),
      ]);
      renderProfile(github);
      renderAbout(github, repos);
    } catch (err) {
      console.error('GitHub error:', err);
    }
  }
});
