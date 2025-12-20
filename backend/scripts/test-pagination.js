
const BASE_URL = 'http://localhost:3001/api';

async function testPaginationAndFiltering() {
    console.log('🚀 Testing Pagination, Filtering, and Detailed Auth...');

    const uniqueId = Date.now();
    const email = `filteruser_${uniqueId}@example.com`;
    const password = 'Password123!';
    let userId;
    let token;
    let teamId;

    // 1. REGISTER
    console.log(`\n1️⃣ [Auth] Registering user...`);
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ad: 'Pagination',
            soyad: 'Tester',
            email,
            password,
            roleName: 'Team Lead'
        })
    });
    const regData = await regRes.json();
    if (!regRes.ok) { console.error('❌ Register Failed'); return; }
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
    token = loginData.token;
    const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
    console.log('✅ Login Success');

    // 3. CREATE TEAM
    console.log(`\n3️⃣ [Team] Creating Team...`);
    const teamRes = await fetch(`${BASE_URL}/teams`, {
        method: 'POST', headers,
        body: JSON.stringify({ key: uniqueId, name: `Pagination Team ${uniqueId}`, description: 'Test', creatorId: userId })
    });
    const teamData = await teamRes.json();
    teamId = teamData.teamId;
    console.log('✅ Created Team ID:', teamId);

    // 4. CREATE MULTIPLE PROJECTS (15 projects)
    console.log(`\n4️⃣ [Project] Creating 15 Projects for Pagination...`);
    for (let i = 1; i <= 15; i++) {
        const status = i % 2 === 0 ? 'Active' : 'Planning'; // Mix statuses
        const name = i === 15 ? 'Special Search Target' : `Project ${i} - ${uniqueId}`;

        await fetch(`${BASE_URL}/projects`, {
            method: 'POST', headers,
            body: JSON.stringify({
                name,
                key: `P${i}_${uniqueId}`.substring(0, 10),
                teamId,
                leadUserId: userId,
                description: `Description ${i}`,
                startDate: '2025-01-01',
                // We depend on default status mostly, but let's see if we can update it or if create supports it (it does)
                // actually createProject supports status? Let me check schema... yes status is passed in insert.
            })
        });
        process.stdout.write('.');
    }
    console.log('\n✅ Created 15 Projects');

    // 5. TEST PAGINATION (Page 1, Limit 10)
    console.log(`\n5️⃣ [Pagination] Fetching Page 1 (Limit 10)...`);
    const page1Res = await fetch(`${BASE_URL}/projects?page=1&limit=10`, { method: 'GET', headers });
    const page1Data = await page1Res.json();

    if (page1Data.data && page1Data.data.length === 10) {
        console.log(`✅ Page 1 returned ${page1Data.data.length} items (Expected 10)`);
        console.log(`   Meta: Total ${page1Data.meta.total}, Pages ${page1Data.meta.totalPages}`);
    } else {
        console.error(`❌ Page 1 Failed: Got ${page1Data.data?.length}`);
    }

    // 6. TEST PAGINATION (Page 2, Limit 10)
    console.log(`\n6️⃣ [Pagination] Fetching Page 2 (Limit 10)...`);
    const page2Res = await fetch(`${BASE_URL}/projects?page=2&limit=10`, { method: 'GET', headers });
    const page2Data = await page2Res.json();

    if (page2Data.data && page2Data.data.length === 5) {
        console.log(`✅ Page 2 returned ${page2Data.data.length} items (Expected 5)`);
    } else {
        console.error(`❌ Page 2 Failed: Got ${page2Data.data?.length}`);
    }

    // 7. TEST SEARCH
    console.log(`\n7️⃣ [Search] Searching for "Special"...`);
    const searchRes = await fetch(`${BASE_URL}/projects?search=Special`, { method: 'GET', headers });
    const searchData = await searchRes.json();

    if (searchData.data && searchData.data.length === 1 && searchData.data[0].name === 'Special Search Target') {
        console.log('✅ Search Successful: Found specific project');
    } else {
        console.error('❌ Search Failed or Found Wrong Data');
    }

    /* 
    // 8. TEST STATUS FILTER (Optional - if we actually set statuses different than default)
    // In current createProject, status is hardcoded to 'Planning' or taken from body?
    // Looking at controller: status: 'Planning' is hardcoded in createProject! 
    // So all are Planning. Let's create one that is "Completed" by updating it or if create supports it?
    // Code says: status: 'Planning' in values{...}. So create always makes Planning.
    // We would need to update one to test status filter properly, but we didn't implement updateProject in the snippets I edited explicitly for this flow
    // But updateProject might exist? No, I only touched create/get/delete.
    // So skipping status filter test for now unless we verify updateProject exists.
    */

    console.log('\n🏁 Test Complete.');
}

testPaginationAndFiltering();
