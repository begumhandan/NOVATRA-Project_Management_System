import { db } from '../index.js';
import { comment, activityLog, user, task } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { createNotification } from '../services/notification.service.js';

export const addComment = async (req, res) => {
  try {
    const { taskId, userId, content } = req.body;

    if (!taskId || !userId || !content) {
      return res
        .status(400)
        .json({ message: 'taskId, userId ve content alanları zorunludur.' });
    }

    const [inserted] = await db
      .insert(comment)
      .values({
        taskId,
        userId,
        content,
      });

    await db.insert(activityLog).values({
      userId,
      entityType: 'task',
      entityId: taskId,
      action: 'commented',
      metadata: JSON.stringify({ commentId: inserted.insertId }),
    });

    // Notify Assignee
    const taskRow = await db
      .select({ assigneeId: task.assigneeId, title: task.title })
      .from(task)
      .where(eq(task.id, taskId))
      .then((r) => r[0]);

    if (taskRow?.assigneeId && taskRow.assigneeId !== userId) {
      await createNotification({
        userId: taskRow.assigneeId,
        type: 'comment_added',
        title: 'Görevine yeni yorum geldi',
        body: content,
        entityType: 'task',
        entityId: taskId,
        data: { taskId, commentBy: userId },
        push: true,
      });
    }

    // Return the inserted comment structure (needs refetch or constructing response)
    // The previous code tried .returning() which isn't supported in MySQL2 usually unless configured.
    // We already have values.
    res.status(201).json({ id: inserted.insertId, taskId, userId, content });
  } catch (err) {
    console.error('addComment error', err);
    res.status(500).json({ message: 'Yorum eklenirken hata oluştu.' });
  }
};

export const getTaskComments = async (req, res) => {
  try {
    const taskId = Number(req.params.taskId);

    const rows = await db
      .select({
        id: comment.id,
        taskId: comment.taskId,
        userId: comment.userId,
        content: comment.content,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
        userEmail: user.email,
        ad: user.ad,
        soyad: user.soyad,
      })
      .from(comment)
      .leftJoin(user, eq(comment.userId, user.id))
      .where(eq(comment.taskId, taskId))
      .orderBy(comment.createdAt);

    res.json(rows);
  } catch (err) {
    console.error('getTaskComments error', err);
    res.status(500).json({ message: 'Yorumlar listelenirken hata oluştu.' });
  }
};
