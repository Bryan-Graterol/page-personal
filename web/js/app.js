// ═══════════════════════════════════════════════════════════════════════════
// ENTRY POINT
// ═══════════════════════════════════════════════════════════════════════════
import { Section }        from './sections/Section.js';
import { Hero }           from './sections/public/hero.js';
import { About }          from './sections/public/about.js';
import { Certifications } from './sections/public/certifications.js';
import { Works }          from './sections/public/works.js';
import { Github }         from './sections/public/github.js';
import { HTBAcademy }     from './sections/public/htbAcademy.js';
import { initAnimations, initScrollSpy, initCollapse } from './ui.js';

Section.register(Hero);
Section.register(About);
Section.register(Certifications);
Section.register(Works);
Section.register(Github);
Section.register(HTBAcademy);

async function init() {
  initAnimations();
  await Section.loadGroup('public');
  initScrollSpy(Section.getIds());
  initCollapse();
}

document.addEventListener('DOMContentLoaded', init);
