import { db } from '../index.js';
import { task, activityLog } from '../db/schema.js'; // Added activityLog
import { eq, desc, and, like, or, sql } from 'drizzle-orm';
import { createNotification } from '../services/notification.service.js'; // Added notification service

export const createTask = async (req, res) => {
  try {
    const { projectId, title, description, priority, assigneeId, reporterId, storyPoints, sprintId, dueDate, parentId } = req.body;

    if (!projectId || !title || !reporterId) {
      return res.status(400).json({ error: 'Project ID, Title, and Reporter ID are required' });
    }

    // 1. Calculate next task number for the project
    const lastTask = await db.select({ taskNumber: task.taskNumber })
      .from(task)
      .where(eq(task.projectId, projectId))
      .orderBy(desc(task.taskNumber))
      .limit(1);

    const taskNumber = lastTask.length > 0 ? lastTask[0].taskNumber + 1 : 1;

    // 2. Insert Task
    const [result] = await db.insert(task).values({
      projectId,
      taskNumber,
      title,
      description,
      priority,
      assigneeId,
      reporterId,
      storyPoints,
      sprintId,
      dueDate,
      status: req.body.status || 'Backlog', // Use provided status or default
      parentId: parentId || null
    });

    // 3. Activity Log
    await db.insert(activityLog).values({
      userId: reporterId, // Assuming reporter created it
      projectId, // Added projectId
      entityType: 'task',
      entityId: result.insertId,
      action: 'created',
      metadata: JSON.stringify({ title, taskNumber })
    });

    // 4. Notification (if assigned)
    if (assigneeId && assigneeId !== reporterId) {
      await createNotification({
        userId: assigneeId,
        type: 'task_assigned',
        title: 'Yeni Görev Atandı',
        body: `${title} (#${taskNumber}) görevi size atandı.`,
        entityType: 'task',
        entityId: result.insertId,
        push: true
      });
    }

    res.status(201).json({ message: 'Task created successfully', taskId: result.insertId, taskNumber });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
};

export const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    // We should get userId from auth middleware for activity log,
    // lets assume req.user.id if available, else null? Or pass in body?
    // Usually req.user.id is best practice.
    const currentUserId = req.user ? req.user.id : null;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const validStatuses = ["Backlog", "To Do", "In Progress", "In Review", "Done", "Blocked"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Fetch task before update to check assignee for notification
    const [taskRecord] = await db.select().from(task).where(eq(task.id, Number(id)));
    if (!taskRecord) return res.status(404).json({ error: 'Task not found' });

    await db.update(task)
      .set({
        status,
        ...(status === 'In Progress' ? { startedAt: new Date() } : {}),
        ...(status === 'Done' ? { completedAt: new Date() } : {})
      })
      .where(eq(task.id, Number(id)));

    // Activity Log
    if (currentUserId) {
      await db.insert(activityLog).values({
        userId: currentUserId,
        projectId: taskRecord.projectId,
        entityType: 'task',
        entityId: Number(id),
        action: 'status_changed',
        changes: JSON.stringify({ from: taskRecord.status, to: status })
      });
    }

    // Notification to Assignee (if not the one updating)
    if (taskRecord.assigneeId && taskRecord.assigneeId !== currentUserId) {
      await createNotification({
        userId: taskRecord.assigneeId,
        type: 'status_changed',
        title: 'Görev Durumu Değişti',
        body: `Görev #${taskRecord.taskNumber} durumu '${status}' olarak güncellendi.`,
        entityType: 'task',
        entityId: Number(id),
        push: true
      });
    }

    res.json({ message: 'Task status updated' });
  } catch (error) {
    console.error('Error updating task status:', error);
    res.status(500).json({ error: 'Failed to update task status' });
  }
};

export const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Filtreleme parametreleri
    const { status, priority, assigneeId, search } = req.query;

    const whereConditions = [eq(task.projectId, Number(projectId))];

    if (status) {
      whereConditions.push(eq(task.status, status));
    }

    if (priority) {
      whereConditions.push(eq(task.priority, priority));
    }

    if (assigneeId) {
      whereConditions.push(eq(task.assigneeId, Number(assigneeId)));
    }

    if (search) {
      whereConditions.push(
        or(
          like(task.title, `%${search}%`),
          like(task.description, `%${search}%`)
        )
      );
    }

    const whereClause = and(...whereConditions);

    // Toplam kayıt sayısını al
    const [totalResult] = await db
      .select({ count: sql`count(*)` })
      .from(task)
      .where(whereClause);

    const total = Number(totalResult.count);

    // Verileri çek
    const tasks = await db.select()
      .from(task)
      .where(whereClause)
      .limit(limit)
      .offset(offset);

    res.json({
      data: tasks,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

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
