const { db, schema } = require("../db");
const { and, eq, sql } = require("drizzle-orm");

const { notifications } = schema;

// GET /api/notifications?userId=1&unreadOnly=1
async function listNotifications(req, res) {
  try {
    const userId = Number(req.query.userId);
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
async function markRead(req, res) {
  try {
    const id = Number(req.params.id);

    const [updated] = await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(notifications.id, id))
      .returning();

    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Okundu işaretlenemedi" });
  }
}

// PATCH /api/notifications/read-all?userId=1
async function markAllRead(req, res) {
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

module.exports = { listNotifications, markRead, markAllRead };
