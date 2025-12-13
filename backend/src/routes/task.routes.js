import { Router } from 'express';
import { createTask, updateTaskStatus, getTasksByProject } from '../controllers/task.controller.js';

const router = Router();

router.post('/', createTask);
router.patch('/:id/status', updateTaskStatus);
router.get('/project/:projectId', getTasksByProject);

export default router;
