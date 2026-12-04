/* ==========================================================================
   Flask Backend API Client
   Gracefully handles running behind Flask (/api/*) vs pure static hosting.
   ========================================================================== */

async function safeJsonFetch(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
    const data = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchProjectsFromApi() {
  const res = await safeJsonFetch('./api/projects');
  if (res.ok && res.data && Array.isArray(res.data.projects)) {
    return { projects: res.data.projects, source: res.data.source || 'flask-api' };
  }
  return null;
}

export async function submitContactToApi(payload) {
  return safeJsonFetch('./api/contact', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function createProjectViaApi(payload, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return safeJsonFetch('./api/projects', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
}
