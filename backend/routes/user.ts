"use strict";

import { Router } from "express";
import express from "express";
import User from "../models/user";
import { ensureLoggedIn } from "../middleware/auth";
import { parseId, parseSearchText } from "./helperFunctions";
import { BadRequestError } from "../expressError";
const router = Router();

/** GET /users/ => {users: [{id, name, email, alt_email, tel_number, profile_pic, bio, year_of_study, university_ID, role, hourly_rate}, ...]}
 *
 * Returns list of all users.
 *
 * Authorization required: logged in
 *
 */
router.get("/", ensureLoggedIn, async function (req, res, next) {
  try {
    const users = await User.listAllUsers();
    return res.json({ users });
  } catch (e) {
    return next(e);
  }
});

/** GET /users/recommended => {users: [{id, name, profile_pic, bio, year_of_study, university_id, hourly_rate, completed_help_requests, average_rating}, ...]}
 *
 * Returns the first 50 users (no course searched).
 * Ordered by # of completed help requests (desc), then average rating (desc).
 *
 * Authorization required: logged in
 *
 */
router.get("/recommended", ensureLoggedIn, async function (req, res, next) {
  try {
    const users = await User.findRecommended();
    return res.json({ users });
  } catch (e) {
    return next(e);
  }
});

/** GET /users/course/code?q=4IT101 => {users: [{id, name, profile_pic, bio, year_of_study, university_id, hourly_rate, completed_help_requests, average_rating}, ...]}
 *
 * Returns the first 50 users having the searched course in user_course.
 * Ordered by # of completed help requests (desc), then average rating (desc).
 *
 * Authorization required: logged in
 *
 */
router.get("/course/code", ensureLoggedIn, async function (req, res, next) {
  try {
    const q = parseSearchText(req.query.q, "Course code");
    if (!q) throw new BadRequestError("Course code is required");
    const users = await User.findByCourseCode(q);
    return res.json({ users });
  } catch (e) {
    return next(e);
  }
});

/** GET /users/course/name?q=data structures => {users: [{id, name, profile_pic, bio, year_of_study, university_id, hourly_rate, completed_help_requests, average_rating}, ...]}
 *
 * Returns the first 50 users having the searched course in user_course.
 * Ordered by # of completed help requests (desc), then average rating (desc).
 *
 * Authorization required: logged in
 *
 */
router.get("/course/name", ensureLoggedIn, async function (req, res, next) {
  try {
    const q = parseSearchText(req.query.q, "Course name");
    if (!q) throw new BadRequestError("Course name is required");
    const users = await User.findByCourseName(q);
    return res.json({ users });
  } catch (e) {
    return next(e);
  }
});

/** GET /users/:id => {user: {id, name, email, email_verified, alt_email, alt_email_verified, tel_number, profile_pic, bio, year_of_study, role, hourly_rate, university: {id, name, email_domain}, faculties: [{id, name}, ...]}}
 *
 * Authorization required: logged in
 *
 */
router.get("/:id", ensureLoggedIn, async function (req, res, next) {
  try {
    const id = parseId(req.params.id, "User id");
    const user = await User.findById(id);
    return res.json({ user });
  } catch (e) {
    return next(e);
  }
});

export default router;
