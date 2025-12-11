import express from 'express';
import {
  getProjectReport,
  getProjectTimeline,
} from '../controllers/project.controller.js';

const router = express.Router();

router.get('/projects/:projectId/report', getProjectReport);

router.get('/projects/:projectId/timeline', getProjectTimeline);

export default router;
