
const BASE_URL = 'http://localhost:3001/api/auth';

async function testAuthValidation() {
    console.log('🚀 Testing Auth Validation & Forgot Password...');

    const uniqueId = Date.now();
    const validEmail = `user_${uniqueId}@example.com`;
    const password = 'Password123!';
    let token;

    // 1. Valid Register
    console.log(`\n1️⃣ Test: Register (${validEmail})`);
    try {
        const regRes = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ad: 'Test',
                soyad: 'User',
                email: validEmail,
                password,
                roleName: 'Team Lead'
            })
        });

        if (regRes.ok) {
            console.log('✅ Register SUCCESS');
        } else {
            console.error('❌ Register FAILED:', regRes.status, await regRes.text());
        }
    } catch (err) {
        console.error('❌ Register Network Error:', err.message);
    }

    // 2. Login with valid credentials
    console.log(`\n2️⃣ Test: Login with Valid Credentials`);
    try {
        const loginRes = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: validEmail,
                password
            })
        });

        if (loginRes.ok) {
            const data = await loginRes.json();
            console.log('✅ Login SUCCESS', data);
            token = data.token;
        } else {
            console.error('❌ Login FAILED:', loginRes.status, await loginRes.text());
        }
    } catch (err) {
        console.error('❌ Login Network Error:', err.message);
    }

    // 3. Login with invalid password
    console.log(`\n3️⃣ Test: Login with Invalid Password`);
    try {
        const loginRes = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: validEmail,
                password: 'WrongPassword123'
            })
        });

        if (loginRes.status === 401 || loginRes.status === 400) {
            console.log('✅ Login Failed as Expected (Invalid Password)');
        } else {
            console.error('❌ Unexpected Status for Invalid Password:', loginRes.status);
        }
    } catch (err) {
        console.error('❌ Login Network Error:', err.message);
    }

    // 4. Register with existing email
    console.log(`\n4️⃣ Test: Register with Existing Email`);
    try {
        const regRes = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ad: 'Test',
                soyad: 'User',
                email: validEmail,
                password,
                roleName: 'Team Lead'
            })
        });

        if (regRes.status !== 200 && regRes.status !== 201) {
            console.log('✅ Register Failed as Expected (Duplicate Email):', regRes.status);
        } else {
            console.error('❌ Unexpected Success for Duplicate Register:', regRes.status);
        }
    } catch (err) {
        console.error('❌ Register Network Error:', err.message);
    }

    // 5. Test Forgot Password (if endpoint exists)
    // Checking if /forgot-password or similar exists is tricky without documentation, but let's try common ones.
    console.log(`\n5️⃣ Test: Forgot Password (${validEmail})`);
    try {
        const fpsEndpoints = ['/forgot-password', '/reset-password-request', '/password/forgot'];
        let foundEndpoint = false;

        for (const ep of fpsEndpoints) {
            const fpRes = await fetch(`${BASE_URL}${ep}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: validEmail })
            });

            if (fpRes.status !== 404) {
                console.log(`✅ Endpoint Found: ${ep} - Status: ${fpRes.status}`);
                console.log('Response:', await fpRes.text());
                foundEndpoint = true;
                break;
            }
        }

        if (!foundEndpoint) {
            console.log('⚠️ No standard forgot-password endpoint found (tried common paths). Checking codebase might be needed.');
        }

    } catch (err) {
        console.error('❌ Forgot Password Network Error:', err.message);
    }

}

testAuthValidation();
