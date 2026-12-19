"use strict";

import { Router } from "express";
import { BadRequestError } from "../expressError";
import Chat from "../models/chat";
import chatSchema from "../schemas/chat/chatData.json";
import jsonschema, { type ValidationError } from "jsonschema";
import { ensureLoggedIn } from "../middleware/auth";
import { parseId } from "./helperFunctions";

const router = Router();

// chats are private: every route uses the logged in user from the token,
// ids sent by the client are never trusted for "who am I"

/** GET /chats
 *    => {chats: [{id, status, created_at, responded_at,
 *        initiator: {id, name, profile_pic},
 *        recipient: {id, name, profile_pic}}, ...]}
 *
 * All chats of the logged in user.
 * Order: newest first.
 *
 * Authorization required: logged in
 */
router.get("/", ensureLoggedIn, async function (req, res, next) {
  try {
    const chats = await Chat.findAllByUser(Number(res.locals.user.id));
    return res.json({ chats });
  } catch (e) {
    return next(e);
  }
});

/** GET /chats/:chatId
 *    => {chat: {id, status, created_at, responded_at,
 *        initiator: {...}, recipient: {...}}}
 *
 * Details of one chat.
 *
 * Authorization required: one of the two participants of the chat
 */
router.get("/:chatId", ensureLoggedIn, async function (req, res, next) {
  try {
    const chatId = parseId(req.params.chatId, "Chat id");
    const chat = await Chat.findById(chatId, Number(res.locals.user.id));
    return res.json({ chat });
  } catch (e) {
    return next(e);
  }
});

/** POST /chats
 *    { recipient_id, content }
 *    => {chat: {...}}
 *
 * Creates a chat request with an initial message. The chat starts with
 * status "pending" until the recipient accepts/declines it.
 *
 * Authorization required: logged in (the initiator is the logged in user)
 */
router.post("/", ensureLoggedIn, async function (req, res, next) {
  try {
    const validator = jsonschema.validate(req.body, chatSchema);
    if (!validator.valid) {
      const errs = validator.errors
        .map((e: ValidationError) => e.message)
        .join(", ");
      throw new BadRequestError(errs);
    }

    const chat = await Chat.create({
      initiator_id: Number(res.locals.user.id),
      recipient_id: req.body.recipient_id,
      content: req.body.content,
    });
    return res.status(201).json({ chat });
  } catch (e) {
    return next(e);
  }
});

/** PATCH /chats/:chatId/accept
 *    => {chat: {...}}
 *
 * Accepts a pending chat request.
 *
 * Authorization required: the recipient of the chat request
 */
router.patch(
  "/:chatId/accept",
  ensureLoggedIn,
  async function (req, res, next) {
    try {
      const chatId = parseId(req.params.chatId, "Chat id");
      const chat = await Chat.respond(
        chatId,
        Number(res.locals.user.id),
        "accepted",
      );
      return res.json({ chat });
    } catch (e) {
      return next(e);
    }
  },
);

/** PATCH /chats/:chatId/decline
 *    => {chat: {...}}
 *
 * Declines a pending chat request.
 *
 * Authorization required: the recipient of the chat request
 */
router.patch(
  "/:chatId/decline",
  ensureLoggedIn,
  async function (req, res, next) {
    try {
      const chatId = parseId(req.params.chatId, "Chat id");
      const chat = await Chat.respond(
        chatId,
        Number(res.locals.user.id),
        "declined",
      );
      return res.json({ chat });
    } catch (e) {
      return next(e);
    }
  },
);

export default router;
