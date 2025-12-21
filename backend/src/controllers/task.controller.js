import { db } from '../index.js';
import { task } from '../db/schema.js';
import { eq, desc, and, like, or, sql } from 'drizzle-orm';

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
      status: 'Backlog', // Default status
      parentId: parentId || null
    });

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

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    // Validate status enum if possible or rely on DB error
    const validStatuses = ["Backlog", "To Do", "In Progress", "In Review", "Done", "Blocked"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await db.update(task)
      .set({
        status,
        // Set startedAt if moving to In Progress? Set completedAt if Done?
        ...(status === 'In Progress' ? { startedAt: new Date() } : {}),
        ...(status === 'Done' ? { completedAt: new Date() } : {})
      })
      .where(eq(task.id, Number(id)));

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
