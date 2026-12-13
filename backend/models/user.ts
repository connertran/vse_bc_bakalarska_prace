"use strict";

import db from "../db";
import {
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} from "../expressError";
import bcrypt from "bcrypt";
import University from "./university";

type userRegisterData = {
  name: string;
  email: string;
  alt_email: string;
  password: string;
  tel_number: string;
  bio: string;
  year_of_study: number;
};

// u alias for the user table
const USER_COLUMNS_SQL = `u.id, u.name, u.profile_pic, u.bio, u.year_of_study,
  u.university_ID, u.hourly_rate, u.email_verified, u.alt_email_verified`;

const UNIVERSITY_NAME_SQL = `(SELECT name FROM university WHERE id = u.university_ID) AS university_name`;

const STUDY_PROGRAM_SQL = `(
  SELECT fos.name
  FROM user_field_of_study ufs
  JOIN field_of_study fos ON fos.id = ufs.field_of_study_ID
  WHERE ufs.user_ID = u.id
  ORDER BY fos.name
  LIMIT 1
) AS study_program`;

const COURSE_CODES_SQL = `ARRAY(
  SELECT c.course_code
  FROM user_course uc
  JOIN course c ON c.id = uc.course_ID
  WHERE uc.user_ID = u.id AND c.is_active = TRUE
  ORDER BY uc.confidence_in_explaining DESC, c.course_code
  LIMIT 3
) AS course_codes`;

const COMPLETED_HELP_REQUESTS_SQL = `(
  SELECT COUNT(*)::int
  FROM session_participant sp
  JOIN session_event se ON se.id = sp.session_event_ID
  WHERE sp.user_ID = u.id
    AND sp.role = 'provider'
    AND se.status = 'completed'
) AS completed_help_requests`;

const AVERAGE_RATING_SQL = `(
  SELECT AVG(overall_rating)::float8
  FROM review
  WHERE reviewee_ID = u.id
) AS average_rating`;

const RANKED_USER_COLUMNS_SQL = `${USER_COLUMNS_SQL},
  ${UNIVERSITY_NAME_SQL},
  ${STUDY_PROGRAM_SQL},
  ${COURSE_CODES_SQL},
  ${COMPLETED_HELP_REQUESTS_SQL},
  ${AVERAGE_RATING_SQL}`;

const RANKED_USERS_SELECT = `SELECT ${RANKED_USER_COLUMNS_SQL}
FROM "user" u`;

// RANKING RULES: # of completed help requests (desc), then average rating (desc)
const RANKED_USERS_ORDER = `ORDER BY completed_help_requests DESC, average_rating DESC NULLS LAST`;

// tables join to get users with the course in their user_course
// order by # of completed help requests (desc), then average rating (desc)
async function findUsersByCourseMatch(
  courseMatchSQL: string,
  pattern: string,
  limit: number,
) {
  const result = await db.query(
    `${RANKED_USERS_SELECT}
     WHERE u.id IN (
       SELECT uc.user_ID
       FROM user_course uc
       JOIN course c ON c.id = uc.course_ID
       WHERE c.is_active = TRUE AND ${courseMatchSQL}
     )
     ${RANKED_USERS_ORDER}
     LIMIT $2`,
    [pattern, limit],
  );
  return result.rows;
}

class User {
  /** return first 50 users (no course searched) **/
  // ranked by # of completed help requests (desc), then average rating (desc)
  static async findRecommended(limit = 50) {
    const result = await db.query(
      `${RANKED_USERS_SELECT}
       ${RANKED_USERS_ORDER}
       LIMIT $1`,
      [limit],
    );
    return result.rows;
  }

  /** return first 50 users**/
  // search by course code
  static async findByCourseCode(code: string, limit = 50) {
    // "4IT 101" => "4IT101"
    const codeWithoutSpaces = code.replace(/\s+/g, "");
    const pattern = `%${codeWithoutSpaces}%`;
    return findUsersByCourseMatch(
      `REPLACE(c.course_code, ' ', '') ILIKE $1`,
      pattern,
      limit,
    );
  }

  /** return first 50 users**/
  // search by course name
  static async findByCourseName(name: string, limit = 50) {
    const nameWithoutSpaces = name.replace(/\s+/g, "");
    const pattern = `%${nameWithoutSpaces}%`;
    return findUsersByCourseMatch(
      `REGEXP_REPLACE(c.name, '\\s+', ' ', 'g') ILIKE $1`,
      pattern,
      limit,
    );
  }

  static async checkDuplicateEmail(email: string, alt_email: string) {
    const duplicateCheck = await db.query(
      `SELECT id
       FROM "user"
       WHERE email IN ($1, $2)
          OR alt_email IN ($1, $2)`,
      [email, alt_email],
    );
    if (duplicateCheck.rows.length > 0) {
      throw new BadRequestError(
        `Email ${email} or alt_email ${alt_email} already in use`,
      );
    }
  }

  static async create(data: userRegisterData) {
    // Check if email or alt_email is already in use
    await User.checkDuplicateEmail(data.email, data.alt_email);

    // Check for valid university email domain
    const emailDomain = data.email.split("@")[1];
    const university = await University.findByEmailDomain(emailDomain);
    if (!university) {
      throw new BadRequestError("Invalid university email domain");
    }
    const universityId = university.id;

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Insert user into database
    const result = await db.query(
      `INSERT INTO "user" (name, email, alt_email, hashed_password, tel_number, bio, year_of_study, university_ID)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, email, alt_email, tel_number, bio, year_of_study, university_ID`,
      [
        data.name,
        data.email,
        data.alt_email,
        hashedPassword,
        data.tel_number,
        data.bio,
        data.year_of_study,
        universityId,
      ],
    );
    const user = result.rows[0];

    return user;
  }

  static async authenticate(email: string, password: string) {
    const result = await db.query(
      `SELECT id, name, email, alt_email, hashed_password, tel_number, bio, year_of_study, university_ID, role, hourly_rate
       FROM "user"
       WHERE email = $1 OR alt_email = $1`,
      [email],
    );
    const user = result.rows[0];
    if (!user) throw new NotFoundError(`No user with email: ${email}`);
    const isValid = await bcrypt.compare(password, user.hashed_password);
    if (!isValid) throw new UnauthorizedError("Invalid Email or Password");
    return user;
  }

  static async listAllUsers() {
    const result = await db.query(
      `SELECT id, name, email, alt_email, tel_number, profile_pic, bio, year_of_study, university_ID, role, hourly_rate
       FROM "user"
       ORDER BY id`,
    );
    return result.rows;
  }

  static async findById(id: number) {
    const result = await db.query(
      `SELECT id, name, email, email_verified, alt_email, alt_email_verified, tel_number, profile_pic, bio, year_of_study, university_ID, role, hourly_rate
       FROM "user"
       WHERE id = $1`,
      [id],
    );
    const row = result.rows[0];
    if (!row) throw new NotFoundError(`No user with id: ${id}`);

    // remove the university_id from the user object
    const { university_id, ...user } = row;

    // the user may not have a university
    const university = university_id
      ? await University.findById(university_id)
      : null;

    const facultiesResult = await db.query(
      `SELECT faculty.id, faculty.name
       FROM faculty
       JOIN user_faculty ON user_faculty.faculty_ID = faculty.id
       WHERE user_faculty.user_ID = $1
       ORDER BY faculty.name`,
      [id],
    );

    return { ...user, university, faculties: facultiesResult.rows };
  }
}

export { RANKED_USER_COLUMNS_SQL, RANKED_USERS_ORDER };
export default User;
