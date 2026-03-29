// ═══════════════════════════════════════════════════════════════════════════
// EJEMPLOS: Cómo usar los templates para crear nuevas secciones
// ═══════════════════════════════════════════════════════════════════════════

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * EJEMPLO 1: Sección simple con datos de API
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * // 1. Agrega el HTML en index.html dentro de #public-sections o #private-sections:
 * 
 * <section id="my-section" class="section">
 *   <div class="wrap">
 *     <div class="section-header">
 *       <p class="section-eyebrow">MI NUEVA SECCIÓN</p>
 *       <button class="collapse-btn" data-target="my-section-content" aria-label="Minimizar">
 *         <svg class="collapse-icon" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
 *       </button>
 *     </div>
 *     <div id="my-section-content" class="section-content">
 *       <div class="skeleton-card" style="height:100px;"></div>
 *     </div>
 *   </div>
 * </section>
 * 
 * // 2. Crea el archivo js/sections/public/mySection.js:
 * 
 * import { SectionBuilder } from '../templates/SectionBuilder.js';
 * 
 * export const MySection = SectionBuilder.create({
 *   id: 'my-section',
 *   group: 'public',
 *   apiEndpoint: '/api/my-data',
 *   render: (data) => \`
 *     <div class="card anim">
 *       <h3>\${data.title}</h3>
 *       <p>\${data.description}</p>
 *     </div>
 *   \`
 * });
 * 
 * // 3. Regístralo en app.js:
 * import { MySection } from './sections/public/mySection.js';
 * Section.register(MySection);
 */


/*
 * ═══════════════════════════════════════════════════════════════════════════
 * EJEMPLO 2: Sección de lista de proyectos (card grid)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * import { SectionBuilder } from '../templates/SectionBuilder.js';
 * 
 * export const Projects = SectionBuilder.createCardList({
 *   id: 'projects',
 *   group: 'public',
 *   apiEndpoint: '/api/github/user/Bryan-Graterol/repos',
 *   cardTemplate: (repo) => \`
 *     <div class="repo-card anim">
 *       <h4 class="repo-name">\${repo.name}</h4>
 *       <p class="repo-desc">\${repo.description || 'Sin descripción'}</p>
 *       <div class="repo-tags">
 *         <span class="repo-tag">\${repo.language || 'N/A'}</span>
 *         <span class="repo-tag">⭐ \${repo.stars}</span>
 *       </div>
 *     </div>
 *   \`,
 *   emptyMessage: 'No hay proyectos disponibles',
 *   gridClass: 'repos-grid'
 * });
 */


/*
 * ═══════════════════════════════════════════════════════════════════════════
 * EJEMPLO 3: Sección de estadísticas (como HTB)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * import { SectionBuilder } from '../templates/SectionBuilder.js';
 * 
 * export const Stats = SectionBuilder.createStatsSection({
 *   id: 'stats',
 *   group: 'private',
 *   apiEndpoint: '/api/htb/profile',
 *   renderHeader: (data) => \`
 *     <div class="stats-header">
 *       <img src="\${data.avatar}" alt="Avatar" class="avatar">
 *       <span class="username">\${data.name}</span>
 *     </div>
 *   \`,
 *   stats: [
 *     { id: 'points', label: 'Puntos', format: v => v?.toLocaleString() || '0' },
 *     { id: 'ranking', label: 'Ranking', format: v => `#${v?.toLocaleString() || '0'}` },
 *     { id: 'user_owns', label: 'User Owns' },
 *     { id: 'system_owns', label: 'Root Owns' },
 *   ]
 * });
 */


/*
 * ═══════════════════════════════════════════════════════════════════════════
 * EJEMPLO 4: Sección manual (sin template)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * import { Section } from '../Section.js';
 * import { apiFetch } from '../../api.js';
 * 
 * function renderCustomSection(data) {
 *   const container = document.getElementById('custom-content');
 *   container.innerHTML = \`
 *     <div class="custom-card">
 *       <h2>\${data.title}</h2>
 *       \${data.items.map(item => \`<li>\${item}</li>\`).join('')}
 *     </div>
 *   \`;
 * }
 * 
 * export const CustomSection = new Section({
 *   id: 'custom',
 *   group: 'private',
 *   async load() {
 *     try {
 *       const data = await apiFetch('/api/custom');
 *       renderCustomSection(data);
 *     } catch (err) {
 *       console.error('Custom section error:', err);
 *     }
 *   }
 * });
 */


/*
 * ═══════════════════════════════════════════════════════════════════════════
 * AÑADIR NUEVA SECCIÓN PÚBLICA (Sobre mí, Proyectos, GitHub)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * 1. Crea el archivo en: js/sections/public/nuevaSeccion.js
 * 2. Registra en app.js dentro del grupo "SECCIONES PÚBLICAS"
 * 3. Agrega el HTML en index.html dentro de <div id="public-sections">
 */


/*
 * ═══════════════════════════════════════════════════════════════════════════
 * AÑADIR NUEVA SECCIÓN PRIVADA (HTB, Finance, etc.)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * 1. Crea el archivo en: js/sections/private/nuevaSeccionPrivada.js
 * 2. Registra en app.js dentro del grupo "SECCIONES PRIVADAS"
 * 3. Agrega el HTML en index.html dentro de <div id="private-sections">
 * 4. Añade el nav-link en el header con data-nav="nombre-seccion"
 */
