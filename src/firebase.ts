import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  Firestore,
  getFirestore,
  initializeFirestore,
  doc,
  getDocFromServer,
  disableNetwork,
  enableNetwork,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

function initFirestoreDb(): Firestore {
  const settings = {
    experimentalAutoDetectLongPolling: true,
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

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let firestoreAvailable: boolean | null = null;
let connectionProbePromise: Promise<boolean> | null = null;

export function isFirestoreAvailable(): boolean {
  return firestoreAvailable !== false;
}

// Keep Firestore offline/online network state synced with browser connectivity
if (typeof window !== 'undefined') {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    firestoreAvailable = false;
    disableNetwork(db).catch(() => {});
  }
  window.addEventListener('online', () => {
    firestoreAvailable = null;
    connectionProbePromise = null;
    enableNetwork(db)
      .then(() => validateFirestoreConnection())
      .catch(() => {});
  });
  window.addEventListener('offline', () => {
    firestoreAvailable = false;
    connectionProbePromise = null;
    disableNetwork(db).catch(() => {});
  });
}

// Safely verify Firestore server connectivity before 10-second SDK timeout fires
export async function validateFirestoreConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    firestoreAvailable = false;
    return false;
  }

  if (firestoreAvailable !== null) {
    return firestoreAvailable;
  }

  if (connectionProbePromise) {
    return connectionProbePromise;
  }

  connectionProbePromise = (async () => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const testDoc = doc(db, 'system_settings', 'config');
      const result = await Promise.race([
        getDocFromServer(testDoc)
          .then(() => true)
          .catch((error: unknown) => {
            const msg = error instanceof Error ? error.message.toLowerCase() : '';
            if (msg.includes('offline') || msg.includes('unavailable')) {
              return false;
            }
            // Permission or missing-doc error still means the backend responded
            return !msg.includes('network') && !msg.includes('timed out');
          }),
        new Promise<boolean>((resolve) => {
          timeoutId = setTimeout(() => {
            resolve(false);
          }, 4500);
        }),
      ]);

      firestoreAvailable = result;
      if (!result) {
        // Cancel Firestore's 10-second retry timer cleanly when backend is unreachable
        await disableNetwork(db).catch(() => {});
      }
      return result;
    } catch {
      firestoreAvailable = false;
      await disableNetwork(db).catch(() => {});
      return false;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  })();

  return connectionProbePromise;
}

export default app;
