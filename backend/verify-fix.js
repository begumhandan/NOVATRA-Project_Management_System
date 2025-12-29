
const BASE_URL = 'http://localhost:3001/api';

async function testTaskFetch() {
    console.log('🚀 Testing Task Fetch Fix...');
    try {
        // 1. Login/Register
        let token;
        const email = `fixverify${Date.now()}@example.com`;

        let loginRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ad: 'Fix', soyad: 'Verify', email, password: 'password123', roleName: 'Team Lead' })
        });

        if (loginRes.ok) {
            const login = await fetch(`${BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password: 'password123' })
            });
            const data = await login.json();
            token = data.token;
        } else {
            console.error('Register failed');
            return;
        }

        // 2. Create Project
        const projRes = await fetch(`${BASE_URL}/projects`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Task Verify Project', key: 'FIX' + Math.floor(Math.random() * 100), description: 'Desc' })
        });
        const projData = await projRes.json();
        const projectId = projData.id;
        console.log('Project Created:', projectId);

        // 3. Fetch Tasks
        console.log(`Fetching tasks for project ${projectId}...`);
        const taskRes = await fetch(`${BASE_URL}/tasks/project/${projectId}?limit=100`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (taskRes.status === 200) {
            const tasks = await taskRes.json();
            console.log('✅ Fetch Tasks Success! Status 200.');
            console.log('Tasks found:', tasks.data ? tasks.data.length : 'Structure mismatch?');
        } else {
            console.error('❌ Fetch Tasks Failed:', taskRes.status, await taskRes.text());
        }

    } catch (e) {
        console.error('Error:', e);
    }
}

testTaskFetch();
