// ═══════════════════════════════════════════════════════════════════════════
// UI: Login overlay para secciones privadas
// ═══════════════════════════════════════════════════════════════════════════
import Auth from './auth.js';
import { Section } from './sections/Section.js';

let loginOverlay = null;

function createLoginOverlay() {
  const overlay = document.createElement('div');
  overlay.id = 'login-overlay';
  overlay.className = 'login-overlay';
  overlay.innerHTML = `
    <div class="login-card">
      <div class="login-header">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
        <h2>Acceso Privado</h2>
      </div>
      <form id="login-form">
        <div class="login-field">
          <input type="password" id="login-password" placeholder="Contraseña" required autocomplete="current-password">
        </div>
        <button type="submit" class="login-btn">Desbloquear</button>
      </form>
      <p id="login-error" class="login-error"></p>
    </div>
  `;
  document.body.appendChild(overlay);
  return overlay;
}

function showLoginOverlay() {
  if (!loginOverlay) loginOverlay = createLoginOverlay();
  loginOverlay.classList.add('visible');
  document.getElementById('login-password').focus();
}

function hideLoginOverlay() {
  if (loginOverlay) loginOverlay.classList.remove('visible');
}

export function initLogin() {
  // Create overlay
  loginOverlay = createLoginOverlay();

  // Check initial auth state
  updateAuthUI();

  // Form submit
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');
    
    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      
      if (response.ok) {
        Auth.login(password);
        hideLoginOverlay();
        updateAuthUI();
        document.getElementById('login-password').value = '';
        errorEl.textContent = '';
      } else {
        errorEl.textContent = 'Contraseña incorrecta';
      }
    } catch (err) {
      // Fallback: check local if backend not available
      if (Auth.hasPassword()) {
        if (Auth.login(password)) {
          hideLoginOverlay();
          updateAuthUI();
          document.getElementById('login-password').value = '';
          errorEl.textContent = '';
        } else {
          errorEl.textContent = 'Contraseña incorrecta';
        }
      } else {
        // First time - set password
        Auth.setPassword(password);
        Auth.login(password);
        hideLoginOverlay();
        updateAuthUI();
        document.getElementById('login-password').value = '';
        errorEl.textContent = '';
      }
    }
  });
}

export function updateAuthUI() {
  const isAuth = Auth.isAuthenticated();
  
  // Update private sections visibility
  document.querySelectorAll('[data-private="true"]').forEach(el => {
    el.classList.toggle('auth-locked', !isAuth);
  });

  // Update nav items for private sections
  document.querySelectorAll('.nav-link[data-nav="htb"], .nav-link[data-nav="finance"]').forEach(el => {
    el.classList.toggle('is-locked', !isAuth);
  });

  // Show/hide lock icons
  document.querySelectorAll('.private-lock').forEach(el => {
    el.style.display = isAuth ? 'none' : 'inline-flex';
  });

  if (!isAuth) {
    // Show lock message on private sections
    document.querySelectorAll('[data-private="true"] .section-content').forEach(el => {
      // Remove existing lock messages first
      el.querySelectorAll('.lock-message').forEach(m => m.remove());
      
      const msg = document.createElement('div');
      msg.className = 'lock-message';
      msg.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
        <span>Secci\u00f3n privada</span>
        <button class="unlock-link">Desbloquear</button>
      `;
      const btn = msg.querySelector('.unlock-link');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showLoginOverlay();
      });
      el.appendChild(msg);
    });
  } else {
    // Remove lock messages
    document.querySelectorAll('.lock-message').forEach(el => el.remove());
  }
}

window.showLogin = showLoginOverlay;

export default { initLogin, updateAuthUI };
