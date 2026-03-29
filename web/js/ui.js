// ── ANIMATIONS ───────────────────────────────────────────────────────────────
export function initAnimations() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
      setTimeout(() => el.classList.add('run'), delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.anim, .anim-down, .anim-fade').forEach(el => observer.observe(el));
}

// Animated number counter (easeOutCubic)
export function countUp(el, target, duration = 1400) {
  if (!target) return;
  const start = performance.now();
  const ease  = t => 1 - Math.pow(1 - t, 3);
  const tick  = now => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(ease(t) * target).toLocaleString();
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Trigger countUp for HTB stats when section enters viewport
export function initHTBCounters() {
  const section = document.getElementById('htb');
  if (!section) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    document.querySelectorAll('.htb-stat-num[data-target]').forEach(el => {
      countUp(el, parseInt(el.dataset.target) || 0);
    });
    observer.unobserve(section);
  }, { threshold: 0.2 });
  observer.observe(section);
}

// ── SCROLLSPY NAV ────────────────────────────────────────────────────────────
export function initScrollSpy(sectionIds) {
  const links    = document.querySelectorAll('.nav-link[data-nav]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting)
        links.forEach(l => l.classList.toggle('is-active', l.dataset.nav === entry.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sectionIds.forEach(id => { const el = document.getElementById(id); if (el) observer.observe(el); });
}

// ── COLLAPSE SECTIONS ───────────────────────────────────────────────────────────
export function initCollapse() {
  document.querySelectorAll('.collapse-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const content = document.getElementById(targetId);
      if (!content) return;

      btn.classList.toggle('is-collapsed');
      content.classList.toggle('is-collapsed');
    });
  });
}
