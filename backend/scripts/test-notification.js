
// import fetch from 'node-fetch'; // Built-in in Node 18+
import { db } from '../src/index.js';
import { notifications } from '../src/db/schema.js';
import { eq } from 'drizzle-orm';

const BASE_URL = 'http://localhost:3001/api';

async function testNotificationSystem() {
    console.log('🚀 Testing Notification System (Full Integration)...');

    // 0. Temizlik (Varolan notifleri temizle - Test kullanıcısı için)
    // Gerçek veritabanı olduğu için bunu dikkatli yapıyoruz. ID 1 kulanıcısını kullanalım.
    const TEST_USER_ID = 1;

    try {
        console.log('\n--- 1. Manuel Bildirim Oluşturma (Service Level) ---');
        // Servisi doğrudan import edip çağırmak yerine, API üzerinden tetiklemeyi deneyebiliriz
        // ama notification oluşturma genellikle internal bir işlemdir. 
        // Ancak biz API'yi (okuma) test edeceğiz.
        // O yüzden önce DB'ye manuel bir veri ekleyelim.

        const [insertRes] = await db.insert(notifications).values({
            userId: TEST_USER_ID,
            title: 'Test Notification',
            body: 'This is a test notification body',
            type: 'general',
            isRead: false
        });

        const notifId = insertRes.insertId;
        console.log(`✅ Notification created in DB with ID: ${notifId}`);

        console.log('\n--- 2. Bildirim Listeleme (GET /api/notifications) ---');
        const listRes = await fetch(`${BASE_URL}/notifications?userId=${TEST_USER_ID}&unreadOnly=1`);

        if (listRes.ok) {
            const list = await listRes.json();
            console.log(`✅ Fetch Success. Count: ${list.length}`);
            const found = list.find(n => n.id === notifId);
            if (found) {
                console.log('   ✅ Created notification found in response.');
            } else {
                console.error('   ❌ Created notification NOT found in response!');
            }
        } else {
            console.error('❌ List Failed:', await listRes.text());
        }

        console.log('\n--- 3. Bildirimi Okundu İşaretleme (PATCH /api/notifications/:id/read) ---');
        const readRes = await fetch(`${BASE_URL}/notifications/${notifId}/read`, {
            method: 'PATCH'
        });

        if (readRes.ok) {
            const readData = await readRes.json();
            console.log('✅ Mark Read Success:', readData);

            // DB'den kontrol et
            const [check] = await db.select().from(notifications).where(eq(notifications.id, notifId));
            if (check && check.isRead) {
                console.log('   ✅ DB Check: Notification is marked as read.');
            } else {
                console.error('   ❌ DB Check: Notification is still unread!');
            }
        } else {
            console.error('❌ Mark Read Failed:', await readRes.text());
        }

        console.log('\n--- 4. FCM Test ---');
        // FCM'i test etmek için `notification.service.js`'i kullanmamız lazım.
        // Ancak token olmadığı için "No tokens" dönmesi beklenir veya log basar.
        // Bu adımı servis import ederek simüle edelim.

        // Dinamik import
        const { createNotification } = await import('../src/services/notification.service.js');

        console.log('   Calling createNotification service...');
        const serviceResult = await createNotification({
            userId: TEST_USER_ID,
            title: 'FCM Test Note',
            body: 'Testing push mechanism',
            push: true // Push aktif
        });

        console.log('✅ Service executed successfully.');
        console.log('   Result:', serviceResult);
        console.log('   (Check console logs for "FCM Send Error" or "No tokens" which is expected if no device token exists)');

    } catch (err) {
        console.error('❌ Test Error:', err);
    }

    process.exit(0);
}

testNotificationSystem();
