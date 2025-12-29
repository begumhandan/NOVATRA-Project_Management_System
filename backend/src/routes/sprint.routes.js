import { Router } from 'express';
import { createSprint, getSprintsByProject, assignTaskToSprint, startSprint, completeSprint } from '../controllers/sprint.controller.js';

const router = Router();

router.post('/', createSprint);
router.get('/project/:projectId', getSprintsByProject);
router.post('/:sprintId/tasks', assignTaskToSprint);
router.patch('/:id/start', startSprint);
router.patch('/:id/complete', completeSprint);

export default router;
