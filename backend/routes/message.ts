"use strict";

import { Router } from "express";
import { BadRequestError } from "../expressError";
import Chat from "../models/chat";
import Message from "../models/message";
import messageSchema from "../schemas/message/messageData.json";
import jsonschema, { type ValidationError } from "jsonschema";
import { ensureLoggedIn } from "../middleware/auth";

const router = Router();

/** POST /messages
 *    { chat_id, content }
 *    => {message: {id, content, is_read, sent_at, chat_id, user_id}}
 *
 * Sends a message in a chat.
 * After the first message is accepted.
 *
 * Authorization required: one of the two participants of the chat
 */
router.post("/", ensureLoggedIn, async function (req, res, next) {
  try {
    const validator = jsonschema.validate(req.body, messageSchema);
    if (!validator.valid) {
      const errs = validator.errors
        .map((e: ValidationError) => e.message)
        .join(", ");
      throw new BadRequestError(errs);
    }

    const { chat_id, content } = req.body;
    const userId = Number(res.locals.user.id);

    // check if the chat is accepted
    await Chat.ensureCanSendMessage(chat_id, userId);

    const message = await Message.create({
      chat_id,
      user_id: userId,
      content,
    });
    return res.status(201).json({ message });
  } catch (e) {
    return next(e);
  }
});

export default router;
