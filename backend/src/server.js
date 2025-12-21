import express from 'express';
import cors from 'cors';
import "dotenv/config";
import projectRoutes from './routes/project.routes.js';
import teamRoutes from './routes/team.routes.js';
import taskRoutes from './routes/task.routes.js';
import sprintRoutes from './routes/sprint.routes.js';
import activityRoutes from './routes/activity.routes.js';
import commentRoutes from './routes/comment.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import chatRoutes from './routes/chatRoutes.js';

import authRoutes from './routes/auth.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.get('/', (req, res) => {
    res.json({ message: 'Backend is running with JavaScript!' });
});



app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/sprints', sprintRoutes);
app.use('/api', activityRoutes); // activity routes have /activity prefix inside
app.use('/api', commentRoutes);  // comment routes have /comments prefix inside
app.use('/api', notificationRoutes); // notification routes have /notifications prefix inside
app.use('/api/chat', chatRoutes);
import { errorHandler } from './middleware/error.middleware.js';

// ... (routes)
app.use('/api/analytics', analyticsRoutes);

// Global Error Handler (Must be last)
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
