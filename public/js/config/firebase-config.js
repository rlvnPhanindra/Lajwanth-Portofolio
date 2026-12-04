/* ==========================================================================
   Firebase Web Client Configuration (Public Web SDK Keys Only)
   NOTE: Replace placeholders with your Firebase Project Web App config once created.
   NEVER put Firebase Admin SDK credentials or private keys in frontend files.
   ========================================================================== */

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyD_0ao1mavEVhIZRzYuteSun8kD3bhlb50',
  authDomain: 'lajwanthportofolio.firebaseapp.com',
  projectId: 'lajwanthportofolio',
  storageBucket: 'lajwanthportofolio.firebasestorage.app',
  messagingSenderId: '161603068208',
  appId: '1:161603068208:web:c0d1f18a872137cd7628f5'
};


export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
      !FIREBASE_CONFIG.apiKey.startsWith('YOUR_') &&
      FIREBASE_CONFIG.projectId &&
      !FIREBASE_CONFIG.projectId.startsWith('YOUR_')
  );
}
