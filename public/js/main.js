/* ==========================================================================
   Main Portfolio Entry Point (ES6 Module)
   ========================================================================== */

import { SKILLS, EXPERIENCE, EDUCATION } from './config/portfolio-data.js?v=20261225';
import { initThemeToggle } from './ui/theme.js?v=20261225';
import { initNavbar } from './ui/navbar.js?v=20261225';
import { initHeroEffects } from './ui/hero-effects.js?v=20261225';
import { initProjectsUI } from './ui/projects-ui.js?v=20261225';
import { initCredentialsUI } from './ui/credentials-ui.js?v=20261225';
import { initContactForm } from './ui/contact-form.js?v=20261225';
import { initScrollReveal, initBackToTop, observeReveals, initEduTimelineProgress } from './ui/scroll-reveal.js?v=20261225';
import { escapeHtml, initModalListeners } from './ui/modal.js?v=20261225';
import { initCursorGlow, refreshTiltTargets } from './ui/tilt-3d.js?v=20261225';
import { initSoundEngine } from './ui/sound-engine.js?v=20261225';
import { initGlobal3DBackground } from './ui/background-3d.js?v=20261225';
import { initLiquidBlast } from './ui/liquid-blast.js?v=20261225';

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

const EXPERIENCE_ICONS = {
  research: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
  iot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>',
  design: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>'
};

function renderExperience() {
  const container = document.getElementById('experience-list');
  if (!container) return;

  container.innerHTML = EXPERIENCE.map((exp, idx) => {
    const sideClass = idx % 2 === 0 ? 'edu-timeline__item--left' : 'edu-timeline__item--right';
    const accentKey = exp.accent === 'cyan' || exp.accent === 'indigo' ? exp.accent : 'teal';
    const featuredClass = exp.featured ? ' edu-timeline__content--featured' : '';
    const iconSvg = EXPERIENCE_ICONS[exp.icon] || EXPERIENCE_ICONS.research;

    return `
      <article class="edu-timeline__item ${sideClass} edu-accent--${accentKey}${exp.featured ? ' edu-timeline__item--featured' : ''}">
        <div class="edu-timeline__node" aria-hidden="true">
          <span class="edu-timeline__node-inner">${iconSvg}</span>
        </div>
        <div class="edu-timeline__content${featuredClass}">
          <span class="edu-timeline__arrow" aria-hidden="true"></span>
          <div class="edu-timeline__head">
            <h3 class="edu-timeline__degree">${escapeHtml(exp.role)}</h3>
            <p class="edu-timeline__institution">${escapeHtml(exp.organization)}</p>
          </div>
          <span class="tag edu-timeline__score">${escapeHtml(exp.type)}</span>
          <ul class="edu-timeline__points">
            ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
        <div class="edu-timeline__date">${escapeHtml(exp.period)}</div>
      </article>
    `;
  }).join('');
}

const EDUCATION_ICONS = {
  college: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12.5v5c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-5"/><path d="M22 10v6"/></svg>',
  junior: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-30 12 12)"/></svg>',
  school: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="8" x2="16" y2="8"/><line x1="9" y1="12" x2="14" y2="12"/></svg>'
};

function renderEducation() {
  const container = document.getElementById('education-list');
  if (!container) return;

  container.innerHTML = EDUCATION.map((edu, idx) => {
    const sideClass = idx % 2 === 0 ? 'edu-timeline__item--left' : 'edu-timeline__item--right';
    const accentKey = edu.accent === 'cyan' || edu.accent === 'indigo' ? edu.accent : 'teal';
    const iconSvg = EDUCATION_ICONS[edu.icon] || EDUCATION_ICONS.college;

    return `
      <article class="edu-timeline__item ${sideClass} edu-accent--${accentKey}">
        <div class="edu-timeline__node" aria-hidden="true">
          <span class="edu-timeline__node-inner">${iconSvg}</span>
        </div>
        <div class="edu-timeline__content">
          <span class="edu-timeline__arrow" aria-hidden="true"></span>
          <div class="edu-timeline__head">
            <h3 class="edu-timeline__degree">${escapeHtml(edu.degree)}</h3>
            <p class="edu-timeline__institution">${escapeHtml(edu.institution)}</p>
          </div>
          <span class="tag edu-timeline__score">${escapeHtml(edu.score)}</span>
          <ul class="edu-timeline__points">
            ${edu.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>
        </div>
        <div class="edu-timeline__date">${escapeHtml(edu.period)}</div>
      </article>
    `;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initThemeToggle();
  initSoundEngine();
  initLiquidBlast();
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
  initEduTimelineProgress();
  observeReveals();
  initBackToTop();
  refreshTiltTargets();
});
