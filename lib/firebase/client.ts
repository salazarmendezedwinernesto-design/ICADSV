// Conexion con Firebase (proyecto icad-sv). Los modulos se cargan bajo demanda
// para que el resto de la pagina no pese mas de lo necesario.
// Esta configuracion es publica por diseno: la seguridad la dan las reglas
// de Firestore (archivo firestore.rules), no el ocultar estas claves.

const firebaseConfig = {
  apiKey: "AIzaSyDNRFevQWT4N9p2_HpQzBR-mU30_FHRlhY",
  authDomain: "icad-sv.firebaseapp.com",
  projectId: "icad-sv",
  storageBucket: "icad-sv.firebasestorage.app",
  messagingSenderId: "362739919301",
  appId: "1:362739919301:web:871eb09282ab6b0c0083ac",
};

let appPromise: Promise<import("firebase/app").FirebaseApp> | null = null;

async function getFirebaseApp() {
  if (!appPromise) {
    appPromise = import("firebase/app").then(
      ({ getApps, getApp, initializeApp }) =>
        getApps().length ? getApp() : initializeApp(firebaseConfig),
    );
  }
  return appPromise;
}

export async function getDb() {
  const [app, { getFirestore }] = await Promise.all([
    getFirebaseApp(),
    import("firebase/firestore"),
  ]);
  return getFirestore(app);
}

export async function getAuthClient() {
  const [app, { getAuth }] = await Promise.all([
    getFirebaseApp(),
    import("firebase/auth"),
  ]);
  return getAuth(app);
}
export async function getStorageClient() {
  const [app, { getStorage }] = await Promise.all([
    getFirebaseApp(),
    import("firebase/storage"),
  ]);
  return getStorage(app);
}
