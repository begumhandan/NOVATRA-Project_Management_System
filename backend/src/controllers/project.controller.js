import { db } from '../index.js';
import { project, team, user, teamMember, activityLog } from '../db/schema.js';
import { eq, and, inArray, like, or, sql, isNull } from 'drizzle-orm';

export const createProject = async (req, res) => {
  try {
    const { name, key, description, startDate, targetEndDate } = req.body;
    const userId = req.user.id; // Auth middleware provides this

    // Validation
    if (!name || !key) {
      return res.status(400).json({ error: 'Proje adı ve anahtarı (key) zorunludur.' });
    }

    // 1. Proje oluşturmak için bir takıma ihtiyaç var.
    // Frontend'de takım seçimi olmadığı için, kullanıcının bir takımı var mı kontrol et.
    // Varsa onu kullan, yoksa "Personal Team" oluştur.

    let teamId;

    // Kullanıcının Owner veya Admin olduğu takımları bul
    const userTeams = await db
      .select({ teamId: teamMember.teamId })
      .from(teamMember)
      .where(
        and(
          eq(teamMember.userId, userId),
          or(eq(teamMember.teamRole, 'Owner'), eq(teamMember.teamRole, 'Admin'))
        )
      )
      .limit(1);

    if (userTeams.length > 0) {
      teamId = userTeams[0].teamId;
    } else {
      // Hiç takımı yoksa, kişisel bir takım oluştur
      const [newTeam] = await db.insert(team).values({
        name: `${req.user.ad} ${req.user.soyad}'s Team`,
        description: 'Personal workspace',
        creatorId: userId,
        isActive: true
      });
      teamId = newTeam.insertId;

      // Kullanıcıyı takıma ekle
      await db.insert(teamMember).values({
        teamId,
        userId,
        teamRole: 'Owner'
      });
    }

    // 2. Projeyi Oluştur
    const [result] = await db.insert(project).values({
      teamId,
      name,
      key: key.toUpperCase(),
      description,
      leadUserId: userId,
      status: 'Planning',
      // Tarihleri string (YYYY-MM-DD) formatına çevir veya null yap
      startDate: startDate ? new Date(startDate).toISOString().split('T')[0] : null,
      targetEndDate: targetEndDate ? new Date(targetEndDate).toISOString().split('T')[0] : null
    });

    // 3. Activity Log
    await db.insert(activityLog).values({
      userId,
      projectId: result.insertId,
      entityType: 'project',
      entityId: result.insertId,
      action: 'created',
      metadata: JSON.stringify({ name, key })
    });

    // 4. Oluşturulan projeyi döndür
    const [newProject] = await db.select().from(project).where(eq(project.id, result.insertId));

    res.status(201).json(newProject);

  } catch (error) {
    console.error('Create Project Error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Bu Proje Anahtarı (Key) bu takımda zaten kullanılıyor.' });
    }
    res.status(500).json({ error: 'Proje oluşturulamadı.' });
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
    const whereConditions = [
      inArray(project.teamId, teamIds),
      isNull(project.deletedAt) // Exclude deleted projects
    ];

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

    // Soft Delete: Set deletedAt to current timestamp
    await db.update(project)
      .set({ deletedAt: new Date() })
      .where(eq(project.id, Number(id)));

    res.json({ message: 'Project moved to trash (soft deleted)' });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
};
