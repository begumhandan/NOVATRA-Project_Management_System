// src/controllers/task.controller.js
import { and, eq, gte, lte, inArray, sql } from 'drizzle-orm';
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

// Görev Oluşturma
export const createTask = async (req, res) => {
  try {
    const {
      projectId,
      sprintId,
      title,
      description,
      status,
      priority,
      storyPoints,
      assigneeId,
      reporterId,
      dueDate,
      parentId, // Subtask için
    } = req.body;

    // Basit validasyon
    if (!projectId || !title || !reporterId) {
      return res.status(400).json({ message: 'Proje ID, Başlık ve Raporlayan zorunludur.' });
    }

    // Task numarasını belirle (Proje bazında artan)
    const [lastTask] = await db
      .select({ taskNumber: task.taskNumber })
      .from(task)
      .where(eq(task.projectId, projectId))
      .orderBy(sql`${task.taskNumber} DESC`)
      .limit(1);

    const nextTaskNumber = (lastTask?.taskNumber || 0) + 1;

    const [result] = await db.insert(task).values({
      projectId,
      sprintId,
      taskNumber: nextTaskNumber,
      title,
      description,
      status: status || 'Backlog',
      priority: priority || 'Medium',
      storyPoints,
      assigneeId,
      reporterId,
      dueDate,
      parentId,
    });

    res.status(201).json({
      id: result.insertId,
      message: 'Görev başarıyla oluşturuldu.',
    });
  } catch (err) {
    console.error('createTask error', err);
    res.status(500).json({ message: 'Görev oluşturulurken hata oluştu.' });
  }
};

// Tüm Görevleri Listeleme (Hiyerarşik veya Düz)
export const getTasks = async (req, res) => {
  try {
    const { projectId, parentId } = req.query;

    let query = db.select().from(task);
    const conditions = [];

    if (projectId) {
      conditions.push(eq(task.projectId, Number(projectId)));
    }

    if (parentId) {
      conditions.push(eq(task.parentId, Number(parentId)));
    } else {
      // Eğer parentId parametresi yoksa, sadece ana görevleri getir (opsiyonel)
      // conditions.push(isNull(task.parentId)); 
      // Şimdilik hepsini getiriyoruz, frontend filtreleyebilir.
    }

    if (conditions.length) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(task.createdAt);
    res.json(rows);
  } catch (err) {
    console.error('getTasks error', err);
    res.status(500).json({ message: 'Görevler listelenirken hata oluştu.' });
  }
};
