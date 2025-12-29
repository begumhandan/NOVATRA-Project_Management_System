import { db } from '../index.js';
import { sprint, task } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

export const createSprint = async (req, res) => {
    try {
        const { projectId, name, goal, startDate, endDate } = req.body;

        if (!projectId || !name || !startDate || !endDate) {
            return res.status(400).json({ error: 'Project ID, Name, Start Date, and End Date are required' });
        }

        const [result] = await db.insert(sprint).values({
            projectId,
            name,
            goal,
            startDate,
            endDate,
        });

        res.status(201).json({ message: 'Sprint created successfully', sprintId: result.insertId });
    } catch (error) {
        console.error('Error creating sprint:', error);
        res.status(500).json({ error: 'Failed to create sprint' });
    }
};

export const getSprintsByProject = async (req, res) => {
    try {
        const { projectId } = req.params;
        const sprints = await db.select().from(sprint).where(eq(sprint.projectId, Number(projectId)));
        res.json(sprints);
    } catch (error) {
        console.error('Error fetching sprints:', error);
        res.status(500).json({ error: 'Failed to fetch sprints' });
    }
};

export const assignTaskToSprint = async (req, res) => {
    try {
        const { sprintId } = req.params;
        const { taskId } = req.body;

        if (!taskId) {
            return res.status(400).json({ error: 'Task ID is required' });
        }

        await db.update(task)
            .set({ sprintId: Number(sprintId) })
            .where(eq(task.id, taskId));

        res.json({ message: 'Task assigned to sprint' });
    } catch (error) {
        console.error('Error assigning task to sprint:', error);
        res.status(500).json({ error: 'Failed to assign task to sprint' });
    }
}

export const startSprint = async (req, res) => {
    try {
        const { id } = req.params;

        // Optionally check if another sprint is active for the same project

        await db.update(sprint)
            .set({ isActive: true })
            .where(eq(sprint.id, Number(id)));

        res.json({ message: 'Sprint started' });
    } catch (error) {
        console.error('Error starting sprint:', error);
        res.status(500).json({ error: 'Failed to start sprint' });
    }
}

export const completeSprint = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Move unfinished tasks to Backlog
        await db.update(task)
            .set({ sprintId: null }) // Move to Backlog
            .where(
                and(
                    eq(task.sprintId, Number(id)),
                    sql`${task.status} != 'Done'` // Assuming 'Done' is the completion status
                )
            );

        // 2. Mark sprint as completed
        await db.update(sprint)
            .set({ isActive: false, isCompleted: true })
            .where(eq(sprint.id, Number(id)));

        res.json({ message: 'Sprint completed. Unfinished tasks moved to Backlog.' });
    } catch (error) {
        console.error('Error completing sprint:', error);
        res.status(500).json({ error: 'Failed to complete sprint' });
    }
}
