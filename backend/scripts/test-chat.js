
import { db } from '../src/index.js';
import { user } from '../src/db/schema.js';

const BASE_URL = 'http://localhost:3001/api/chat';

async function testChatSystem() {
    console.log('💬 Testing Chat System...');

    // Test için bir kullanıcı al/oluştur
    let userId = 1;
    // (Optional: Gerçek bir kullanıcı var mı kontrol et)

    // 1. Oda Oluştur
    console.log('\n--- 1. Create Room ---');
    const roomPayload = {
        projectId: 1, // Var olan bir proje ID (Yoksa FK hatası verebilir, 1 varsayıyoruz veya mockluyoruz)
        name: `Test Room ${Date.now()}`
    };

    let roomId;

    const createRes = await fetch(`${BASE_URL}/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roomPayload)
    });

    if (createRes.ok) {
        const room = await createRes.json();
        roomId = room.id;
        console.log(`✅ Room Created/Found: "${room.name}" (ID: ${roomId})`);
    } else {
        console.error('❌ Room Creation Failed:', await createRes.text());
        // Proje ID 1 yoksa hata verebilir. Test amaçlı ilerleyemeyiz.
        // Hata durumunda çıkış yapmıyoruz, analiz için devam.
        if (createRes.status === 500) {
            console.log('⚠️ (If fails due to FK constraint, ensure Project ID 1 exists)');
            return;
        }
    }

    if (roomId) {
        // 2. Mesaj Gönder
        console.log(`\n--- 2. Send Message to Room ${roomId} ---`);
        const msgPayload = {
            userId: userId,
            content: 'Hello World from Test Script! 🚀'
        };

        const sendRes = await fetch(`${BASE_URL}/rooms/${roomId}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(msgPayload)
        });

        if (sendRes.ok) {
            const msg = await sendRes.json();
            console.log(`✅ Message Sent. ID: ${msg.id}`);
            console.log(`   Content: "${msg.content}"`);
            console.log('   (Firestore Sync check: Check console logs of the running backend server)');
        } else {
            console.error('❌ Send Message Failed:', await sendRes.text());
        }

        // 3. Mesajları Getir
        console.log(`\n--- 3. Get Messages from Room ${roomId} ---`);
        const getRes = await fetch(`${BASE_URL}/rooms/${roomId}/messages`);

        if (getRes.ok) {
            const messages = await getRes.json();
            console.log(`✅ Messages Fetched. Count: ${messages.length}`);
            if (messages.length > 0) {
                console.log(`   Last Message: "${messages[messages.length - 1].content}"`);
            }
        } else {
            console.error('❌ Get Messages Failed:', await getRes.text());
        }
    }

    console.log('\n✅ Chat Test Completed.');
    process.exit(0);
}

testChatSystem();
