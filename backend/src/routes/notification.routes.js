import { Router } from 'express';
import {
  listNotifications,
  markRead,
  markAllRead,
} from '../controllers/notification.controller.js';

const router = Router();

router.get('/notifications', listNotifications);
router.patch('/notifications/:id/read', markRead);
router.patch('/notifications/read-all', markAllRead);

export default router;
