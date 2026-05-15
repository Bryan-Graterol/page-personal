// ── LANGUAGES / TECH STACK SECTION ──────────────────────────────────────────
import { Section } from '../Section.js';

const categories = [
  {
    title: 'Lenguajes',
    items: [
      { name: 'Python', color: '#3572A5' },
      { name: 'PHP', color: '#4F5D95' },
    ],
  },
  {
    title: 'Frameworks',
    items: [
      { name: 'Laravel', color: '#FF2D20' },
      { name: 'FastAPI', color: '#FF2D20' },
      { name: 'NorNir', color: '#68ACB3' },
      { name: 'Django', color: '#68B38A' }
    ],
  },
  {
    title: 'Bases de datos',
    items: [
      { name: 'MySQL', color: '#4479A1' },
      { name: 'PostgreSQL', color: '#336791' },
      { name: 'SupaBase', color: '#336791' }
    ],
  },
  {
    title: 'DevOps',
    items: [
      { name: 'Git', color: '#F05032' },
      { name: 'CI/CD', color: '#6366f1' },
      { name: 'Linux', color: '#E8A020' },
    ],
  },
];

function renderLanguages() {
  const grid = document.getElementById('langs-grid');
  if (!grid) return;

  grid.innerHTML = categories.map((cat, i) => `
    <div class="lang-category anim" data-delay="${i * 50}">
      <p class="lang-category-title">${cat.title}</p>
      <div class="lang-pills">
        ${cat.items.map(item => `
          <span class="lang-pill">
            <span class="lang-dot" style="background:${item.color};"></span>
            ${item.name}
          </span>
        `).join('')}
      </div>
    </div>
  `).join('');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
      setTimeout(() => el.classList.add('run'), delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.05 });

  grid.querySelectorAll('.lang-category.anim').forEach(el => observer.observe(el));
}

export const Languages = new Section({
  id: 'skills',
  group: 'public',
  async load() {
    renderLanguages();
  },
});
