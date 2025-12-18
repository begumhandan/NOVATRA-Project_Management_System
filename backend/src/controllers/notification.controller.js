import { db } from '../index.js';
import { notifications } from '../db/schema.js';
import { and, eq, sql } from 'drizzle-orm';

// GET /api/notifications?userId=1&unreadOnly=1
export async function listNotifications(req, res) {
  try {
    const userId = Number(req.query.userId);
    // TODO: Gerçek auth eklendiğinde userId'yi req.user.id'den almalıyız

    const unreadOnly = req.query.unreadOnly === "1";

    if (!userId) return res.status(400).json({ message: "userId zorunlu" });

    const where = unreadOnly
      ? and(eq(notifications.userId, userId), eq(notifications.isRead, false))
      : eq(notifications.userId, userId);

    const rows = await db
      .select()
      .from(notifications)
      .where(where)
      .orderBy(sql`${notifications.createdAt} DESC`)
      .limit(100);

    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Bildirimler alınamadı" });
  }
}

// PATCH /api/notifications/:id/read
export async function markRead(req, res) {
  try {
    const id = Number(req.params.id);

    const [result] = await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(notifications.id, id));

    // MySQL update sonucu meta verir, satırı dönmez.
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Bildirim bulunamadı" });
    }

    res.json({ id, isRead: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Okundu işaretlenemedi" });
  }
}

// PATCH /api/notifications/read-all?userId=1
export async function markAllRead(req, res) {
  try {
    const userId = Number(req.query.userId);
    if (!userId) return res.status(400).json({ message: "userId zorunlu" });

    await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));

    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Toplu okundu yapılamadı" });
  }
}

