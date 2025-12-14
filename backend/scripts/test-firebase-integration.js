
const BASE_URL = 'http://localhost:3001/api/auth';

async function testFirebaseIntegration() {
    console.log('🚀 Testing Firebase Backend Integration...');
    console.log('Target URL:', `${BASE_URL}/firebase`);

    // 1. Token Yok (Header eksik)
    console.log('\n1️⃣ Test: Request without Authorization Header');
    try {
        const res = await fetch(`${BASE_URL}/firebase`, { method: 'POST' });
        const data = await res.json();
        console.log(`Status: ${res.status}`);
        console.log(`Response:`, data);

        if (res.status === 401 && data.error === 'Yetkilendirme tokenı bulunamadı.') {
            console.log('✅ PASS: Correctly rejected missing token.');
        } else {
            console.log('❌ FAIL: Unexpected response.');
        }
    } catch (e) { console.error('Network Error:', e.message); }

    // 2. Yanlış Format
    console.log('\n2️⃣ Test: Request with Invalid ItHeader Format');
    try {
        const res = await fetch(`${BASE_URL}/firebase`, {
            method: 'POST',
            headers: { 'Authorization': 'Basic 123456' }
        });
        const data = await res.json();
        console.log(`Status: ${res.status}`);
        console.log(`Response:`, data);

        if (res.status === 401 && data.error === 'Yetkilendirme tokenı bulunamadı.') {
            console.log('✅ PASS: Correctly rejected invalid format.');
        } else {
            console.log('❌ FAIL: Unexpected response.');
        }
    } catch (e) { console.error('Network Error:', e.message); }

    // 3. Geçersiz Token (admin.verifyIdToken patlamalı)
    console.log('\n3️⃣ Test: Request with Invalid Firebase Token');
    try {
        const res = await fetch(`${BASE_URL}/firebase`, {
            method: 'POST',
            headers: { 'Authorization': 'Bearer iamnotarealtoken' }
        });
        const data = await res.json();
        console.log(`Status: ${res.status}`);
        console.log(`Response:`, data);

        if (res.status === 403 && data.error === 'Geçersiz veya süresi dolmuş token.') {
            console.log('✅ PASS: Correctly rejected invalid token signature.');
        } else {
            console.log('❌ FAIL: Unexpected response.');
        }
    } catch (e) { console.error('Network Error:', e.message); }
}

testFirebaseIntegration();
