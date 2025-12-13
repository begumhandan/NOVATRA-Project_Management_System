import { Request, Response } from 'express';
import { db } from '../index';
import { task } from '../db/schema';
import { eq, desc, and } from 'drizzle-orm';

export const createTask = async (req: Request, res: Response) => {
    try {
        const { projectId, title, description, priority, assigneeId, reporterId, storyPoints, sprintId, dueDate } = req.body;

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
        const [result]: any = await db.insert(task).values({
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
            status: 'Backlog' // Default status
        });

        res.status(201).json({ message: 'Task created successfully', taskId: result.insertId, taskNumber });
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ error: 'Failed to create task' });
    }
};

export const updateTaskStatus = async (req: Request, res: Response) => {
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

export const getTasksByProject = async (req: Request, res: Response) => {
    try {
        const { projectId } = req.params;
        const tasks = await db.select().from(task).where(eq(task.projectId, Number(projectId)));
        res.json(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
}
