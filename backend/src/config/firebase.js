
import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

// Servis hesabı bilgilerini environment variables'dan al veya
// doğrudan json dosyası yolunu ver.
// Şimdilik process.env üzerinden okuyacak şekilde yapılandırıyoruz.
// Kullanıcı serviceAccountKey.json dosyasını indirmeli ve environment'a eklemelidir.

let firebaseApp;

try {
    if (!admin.apps.length) {
        // Eğer FIREBASE_SERVICE_ACCOUNT environment variable'ı varsa onu kullan
        if (process.env.FIREBASE_SERVICE_ACCOUNT) {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
            firebaseApp = admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                storageBucket: process.env.FIREBASE_STORAGE_BUCKET
            });
            console.log('Firebase Admin initialized with env variable');
        } else {
            // Yoksa default application (Cloud sunucular için) veya boş init
            // Not: Localde çalışırken serviceAccountKey.json dosyasına ihtiyaç duyar.
            // Placeholder olarak init ediyoruz.

            firebaseApp = admin.initializeApp({
                storageBucket: process.env.FIREBASE_STORAGE_BUCKET
            });
            console.log('Firebase Admin initialized with default credentials');
        }
    } else {
        firebaseApp = admin.app();
    }
} catch (error) {
    console.error('Firebase initialization error:', error);
}

export let auth;
export let storage;
export let firestore;

try {
    auth = admin.auth();
    storage = admin.storage();
    firestore = admin.firestore();
} catch (e) {
    console.error('Firebase services failed to initialize (likely no app init):', e.message);
}

export default firebaseApp;
