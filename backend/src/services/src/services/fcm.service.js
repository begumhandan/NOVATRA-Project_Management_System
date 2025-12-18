// src/services/fcm.service.js
let admin = null;

function initFCM() {
  if (admin) return admin;

  // SERVICE ACCOUNT JSON'u env ile vereceğiz (önerilen)
  // FIREBASE_SERVICE_ACCOUNT='{"type":"service_account",...}'
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;

  const serviceAccount = JSON.parse(raw);

  admin = require("firebase-admin");
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }
  return admin;
}

async function sendToTokens(tokens, payload) {
  const a = initFCM();
  if (!a) return { skipped: true, reason: "FCM not configured" };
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

  return a.messaging().sendEachForMulticast(message);
}

module.exports = { sendToTokens };
