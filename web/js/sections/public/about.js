// ── ABOUT SECTION ───────────────────────────────────────────────────────────
import { Section } from '../Section.js';
import { langColor } from '../../config.js';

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

/**
 * Renderiza la seccion About con datos de GitHub.
 * Llamada desde hero.js despues de hacer fetch de los datos.
 */
export function renderAbout(github, repos) {
  renderSkills(repos);
}

export const About = new Section({
  id: 'about',
  group: 'public',
  async load() {
    // Los datos se cargan desde Hero y se pasan via renderAbout()
  }
});
