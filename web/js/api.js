// ── FETCH HELPERS ────────────────────────────────────────────────────────────
import { API } from './config.js';

export async function apiFetch(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${path}`);
  return res.json();
}
