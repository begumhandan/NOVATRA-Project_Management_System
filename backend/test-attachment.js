
try {
    await import('./src/controllers/attachment.controller.js');
    console.log("attachment controller imported");
} catch (e) {
    console.error(e);
}
