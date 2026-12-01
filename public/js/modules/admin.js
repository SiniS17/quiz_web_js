// modules/admin.js - Admin state and the single rule for showing validation flags
import CONFIG from '../config.js';

let admin = false;

/** Ask the server whether this browser is signed in. Any failure means "not admin". */
export async function initAdmin() {
  try {
    const response = await fetch('/api/admin', {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    admin = response.ok && (await response.json()).admin === true;
  } catch {
    admin = false;
  }
  if (admin) addAdminBadge();
}

export function isAdmin() {
  return admin;
}

/** Regular users never see flags; the admin sees the types enabled in config. */
export function shouldShowViolation(violationType) {
  if (!admin) return false;
  const { SHOW_LINE_COUNT_ERRORS, SHOW_ANSWER_COUNT_ERRORS } = CONFIG.VALIDATION_DISPLAY;
  if (violationType === 'line_count')   return SHOW_LINE_COUNT_ERRORS;
  if (violationType === 'answer_count') return SHOW_ANSWER_COUNT_ERRORS;
  return false;
}

// Small header link so you can tell admin mode is on (and get to Sign out)
function addAdminBadge() {
  const nav = document.querySelector('.header-nav');
  if (!nav || document.getElementById('admin-badge')) return;
  const link = document.createElement('a');
  link.id = 'admin-badge';
  link.className = 'nav-btn';
  link.href = '/admin';
  link.innerHTML = '<i class="fas fa-user-shield"></i><span>Admin</span>';
  nav.appendChild(link);
}
