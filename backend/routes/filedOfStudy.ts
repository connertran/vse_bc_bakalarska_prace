"use strict";

import { Router } from "express";
import { BadRequestError } from "../expressError";
import FieldOfStudy from "../models/fieldOfStudy";
import fieldOfStudySchema from "../schemas/fieldOfStudy/fieldOfStudy.json";
import jsonschema, { type ValidationError } from "jsonschema";
import { ensureAdmin, ensureCorrectUserOrAdmin } from "../middleware/auth";
import { parseId } from "./helperFunctions";
const router = Router();

/** GET /fields-of-study/:id => {fieldOfStudy: {id, name, faculty_id}}
 *
 * Returns a field of study by id.
 *
 * Authorization required: none
 *
 */
router.get("/:id", async function (req, res, next) {
  try {
    const id = parseId(req.params.id, "Field of study id");
    const fieldOfStudy = await FieldOfStudy.findById(id);
    return res.json({ fieldOfStudy });
  } catch (e) {
    return next(e);
  }
});

/** POST /fields-of-study/ { name, faculty } => {fieldOfStudy: {id, name, faculty_id}}
 *
 *
 * Authorization required: admin
 *
 */
router.post("/", ensureAdmin, async function (req, res, next) {
  try {
    const validator = jsonschema.validate(req.body, fieldOfStudySchema);
    if (!validator.valid) {
      const errs = validator.errors
        .map((e: ValidationError) => e.message)
        .join(", ");
      throw new BadRequestError(errs);
    }
    const fieldOfStudy = await FieldOfStudy.create(req.body);
    return res.status(201).json({ fieldOfStudy });
  } catch (e) {
    return next(e);
  }
});

/** POST /fields-of-study/:fieldOfStudyId/users/:userId => {fieldOfStudy: {id, name, faculty_id}}

 * Authorization required: the user themselves or an admin
 *
 */
router.post(
  "/:fieldOfStudyId/users/:userId",
  // user can only change their own fields of study
  ensureCorrectUserOrAdmin("userId"),
  async function (req, res, next) {
    try {
      const fieldOfStudyId = parseId(
        req.params.fieldOfStudyId,
        "Field of study id",
      );
      const userId = parseId(req.params.userId, "User id");

      const fieldOfStudy = await FieldOfStudy.addUserToFieldOfStudy(
        userId,
        fieldOfStudyId,
      );
      return res.status(201).json({ fieldOfStudy });
    } catch (e) {
      return next(e);
    }
  },
);

export default router;
