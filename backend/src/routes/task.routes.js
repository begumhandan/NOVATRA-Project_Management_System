import { Router } from 'express';
import multer from 'multer';
import { createTask, updateTaskStatus, getTasksByProject, getTasks } from '../controllers/task.controller.js';
import { uploadAttachment, getTaskAttachments } from '../controllers/attachment.controller.js';
import { validateRequest } from '../middleware/validation.middleware.js';
import { createTaskSchema } from '../middleware/schemas.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', validateRequest(createTaskSchema), createTask);
router.patch('/:id/status', updateTaskStatus);
router.get('/project/:projectId', getTasksByProject);

// Generic tasks fetch (optional, from kevser branch)
router.get('/', getTasks);

// Attachment Routes
router.post('/:taskId/attachments', upload.single('file'), uploadAttachment);
router.get('/:taskId/attachments', getTaskAttachments);

export default router;
