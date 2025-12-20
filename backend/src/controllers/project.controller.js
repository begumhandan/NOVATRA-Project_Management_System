import { db } from '../index.js';
import { project, team, user } from '../db/schema.js';
import { eq, like, or, and, sql } from 'drizzle-orm';

export const createProject = async (req, res) => {
  try {
    const { name, key, teamId, leadUserId, description, startDate, targetEndDate } = req.body;

    if (!name || !key || !teamId || !leadUserId) {
      return res.status(400).json({ error: 'Name, Key, Team ID, and Lead User ID are required' });
    }

    // Check project key uniqueness (optional, but good practice besides DB constraint)
    // DB will throw error if unique constraint is violated.

    const [result] = await db.insert(project).values({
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
  } catch (error) {
    console.error('Error creating project:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Project key or name already exists in this team/context' });
    }
    res.status(500).json({ error: 'Failed to create project' });
  }
};

export const getProjects = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { search, status } = req.query;

    const whereConditions = [];

    // Filtreleme koşulları
    if (search) {
      whereConditions.push(
        or(
          like(project.name, `%${search}%`),
          like(project.key, `%${search}%`)
        )
      );
    }

    if (status) {
      whereConditions.push(eq(project.status, status));
    }

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    // Toplam kayıt sayısını al
    const [totalResult] = await db
      .select({ count: sql`count(*)` })
      .from(project)
      .where(whereClause);

    const total = Number(totalResult.count);

    // Verileri çek
    const projects = await db.select()
      .from(project)
      .where(whereClause)
      .limit(limit)
      .offset(offset);

    res.json({
      data: projects,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
};

export const getProjectById = async (req, res) => {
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
