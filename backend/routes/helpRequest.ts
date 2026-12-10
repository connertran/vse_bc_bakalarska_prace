"use strict";

import { Router } from "express";
import { BadRequestError, ForbiddenError } from "../expressError";
import HelpRequest from "../models/helpRequest";
import User from "../models/user";
import helpRequestSchema from "../schemas/helpRequest/helpRequestData.json";
import jsonschema, { type ValidationError } from "jsonschema";
import { ensureLoggedIn, ensureCorrectUserOrAdmin } from "../middleware/auth";
import { parseId } from "./helperFunctions";

const router = Router();

/** GET /help-requests => {helpRequests: [{id, title, description, budget,
 *    urgency, status, deadline, created_at, updated_at, user_id,
 *    course_id, course_code, course_name}, ...]}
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

/** GET /help-requests/users/:userId => {helpRequests: [{id, title,
 *    description, budget, urgency, status, deadline, created_at, updated_at,
 *    user_id, course_id, course_code, course_name}, ...]}
 *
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

/** GET /help-requests/users/:userId/portfolio => {helpRequests: [...]}
 *
 * Help requests for the courses in the user's portfolio.
 * Order: newest first.
 *
 * Authorization required: the user themselves or an admin
 */
router.get(
  "/users/:userId/portfolio",
  // the feed is personal => only the user themselves or an admin
  ensureCorrectUserOrAdmin("userId"),
  async function (req, res, next) {
    try {
      const userId = parseId(req.params.userId, "User id");
      const helpRequests = await HelpRequest.findAllByUserPortfolio(userId);
      return res.json({ helpRequests });
    } catch (e) {
      return next(e);
    }
  },
);

/** GET /help-requests/:id/related => {helpRequests: [...]}
 *
 * Return 10 other help requests of the same course (for recommendations)
 *
 * Authorization required: logged in
 */
router.get("/:id/related", ensureLoggedIn, async function (req, res, next) {
  try {
    const id = parseId(req.params.id, "Help request id");
    const helpRequests = await HelpRequest.findRelated(id);
    return res.json({ helpRequests });
  } catch (e) {
    return next(e);
  }
});

/** GET /help-requests/:id => {helpRequest: {id, title, description, budget,
 *    urgency, status, deadline, created_at, updated_at, user_id, course_id,
 *    course_code, course_name, faculty_name, university_name, poster_name,
 *    poster_profile_pic, poster_email_verified, poster_university_name,
 *    poster_faculty_name}}
 *
 * Authorization required: logged in
 */
router.get("/:id", ensureLoggedIn, async function (req, res, next) {
  try {
    const id = parseId(req.params.id, "Help request id");
    const helpRequest = await HelpRequest.findById(id);
    return res.json({ helpRequest });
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
