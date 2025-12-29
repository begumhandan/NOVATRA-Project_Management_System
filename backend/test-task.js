
try {
    await import('./src/controllers/task.controller.js');
    console.log("task controller imported");
} catch (e) {
    console.error(e);
}
