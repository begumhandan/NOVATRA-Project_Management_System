import { auth } from '../config/firebase.js';
import { db } from '../index.js';
import { user, role } from '../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * Firebase ID Token'ı doğrulayan ve kullanıcıyı request'e ekleyen middleware.
 * Eğer kullanıcı veritabanında yoksa opsiyonel olarak oluşturabilir (auto-registration).
 */
export const verifyFirebaseToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];

    // "Bearer <token>"
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Yetkilendirme tokenı bulunamadı.' });
    }

    const idToken = authHeader.split('Bearer ')[1];

    try {
        // 1. Firebase Token Doğrulama
        const decodedToken = await auth.verifyIdToken(idToken);
        const { uid, email, name, picture } = decodedToken;

        req.firebaseUser = decodedToken; // Firebase user bilgisini sakla

        // 2. Veritabanında kullanıcıyı bul veya oluştur (Sync)
        // Email üzerinden eşleştirme yapıyoruz.
        let [currentUser] = await db.select().from(user).where(eq(user.email, email));

        if (!currentUser) {
            // Kullanıcı yoksa oluştur (Auto-Registration)
            console.log(`User not found for email ${email}, creating new user from Firebase Auth...`);

            // Varsayılan rolü bul (Team Lead veya User)
            const [defaultRole] = await db.select().from(role).where(eq(role.name, 'Team Lead')); // Şimdilik Team Lead atıyoruz

            if (!defaultRole) {
                return res.status(500).json({ error: 'Varsayılan rol bulunamadı. Sistem yöneticisine başvurun.' });
            }

            const nameParts = (name || '').split(' ');
            const firstName = nameParts[0] || 'Unknown';
            const lastName = nameParts.slice(1).join(' ') || 'User';

            const [insertResult] = await db.insert(user).values({
                ad: firstName,
                soyad: lastName,
                email: email,
                passwordHash: 'FIREBASE_AUTH', // Şifre Firebase'de, buraya placeholder koyuyoruz
                roleId: defaultRole.id,
                isActive: true,
                createdAt: new Date(),
                lastLoginAt: new Date()
            });

            // Yeni oluşturulan kullanıcıyı seç
            [currentUser] = await db.select().from(user).where(eq(user.id, insertResult.insertId));
        }

        // 3. Kullanıcı rolünü al
        const [userRole] = await db.select().from(role).where(eq(role.id, currentUser.roleId));

        // 4. Request nesnesine user bilgisini ekle (Mevcut yapıya uygun formatta)
        req.user = {
            id: currentUser.id,
            email: currentUser.email,
            role: userRole ? userRole.name : null,
            firebaseUid: uid
        };

        next();

    } catch (error) {
        console.error('Firebase verify error:', error);
        return res.status(403).json({ error: 'Geçersiz veya süresi dolmuş token.' });
    }
};
