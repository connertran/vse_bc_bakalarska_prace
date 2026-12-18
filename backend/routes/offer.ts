"use strict";

import { Router } from "express";
import { BadRequestError } from "../expressError";
import Offer from "../models/offer";
import offerSchema from "../schemas/offer/offerData.json";
import offerStatusSchema from "../schemas/offer/offerStatusData.json";
import jsonschema, { type ValidationError } from "jsonschema";
import { ensureLoggedIn, ensureCorrectUserOrAdmin } from "../middleware/auth";
import { parseId } from "./helperFunctions";

const router = Router();

/** GET /offers/help-requests/:helpRequestId
 *    => {offers: [{message, proposed_price, status, created_at,
 *        user: {id, name, profile_pic, bio, year_of_study, university_id,
 *        hourly_rate, email_verified, alt_email_verified, university_name,
 *        study_program, course_codes, completed_help_requests,
 *        average_rating}}, ...]}
 *
 * All offers + helpers who sent the offers to the help request
 * Ranked: # of completed help requests (desc), then average rating (desc).
 *
 * Authorization required: the owner of the help request or an admin
 */
router.get(
  "/help-requests/:helpRequestId",
  ensureLoggedIn,
  async function (req, res, next) {
    try {
      const helpRequestId = parseId(
        req.params.helpRequestId,
        "Help request id",
      );
      const { id, isAdmin } = res.locals.user;
      const offers = await Offer.findAllByHelpRequest(helpRequestId, {
        id: Number(id),
        isAdmin: Boolean(isAdmin),
      });
      return res.json({ offers });
    } catch (e) {
      return next(e);
    }
  },
);

/** GET /offers/users/:userId
 *    => {offers: [{message, proposed_price, status, created_at,
 *        help_request_id, help_request_title, help_request_status,
 *        help_request_deadline, course_code, course_name}, ...]}
 *
 * All offers sent by the user. Order: newest first.
 *
 * Authorization required: the user themselves or an admin
 */
router.get(
  "/users/:userId",
  ensureCorrectUserOrAdmin("userId"),
  async function (req, res, next) {
    try {
      const userId = parseId(req.params.userId, "User id");
      const offers = await Offer.findAllByUser(userId);
      return res.json({ offers });
    } catch (e) {
      return next(e);
    }
  },
);

/** GET /offers/users/:userId/help-requests/:helpRequestId
 *    => {offer: {message, proposed_price, status, created_at, user_id,
 *        help_request_id} | null}
 *
 *   If the user already sent an offer to a help request
 *
 * Authorization required: the helper (userId) themselves or an admin
 */
router.get(
  "/users/:userId/help-requests/:helpRequestId",
  ensureCorrectUserOrAdmin("userId"),
  async function (req, res, next) {
    try {
      const userId = parseId(req.params.userId, "User id");
      const helpRequestId = parseId(
        req.params.helpRequestId,
        "Help request id",
      );
      const offer = await Offer.findByUserAndHelpRequest(userId, helpRequestId);
      return res.json({ offer });
    } catch (e) {
      return next(e);
    }
  },
);

/** POST /offers/
 *    { user_id, help_request_id, message, proposed_price }
 *    => {offer: {message, proposed_price, status, created_at, user_id,
 *        help_request_id}}
 *
 * The offer starts with status "pending".
 *
 * Authorization required: the helper (user_id) themselves or an admin
 */
// the helper (user_id in the body) must be the logged in user or an admin
router.post(
  "/",
  ensureCorrectUserOrAdmin("user_id", "body"),
  async function (req, res, next) {
    try {
      const validator = jsonschema.validate(req.body, offerSchema);
      if (!validator.valid) {
        const errs = validator.errors
          .map((e: ValidationError) => e.message)
          .join(", ");
        throw new BadRequestError(errs);
      }

      const offer = await Offer.create(req.body);
      return res.status(201).json({ offer });
    } catch (e) {
      return next(e);
    }
  },
);

/** PATCH /offers/help-requests/:helpRequestId/users/:userId
 *    { status: "accepted" | "rejected" }
 *    => {offers: [...]} (same as GET /offers/help-requests/:helpRequestId)
 *
 * Accept or decline a pending offer.
 * If the user accepts an offer, all other pending offers are rejected.
 *
 * Authorization required: the owner of the help request or an admin
 */
router.patch(
  "/help-requests/:helpRequestId/users/:userId",
  ensureLoggedIn,
  async function (req, res, next) {
    try {
      const validator = jsonschema.validate(req.body, offerStatusSchema);
      if (!validator.valid) {
        const errs = validator.errors
          .map((e: ValidationError) => e.message)
          .join(", ");
        throw new BadRequestError(errs);
      }

      const helpRequestId = parseId(
        req.params.helpRequestId,
        "Help request id",
      );
      const userId = parseId(req.params.userId, "User id");
      const { id, isAdmin } = res.locals.user;
      const offers = await Offer.updateStatus(
        helpRequestId,
        userId,
        req.body.status,
        { id: Number(id), isAdmin: Boolean(isAdmin) },
      );
      return res.json({ offers });
    } catch (e) {
      return next(e);
    }
  },
);

export default router;
