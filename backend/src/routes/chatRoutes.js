import express from "express";
import { createRoom, getRoomMessages, sendMessage } from "../controllers/chatController.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticateToken); // Protect all chat routes

// Oda işlemleri
router.post("/rooms", createRoom);

// Mesaj işlemleri
router.get("/rooms/:roomId/messages", getRoomMessages);
router.post("/rooms/:roomId/messages", sendMessage);

export default router;
