import { Router } from 'express';
import { createTeam, updateTeam, addTeamMember, removeTeamMember, getTeamMembers } from '../controllers/team.controller.js';

const router = Router();

router.post('/', createTeam);
router.put('/:id', updateTeam);
router.post('/:teamId/members', addTeamMember);
router.delete('/:teamId/members/:userId', removeTeamMember);
router.get('/:teamId/members', getTeamMembers);

export default router;
