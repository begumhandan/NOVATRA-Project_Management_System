import express from 'express';
import {
  addComment,
  getTaskComments,
} from '../controllers/comment.controller.js';

const router = express.Router();

router.post('/comments', addComment);

router.get('/tasks/:taskId/comments', getTaskComments);

export default router;
