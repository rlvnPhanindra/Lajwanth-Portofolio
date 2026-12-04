/* ==========================================================================
   Main Portfolio Entry Point (ES6 Module)
   ========================================================================== */

import { SKILLS, EXPERIENCE, EDUCATION } from './config/portfolio-data.js?v=20261205h';
import { initThemeToggle } from './ui/theme.js?v=20261205h';
import { initNavbar } from './ui/navbar.js?v=20261205h';
import { initHeroEffects } from './ui/hero-effects.js?v=20261205h';
import { initProjectsUI } from './ui/projects-ui.js?v=20261205h';
import { initCredentialsUI } from './ui/credentials-ui.js?v=20261205h';
import { initContactForm } from './ui/contact-form.js?v=20261205h';
import { initScrollReveal, initBackToTop, observeReveals } from './ui/scroll-reveal.js?v=20261205h';
import { escapeHtml, initModalListeners } from './ui/modal.js?v=20261205h';
import { initCursorGlow, refreshTiltTargets } from './ui/tilt-3d.js?v=20261205h';
import { initSoundEngine } from './ui/sound-engine.js?v=20261205h';
import { initGlobal3DBackground } from './ui/background-3d.js?v=20261205h';

const SKILL_ICONS = {
  Languages: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  'Frontend & UI Architecture': '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
  'Backend & Databases': '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
  'AI, Vision & Edge Systems': '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>',
  'Cloud, Cryptography & Simulation': '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  'Engineering Foundations': '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>'
};

function renderSkills() {
  const container = document.getElementById('skills-grid');
  if (!container) return;

  container.innerHTML = SKILLS.map((cat) => {
    const iconSvg = SKILL_ICONS[cat.group] || SKILL_ICONS.Languages;
    return `
      <article class="card card--interactive js-tilt reveal" data-tilt-max="4">
        <div class="skill-card__header">
          <span class="skill-card__icon">${iconSvg}</span>
          <h3 class="skill-card__title">${escapeHtml(cat.group)}</h3>
        </div>
        <div class="tag-list">
          ${cat.items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join('')}
        </div>
        <p class="skill-card__note">${escapeHtml(cat.note)}</p>
      </article>
    `;
  }).join('');
}

function renderExperience() {
  const container = document.getElementById('experience-list');
  if (!container) return;

  container.innerHTML = EXPERIENCE.map((exp) => {
    const featuredClass = exp.featured ? ' card--featured' : '';
    return `
      <article class="card card--interactive timeline-card${featuredClass} reveal">
        <div class="timeline-card__top">
          <div>
            <h3 style="font-size:1.22rem;">${escapeHtml(exp.role)}</h3>
            <div class="timeline-card__org">${escapeHtml(exp.organization)}</div>
          </div>
          <span class="timeline-card__period">${escapeHtml(exp.period)}</span>
        </div>
        <span class="tag tag--accent" style="align-self:flex-start;">${escapeHtml(exp.type)}</span>
        <ul class="timeline-card__bullets">
          ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      </article>
    `;
  }).join('');
}

function renderEducation() {
  const container = document.getElementById('education-list');
  if (!container) return;

  container.innerHTML = EDUCATION.map(
    (edu) => `
      <article class="card card--interactive timeline-card reveal">
        <div class="timeline-card__top">
          <div>
            <h3 style="font-size:1.16rem;">${escapeHtml(edu.degree)}</h3>
            <div class="timeline-card__org">${escapeHtml(edu.institution)}</div>
          </div>
          <span class="timeline-card__period">${escapeHtml(edu.period)}</span>
        </div>
        <span class="tag tag--accent" style="align-self:flex-start;">${escapeHtml(edu.score)}</span>
        <ul class="timeline-card__bullets">
          ${edu.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
      </article>
    `
  ).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initThemeToggle();
  initSoundEngine();
  initNavbar();
  initGlobal3DBackground();
  initHeroEffects();
  initCursorGlow();
  initModalListeners();

  renderSkills();
  renderExperience();
  renderEducation();

  initProjectsUI();
  initCredentialsUI();
  initContactForm();
  initScrollReveal();
  observeReveals();
  initBackToTop();
  refreshTiltTargets();
});
