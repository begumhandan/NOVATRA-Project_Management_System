import { db } from '../index.js';
import { project, sprint, task, teamMember, user } from '../db/schema.js';
import { eq, and, sql, desc, gte, lte } from 'drizzle-orm';

// Helper to check access
const checkProjectAccess = async (userId, projectId) => {
    // access if member of the team
    const [proj] = await db.select().from(project).where(eq(project.id, Number(projectId)));
    if (!proj) return null;

    const [membership] = await db
        .select()
        .from(teamMember)
        .where(
            and(
                eq(teamMember.teamId, proj.teamId),
                eq(teamMember.userId, userId)
            )
        );
    return !!membership;
};

export const getBurndownChart = async (req, res) => {
    try {
        const { sprintId } = req.params;
        const userId = req.user.id;

        // Fetch Sprint
        const [spr] = await db.select().from(sprint).where(eq(sprint.id, Number(sprintId)));
        if (!spr) return res.status(404).json({ error: 'Sprint not found' });

        // Check Access
        const hasAccess = await checkProjectAccess(userId, spr.projectId);
        if (!hasAccess) return res.status(403).json({ error: 'Access denied' });

        // Fetch tasks in sprint
        const tasks = await db.select().from(task).where(eq(task.sprintId, Number(sprintId)));

        // Generate date range
        const startDate = new Date(spr.startDate);
        const endDate = new Date(spr.endDate);
        const dates = [];
        let curr = new Date(startDate);
        while (curr <= endDate) {
            dates.push(new Date(curr));
            curr.setDate(curr.getDate() + 1);
        }

        // Calculate total points
        const totalPoints = tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);

        // Build data points
        const data = dates.map(date => {
            const dateStr = date.toISOString().split('T')[0];

            // Calculate completed points up to this date
            const completedPoints = tasks.reduce((sum, t) => {
                // If task is done and completion date is before or on this date
                if (t.status === 'Done' && t.completedAt) {
                    const compDate = new Date(t.completedAt);
                    // Compare just dates
                    if (compDate <= date) { // Assuming granular check. Ideally compare YYYY-MM-DD
                        return sum + (t.storyPoints || 0);
                    }
                }
                return sum;
            }, 0);

            return {
                date: dateStr,
                remaining: totalPoints - completedPoints,
                ideal: totalPoints - (totalPoints * (dates.indexOf(date) / (dates.length - 1 || 1))) // Simple linear ideal line
            };
        });

        res.json(data);

    } catch (error) {
        console.error('Error in burndown chart:', error);
        res.status(500).json({ error: 'Failed to generate burndown chart' });
    }
};

export const getVelocityChart = async (req, res) => {
    try {
        const { projectId } = req.params;
        const userId = req.user.id;

        // Check Access
        const hasAccess = await checkProjectAccess(userId, projectId);
        if (!hasAccess) return res.status(403).json({ error: 'Access denied' });

        // Get last 5 completed sprints
        const sprints = await db
            .select()
            .from(sprint)
            .where(
                and(
                    eq(sprint.projectId, Number(projectId)),
                    eq(sprint.isCompleted, true)
                )
            )
            .orderBy(desc(sprint.endDate))
            .limit(5);

        // Calculate points for each sprint
        // We can do this with a join and grouping in SQL, but loop is easier for complex logic sometimes.
        const velocityData = [];

        // Reverse to show oldest to newest
        for (const spr of sprints.reverse()) {
            const completedTasks = await db
                .select({ storyPoints: task.storyPoints })
                .from(task)
                .where(
                    and(
                        eq(task.sprintId, spr.id),
                        eq(task.status, 'Done')
                    )
                );

            const totalPoints = completedTasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);

            velocityData.push({
                sprintName: spr.name,
                points: totalPoints
            });
        }

        res.json(velocityData);

    } catch (error) {
        console.error('Error in velocity chart:', error);
        res.status(500).json({ error: 'Failed to velocity chart' });
    }
};

export const getTeamWorkload = async (req, res) => {
    try {
        const { projectId } = req.params;
        const userId = req.user.id;

        // Check Access
        const hasAccess = await checkProjectAccess(userId, projectId);
        if (!hasAccess) return res.status(403).json({ error: 'Access denied' });

        // Get all tasks for project
        // Only active tasks? Or all assigned tasks? "Current workload" implies active tasks.
        const workData = await db
            .select({
                assigneeId: task.assigneeId,
                assigneeName: user.ad, // Assuming we want name
                assigneeSurname: user.soyad,
                storyPoints: task.storyPoints,
                status: task.status
            })
            .from(task)
            .leftJoin(user, eq(task.assigneeId, user.id))
            .where(
                and(
                    eq(task.projectId, Number(projectId)),
                    // Filter out 'Done' tasks for current workload?
                    // Usually workload is what's on their plate now.
                    // Let's exclude 'Done' and 'Archived' (if any)
                    sql`${task.status} != 'Done'`
                )
            );

        // Group by user
        const workload = {};

        workData.forEach(item => {
            const uid = item.assigneeId || 'unassigned';
            if (!workload[uid]) {
                workload[uid] = {
                    name: item.assigneeId ? `${item.assigneeName} ${item.assigneeSurname}` : 'Unassigned',
                    taskCount: 0,
                    totalPoints: 0
                };
            }
            workload[uid].taskCount++;
            workload[uid].totalPoints += (item.storyPoints || 0);
        });

        res.json(Object.values(workload));

    } catch (error) {
        console.error('Error in workload chart:', error);
        res.status(500).json({ error: 'Failed to generate workload' });
    }
};
