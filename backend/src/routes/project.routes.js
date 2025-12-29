import { Router } from 'express';
import { createProject, getProjects, getProjectById, deleteProject } from '../controllers/project.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validation.middleware.js';
import { createProjectSchema } from '../middleware/schemas.js';

const router = Router();

router.use(authenticateToken);

router.post('/', validateRequest(createProjectSchema), createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.delete('/:id', deleteProject);

export default router;
