"use strict";

import db from "../db";
import { BadRequestError } from "../expressError";

type MessageData = {
  chat_id: number;
  user_id: number; // the sender
  content: string;
};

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
    return result.rows[0];
  }
}

export default Message;
