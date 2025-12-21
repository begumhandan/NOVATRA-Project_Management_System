import { Router } from 'express';
import multer from 'multer';
import { createTask, updateTaskStatus, getTasksByProject, getTasks } from '../controllers/task.controller.js';
import { uploadAttachment, getTaskAttachments } from '../controllers/attachment.controller.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', createTask);
router.patch('/:id/status', updateTaskStatus);
router.get('/project/:projectId', getTasksByProject);

// Generic tasks fetch (optional, from kevser branch)
router.get('/', getTasks);

// Attachment Routes
router.post('/:taskId/attachments', upload.single('file'), uploadAttachment);
router.get('/:taskId/attachments', getTaskAttachments);

export default router;
