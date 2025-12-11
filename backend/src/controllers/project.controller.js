import { eq, sql } from 'drizzle-orm';
import { db, schema } from '../db/client.js';

const { task } = schema;

export const getProjectReport = async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);

    const [row] = await db
      .select({
        total: sql`COUNT(*)`.mapWith(Number),
        done: sql`SUM(CASE WHEN ${task.status} = 'Done' THEN 1 ELSE 0 END)`.mapWith(
          Number
        ),
        inProgress: sql`SUM(CASE WHEN ${task.status} = 'In Progress' THEN 1 ELSE 0 END)`.mapWith(
          Number
        ),
        todo: sql`SUM(CASE WHEN ${task.status} = 'To Do' THEN 1 ELSE 0 END)`.mapWith(
          Number
        ),
        backlog: sql`SUM(CASE WHEN ${task.status} = 'Backlog' THEN 1 ELSE 0 END)`.mapWith(
          Number
        ),
        blocked: sql`SUM(CASE WHEN ${task.status} = 'Blocked' THEN 1 ELSE 0 END)`.mapWith(
          Number
        ),
        inReview: sql`SUM(CASE WHEN ${task.status} = 'In Review' THEN 1 ELSE 0 END)`.mapWith(
          Number
        ),
      })
      .from(task)
      .where(eq(task.projectId, projectId));

    const total = row.total || 0;
    const done = row.done || 0;
    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

    res.json({
      projectId,
      totalTasks: total,
      doneTasks: done,
      completionRate,
      breakdown: {
        backlog: row.backlog || 0,
        todo: row.todo || 0,
        inProgress: row.inProgress || 0,
        inReview: row.inReview || 0,
        done: row.done || 0,
        blocked: row.blocked || 0,
      },
    });
  } catch (err) {
    console.error('getProjectReport error', err);
    res.status(500).json({ message: 'Proje raporu oluşturulurken hata oluştu.' });
  }
};

export const getProjectTimeline = async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);

    const rows = await db
      .select({
        id: task.id,
        title: task.title,
        status: task.status,
        start: task.startedAt,
        end: task.dueDate,
        completedAt: task.completedAt,
      })
      .from(task)
      .where(eq(task.projectId, projectId))
      .orderBy(task.dueDate);

    res.json(rows);
  } catch (err) {
    console.error('getProjectTimeline error', err);
    res.status(500).json({ message: 'Zaman çizelgesi alınırken hata oluştu.' });
  }
};
