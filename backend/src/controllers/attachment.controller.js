
import { db } from '../index.js';
import { attachment } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';

// Yerel yükleme için BASE URL (Sunucunun adresi)
// Not: Gerçek ortamda burası process.env.BASE_URL olmalı
const SERVER_URL = 'http://localhost:3001';

export const uploadAttachment = async (req, res) => {
    try {
        const taskId = parseInt(req.params.taskId);
        const { file } = req;
        const uploaderId = 1; // TODO: Get from auth middleware

        if (!file) {
            return res.status(400).json({ error: 'Dosya yüklenmedi.' });
        }

        // Yerel Dosya Yükleme için Multer 'diskStorage' kullanıyoruz, 
        // ancak router tarafında memoryStorage kaldıysa burada buffer'dan dosyaya yazmamız gerek.
        // Daha kolayı router'da diskStorage kullanmaktır ama burada manuel yazmak daha kontollü olabilir.

        // 1. Klasör oluştur (uploads/task_ID)
        const uploadDir = path.join('uploads', `task_${taskId}`);
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        // 2. Dosya adı oluştur
        const uniqueName = `${uuidv4()}_${file.originalname}`;
        const filePath = path.join(uploadDir, uniqueName);

        // 3. Dosyayı kaydet
        fs.writeFileSync(filePath, file.buffer);

        // 4. URL oluştur
        // URL formatı: http://localhost:3001/uploads/task_1/dosya_adi.png
        // Bunun çalışması için 'uploads' klasörünü static olarak serve etmeliyiz (server.js'de)
        const fileUrl = `${SERVER_URL}/uploads/task_${taskId}/${uniqueName}`;

        // 5. Veritabanına kaydet
        const [result] = await db.insert(attachment).values({
            taskId,
            uploaderId,
            fileName: file.originalname,
            fileUrl: fileUrl,
            fileType: file.mimetype,
            sizeBytes: file.size
        });

        res.status(201).json({
            message: 'Dosya başarıyla yüklendi (Yerel).',
            attachment: {
                id: result.insertId,
                fileName: file.originalname,
                fileUrl: fileUrl
            }
        });

    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ error: 'Dosya yüklenirken hata oluştu.' });
    }
};

export const getTaskAttachments = async (req, res) => {
    try {
        const taskId = parseInt(req.params.taskId);

        const attachments = await db.select().from(attachment).where(eq(attachment.taskId, taskId));

        res.json(attachments);
    } catch (error) {
        console.error('Get Attachments Error:', error);
        res.status(500).json({ error: 'Dosyalar getirilirken hata oluştu.' });
    }
};
