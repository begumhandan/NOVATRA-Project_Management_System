
try {
    await import('./src/routes/task.routes.js');
    console.log("taskRoutes imported");
} catch (e) {
    console.error("Error importing taskRoutes:", e);
}
