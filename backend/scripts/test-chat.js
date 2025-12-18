import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api/chat';

async function testChat() {
    try {
        console.log('--- Chat Test Başlıyor ---');

        // 1. Oda Oluştur
        console.log('\n1. Oda oluşturuluyor...');
        const createRoomRes = await fetch(`${BASE_URL}/rooms`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectId: 1, // Var olan bir proje ID (test için)
                name: `Test Room ${Date.now()}`
            })
        });
        const room = await createRoomRes.json();
        console.log('Oda Oluşturuldu:', room);

        if (!room.id) throw new Error('Oda ID alınamadı');

        // 2. Mesaj Gönder
        console.log('\n2. Mesaj gönderiliyor...');
        const sendMessageRes = await fetch(`${BASE_URL}/rooms/${room.id}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: 1, // Var olan bir kullanıcı ID (test için)
                content: 'Merhaba, bu bir test mesajıdır.'
            })
        });
        const message = await sendMessageRes.json();
        console.log('Mesaj Gönderildi:', message);

        // 3. Mesajları Getir
        console.log('\n3. Mesajlar getiriliyor...');
        const getMessagesRes = await fetch(`${BASE_URL}/rooms/${room.id}/messages`);
        const messages = await getMessagesRes.json();
        console.log('Mesajlar:', messages);

        console.log('\n--- Test Başarıyla Tamamlandı ---');
    } catch (error) {
        console.error('\n!!! TEST HATASI !!!', error);
    }
}

testChat();
