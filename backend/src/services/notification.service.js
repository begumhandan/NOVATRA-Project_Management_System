// src/services/notification.service.js
import { db } from '../index.js';
import { notifications, userDeviceToken } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { sendToTokens } from './fcm.service.js';

export async function createNotification({
  userId,
  type = "general",
  title,
  body = null,
  entityType = null,
  entityId = null,
  data = null,
  push = true,
}) {
  // MySQL'de .returning() desteklenmez (genellikle). InsertId döner.
  // Drizzle MySQL insert sonucu [ResultSetHeader] döner.

  const [result] = await db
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
    });

  // Oluşturulan notification'ı geri döndürmek istersek tekrar select yapmamız gerekir veya id'yi kullanırız.
  const notificationId = result.insertId;

  if (push) {
    try {
      // kullanıcı tokenlarını çek
      const tokensRows = await db
        .select({ token: userDeviceToken.token })
        .from(userDeviceToken)
        .where(eq(userDeviceToken.userId, userId));

      const tokens = tokensRows.map((x) => x.token);

      if (tokens.length > 0) {
        await sendToTokens(tokens, {
          title,
          body,
          data: data
            ? Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)]))
            : undefined,
        });
      }
    } catch (err) {
      console.error("Push Notification Error:", err);
      // Push hatası akışı bozmasın
    }
  }

  return { id: notificationId, title, body };
}

