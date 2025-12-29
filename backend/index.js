const express = require('express');
const cors = require('cors');
require('dotenv').config();

const commentRoutes = require('./src/routes/comment.routes.js');
const activityRoutes = require('./src/routes/activity.routes.js');
const taskRoutes = require('./src/routes/task.routes.js');
const projectRoutes = require('./src/routes/project.routes.js');

const app = express();
const PORT = process.env.PORT || 5000;

const notificationRoutes = require("./src/routes/notification.routes");
app.use("/api", notificationRoutes);


// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Backend çalışıyor!' });
});

<<<<<<< HEAD
// Sunucuyu başlat
app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor`);
});
=======
// ROUTELARI EKLİYORUZ
app.use('/api', commentRoutes);
app.use('/api', activityRoutes);
app.use('/api', taskRoutes);
app.use('/api', projectRoutes);

// Sunucuyu başlat
app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor`);
});
>>>>>>> 2bbe370 (Apply stashed changes)
