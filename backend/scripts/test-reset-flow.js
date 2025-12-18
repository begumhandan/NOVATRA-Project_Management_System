
const BASE_URL = 'http://localhost:3001/api/auth';

async function testResetFlow() {
    console.log('🚀 Testing Full Password Reset Flow...');

    const uniqueId = Date.now();
    const email = `reset_test_${uniqueId}@example.com`;
    const oldPassword = 'OldPassword123';
    const newPassword = 'NewPassword456';
    let userId;

    // 1. Register User
    console.log(`\n1️⃣ Create User (${email})`);
    const reg = await fetch(`${BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ad: 'Reset', soyad: 'Test', email, password: oldPassword, roleName: 'Team Lead' })
    });
    if (!reg.ok) throw new Error('Register failed');
    console.log('✅ User created.');

    // 2. Request Forgot Password
    console.log(`\n2️⃣ Request Forgot Password`);
    const forgotRes = await fetch(`${BASE_URL}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
    });
    const forgotData = await forgotRes.json();

    if (!forgotData.token) {
        throw new Error('❌ Token not returned in response (Did you update the controller?)');
    }
    console.log(`✅ Forgot Password Requested.`);
    console.log(`   Token received: ${forgotData.token.substring(0, 20)}...`);

    // 3. Reset Password
    console.log(`\n3️⃣ Reset Password with user's token`);
    const resetRes = await fetch(`${BASE_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            token: forgotData.token,
            newPassword: newPassword
        })
    });

    if (resetRes.ok) {
        console.log('✅ Password Reset Success.');
    } else {
        console.error('❌ Reset Failed:', await resetRes.text());
        return;
    }

    // 4. Login with OLD Password (Should Fail)
    console.log(`\n4️⃣ Try Login with OLD Password (Expect Fail)`);
    const oldLogin = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: oldPassword })
    });
    if (oldLogin.status === 401) {
        console.log('✅ Old password rejected.');
    } else {
        console.error('❌ Unexpected: Old password still works?');
    }

    // 5. Login with NEW Password (Should Success)
    console.log(`\n5️⃣ Try Login with NEW Password (Expect Success)`);
    const newLogin = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: newPassword })
    });

    if (newLogin.ok) {
        console.log('✅ NEW PASSWORD LOGIN SUCCESSFUL!');
        console.log('🎉 Full Flow Verified.');
    } else {
        console.error('❌ New password login failed:', await newLogin.text());
    }
}

testResetFlow().catch(console.error);
