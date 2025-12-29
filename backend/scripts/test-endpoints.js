// import fetch from 'node-fetch'; // Node 18+ has global fetch

const BASE_URL = 'http://localhost:3001/api';

async function runTests() {
    console.log('🚀 Starting Backend Tests...');

    try {
        // 1. Test Health/Root
        console.log('\n--- 1. Testing Root Endpoint ---');
        const rootRes = await fetch('http://localhost:3001/');
        const rootData = await rootRes.json();
        console.log('Status:', rootRes.status);
        console.log('Response:', rootData);

        // 1.5 Test Auth (Register & Login)
        console.log('\n--- 1.5 Testing Auth ---');

        // Register
        const email = `testuser${Date.now()}@example.com`;
        const registerRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ad: 'Test',
                soyad: 'User',
                email: email,
                password: 'password123',
                roleName: 'Team Lead'
            })
        });
        const registerData = await registerRes.json();
        console.log('Register Status:', registerRes.status);
        console.log('Register Response:', registerData);

        const userId = registerData.userId;

        // Login
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: email,
                password: 'password123'
            })
        });
        const loginData = await loginRes.json();
        console.log('Login Status:', loginRes.status);

        const token = loginData.token;
        if (token) console.log('✅ Login Successful, Token received');
        else console.error('❌ Login Failed');

        const authHeaders = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };

        // 2. Create Team
        console.log('\n--- 2. Testing Create Team ---');
        const teamRes = await fetch(`${BASE_URL}/teams`, {
            method: 'POST',
            headers: authHeaders, // Using Auth Header
            body: JSON.stringify({
                name: `Test Team ${Date.now()}`,
                description: 'Created by automated test',
                creatorId: userId || 1
            })
        });
        const teamData = await teamRes.json();
        console.log('Status:', teamRes.status);
        console.log('Response:', teamData);

        const teamId = teamData.teamId;
        if (!teamId) {
            console.error('❌ Failed to create team, skipping dependent tests.');
            return;
        }

        // 3. Create Project
        console.log('\n--- 3. Testing Create Project ---');
        const projectRes = await fetch(`${BASE_URL}/projects`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: `Test Project ${Date.now()}`,
                key: `TP${Math.floor(Math.random() * 1000)}`,
                teamId: teamId,
                leadUserId: 1, // Assuming user ID 1 exists
                description: 'Test Project Description',
                startDate: '2023-01-01',
                targetEndDate: '2023-12-31'
            })
        });
        const projectData = await projectRes.json();
        console.log('Status:', projectRes.status);
        console.log('Response:', projectData);

        const projectId = projectData.projectId;
        if (!projectId) {
            console.error('❌ Failed to create project, skipping dependent tests.');
            return;
        }

        // 4. Create Sprint
        console.log('\n--- 4. Testing Create Sprint ---');
        const sprintRes = await fetch(`${BASE_URL}/sprints`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectId: projectId,
                name: 'Sprint 1',
                goal: 'Complete MVP',
                startDate: '2023-01-01',
                endDate: '2023-01-14'
            })
        });
        const sprintData = await sprintRes.json();
        console.log('Status:', sprintRes.status);
        console.log('Response:', sprintData);


        // 5. Create Task
        console.log('\n--- 5. Testing Create Task ---');
        const taskRes = await fetch(`${BASE_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectId: projectId,
                title: 'Test Task 1',
                description: 'This is a test task',
                priority: 'High',
                assigneeId: 1,
                reporterId: 1,
                storyPoints: 5,
                sprintId: sprintData.sprintId
            })
        });
        const taskData = await taskRes.json();
        console.log('Status:', taskRes.status);
        console.log('Response:', taskData);

    } catch (error) {
        console.error('❌ Test failed with error:', error);
    }
}

runTests();
