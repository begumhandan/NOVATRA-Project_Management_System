
const BASE_URL = 'http://localhost:3001/api';

async function testFeatures() {
    console.log('🚀 Testing New Features (Project Auth & Analytics)...');

    const uniqueId = Date.now();
    const email = `testuser_${uniqueId}@example.com`;
    const password = 'Password123!';
    let userId;
    let token;
    let teamId;
    let projectId;

    // 1. REGISTER
    console.log(`\n1️⃣ [Auth] Registering user...`);
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ad: 'Test',
            soyad: 'Lead',
            email,
            password,
            roleName: 'Team Lead'
        })
    });
    const regData = await regRes.json();
    if (!regRes.ok) {
        console.error('❌ Register Failed:', regData);
        return;
    }
    userId = regData.userId;
    console.log('✅ Registered User ID:', userId);

    // 2. LOGIN
    console.log(`\n2️⃣ [Auth] Logging in...`);
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    const loginData = await loginRes.json();
    if (!loginRes.ok) {
        console.error('❌ Login Failed:', loginData);
        return;
    }
    token = loginData.token;
    console.log('✅ Login Success');

    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };

    // 3. CREATE TEAM
    console.log(`\n3️⃣ [Team] Creating Team...`);
    const teamRes = await fetch(`${BASE_URL}/teams`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            name: `Test Team ${uniqueId}`,
            description: 'For automated testing',
            creatorId: userId
        })
    });
    const teamData = await teamRes.json();
    if (!teamRes.ok) {
        console.error('❌ Create Team Failed:', teamData);
        return;
    }
    teamId = teamData.teamId;
    console.log('✅ Created Team ID:', teamId);

    // 4. CREATE PROJECT
    console.log(`\n4️⃣ [Project] Creating Project...`);
    // Assuming createProject does NOT require auth as per my previous view of routes?
    // Wait, I ADDED auth to project routes!
    // So headers are needed.
    const projRes = await fetch(`${BASE_URL}/projects`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            name: `Project ${uniqueId}`,
            key: `PRJ${uniqueId}`.substring(0, 10),
            teamId: teamId,
            leadUserId: userId,
            description: 'Test Project',
            startDate: '2025-01-01',
            targetEndDate: '2025-02-01'
        })
    });
    const projData = await projRes.json();
    if (!projRes.ok) {
        console.error('❌ Create Project Failed:', projData);
        return;
    }
    projectId = projData.projectId;
    console.log('✅ Created Project ID:', projectId);

    // 5. GET PROJECTS (Verify Access)
    console.log(`\n5️⃣ [Project] Fetching Projects...`);
    const getRes = await fetch(`${BASE_URL}/projects`, {
        method: 'GET',
        headers
    });
    const projects = await getRes.json();
    if (!getRes.ok) {
        console.error('❌ Get Projects Failed:', projects);
    } else {
        const found = projects.find(p => p.id === projectId);
        if (found) console.log('✅ Project found in list');
        else console.error('❌ Project NOT found in list (Filter issue?)');
    }

    // 6. ANALYTICS
    console.log(`\n6️⃣ [Analytics] Testing Workload Endpoint...`);
    const analyRes = await fetch(`${BASE_URL}/analytics/workload/${projectId}`, {
        method: 'GET',
        headers
    });
    if (analyRes.ok) {
        const data = await analyRes.json();
        console.log('✅ Analytics/Workload response received:', data.length, 'items');
    } else {
        const err = await analyRes.text();
        console.error('❌ Analytics Failed:', analyRes.status, err);
    }

    // 7. DELETE PROJECT
    console.log(`\n7️⃣ [Project] Deleting Project...`);
    const delRes = await fetch(`${BASE_URL}/projects/${projectId}`, {
        method: 'DELETE',
        headers
    });
    if (delRes.ok) {
        console.log('✅ Project Deleted Successfully');
    } else {
        const err = await delRes.text();
        console.error('❌ Delete Failed:', delRes.status, err);
    }

    // 8. VERIFY DELETION
    const verifyRes = await fetch(`${BASE_URL}/projects/${projectId}`, {
        method: 'GET',
        headers
    });
    if (verifyRes.status === 404) {
        console.log('✅ Verified: Project is 404 Not Found');
    } else {
        console.error('❌ Project still exists or error:', verifyRes.status);
    }

    console.log('\n🏁 Test Complete.');
}

testFeatures();
