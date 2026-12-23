"use strict";

import db from "../db";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "../expressError";
import Message from "./message";

type ChatData = {
  initiator_id: number;
  recipient_id: number;
  content: string; // content of the first message
};

// chat + the names of both users (initiator = user_ID, recipient = user_ID2)
const CHAT_SELECT_SQL = `
  SELECT c.id, c.status, c.created_at, c.responded_at,
         a.id AS initiator_id, a.name AS initiator_name,
         a.profile_pic AS initiator_profile_pic,
         b.id AS recipient_id, b.name AS recipient_name,
         b.profile_pic AS recipient_profile_pic
  FROM chat c
  JOIN "user" a ON a.id = c.user_ID
  JOIN "user" b ON b.id = c.user_ID2`;

// reformat the returned sql rows
function formatChat(row: any) {
  return {
    id: Number(row.id),
    status: row.status,
    created_at: row.created_at,
    responded_at: row.responded_at,
    initiator: {
      id: Number(row.initiator_id),
      name: row.initiator_name,
      profile_pic: row.initiator_profile_pic,
    },
    recipient: {
      id: Number(row.recipient_id),
      name: row.recipient_name,
      profile_pic: row.recipient_profile_pic,
    },
  };
}

class Chat {
  static async findAllByUser(userId: number) {
    const result = await db.query(
      `${CHAT_SELECT_SQL}
       WHERE c.user_ID = $1 OR c.user_ID2 = $1
       ORDER BY c.created_at DESC`,
      [userId],
    );
    return result.rows.map(formatChat);
  }

  static async findById(chatId: number, userId: number) {
    await Chat.findChatRow(chatId, userId);

    const result = await db.query(`${CHAT_SELECT_SQL} WHERE c.id = $1`, [
      chatId,
    ]);
    return formatChat(result.rows[0]);
  }

  static async create({ initiator_id, recipient_id, content }: ChatData) {
    if (initiator_id === recipient_id)
      throw new BadRequestError("You cannot start a chat with yourself");

    // user must exist
    const recipient = await db.query(`SELECT id FROM "user" WHERE id = $1`, [
      recipient_id,
    ]);
    if (!recipient.rows[0])
      throw new NotFoundError(`No user with id: ${recipient_id}`);

    // only one chat per pair of users, no matter who started it
    const existing = await db.query(
      `SELECT status, user_ID FROM chat
       WHERE (user_ID = $1 AND user_ID2 = $2)
          OR (user_ID = $2 AND user_ID2 = $1)`,
      [initiator_id, recipient_id],
    );
    if (existing.rows[0]) Chat.throwExisting(existing.rows[0], initiator_id);

    const chat = await db.query(
      `INSERT INTO chat (user_ID, user_ID2) VALUES ($1, $2) RETURNING id`,
      [initiator_id, recipient_id],
    );
    const chatId = Number(chat.rows[0].id);

    try {
      await Message.create({
        chat_id: chatId,
        user_id: initiator_id,
        content,
      });
    } catch (e) {
      // if the message creation fails, delete the chat
      await db.query(`DELETE FROM chat WHERE id = $1`, [chatId]);
      throw e;
    }

    return Chat.findById(chatId, initiator_id);
  }

  /** Only the recipient can accept/decline the conversation, while the chat is "pending".
   */
  static async respond(
    chatId: number,
    userId: number,
    status: "accepted" | "declined",
  ) {
    const chat = await Chat.findChatRow(chatId, userId);

    if (Number(chat.user_id2) !== userId)
      throw new ForbiddenError("Only the recipient can answer this request");
    if (chat.status !== "pending")
      throw new BadRequestError(`This request is already ${chat.status}`);

    await db.query(
      `UPDATE chat SET status = $1, responded_at = NOW() WHERE id = $2`,
      [status, chatId],
    );
    return Chat.findById(chatId, userId);
  }

  /** Check before a message is sent   */
  static async ensureCanSendMessage(chatId: number, userId: number) {
    const chat = await Chat.findChatRow(chatId, userId);

    if (chat.status === "accepted") return;
    if (chat.status === "declined")
      throw new ForbiddenError("This conversation request was declined");

    // pending
    throw new ForbiddenError(
      Number(chat.user_id) === userId
        ? "Wait until the other user accepts your request"
        : "Accept the request first to reply",
    );
  }

  // if the user is a participant of the chat, return the chat row
  static async findChatRow(chatId: number, userId: number) {
    const result = await db.query(`SELECT * FROM chat WHERE id = $1`, [chatId]);
    const chat = result.rows[0];

    const isParticipant =
      chat &&
      (Number(chat.user_id) === userId || Number(chat.user_id2) === userId);
    if (!isParticipant) throw new NotFoundError(`No chat with id: ${chatId}`);
    return chat;
  }

  // throws the right error when the pair of users already has a chat
  private static throwExisting(
    chat: { status: string; user_id: number | string },
    initiatorId: number,
  ): never {
    if (chat.status === "pending")
      throw new BadRequestError(
        Number(chat.user_id) === initiatorId
          ? "Your request is still waiting for an answer"
          : "This user already sent you a request, check your chat requests",
      );
    if (chat.status === "declined")
      throw new BadRequestError("This conversation request was declined");
    throw new BadRequestError("You already have a conversation with this user");
  }
}

export default Chat;
