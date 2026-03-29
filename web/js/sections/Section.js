/**
 * Section -- modelo/descriptor para cada seccion de la pagina.
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * MODO RÁPIDO: Usa los Templates predefinidos
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * import { SectionBuilder } from './templates/SectionBuilder.js';
 * 
 * // Ejemplo 1: Sección con API automática
 * const MySection = SectionBuilder.create({
 *   id: 'my-section',
 *   group: 'public',
 *   apiEndpoint: '/api/my-data',
 *   render: (data) => `<div>${data.value}</div>`
 * });
 * 
 * // Ejemplo 2: Lista de cards (proyectos, repos, etc.)
 * const ProjectsSection = SectionBuilder.createCardList({
 *   id: 'projects',
 *   group: 'public',
 *   apiEndpoint: '/api/github/user/USERNAME/repos',
 *   cardTemplate: (repo) => `<div class="repo-card">${repo.name}</div>`
 * });
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * MODO MANUAL: Crear sección desde cero
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * 1. Agrega el HTML en index.html (dentro de #public-sections o #private-sections)
 * 2. Crea js/sections/public/mySection.js o js/sections/private/mySection.js
 * 3. Importa y registra en app.js con Section.register(mySection)
 * 
 * // mySection.js ejemplo:
 * import { Section } from '../Section.js';
 * import { apiFetch } from '../../api.js';
 * 
 * function renderMySection(data) {
 *   document.getElementById('my-element').textContent = data.value;
 * }
 * 
 * export const MySection = new Section({
 *   id: 'my-section',      // ID del elemento <section> en HTML
 *   group: 'public',       // 'public' | 'private'
 *   async load() {
 *     try {
 *       const data = await apiFetch('/api/my-endpoint');
 *       renderMySection(data);
 *     } catch (err) {
 *       console.error('Error:', err);
 *     }
 *   }
 * });
 */
export class Section {
  static #registry = [];

  constructor({ id, group, load }) {
    this.id    = id;      // ID del elemento <section> en el HTML
    this.group = group;   // 'public' | 'private'
    this.load  = load;    // async fn() -> void -- carga y renderiza la seccion
  }

  static register(section) {
    Section.#registry.push(section);
  }

  /** Carga todas las secciones de un grupo en paralelo */
  static async loadGroup(group) {
    const sections = Section.#registry.filter(s => s.group === group);
    await Promise.allSettled(sections.map(s => s.load()));
  }

  /** Carga todas las secciones registradas en paralelo */
  static async loadAll() {
    await Promise.allSettled(Section.#registry.map(s => s.load()));
  }

  static getIds() {
    return Section.#registry.map(s => s.id);
  }
}
