// ── CONFIG ──────────────────────────────────────────────────────────────────
export const GITHUB_USER  = 'Bryan-Graterol';
export const DISCORD_USER = '983471284270817300';
export const API          = '';  // same origin — served from Go backend

// ── LANGUAGE COLORS (GitHub palette) ────────────────────────────────────────
export const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
  Go: '#00ADD8', Rust: '#dea584', HTML: '#e34c26', CSS: '#563d7c',
  Java: '#b07219', 'C++': '#f34b7d', C: '#555555', Shell: '#89e051',
  Ruby: '#701516', Swift: '#fa7343', Kotlin: '#A97BFF', Dart: '#00B4AB',
  PHP: '#4F5D95', 'C#': '#178600', Vue: '#41b883', Svelte: '#ff3e00',
  Default: '#6366f1',
};

// ── HTB RANK COLORS ──────────────────────────────────────────────────────────
export const HTB_RANK_COLORS = {
  'Noob':          { color: '#9e9e9e', bg: '#9e9e9e22' },
  'Script Kiddie': { color: '#4ade80', bg: '#4ade8022' },
  'Hacker':        { color: '#60a5fa', bg: '#60a5fa22' },
  'Pro Hacker':    { color: '#c084fc', bg: '#c084fc22' },
  'Elite Hacker':  { color: '#fb923c', bg: '#fb923c22' },
  'Guru':          { color: '#f87171', bg: '#f8717122' },
  'Omniscient':    { color: '#fbbf24', bg: '#fbbf2422' },
};

export function langColor(lang) { return LANG_COLORS[lang] || LANG_COLORS.Default; }
export function langInitial(lang) { return lang ? lang.slice(0, 2).toUpperCase() : '?'; }
