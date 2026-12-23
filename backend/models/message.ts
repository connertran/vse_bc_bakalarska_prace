"use strict";

import db from "../db";
import { BadRequestError } from "../expressError";

type MessageData = {
  chat_id: number;
  user_id: number; // the sender
  content: string;
};

function formatMessage(row: any) {
  return {
    ...row,
    id: Number(row.id),
    chat_id: Number(row.chat_id),
    user_id: Number(row.user_id),
  };
}

class Message {
  static async create({ chat_id, user_id, content }: MessageData) {
    const text = content.trim();
    if (!text) throw new BadRequestError("Message cannot be empty");

    const result = await db.query(
      `INSERT INTO message (content, sent_at, chat_ID, user_ID)
       VALUES ($1, NOW(), $2, $3)
       RETURNING id, content, is_read, sent_at, chat_id, user_id`,
      [text, chat_id, user_id],
    );
    return formatMessage(result.rows[0]);
  }

  static async findByChat(chatId: number, limit: number, before?: number) {
    const result = await db.query(
      `SELECT id, content, is_read, sent_at, chat_id, user_id
       FROM message
       WHERE chat_ID = $1 AND id < $2
       ORDER BY id DESC
       LIMIT $3`,
      // limit + 1 => check if there are more messages
      // before ?? Number.MAX_SAFE_INTEGER => every id is smaller than the max safe integer -> so we get fetch even the last message with the biggest id
      [chatId, before ?? Number.MAX_SAFE_INTEGER, limit + 1],
    );

    const hasMore = result.rows.length > limit;

    // drop the extra row (limit + 1)
    // reverse: newest first => oldest first
    const messages = result.rows.slice(0, limit).reverse().map(formatMessage);
    const nextCursor = hasMore ? messages[0].id : null;

    // frontend will send the 'nextCursor' as the 'before' parameter in the next request
    return { messages, nextCursor, hasMore };
  }
}

export default Message;
