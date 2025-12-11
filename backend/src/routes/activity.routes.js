import express from 'express';
import {
  createActivity,
  listActivity,
} from '../controllers/activity.controller.js';

const router = express.Router();

router.post('/activity', createActivity);

router.get('/activity', listActivity);

export default router;
