import { db } from "../db/index.js";
import { notification } from "../db/schema.js";
import { eq, desc, and } from "drizzle-orm";

// Bildirimleri getir
export const getNotifications = async (req, res) => {
    try {
        const userId = req.user.id; // Auth middleware'den gelen user ID

        const notifications = await db
            .select()
            .from(notification)
            .where(eq(notification.userId, userId))
            .orderBy(desc(notification.createdAt))
            .limit(50);

        res.json(notifications);
    } catch (error) {
        console.error("Bildirimleri getirme hatası:", error);
        res.status(500).json({ error: "Sunucu hatası" });
    }
};

// Bildirimi okundu olarak işaretle
export const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        await db
            .update(notification)
            .set({ isRead: true })
            .where(and(eq(notification.id, id), eq(notification.userId, userId)));

        res.json({ message: "Bildirim okundu olarak işaretlendi" });
    } catch (error) {
        console.error("Bildirim güncelleme hatası:", error);
        res.status(500).json({ error: "Sunucu hatası" });
    }
};

// Tüm bildirimleri okundu olarak işaretle
export const markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.id;

        await db
            .update(notification)
            .set({ isRead: true })
            .where(eq(notification.userId, userId));

        res.json({ message: "Tüm bildirimler okundu olarak işaretlendi" });
    } catch (error) {
        console.error("Bildirimleri güncelleme hatası:", error);
        res.status(500).json({ error: "Sunucu hatası" });
    }
};

// Dahili kullanım için bildirim oluşturma fonksiyonu (Export edilebilir)
export const createNotification = async (userId, type, title, message, relatedEntityId = null, relatedEntityType = null) => {
    try {
        await db.insert(notification).values({
            userId,
            type,
            title,
            message,
            relatedEntityId,
            relatedEntityType,
        });
        console.log(`Bildirim oluşturuldu: ${title} -> User: ${userId}`);
    } catch (error) {
        console.error("Bildirim oluşturma hatası:", error);
    }
};
