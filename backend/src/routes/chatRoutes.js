import express from "express";
import { createRoom, getRoomMessages, sendMessage } from "../controllers/chatController.js";

const router = express.Router();

// Oda işlemleri
router.post("/rooms", createRoom);

// Mesaj işlemleri
router.get("/rooms/:roomId/messages", getRoomMessages);
router.post("/rooms/:roomId/messages", sendMessage);

export default router;
