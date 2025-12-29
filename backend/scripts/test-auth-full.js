
const BASE_URL = 'http://localhost:3001/api/auth';

async function testAuth() {
    console.log('🚀 Testing Auth Flow (Register -> Login -> Me)...');

    const uniqueId = Date.now();
    const email = `user_${uniqueId}@example.com`;
    const password = 'Password123!';
    let userId;
    let token;

    // 1. REGISTER
    console.log(`\n1️⃣ Test: Register (${email})`);
    try {
        const regRes = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ad: 'Test',
                soyad: 'User',
                email,
                password,
                roleName: 'Team Lead'
            })
        });

        let regData;
        try { regData = await regRes.json(); } catch (e) { regData = await regRes.text(); }

        if (regRes.ok) {
            console.log('✅ Register SUCCESS:', regData);
            userId = regData.userId;
        } else {
            console.error('❌ Register FAILED:', regRes.status, regData);
            return;
        }
    } catch (err) {
        console.error('❌ Register Network Error:', err.message);
        return;
    }

    // 2. LOGIN
    console.log(`\n2️⃣ Test: Login`);
    try {
        const loginRes = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                password
            })
        });

        let loginData;
        try { loginData = await loginRes.json(); } catch (e) { loginData = await loginRes.text(); }

        if (loginRes.ok) {
            console.log('✅ Login SUCCESS. Token received.');
            token = loginData.token;
        } else {
            console.error('❌ Login FAILED:', loginRes.status, loginData);
            return;
        }
    } catch (err) {
        console.error('❌ Login Network Error:', err.message);
        return;
    }

    // 3. ME (Profile)
    console.log(`\n3️⃣ Test: Get Profile (/me)`);
    try {
        const meRes = await fetch(`${BASE_URL}/me`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        let meData;
        try { meData = await meRes.json(); } catch (e) { meData = await meRes.text(); }

        if (meRes.ok) {
            console.log('✅ Profile SUCCESS:', meData);
            if (meData.email === email) {
                console.log('✅ Data Integrity Checked: Emails match.');
            } else {
                console.error('⚠️ Data Mismatch: Expected email', email, 'got', meData.email);
            }
        } else {
            console.error('❌ Profile FAILED:', meRes.status, meData);
        }
    } catch (err) {
        console.error('❌ Profile Network Error:', err.message);
    }
}

testAuth();
