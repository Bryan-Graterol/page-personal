// ═══════════════════════════════════════════════════════════════════════════
// AUTH: Sistema de autenticación para secciones privadas
// ═══════════════════════════════════════════════════════════════════════════

const AUTH_KEY = 'page-personal-auth';
const AUTH_EXPIRY = 24 * 60 * 60 * 1000; // 24 horas

export const Auth = {
  isAuthenticated() {
    const authData = localStorage.getItem(AUTH_KEY);
    if (!authData) return false;
    
    try {
      const { timestamp } = JSON.parse(authData);
      if (Date.now() - timestamp > AUTH_EXPIRY) {
        this.logout();
        return false;
      }
      return true;
    } catch {
      return false;
    }
  },

  login(password) {
    const stored = localStorage.getItem('page-personal-password');
    if (!stored || password === stored) {
      localStorage.setItem(AUTH_KEY, JSON.stringify({ 
        timestamp: Date.now(),
        expires: AUTH_EXPIRY
      }));
      return true;
    }
    return false;
  },

  logout() {
    localStorage.removeItem(AUTH_KEY);
  },

  setPassword(password) {
    localStorage.setItem('page-personal-password', password);
  },

  hasPassword() {
    return !!localStorage.getItem('page-personal-password');
  },

  checkAuth() {
    const sections = document.querySelectorAll('[data-private="true"]');
    sections.forEach(section => {
      if (this.isAuthenticated()) {
        section.classList.remove('locked');
      } else {
        section.classList.add('locked');
      }
    });
  }
};

export function requireAuth() {
  return Auth.isAuthenticated();
}

export default Auth;
