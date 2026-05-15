// ── HTB ACADEMY SECTION ──────────────────────────────────────────────────────
import { Section } from '../Section.js';

const ACADEMY_PROFILE_URL = 'https://academy.hackthebox.com/';

const modules = [
  { name: 'Introduction to Web Application Hacking', year: 2023 },
  { name: 'JavaScript Deobfuscation', year: 2023 },
  { name: 'Web Requests', year: 2023 },
];

function renderAcademy() {
  const card = document.querySelector('.academy-card');
  if (!card) return;

  card.innerHTML = `
    <div class="academy-header">
      <div class="academy-brand">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="#9fef00">
          <path d="M11.997 0C5.375 0 0 5.376 0 11.998 0 18.625 5.375 24 11.997 24 18.624 24 24 18.625 24 11.998 24 5.376 18.624 0 11.997 0zM7.2 17.12v-5.12L12 9.28l4.8 2.72v5.12L12 19.84 7.2 17.12zm4.8-12.8 6.24 3.52v1.44L12 12.8 5.76 9.28V7.84L12 4.32z"/>
        </svg>
        <div class="academy-brand-text">
          <span class="academy-brand-name">Hack The Box Academy</span>
          <span class="academy-brand-sub">Plataforma de aprendizaje en ciberseguridad</span>
        </div>
      </div>
      <a href="${ACADEMY_PROFILE_URL}" target="_blank" rel="noopener" class="academy-profile-btn">
        Ver perfil
        <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/>
        </svg>
      </a>
    </div>

    <div class="academy-stats-row">
      <div class="academy-stat">
        <span class="academy-stat-num">${modules.length}</span>
        <span class="academy-stat-label">Módulos completados</span>
      </div>
      <div class="academy-stat">
        <span class="academy-stat-num">1</span>
        <span class="academy-stat-label">Path activo</span>
      </div>
      <div class="academy-stat">
        <span class="academy-stat-num">100%</span>
        <span class="academy-stat-label">Tasa de completado</span>
      </div>
    </div>

    <div class="academy-modules">
      <p class="academy-modules-title">Módulos completados</p>
      ${modules.map(m => `
        <div class="academy-module-item">
          <div class="academy-module-check">
            <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
            </svg>
          </div>
          <span class="academy-module-name">${m.name}</span>
          <span class="academy-module-year">${m.year}</span>
        </div>
      `).join('')}
    </div>
  `;
}

export const HTBAcademy = new Section({
  id: 'academy',
  group: 'public',
  async load() {
    renderAcademy();
  },
});
