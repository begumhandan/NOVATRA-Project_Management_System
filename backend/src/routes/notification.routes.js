import { Router } from 'express';
import {
  listNotifications,
  markRead,
  markAllRead,
} from '../controllers/notification.controller.js';

const router = Router();

// Routes
// Prefix (e.g. /api) should be handled in server.js, but here paths are relative to mount point.
// If mounted at /api, these will be /api/notifications, etc.
// Usually routes are cleaner if they don't repeat 'notifications' if mounted under /api/notifications.
// But based on existing code:
router.get("/notifications", listNotifications);
router.patch("/notifications/:id/read", markRead);
router.patch("/notifications/read-all", markAllRead);

export default router;
