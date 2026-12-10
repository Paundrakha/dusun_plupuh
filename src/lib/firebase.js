"use client";

// Firebase dimuat secara lazy (dynamic import) supaya pengunjung biasa tidak mengunduh
// seluruh SDK sebelum dibutuhkan. Bila variabel lingkungan belum diisi, situs tetap berjalan
// memakai data bawaan (src/data/*) dan halaman /admin menampilkan petunjuk.

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseTerkonfigurasi = Boolean(config.apiKey && config.projectId && config.appId);

let appPromise;
async function getApp() {
  if (!appPromise) {
    appPromise = import("firebase/app").then(({ getApps, initializeApp }) =>
      getApps().length ? getApps()[0] : initializeApp(config)
    );
  }
  return appPromise;
}

export async function getDb() {
  const [app, { getFirestore }] = await Promise.all([getApp(), import("firebase/firestore")]);
  return getFirestore(app);
}

export async function getAuthInstance() {
  const [app, { getAuth }] = await Promise.all([getApp(), import("firebase/auth")]);
  return getAuth(app);
}
