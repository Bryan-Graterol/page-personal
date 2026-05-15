// ── CERTIFICATIONS SECTION ───────────────────────────────────────────────────
import { Section } from '../Section.js';

const certs = [
  {
    name: 'eJPT – Junior Penetration Tester',
    org: 'INE',
    year: 2025,
    color: '#e03a3e',
  },
  {
    name: 'Cybersecurity Awareness',
    org: 'CertiProf',
    year: 2024,
    color: '#0077B5',
  },
  {
    name: 'Lifelong Learning',
    org: 'CertiProf',
    year: 2024,
    color: '#0077B5',
  },
  {
    name: 'Introduction to Web Application Hacking',
    org: 'Hack The Box Academy',
    year: 2023,
    color: '#9fef00',
  },
  {
    name: 'JavaScript Deobfuscation',
    org: 'Hack The Box Academy',
    year: 2023,
    color: '#9fef00',
  },
  {
    name: 'Web Requests',
    org: 'Hack The Box Academy',
    year: 2023,
    color: '#9fef00',
  },
  {
    name: 'Master en PHP, SQL, POO, MVC, Laravel, Symfony y WordPress',
    org: 'Víctor Robles WEB',
    year: 2023,
    color: '#9333ea',
  },
  {
    name: 'Fundamentos Esenciales de la Programación',
    org: 'LinkedIn Learning',
    year: 2020,
    color: '#0A66C2',
  },
];

function renderCerts() {
  const grid = document.getElementById('certs-grid');
  if (!grid) return;

  grid.innerHTML = certs.map((c, i) => `
    <div class="cert-card anim" data-delay="${i * 40}">
      <div class="cert-top">
        <div class="cert-org-row">
          <span class="cert-dot" style="background:${c.color}"></span>
          <span class="cert-org">${c.org}</span>
        </div>
        <span class="cert-year">${c.year}</span>
      </div>
      <p class="cert-name">${c.name}</p>
      <div class="cert-bar" style="background:${c.color}22; border-left: 3px solid ${c.color}"></div>
    </div>
  `).join('');

  // Re-trigger animations for dynamically injected elements
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
      setTimeout(() => el.classList.add('run'), delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.05 });

  grid.querySelectorAll('.cert-card.anim').forEach(el => observer.observe(el));
}

export const Certifications = new Section({
  id: 'certifications',
  group: 'public',
  async load() {
    renderCerts();
  },
});
