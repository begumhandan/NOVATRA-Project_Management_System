
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3001/api';

async function testAttachmentFlow() {
    console.log('🚀 Testing Attachment Flow...');
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const testFilePath = path.join(__dirname, 'test-file.txt');
    fs.writeFileSync(testFilePath, 'This is a test file content for attachment upload.');

    try {
        let taskId = 1;

        console.log(`\n1️⃣ Testing Upload to Task ${taskId}...`);

        const formData = new FormData();
        formData.append('file', fs.createReadStream(testFilePath));

        const uploadRes = await fetch(`${BASE_URL}/tasks/${taskId}/attachments`, {
            method: 'POST',
            body: formData,
        });

        if (uploadRes.ok) {
            const data = await uploadRes.json();
            console.log('✅ Upload SUCCESS:', data);
        } else {
            console.error('❌ Upload FAILED:', uploadRes.status, await uploadRes.text());
        }

        console.log(`\n2️⃣ Testing List Attachments for Task ${taskId}...`);
        const listRes = await fetch(`${BASE_URL}/tasks/${taskId}/attachments`);

        if (listRes.ok) {
            const listData = await listRes.json();
            console.log('✅ List SUCCESS:', listData);
        } else {
            console.error('❌ List FAILED:', listRes.status, await listRes.text());
        }

    } catch (err) {
        console.error('❌ Test Error:', err);
    } finally {
        if (fs.existsSync(testFilePath)) fs.unlinkSync(testFilePath);
    }
}

testAttachmentFlow();
