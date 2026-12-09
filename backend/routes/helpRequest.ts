"use strict";

import { Router } from "express";
import { BadRequestError, ForbiddenError } from "../expressError";
import HelpRequest from "../models/helpRequest";
import User from "../models/user";
import helpRequestSchema from "../schemas/helpRequest/helpRequestData.json";
import jsonschema, { type ValidationError } from "jsonschema";
import { ensureLoggedIn } from "../middleware/auth";
import { parseId } from "./helperFunctions";

const router = Router();

/** GET /help-requests => {helpRequests: [{id, title, description, budget,
 *    urgency, status, deadline, created_at, updated_at, user_id}, ...]}
 *
 * Order: newest first.
 *
 * Authorization required: logged in
 */
router.get("/", ensureLoggedIn, async function (req, res, next) {
  try {
    const helpRequests = await HelpRequest.findAll();
    return res.json({ helpRequests });
  } catch (e) {
    return next(e);
  }
});

/** GET /help-requests/users/:userId => {helpRequests: [...]}
 *
 * Order: newest first.
 *
 * Authorization required: logged in
 */
router.get("/users/:userId", ensureLoggedIn, async function (req, res, next) {
  try {
    const userId = parseId(req.params.userId, "User id");
    const helpRequests = await HelpRequest.findAllByUserId(userId);
    return res.json({ helpRequests });
  } catch (e) {
    return next(e);
  }
});

/** POST /help-requests/
 *    { user_id, title, description, deadline, budget, urgency, course_id }
 *    => {helpRequest: {id, title, description, budget, urgency, status,
 *        deadline, created_at, updated_at, user_id, course_id}}
 *
 * Authorization required: the request owner themselves or an admin
 */
router.post("/", ensureLoggedIn, async function (req, res, next) {
  try {
    const validator = jsonschema.validate(req.body, helpRequestSchema);
    if (!validator.valid) {
      const errs = validator.errors
        .map((e: ValidationError) => e.message)
        .join(", ");
      throw new BadRequestError(errs);
    }

    // user identity check
    const owner = await User.findById(req.body.user_id);
    const isSelf = owner.email === res.locals.user.email;
    if (!isSelf && !res.locals.user.isAdmin)
      throw new ForbiddenError("You can only create requests for yourself");

    const helpRequest = await HelpRequest.create(req.body);
    return res.status(201).json({ helpRequest });
  } catch (e) {
    return next(e);
  }
});

export default router;
