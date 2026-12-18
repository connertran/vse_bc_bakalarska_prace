"use strict";

import db from "../db";
import { BadRequestError, NotFoundError } from "../expressError";
import User from "./user";

type HelpRequestData = {
  user_id: number;
  title: string;
  description: string;
  budget?: number;
  urgency?: string;
  deadline: string; // ISO date-time
  course_id?: number;
};

// after the deadline the status is set to "in progress"
const HELP_REQUEST_STATUS_SQL = `CASE
                WHEN hr.status = 'open' AND hr.deadline <= NOW()
                THEN 'in progress'
                ELSE hr.status
              END`;

// SELECT columns for help requests response
const HELP_REQUEST_COLUMNS = `hr.id, hr.title, hr.description, hr.budget,
              hr.urgency, ${HELP_REQUEST_STATUS_SQL} AS status,
              hr.deadline, hr.created_at,
              hr.updated_at, hr.user_ID,
              c.id AS course_id, c.course_code, c.name AS course_name`;

// A help request is created with (at most) one course,
// so plain joins give one row per request.
class HelpRequest {
  static async findAll() {
    const result = await db.query(
      `SELECT ${HELP_REQUEST_COLUMNS}
       FROM help_request hr
       LEFT JOIN help_request_course hrc ON hrc.help_request_ID = hr.id
       LEFT JOIN course c ON c.id = hrc.course_ID
       ORDER BY hr.created_at DESC`,
    );
    return result.rows;
  }

  static async findAllByUserId(userId: number) {
    // existence check
    await User.findById(userId);

    const result = await db.query(
      `SELECT ${HELP_REQUEST_COLUMNS}
       FROM help_request hr
       LEFT JOIN help_request_course hrc ON hrc.help_request_ID = hr.id
       LEFT JOIN course c ON c.id = hrc.course_ID
       WHERE hr.user_ID = $1
       ORDER BY hr.created_at DESC`,
      [userId],
    );
    return result.rows;
  }

  // all help requests whicch have course inside the user's portfolio
  static async findAllByUserPortfolio(userId: number) {
    // existence check
    await User.findById(userId);

    const result = await db.query(
      `SELECT ${HELP_REQUEST_COLUMNS}
       FROM help_request hr
       JOIN help_request_course hrc ON hrc.help_request_ID = hr.id
       JOIN course c ON c.id = hrc.course_ID
       JOIN user_course uc ON uc.course_ID = c.id
       WHERE uc.user_ID = $1
       ORDER BY hr.created_at DESC`,
      [userId],
    );
    return result.rows;
  }

  // find help request with its course, faculty and university by id
  static async findById(id: number) {
    const result = await db.query(
      `SELECT ${HELP_REQUEST_COLUMNS},
              f.name AS faculty_name,
              uni.name AS university_name
       FROM help_request hr
       LEFT JOIN help_request_course hrc ON hrc.help_request_ID = hr.id
       LEFT JOIN course c ON c.id = hrc.course_ID
       LEFT JOIN faculty f ON f.id = c.faculty_ID
       LEFT JOIN university uni ON uni.id = f.university_ID
       WHERE hr.id = $1`,
      [id],
    );
    const helpRequest = result.rows[0];
    if (!helpRequest) throw new NotFoundError(`No help request with id: ${id}`);

    const poster = await User.findById(helpRequest.user_id);

    return {
      ...helpRequest,
      poster_name: poster.name,
      poster_profile_pic: poster.profile_pic,
      poster_email_verified: poster.email_verified,
      poster_alt_email_verified: poster.alt_email_verified,
      poster_university_name: poster.university?.name ?? null,
      poster_faculty_name: poster.faculties[0]?.name ?? null,
    };
  }

  // return other courses of the same course
  static async findRelated(id: number) {
    const courseResult = await db.query(
      `SELECT course_ID FROM help_request_course WHERE help_request_ID = $1`,
      [id],
    );
    const courseId = courseResult.rows[0]?.course_id;
    if (!courseId) return [];

    const result = await db.query(
      `SELECT ${HELP_REQUEST_COLUMNS}
       FROM help_request hr
       JOIN help_request_course hrc ON hrc.help_request_ID = hr.id
       JOIN course c ON c.id = hrc.course_ID
       WHERE c.id = $1 AND hr.id <> $2
       ORDER BY hr.created_at DESC
       LIMIT 10`,
      [courseId, id],
    );
    return result.rows;
  }

  static async create(data: HelpRequestData) {
    // existence check
    await User.findById(data.user_id);

    // deadline validity
    if (new Date(data.deadline).getTime() <= Date.now())
      throw new BadRequestError("Deadline must be in the future");

    // course validity
    if (data.course_id) {
      const course = await db.query(`SELECT id FROM course WHERE id = $1`, [
        data.course_id,
      ]);
      if (!course.rows[0])
        throw new BadRequestError(`No course with id: ${data.course_id}`);
    }

    const result = await db.query(
      `INSERT INTO help_request (title, description, budget, urgency, status,
                                 deadline, created_at, updated_at, user_ID)
       VALUES ($1, $2, $3, $4, 'open', $5, NOW(), NOW(), $6)
       RETURNING id, title, description, budget, urgency, status,
                 deadline, created_at, updated_at, user_ID`,
      [
        data.title,
        data.description,
        data.budget ?? null,
        data.urgency ?? null,
        data.deadline,
        data.user_id,
      ],
    );
    const helpRequest = result.rows[0];

    // if course_id is provided, connect course to help request
    if (data.course_id)
      await db.query(
        `INSERT INTO help_request_course (help_request_ID, course_ID)
         VALUES ($1, $2)`,
        [helpRequest.id, data.course_id],
      );

    return { ...helpRequest, course_id: data.course_id ?? null };
  }
}

export { HELP_REQUEST_STATUS_SQL };
export default HelpRequest;
