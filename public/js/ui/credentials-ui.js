/* ==========================================================================
   Credentials, Achievements & Certificates Manager
   Supports category tabs, live search, Show-All pagination, and modal preview
   ========================================================================== */

import { CREDENTIALS } from '../config/portfolio-data.js?v=20261222f';
import { escapeHtml, openDetailModal } from './modal.js?v=20261222f';
import { refreshTiltTargets } from './tilt-3d.js?v=20261222f';

const PAGE_SIZE = 9;
let activeTab = 'highlights';
let searchQuery = '';
let showAll = false;

function categoryLabel(cat) {
  if (cat === 'certifications') return 'Certification';
  if (cat === 'achievements') return 'Achievement';
  return 'Workshop / Community';
}

function getFilteredCredentials() {
  return CREDENTIALS.filter((item) => {
    const matchesTab =
      activeTab === 'all'
        ? true
        : activeTab === 'highlights'
          ? Boolean(item.highlight)
          : item.category === activeTab;

    if (!matchesTab) return false;
    if (!searchQuery) return true;

    const hay = `${item.title} ${item.issuer} ${item.date} ${item.summary}`.toLowerCase();
    return hay.includes(searchQuery.toLowerCase());
  });
}

function openCredentialPreview(credId) {
  const item = CREDENTIALS.find((c) => c.id === credId);
  if (!item) return;

  const isPdf = item.file.toLowerCase().endsWith('.pdf');
  const encodedFile = encodeURI(item.file);
  const viewer = isPdf
    ? `<iframe src="${escapeHtml(encodedFile)}" title="${escapeHtml(item.title)}" style="width:100%; height:440px; border:1px solid var(--border-subtle); border-radius:8px; background:#fff;"></iframe>`
    : `<img src="${escapeHtml(encodedFile)}" alt="${escapeHtml(item.title)}" style="width:100%; max-height:480px; object-fit:contain; border-radius:8px; border:1px solid var(--border-subtle); background:#0b111e;" />`;

  openDetailModal({
    eyebrow: `${categoryLabel(item.category).toUpperCase()} • ${item.date}`,
    title: item.title,
    htmlContent: `
      <div style="display:grid; gap:1rem;">
        <p style="color:var(--text-secondary);"><strong>Issued by:</strong> ${escapeHtml(item.issuer)}</p>
        ${item.credentialId ? `<p class="mono" style="font-size:0.82rem; color:var(--accent);">Credential ID: ${escapeHtml(item.credentialId)}</p>` : ''}
        <p style="color:var(--text-muted);">${escapeHtml(item.summary)}</p>
        ${viewer}
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
          <a class="btn btn--primary btn--sm" href="${escapeHtml(encodedFile)}" target="_blank" rel="noopener noreferrer">Open Original File ↗</a>
        </div>
      </div>
    `
  });
}

function renderCredentials() {
  const grid = document.getElementById('credentials-grid');
  const pagination = document.getElementById('credentials-pagination');
  if (!grid || !pagination) return;

  const filtered = getFilteredCredentials();
  const visible = showAll ? filtered : filtered.slice(0, PAGE_SIZE);

  if (visible.length === 0) {
    grid.innerHTML = `
      <div class="card" style="grid-column: 1 / -1; text-align:center;">
        <p style="color:var(--text-muted);">No matching certificates or achievements found for "${escapeHtml(searchQuery)}".</p>
      </div>
    `;
    pagination.innerHTML = '';
    return;
  }

  grid.innerHTML = visible
    .map((item) => {
      const encodedFile = encodeURI(item.file);
      return `
        <article class="card card--interactive credential-card js-tilt" data-tilt-max="3.5">
          <div class="credential-card__meta">
            <span class="tag tag--accent">${escapeHtml(categoryLabel(item.category))}</span>
            <span>${escapeHtml(item.date)}</span>
          </div>
          <h3 class="credential-card__title">${escapeHtml(item.title)}</h3>
          <p class="credential-card__issuer">${escapeHtml(item.issuer)}</p>
          <p style="font-size:0.88rem; color:var(--text-muted);">${escapeHtml(item.summary)}</p>
          ${item.credentialId ? `<div class="mono" style="font-size:0.74rem; color:var(--text-faint);">ID: ${escapeHtml(item.credentialId)}</div>` : ''}
          <div class="credential-card__actions">
            <button class="btn btn--secondary btn--sm js-preview-cred" type="button" data-cred-id="${escapeHtml(item.id)}">
              Preview Document
            </button>
            <a class="btn btn--ghost btn--sm" href="${escapeHtml(encodedFile)}" target="_blank" rel="noopener noreferrer">
              Open File ↗
            </a>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.js-preview-cred').forEach((btn) => {
    btn.addEventListener('click', () => openCredentialPreview(btn.dataset.credId));
  });
  refreshTiltTargets();

  if (filtered.length > PAGE_SIZE) {
    const remaining = filtered.length - visible.length;
    pagination.innerHTML = `
      <button class="btn btn--secondary" id="toggle-all-credentials" type="button">
        ${showAll ? 'Show Fewer' : `Show ${remaining} More (${filtered.length} Total)`}
      </button>
    `;
    document.getElementById('toggle-all-credentials')?.addEventListener('click', () => {
      showAll = !showAll;
      renderCredentials();
    });
  } else {
    pagination.innerHTML = '';
  }
}

export function initCredentialsUI() {
  const tabs = document.getElementById('credential-tabs');
  const searchInput = document.getElementById('credential-search');

  renderCredentials();

  if (tabs) {
    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      activeTab = btn.dataset.tab || 'highlights';
      showAll = false;
      tabs.querySelectorAll('.filter-pill').forEach((el) => {
        const active = el === btn;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-selected', String(active));
      });
      renderCredentials();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      showAll = false;
      renderCredentials();
    });
  }
}
