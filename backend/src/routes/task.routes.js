import express from 'express';
import { filterTasks, createTask, getTasks } from '../controllers/task.controller.js';

const router = express.Router();

router.post('/tasks', createTask);
router.get('/tasks', getTasks);
router.get('/tasks/filter', filterTasks);

export default router;
