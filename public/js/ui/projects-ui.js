/* ==========================================================================
   Dynamic Projects Grid, Filtering & Architecture Case Study Modal
   ========================================================================== */

import { PROJECTS } from '../config/portfolio-data.js?v=20261222f';
import { fetchProjectsFromApi } from '../services/api-service.js';
import { fetchProjectsFromFirestore } from '../services/firestore-service.js';
import { escapeHtml, openDetailModal } from './modal.js?v=20261222f';
import { refreshTiltTargets } from './tilt-3d.js?v=20261222f';

let activeFilter = 'all';
let loadedProjects = [...PROJECTS];

function renderProjectCard(project, isFeatured) {
  const isPrivate = project.visibility === 'private';
  const badgeClass = isPrivate ? 'project-card__badge project-card__badge--private' : 'project-card__badge';
  const badgeText = isPrivate ? 'PRIVATE REPO • CASE STUDY' : 'PUBLIC REPO • GITHUB';
  const imageSrc = project.image || './assets/images/projects/edge-vision.svg';

  const highlightsHtml = (project.highlights || [])
    .slice(0, isFeatured ? 3 : 2)
    .map((h) => `<li>${escapeHtml(h)}</li>`)
    .join('');

  const techHtml = (project.tech || [])
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join('');

  const repoAction = isPrivate
    ? `<a class="btn btn--secondary btn--sm" href="#contact">Request Walkthrough</a>`
    : project.githubUrl
      ? `<a class="btn btn--secondary btn--sm" href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer">View GitHub ↗</a>`
      : '';

  const demoAction = project.demoUrl
    ? `<a class="btn btn--ghost btn--sm" href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`
    : '';

  const featuredClass = isFeatured ? ' card--featured' : '';
  return `
    <article class="card card--interactive project-card js-tilt${featuredClass}" data-tilt-max="4" data-category="${escapeHtml(project.category)}">
      <div class="project-card__media">
        <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(project.title)} architecture preview" loading="lazy" />
      </div>
      <div class="project-card__body">
        <div class="project-card__title-row">
          <div>
            <h3 class="project-card__title">${escapeHtml(project.title)}</h3>
            <p class="project-card__tagline">${escapeHtml(project.tagline || '')}</p>
          </div>
          <span class="${badgeClass}">${badgeText}</span>
        </div>
        <p style="color: var(--text-secondary); font-size: 0.93rem;">${escapeHtml(project.summary)}</p>
        ${highlightsHtml ? `<ul class="project-card__highlights">${highlightsHtml}</ul>` : ''}
        <div class="tag-list">${techHtml}</div>
        <div class="project-card__actions">
          <button class="btn btn--primary btn--sm js-project-details" type="button" data-project-id="${escapeHtml(project.id)}">
            Architecture Details
          </button>
          ${repoAction}
          ${demoAction}
        </div>
      </div>
    </article>
  `;
}

function openProjectModal(projectId) {
  const project = loadedProjects.find((p) => p.id === projectId);
  if (!project) return;

  const isPrivate = project.visibility === 'private';
  const highlights = (project.highlights || [])
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');
  const stack = (project.tech || [])
    .map((tag) => `<span class="tag tag--accent">${escapeHtml(tag)}</span>`)
    .join('');

  const linksRow = isPrivate
    ? `<p style="color:var(--text-muted); font-size:0.9rem;">Source code is hosted in a private repository. Live architecture walkthroughs and code review sessions are available for recruiters upon request.</p>
       <div style="margin-top:0.75rem;"><a class="btn btn--primary btn--sm" href="#contact" onclick="document.getElementById('modal-close-btn').click()">Request Code Walkthrough</a></div>`
    : `<div style="display:flex; gap:0.75rem; flex-wrap:wrap; margin-top:0.75rem;">
         ${project.githubUrl ? `<a class="btn btn--primary btn--sm" href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer">Open GitHub Repository ↗</a>` : ''}
         ${project.demoUrl ? `<a class="btn btn--secondary btn--sm" href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer">Open Live Demo ↗</a>` : ''}
       </div>`;

  openDetailModal({
    eyebrow: isPrivate ? 'PRIVATE REPOSITORY // ARCHITECTURE CASE STUDY' : 'PUBLIC REPOSITORY // GITHUB',
    title: project.title,
    htmlContent: `
      <div style="display:grid; gap:1rem;">
        <img src="${escapeHtml(project.image || './assets/images/projects/edge-vision.svg')}" alt="${escapeHtml(project.title)} diagram" style="border-radius:10px; border:1px solid var(--border-subtle);" />
        <p style="color:var(--text-secondary);">${escapeHtml(project.summary)}</p>
        <div>
          <h4 style="font-size:1rem; margin-bottom:0.5rem;">Key Engineering Highlights</h4>
          <ul class="project-card__highlights">${highlights}</ul>
        </div>
        <div>
          <h4 style="font-size:1rem; margin-bottom:0.5rem;">Verified Stack</h4>
          <div class="tag-list">${stack}</div>
        </div>
        ${linksRow}
      </div>
    `
  });
}

function renderProjects() {
  const featuredContainer = document.getElementById('featured-projects-grid');
  const otherContainer = document.getElementById('other-projects-grid');
  if (!featuredContainer || !otherContainer) return;

  const filtered = activeFilter === 'all'
    ? loadedProjects
    : loadedProjects.filter((p) => p.category === activeFilter);

  const featured = filtered.filter((p) => p.featured);
  const others = filtered.filter((p) => !p.featured);

  featuredContainer.innerHTML = featured.map((p) => renderProjectCard(p, true)).join('');
  featuredContainer.style.display = featured.length ? 'grid' : 'none';

  otherContainer.innerHTML = others.map((p) => renderProjectCard(p, false)).join('');
  otherContainer.style.display = others.length ? 'grid' : 'none';

  document.querySelectorAll('.js-project-details').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.projectId));
  });
  refreshTiltTargets();
}

export async function initProjectsUI() {
  const filterGroup = document.getElementById('project-filters');
  const sourceBadge = document.getElementById('projects-source-badge');

  renderProjects();

  if (filterGroup) {
    filterGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      activeFilter = btn.dataset.filter || 'all';
      filterGroup.querySelectorAll('.filter-pill').forEach((el) => {
        el.classList.toggle('is-active', el === btn);
      });
      renderProjects();
    });
  }

  // Hydrate dynamically from Flask API or Firestore if populated
  const apiResult = await fetchProjectsFromApi();
  if (apiResult && apiResult.projects.length > 0) {
    loadedProjects = apiResult.projects;
    if (sourceBadge) sourceBadge.textContent = `Synced via ${apiResult.source}`;
    renderProjects();
    return;
  }

  const fsProjects = await fetchProjectsFromFirestore();
  if (fsProjects && fsProjects.length > 0) {
    loadedProjects = fsProjects;
    if (sourceBadge) sourceBadge.textContent = 'Synced via Firebase Firestore';
    renderProjects();
  }
}
