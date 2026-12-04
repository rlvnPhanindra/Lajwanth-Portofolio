/* ==========================================================================
   Shared Modal Dialog & HTML Escaping Utilities
   ========================================================================== */

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

let lastFocusedElement = null;

export function initModalListeners() {
  const backdrop = document.getElementById('detail-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  if (!backdrop) return;

  const closeModal = () => {
    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) {
      bodyEl.querySelectorAll('video').forEach((vid) => {
        try {
          vid.pause();
          vid.removeAttribute('src');
          vid.load();
        } catch {
          // ignore
        }
      });
      bodyEl.querySelectorAll('iframe').forEach((frame) => {
        frame.src = 'about:blank';
      });
      bodyEl.innerHTML = '';
    }
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
      closeModal();
    }
  });
}

export function openDetailModal({ eyebrow, title, htmlContent }) {
  const backdrop = document.getElementById('detail-modal');
  const eyebrowEl = document.getElementById('modal-eyebrow');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  const closeBtn = document.getElementById('modal-close-btn');
  if (!backdrop || !eyebrowEl || !titleEl || !bodyEl) return;

  lastFocusedElement = document.activeElement;
  eyebrowEl.textContent = eyebrow;
  titleEl.textContent = title;
  bodyEl.innerHTML = htmlContent;

  backdrop.classList.add('is-open');
  backdrop.setAttribute('aria-hidden', 'false');
  if (closeBtn) closeBtn.focus();
}
