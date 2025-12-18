// src/services/fcm.service.js
import { admin } from '../config/firebase.js'; // Veya admin export'unu kontrol et

// config/firebase.js dosyasında 'auth' ve 'storage' export edilmiş, 'default' export firebaseApp.
// Admin instance'ına erişmek için default export'u kullanabiliriz.
import firebaseApp from '../config/firebase.js';
import pkg from 'firebase-admin';
// firebase-admin paketi default export yapmayabiliyor, destructing gerekebilir.
// Ancak bizim config dosyamız zaten init ediyor. 
// Bizim messaging servisine ihtiyacımız var.

// En temizi config dosyasında messaging'i de export etmek ama şimdilik app üzerinden alalım.
// firebaseApp bir admin app instance'ı.

export async function sendToTokens(tokens, payload) {
  if (!firebaseApp) return { skipped: true, reason: "Firebase App not initialized" };
  if (!tokens || tokens.length === 0) return { skipped: true, reason: "No tokens" };

  // Admin SDK v1 API uyumlu
  const message = {
    tokens,
    notification: {
      title: payload.title,
      body: payload.body || "",
    },
    data: payload.data ? payload.data : undefined, // string map olmalı
  };

  try {
    // messaging() servisini çağır
    return await firebaseApp.messaging().sendEachForMulticast(message);
  } catch (error) {
    console.error("FCM Send Error:", error);
    return { error };
  }
}

