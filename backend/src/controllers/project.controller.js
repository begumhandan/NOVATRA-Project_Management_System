import { db } from '../index.js';
import { project, team, user, teamMember } from '../db/schema.js';
import { eq, and, inArray, like, or, sql } from 'drizzle-orm';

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
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { search, status } = req.query;

    // 1. Authorization: Get team IDs user is member of
    const userTeams = await db
      .select({ teamId: teamMember.teamId })
      .from(teamMember)
      .where(eq(teamMember.userId, userId));

    const teamIds = userTeams.map((t) => t.teamId);

    if (teamIds.length === 0) {
      return res.json({
        data: [],
        meta: { total: 0, page, limit, totalPages: 0 }
      });
    }

    // 2. Build Where Clauses
    const whereConditions = [inArray(project.teamId, teamIds)];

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

    const whereClause = and(...whereConditions);

    // 3. Count Total
    const [totalResult] = await db
      .select({ count: sql`count(*)` })
      .from(project)
      .where(whereClause);

    const total = Number(totalResult.count);

    // 4. Fetch Data
    const projects = await db
      .select()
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
    const userId = req.user.id;

    const [proj] = await db.select().from(project).where(eq(project.id, Number(id)));

    if (!proj) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user is a member of the project's team
    const [membership] = await db
      .select()
      .from(teamMember)
      .where(and(eq(teamMember.teamId, proj.teamId), eq(teamMember.userId, userId)));

    if (!membership) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this project\'s team.' });
    }

    res.json(proj);
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [proj] = await db.select().from(project).where(eq(project.id, Number(id)));

    if (!proj) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user is lead or team admin/owner
    const [membership] = await db
      .select()
      .from(teamMember)
      .where(
        and(
          eq(teamMember.teamId, proj.teamId),
          eq(teamMember.userId, userId)
        )
      );

    // If user is not even in the team (should handle this case)
    if (!membership) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    // Authorization logic: User must be Project Lead OR Team Owner/Admin
    const isLead = proj.leadUserId === userId;
    const isAdmin = ['Owner', 'Admin'].includes(membership.teamRole);

    if (!isLead && !isAdmin) {
      return res.status(403).json({ error: 'You do not have permission to delete this project.' });
    }

    await db.delete(project).where(eq(project.id, Number(id)));

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
};
