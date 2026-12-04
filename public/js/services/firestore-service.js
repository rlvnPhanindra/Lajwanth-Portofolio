/* ==========================================================================
   Cloud Firestore Web SDK Service (Modular v10 CDN)
   Only imports Firebase SDK when FIREBASE_CONFIG is populated by the owner.
   ========================================================================== */

import { FIREBASE_CONFIG, isFirebaseConfigured } from '../config/firebase-config.js';

let appInstance = null;
let dbInstance = null;

async function getFirestoreClient() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (dbInstance) {
    return dbInstance;
  }

  const [{ initializeApp, getApps }, { getFirestore }] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')
  ]);

  appInstance = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
  dbInstance = getFirestore(appInstance);
  return dbInstance;
}

export async function fetchProjectsFromFirestore() {
  try {
    const db = await getFirestoreClient();
    if (!db) return null;

    const { collection, getDocs, query, orderBy } = await import(
      'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'
    );
    const q = query(collection(db, 'projects'), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;

    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch {
    return null;
  }
}

export async function saveContactToFirestore(payload) {
  const db = await getFirestoreClient();
  if (!db) {
    return { ok: false, reason: 'firebase-not-configured' };
  }

  const { collection, addDoc, serverTimestamp } = await import(
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'
  );
  const docRef = await addDoc(collection(db, 'contact_messages'), {
    name: payload.name,
    email: payload.email,
    subject: payload.subject,
    message: payload.message,
    createdAt: serverTimestamp(),
    source: 'web-client'
  });
  return { ok: true, id: docRef.id };
}

export async function addProjectToFirestore(project) {
  const db = await getFirestoreClient();
  if (!db) {
    throw new Error('Firebase is not configured in public/js/config/firebase-config.js');
  }

  const { collection, addDoc, serverTimestamp } = await import(
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'
  );
  const ref = await addDoc(collection(db, 'projects'), {
    ...project,
    createdAt: serverTimestamp(),
    order: project.order || 99
  });
  return ref.id;
}
