import express from 'express';
import { filterTasks } from '../controllers/task.controller.js';

const router = express.Router();

router.get('/tasks', filterTasks);

export default router;
