
console.log("Starting debug...");
try {
    await import('express');
    console.log("express imported");
    await import('cors');
    console.log("cors imported");
    await import('dotenv/config');
    console.log("dotenv imported");
    await import('./src/routes/project.routes.js');
    console.log("projectRoutes imported");
    await import('./src/routes/team.routes.js');
    console.log("teamRoutes imported");
    // await import('./src/routes/task.routes.js');
    // console.log("taskRoutes imported");
    await import('./src/routes/sprint.routes.js');
    console.log("sprintRoutes imported");
    await import('./src/routes/activity.routes.js');
    console.log("activityRoutes imported");
    await import('./src/routes/comment.routes.js');
    console.log("commentRoutes imported");
    await import('./src/routes/notification.routes.js');
    console.log("notificationRoutes imported");
    await import('./src/routes/chatRoutes.js');
    console.log("chatRoutes imported");
    await import('./src/routes/auth.routes.js');
    console.log("authRoutes imported");
    console.log("All imports successful");
} catch (e) {
    console.error("Import failed:", e);
}
