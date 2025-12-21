import { db } from "../index.js";
import { chatRoom, message, user } from "../db/schema.js";
import { eq, desc, and } from "drizzle-orm";
import { firestore } from "../config/firebase.js";

// Sohbet odası oluştur (Projeye bağlı)
export const createRoom = async (req, res) => {
    try {
        const { projectId, name } = req.body;

        if (!projectId || !name) {
            return res.status(400).json({ error: "Proje ID ve oda adı gerekli" });
        }

        const [existingRoom] = await db
            .select()
            .from(chatRoom)
            .where(and(eq(chatRoom.projectId, projectId), eq(chatRoom.name, name)))
            .limit(1);

        if (existingRoom) {
            return res.status(200).json(existingRoom); // Zaten varsa döndür
        }

        const result = await db.insert(chatRoom).values({
            projectId,
            name,
        });

        const [newRoom] = await db
            .select()
            .from(chatRoom)
            .where(eq(chatRoom.id, result[0].insertId));

        res.status(201).json(newRoom);
    } catch (error) {
        console.error("Oda oluşturma hatası:", error);
        res.status(500).json({ error: "Sunucu hatası" });
    }
};

// Bir odanın mesajlarını getir (MySQL'den - Geçmiş)
export const getRoomMessages = async (req, res) => {
    try {
        const { roomId } = req.params;

        const messages = await db
            .select({
                id: message.id,
                content: message.content,
                createdAt: message.createdAt,
                user: {
                    id: user.id,
                    ad: user.ad,
                    soyad: user.soyad,
                    email: user.email,
                },
            })
            .from(message)
            .leftJoin(user, eq(message.userId, user.id))
            .where(eq(message.roomId, roomId))
            .orderBy(desc(message.createdAt))
            .limit(50); // Son 50 mesaj

        // Mesajları eski -> yeni sırala (frontend için)
        res.json(messages.reverse());
    } catch (error) {
        console.error("Mesaj getirme hatası:", error);
        res.status(500).json({ error: "Sunucu hatası" });
    }
};

// Mesaj gönder (MySQL + Firestore Sync)
export const sendMessage = async (req, res) => {
    try {
        const { roomId } = req.params;
        const { content } = req.body;
        // Security Fix: Get userId from authenticated user token, not body
        const userId = req.user ? req.user.id : null;

        if (!userId) {
            return res.status(401).json({ error: "Unauthorized. User ID missing." });
        }

        if (!content) {
            return res.status(400).json({ error: "Mesaj içeriği gerekli" });
        }

        // 1. MySQL'e kaydet
        const result = await db.insert(message).values({
            roomId: parseInt(roomId),
            userId: parseInt(userId),
            content,
        });

        const messageId = result[0].insertId;

        // Kullanıcı bilgisini çek (Firestore'a eklemek için)
        const [sender] = await db
            .select()
            .from(user)
            .where(eq(user.id, userId));

        const messageData = {
            id: messageId,
            roomId: parseInt(roomId),
            userId: parseInt(userId),
            user: {
                id: sender.id,
                ad: sender.ad,
                soyad: sender.soyad,
            },
            content,
            createdAt: new Date().toISOString(),
        };

        // 2. Firestore'a gönder (Real-time sync için)
        // chat/{roomId}/messages/{messageId}
        if (firestore) {
            await firestore
                .collection("chat")
                .doc(String(roomId))
                .collection("messages")
                .doc(String(messageId))
                .set(messageData);
        } else {
            console.warn("Firestore not initialized, skipping sync.");
        }

        res.status(201).json(messageData);
    } catch (error) {
        console.error("Mesaj gönderme hatası:", error);
        res.status(500).json({ error: "Sunucu hatası" });
    }
};
