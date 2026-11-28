import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  Firestore,
  getFirestore,
  initializeFirestore,
  doc,
  getDoc,
  disableNetwork,
  enableNetwork,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

function initFirestoreDb(): Firestore {
  const settings = {
    experimentalForceLongPolling: true,
    ignoreUndefinedProperties: true,
  };
  try {
    return firebaseConfig.firestoreDatabaseId
      ? initializeFirestore(app, settings, firebaseConfig.firestoreDatabaseId)
      : initializeFirestore(app, settings);
  } catch {
    return firebaseConfig.firestoreDatabaseId
      ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
      : getFirestore(app);
  }
}

export const db: Firestore = initFirestoreDb();

// Keep Firestore offline/online network state synced with browser connectivity
if (typeof window !== 'undefined') {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    disableNetwork(db).catch(() => {});
  }
  window.addEventListener('online', () => {
    enableNetwork(db).catch(() => {});
  });
  window.addEventListener('offline', () => {
    disableNetwork(db).catch(() => {});
  });
}

// Safely check Firestore availability without triggering a forced server timeout error
export async function validateFirestoreConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  try {
    const testDoc = doc(db, 'system_settings', 'config');
    await Promise.race([
      getDoc(testDoc).catch(() => null),
      new Promise((resolve) => setTimeout(resolve, 4000)),
    ]);
    return true;
  } catch {
    return false;
  }
}

export default app;
