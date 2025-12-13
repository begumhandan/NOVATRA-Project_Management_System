// src/controllers/task.controller.js
import { and, eq, gte, lte, inArray } from 'drizzle-orm';
import { db, schema } from '../db/client.js';

const { task, taskLabel } = schema;

// Görev filtreleme (F10)
export const filterTasks = async (req, res) => {
  try {
    const {
      assigneeId,
      status,
      fromDue,
      toDue,
      labelIds, // "1,2,3"
      projectId,
    } = req.query;

    const conditions = [];

    if (projectId) {
      conditions.push(eq(task.projectId, Number(projectId)));
    }
    if (assigneeId) {
      conditions.push(eq(task.assigneeId, Number(assigneeId)));
    }
    if (status) {
      conditions.push(eq(task.status, status));
    }
    if (fromDue) {
      conditions.push(gte(task.dueDate, fromDue));
    }
    if (toDue) {
      conditions.push(lte(task.dueDate, toDue));
    }

    let baseQuery = db
      .select({
        id: task.id,
        title: task.title,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        assigneeId: task.assigneeId,
        projectId: task.projectId,
      })
      .from(task);

    if (labelIds) {
      const ids = String(labelIds)
        .split(',')
        .map((x) => Number(x.trim()))
        .filter((x) => !Number.isNaN(x));

      if (ids.length > 0) {
        baseQuery = baseQuery
          .leftJoin(taskLabel, eq(task.id, taskLabel.taskId))
          .where(
            and(
              ...(conditions.length ? conditions : []),
              inArray(taskLabel.labelId, ids)
            )
          );
      } else if (conditions.length) {
        baseQuery = baseQuery.where(and(...conditions));
      }
    } else if (conditions.length) {
      baseQuery = baseQuery.where(and(...conditions));
    }

    const rows = await baseQuery.orderBy(task.dueDate);

    res.json(rows);
  } catch (err) {
    console.error('filterTasks error', err);
    res.status(500).json({ message: 'Görevler filtrelenirken hata oluştu.' });
  }
};
