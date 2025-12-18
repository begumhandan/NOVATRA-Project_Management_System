// src/services/notification.service.js
const { db, schema } = require("../db");
const { eq } = require("drizzle-orm");
const { sendToTokens } = require("./fcm.service");

const { notifications, userDeviceToken } = schema;

async function createNotification({
  userId,
  type = "general",
  title,
  body = null,
  entityType = null,
  entityId = null,
  data = null,
  push = true,
}) {
  const [row] = await db
    .insert(notifications)
    .values({
      userId,
      type,
      title,
      body,
      entityType,
      entityId,
      data,
      isRead: false,
    })
    .returning();

  if (push) {
    // kullanıcı tokenlarını çek
    const tokensRows = await db
      .select({ token: userDeviceToken.token })
      .from(userDeviceToken)
      .where(eq(userDeviceToken.userId, userId));

    const tokens = tokensRows.map((x) => x.token);

    await sendToTokens(tokens, {
      title,
      body,
      data: data
        ? Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)]))
        : undefined,
    });
  }

  return row;
}

module.exports = { createNotification };
