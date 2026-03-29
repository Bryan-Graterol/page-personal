// ── HTB SECTION ─────────────────────────────────────────────────────────────
import { Section } from '../Section.js';
import { apiFetch } from '../../api.js';
import { HTB_RANK_COLORS } from '../../config.js';
import { initHTBCounters } from '../../ui.js';

// ── RENDER: HTB ──────────────────────────────────────────────────────────────
function renderHTB(profile) {
  const rankStyle = HTB_RANK_COLORS[profile.rank] || { color: '#9fef00', bg: '#9fef0022' };

  document.getElementById('htb-name').textContent    = profile.name;
  document.getElementById('htb-country').textContent = profile.country || '';

  const rankEl = document.getElementById('htb-rank');
  rankEl.textContent = profile.rank;
  rankEl.style.color = rankStyle.color;
  rankEl.style.background = rankStyle.bg;
  rankEl.style.borderColor = rankStyle.color;

  // Set data-target for animated counters
  const stats = {
    'htb-points':        profile.points,
    'htb-ranking':       profile.ranking,
    'htb-user-owns':     profile.user_owns,
    'htb-system-owns':   profile.system_owns,
    'htb-user-bloods':   profile.user_bloods,
    'htb-system-bloods': profile.system_bloods,
  };
  Object.entries(stats).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.dataset.target = val ?? 0;
  });
}

export const HTB = new Section({
  id: 'htb',
  group: 'private',
  async load() {
    try {
      const htb = await apiFetch('/api/htb/profile');
      renderHTB(htb);
      initHTBCounters();
    } catch (err) {
      console.error('HTB error:', err);
      document.getElementById('htb-name').textContent = 'No disponible';
    }
  }
});
