const express = require("express");
const router = express.Router();

const {
  listNotifications,
  markRead,
  markAllRead,
} = require("../controllers/notification.controller");

router.get("/notifications", listNotifications);
router.patch("/notifications/:id/read", markRead);
router.patch("/notifications/read-all", markAllRead);

module.exports = router;
