// ── SECTION BUILDER: Templates reutilizables para secciones ───────────────────
// Uso:
//   import { SectionBuilder } from './templates/SectionBuilder.js';
//   
//   const MySection = SectionBuilder.create({
//     id: 'my-section',
//     group: 'public',  // 'public' | 'private'
//     title: 'Mi Sección',
//     apiEndpoint: '/api/my-data',
//     render: (data) => ... // función que retorna HTML
//   });

import { Section } from '../Section.js';

export const SectionBuilder = {
  /**
   * Crea una sección básica con fetch automático a una API
   */
  create(config) {
    const {
      id,
      group,
      title = '',
      apiEndpoint = null,
      render = () => '',
      onLoad = async () => ({}),
      skeleton = null,
    } = config;

    return new Section({
      id,
      group,
      async load() {
        const container = document.getElementById(`${id}-content`);
        if (!container) return;

        if (skeleton && apiEndpoint) {
          container.innerHTML = skeleton;
        }

        try {
          const data = apiEndpoint ? await import('../../api.js').then(m => m.apiFetch(apiEndpoint)) : {};
          const processed = await onLoad(data);
          container.innerHTML = render(processed);
        } catch (err) {
          console.error(`${id} error:`, err);
          container.innerHTML = `<p style="color:#ef4444;font-size:13px;">⚠️ Error al cargar datos</p>`;
        }
      }
    });
  },

  /**
   * Crea una sección de tipo "lista de cards" (para repos, proyectos, etc.)
   */
  createCardList(config) {
    const {
      id,
      group,
      title,
      apiEndpoint,
      cardTemplate = (item) => `<div class="card">${JSON.stringify(item)}</div>`,
      emptyMessage = 'No hay elementos',
      gridClass = 'repos-grid',
    } = config;

    return SectionBuilder.create({
      id,
      group,
      title,
      apiEndpoint,
      skeleton: `<div class="${gridClass}"><div class="skeleton-card"></div><div class="skeleton-card"></div></div>`,
      onLoad: async (data) => ({ items: Array.isArray(data) ? data : data.items || [] }),
      render: ({ items }) => {
        if (!items.length) return `<p class="empty-message">${emptyMessage}</p>`;
        return `<div class="${gridClass}">${items.map(cardTemplate).join('')}</div>`;
      }
    });
  },

  /**
   * Crea una sección de estadísticas (para HTB, GitHub, etc.)
   */
  createStatsSection(config) {
    const {
      id,
      group,
      title,
      apiEndpoint,
      stats = [],  // [{ id, label, format = v => v }]
      renderHeader = (data) => '',
    } = config;

    return SectionBuilder.create({
      id,
      group,
      title,
      apiEndpoint,
      skeleton: `<div class="stats-grid">${stats.map(() => '<div class="skeleton-card"></div>').join('')}</div>`,
      onLoad: async (data) => ({ data }),
      render: ({ data }) => {
        const headerHTML = renderHeader(data);
        const statsHTML = stats.map(s => `
          <div class="stat-item">
            <span id="${id}-${s.id}" class="stat-num">${s.format ? s.format(data[s.id]) : data[s.id]}</span>
            <span class="stat-label">${s.label}</span>
          </div>
        `).join('');
        return `${headerHTML}<div class="stats-grid">${statsHTML}</div>`;
      }
    });
  },

  /**
   * Crea una sección de perfil (usuario + stats)
   */
  createProfileSection(config) {
    const {
      id,
      group,
      title,
      apiEndpoint,
      profileFields = [],  // [{ key, label, transform = v => v }]
      stats = [],
    } = config;

    return SectionBuilder.create({
      id,
      group,
      title,
      apiEndpoint,
      skeleton: '<div class="profile-skeleton"></div>',
      onLoad: async (data) => ({ profile: data }),
      render: ({ profile }) => {
        const profileHTML = profileFields.map(f => `
          <div class="profile-field">
            <span class="field-label">${f.label}</span>
            <span class="field-value">${f.transform ? f.transform(profile[f.key]) : profile[f.key]}</span>
          </div>
        `).join('');

        const statsHTML = stats.map(s => `
          <div class="stat-item">
            <span class="stat-num">${s.format ? s.format(profile[s.key]) : profile[s.key]}</span>
            <span class="stat-label">${s.label}</span>
          </div>
        `).join('');

        return `
          <div class="profile-header">${profileHTML}</div>
          <div class="stats-grid">${statsHTML}</div>
        `;
      }
    });
  }
};

export default SectionBuilder;
