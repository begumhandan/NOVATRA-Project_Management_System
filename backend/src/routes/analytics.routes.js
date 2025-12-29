import { Router } from 'express';
import { getBurndownChart, getVelocityChart, getTeamWorkload } from '../controllers/analytics.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticateToken);

// Sprint based
router.get('/burndown/:sprintId', getBurndownChart);

// Project based
router.get('/velocity/:projectId', getVelocityChart);
router.get('/workload/:projectId', getTeamWorkload);

export default router;
