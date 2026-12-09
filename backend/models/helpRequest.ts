"use strict";

import db from "../db";
import { BadRequestError } from "../expressError";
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

class HelpRequest {
  static async findAll() {
    const result = await db.query(
      `SELECT id, title, description, budget, urgency, status,
              deadline, created_at, updated_at, user_ID
       FROM help_request
       ORDER BY created_at DESC`,
    );
    return result.rows;
  }

  static async findAllByUserId(userId: number) {
    // existence check
    await User.findById(userId);

    const result = await db.query(
      `SELECT id, title, description, budget, urgency, status,
              deadline, created_at, updated_at, user_ID
       FROM help_request
       WHERE user_ID = $1
       ORDER BY created_at DESC`,
      [userId],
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

export default HelpRequest;
