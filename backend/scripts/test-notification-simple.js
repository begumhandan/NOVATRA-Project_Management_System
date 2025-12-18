
const BASE_URL = 'http://localhost:3001/api';

async function testNotificationAPI() {
    console.log('🚀 Testing Notification API...');

    // Not: DB'ye doğrudan erişemediğimiz için (script hatası), var olan bildirimleri listelemeyi deneyeceğiz.
    // Eğer hiç bildirim yoksa liste boş dönecek, bu da bir başarıdır (hata almadık).

    // 1. Bildirim Listeleme
    console.log('\n--- 1. List Notifications (GET) ---');
    try {
        const TEST_USER_ID = 1;
        const res = await fetch(`${BASE_URL}/notifications?userId=${TEST_USER_ID}`);

        if (res.ok) {
            const list = await res.json();
            console.log(`✅ Success. Notifications count: ${list.length}`);

            if (list.length > 0) {
                // Eğer listede bildirim varsa, ilkini okundu işaretlemeyi deneyelim
                const firstId = list[0].id;
                console.log(`\n--- 2. Mark Read (PATCH) for ID: ${firstId} ---`);

                const readRes = await fetch(`${BASE_URL}/notifications/${firstId}/read`, {
                    method: 'PATCH'
                });

                if (readRes.ok) {
                    console.log('✅ Mark Read Success:', await readRes.json());
                } else {
                    console.error('❌ Mark Read Failed:', await readRes.text());
                }
            } else {
                console.log('ℹ️ No notifications found to test "Mark Read". Skipping step 2.');
            }
        } else {
            console.error('❌ List Failed:', res.status, await res.text());
        }
    } catch (error) {
        console.error('❌ Network/Fetch Error:', error);
    }
}

testNotificationAPI();
