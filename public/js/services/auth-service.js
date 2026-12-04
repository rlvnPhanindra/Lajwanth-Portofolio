/* ==========================================================================
   Firebase Authentication Service (Admin Console)
   ========================================================================== */

import { FIREBASE_CONFIG, isFirebaseConfigured } from '../config/firebase-config.js';

let authInstance = null;

export async function getAuthClient() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (authInstance) {
    return authInstance;
  }

  const [{ initializeApp, getApps }, { getAuth }] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js')
  ]);

  const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
  authInstance = getAuth(app);
  return authInstance;
}

export async function signInAdmin(email, password) {
  const auth = await getAuthClient();
  if (!auth) {
    throw new Error('Firebase config is not yet set in public/js/config/firebase-config.js.');
  }
  const { signInWithEmailAndPassword } = await import(
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'
  );
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signOutAdmin() {
  const auth = await getAuthClient();
  if (!auth) return;
  const { signOut } = await import(
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'
  );
  return signOut(auth);
}

export async function observeAuthState(callback) {
  const auth = await getAuthClient();
  if (!auth) {
    callback(null, false);
    return;
  }
  const { onAuthStateChanged } = await import(
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'
  );
  onAuthStateChanged(auth, (user) => callback(user, true));
}
