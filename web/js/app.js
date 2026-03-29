// ═══════════════════════════════════════════════════════════════════════════
// ENTRY POINT
// ═══════════════════════════════════════════════════════════════════════════
import { Section }  from './sections/Section.js';
import { Hero }     from './sections/public/hero.js';
import { About }    from './sections/public/about.js';
import { Works }    from './sections/public/works.js';
import { Github }   from './sections/public/github.js';
import { HTB }      from './sections/private/htb.js';
import { Finance }  from './sections/private/finance.js';
import { initAnimations, initScrollSpy, initCollapse } from './ui.js';
import { initLogin, updateAuthUI } from './ui-auth.js';
import Auth from './auth.js';

// ═══════════════════════════════════════════════════════════════════════════
// SECCIONES PÚBLICAS (visibles para todos)
// Estructura: Sobre mí, Proyectos, GitHub
// ═══════════════════════════════════════════════════════════════════════════
Section.register(Hero);
Section.register(About);
Section.register(Works);
Section.register(Github);

// ═══════════════════════════════════════════════════════════════════════════
// SECCIONES PRIVADAS (requieren autenticación)
// Estructura: HTB, Finance, y otras secciones personales
// ═══════════════════════════════════════════════════════════════════════════
Section.register(HTB);
Section.register(Finance);

async function init() {
  // Start scroll animations immediately (for elements already visible)
  initAnimations();

  // Public sections: cargar en paralelo
  await Section.loadGroup('public');

  // Init auth system (creates lock messages if needed)
  initLogin();

  // Private sections: solo cargar si está autenticado
  if (Auth.isAuthenticated()) {
    await Section.loadGroup('private');
  }

  // UI utilities
  initScrollSpy(Section.getIds());
  initCollapse();
}

document.addEventListener('DOMContentLoaded', init);
