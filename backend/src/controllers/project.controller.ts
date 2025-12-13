import { Request, Response } from 'express';
import { db } from '../index';
import { project, team, user } from '../db/schema';
import { eq } from 'drizzle-orm';

export const createProject = async (req: Request, res: Response) => {
    try {
        const { name, key, teamId, leadUserId, description, startDate, targetEndDate } = req.body;

        if (!name || !key || !teamId || !leadUserId) {
            return res.status(400).json({ error: 'Name, Key, Team ID, and Lead User ID are required' });
        }

        // Check project key uniqueness (optional, but good practice besides DB constraint)
        // DB will throw error if unique constraint is violated.

        const [result]: any = await db.insert(project).values({
            name,
            key,
            teamId,
            leadUserId,
            description,
            startDate,
            targetEndDate,
            status: 'Planning'
        });

        res.status(201).json({ message: 'Project created successfully', projectId: result.insertId });
    } catch (error: any) {
        console.error('Error creating project:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Project key or name already exists in this team/context' });
        }
        res.status(500).json({ error: 'Failed to create project' });
    }
};

export const getProjects = async (req: Request, res: Response) => {
    try {
        const projects = await db.select().from(project);
        res.json(projects);
    } catch (error) {
        console.error('Error fetching projects:', error);
        res.status(500).json({ error: 'Failed to fetch projects' });
    }
};

export const getProjectById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [proj] = await db.select().from(project).where(eq(project.id, Number(id)));

        if (!proj) {
            return res.status(404).json({ error: 'Project not found' });
        }
        res.json(proj);
    } catch (error) {
        console.error('Error fetching project:', error);
        res.status(500).json({ error: 'Failed to fetch project' });
    }
}
