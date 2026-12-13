"use strict";

import { Router } from "express";
import { BadRequestError } from "../expressError";
import Offer from "../models/offer";
import offerSchema from "../schemas/offer/offerData.json";
import jsonschema, { type ValidationError } from "jsonschema";
import { ensureCorrectUserOrAdmin } from "../middleware/auth";

const router = Router();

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

export default router;
