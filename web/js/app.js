// ═══════════════════════════════════════════════════════════════════════════
// ENTRY POINT
// ═══════════════════════════════════════════════════════════════════════════
import { Section }  from './sections/Section.js';
import { Hero }     from './sections/public/hero.js';
import { About }    from './sections/public/about.js';
import { Works }    from './sections/public/works.js';
import { Github }   from './sections/public/github.js';
import { HTB }      from './sections/private/htb.js';
import { initAnimations, initScrollSpy, initCollapse } from './ui.js';

// ═══════════════════════════════════════════════════════════════════════════
// SECCIONES PÚBLICAS (visibles para todos)
// ═══════════════════════════════════════════════════════════════════════════
Section.register(Hero);
Section.register(About);
Section.register(Works);
Section.register(Github);
Section.register(HTB);

async function init() {
  // Start scroll animations immediately (for elements already visible)
  initAnimations();

  // Load all sections
  await Section.loadGroup('public');

  // UI utilities
  initScrollSpy(Section.getIds());
  initCollapse();
}

document.addEventListener('DOMContentLoaded', init);
