import express from "express";
import { getNotifications, markAsRead, markAllAsRead } from "../controllers/notificationController.js";
import { authenticateToken } from "../middleware/auth.middleware.js"; // Varsayılan auth middleware

const router = express.Router();

// Tüm bildirim route'ları authentication gerektirir
router.use(authenticateToken);

router.get("/", getNotifications);
router.put("/:id/read", markAsRead);
router.put("/read-all", markAllAsRead);

export default router;
