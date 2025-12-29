import { and, eq, sql } from 'drizzle-orm';
import { db, schema } from '../db/index.js';

const { activityLog } = schema;

export const createActivity = async (req, res) => {
  try {
    const { userId, entityType, entityId, action, changes, metadata } = req.body;

    if (!userId || !entityType || !entityId || !action) {
      return res
        .status(400)
        .json({ message: 'userId, entityType, entityId ve action zorunludur.' });
    }

    const [inserted] = await db
      .insert(activityLog)
      .values({
        userId,
        entityType,
        entityId,
        action,
        changes: changes ? JSON.stringify(changes) : null,
        metadata: metadata ? JSON.stringify(metadata) : null,
      })
      .returning();

    res.status(201).json(inserted);
  } catch (err) {
    console.error('createActivity error', err);
    res.status(500).json({ message: 'Aktivite kaydı oluşturulurken hata oluştu.' });
  }
};

export const listActivity = async (req, res) => {
  try {
    const { userId, projectId, entityType, action, limit = 50, offset = 0 } = req.query;

    const conditions = [];

    if (userId) conditions.push(eq(activityLog.userId, Number(userId)));
    if (projectId) conditions.push(eq(activityLog.projectId, Number(projectId)));
    if (entityType) conditions.push(eq(activityLog.entityType, entityType));
    if (action) conditions.push(eq(activityLog.action, action));

    const where = conditions.length ? and(...conditions) : undefined;

    const rows = await db
      .select()
      .from(activityLog)
      .where(where)
      .orderBy(sql`${activityLog.createdAt} DESC`)
      .limit(Number(limit))
      .offset(Number(offset));

    res.json(rows);
  } catch (err) {
    console.error('listActivity error', err);
    res.status(500).json({ message: 'Aktiviteler listelenirken hata oluştu.' });
  }
};
