import { Request, Response } from 'express';
import { db } from '../index';
import { team, teamMember, user } from '../db/schema';
import { eq, and } from 'drizzle-orm';

export const createTeam = async (req: Request, res: Response) => {
    try {
        const { name, description, creatorId } = req.body;

        if (!name || !creatorId) {
            return res.status(400).json({ error: 'Team name and creatorId are required' });
        }

        // 1. Create Team
        const [result]: any = await db.insert(team).values({
            name,
            description,
            creatorId,
        });

        const teamId = result.insertId;

        // 2. Add creator as Team Owner
        await db.insert(teamMember).values({
            teamId,
            userId: creatorId,
            teamRole: 'Owner',
        });

        res.status(201).json({ message: 'Team created successfully', teamId });
    } catch (error) {
        console.error('Error creating team:', error);
        res.status(500).json({ error: 'Failed to create team' });
    }
};

export const updateTeam = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, description, isActive } = req.body;

        await db.update(team)
            .set({ name, description, isActive })
            .where(eq(team.id, Number(id)));

        res.json({ message: 'Team updated successfully' });
    } catch (error) {
        console.error('Error updating team:', error);
        res.status(500).json({ error: 'Failed to update team' });
    }
};

export const addTeamMember = async (req: Request, res: Response) => {
    try {
        const { teamId } = req.params;
        const { userId, role } = req.body; // role: 'Admin' | 'Member'

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        await db.insert(teamMember).values({
            teamId: Number(teamId),
            userId,
            teamRole: role || 'Member',
        });

        res.status(201).json({ message: 'Member added to team' });
    } catch (error) {
        console.error('Error adding team member:', error);
        res.status(500).json({ error: 'Failed to add member' });
    }
};

export const removeTeamMember = async (req: Request, res: Response) => {
    try {
        const { teamId, userId } = req.params;

        await db.delete(teamMember)
            .where(and(eq(teamMember.teamId, Number(teamId)), eq(teamMember.userId, Number(userId))));

        res.json({ message: 'Member removed from team' });
    } catch (error) {
        console.error('Error removing team member:', error);
        res.status(500).json({ error: 'Failed to remove member' });
    }
};

export const getTeamMembers = async (req: Request, res: Response) => {
    try {
        const { teamId } = req.params;
        const members = await db.select({
            userId: user.id,
            name: user.ad,
            surname: user.soyad,
            email: user.email,
            role: teamMember.teamRole,
            joinedAt: teamMember.joinedAt
        })
            .from(teamMember)
            .innerJoin(user, eq(teamMember.userId, user.id))
            .where(eq(teamMember.teamId, Number(teamId)));

        res.json(members);
    } catch (error) {
        console.error('Error fetching team members:', error);
        res.status(500).json({ error: 'Failed to fetch members' });
    }
}
