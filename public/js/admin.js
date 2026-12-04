/* ==========================================================================
   Portfolio Admin Console Script (Firebase Auth + Firestore / Flask API)
   ========================================================================== */

import { isFirebaseConfigured } from './config/firebase-config.js';
import { observeAuthState, signInAdmin, signOutAdmin } from './services/auth-service.js';
import { addProjectToFirestore } from './services/firestore-service.js';
import { createProjectViaApi } from './services/api-service.js';

document.addEventListener('DOMContentLoaded', () => {
  const statusEl = document.getElementById('admin-status-text');
  const loginForm = document.getElementById('admin-login-form');
  const signoutBtn = document.getElementById('admin-signout-btn');
  const authFeedback = document.getElementById('admin-auth-feedback');
  const projectForm = document.getElementById('admin-project-form');
  const projectFeedback = document.getElementById('admin-project-feedback');

  let currentUser = null;

  function showMsg(el, msg, isError = false) {
    if (!el) return;
    el.textContent = msg;
    el.className = `form-feedback is-visible ${isError ? 'form-feedback--error' : 'form-feedback--success'}`;
  }

  observeAuthState((user, configured) => {
    currentUser = user;
    if (!configured) {
      if (statusEl) {
        statusEl.textContent =
          'Firebase client config not yet populated in public/js/config/firebase-config.js. In local dev, publishing saves via Flask API.';
      }
      return;
    }

    if (user) {
      if (statusEl) statusEl.textContent = `Signed in as ${user.email}`;
      if (signoutBtn) signoutBtn.style.display = 'inline-flex';
      if (loginForm) loginForm.style.display = 'none';
    } else {
      if (statusEl) statusEl.textContent = 'Not signed in. Authenticate with Firebase Admin credentials.';
      if (signoutBtn) signoutBtn.style.display = 'none';
      if (loginForm) loginForm.style.display = 'grid';
    }
  });

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('admin-email').value.trim();
      const password = document.getElementById('admin-password').value;
      try {
        await signInAdmin(email, password);
        showMsg(authFeedback, 'Signed in successfully.');
      } catch (err) {
        showMsg(authFeedback, err.message || 'Authentication failed.', true);
      }
    });
  }

  if (signoutBtn) {
    signoutBtn.addEventListener('click', async () => {
      await signOutAdmin();
      showMsg(authFeedback, 'Signed out.');
    });
  }

  if (projectForm) {
    projectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const repoUrl = document.getElementById('proj-repo').value.trim();
      const payload = {
        id: document
          .getElementById('proj-title')
          .value.trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-'),
        title: document.getElementById('proj-title').value.trim(),
        category: document.getElementById('proj-category').value,
        summary: document.getElementById('proj-summary').value.trim(),
        tech: document
          .getElementById('proj-tech')
          .value.split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        featured: false,
        visibility: repoUrl ? 'public' : 'private',
        githubUrl: repoUrl || null,
        demoUrl: null
      };

      try {
        if (isFirebaseConfigured() && currentUser) {
          const docId = await addProjectToFirestore(payload);
          showMsg(projectFeedback, `Published to Cloud Firestore (Document ID: ${docId}).`);
          projectForm.reset();
          return;
        }

        const token = currentUser ? await currentUser.getIdToken() : '';
        const res = await createProjectViaApi(payload, token);
        if (res.ok) {
          showMsg(projectFeedback, 'Project published via Flask API.');
          projectForm.reset();
        } else {
          showMsg(
            projectFeedback,
            res.data?.error || 'Sign in with Firebase or run Flask dev mode to publish.',
            true
          );
        }
      } catch (err) {
        showMsg(projectFeedback, err.message || 'Could not publish project.', true);
      }
    });
  }
});
