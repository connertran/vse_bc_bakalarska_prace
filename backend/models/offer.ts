"use strict";

import db from "../db";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "../expressError";
import User, { RANKED_USER_COLUMNS_SQL, RANKED_USERS_ORDER } from "./user";

type OfferData = {
  user_id: number;
  help_request_id: number;
  message: string;
  proposed_price: number;
};

class Offer {
  static async create(data: OfferData) {
    // existence check
    await User.findById(data.user_id);

    const requestResult = await db.query(
      `SELECT user_ID, status FROM help_request WHERE id = $1`,
      [data.help_request_id],
    );
    const helpRequest = requestResult.rows[0];
    if (!helpRequest)
      throw new NotFoundError(
        `No help request with id: ${data.help_request_id}`,
      );

    // only open requests accept offers
    if (helpRequest.status !== "open")
      throw new BadRequestError("This help request is not open");

    if (Number(helpRequest.user_id) === data.user_id)
      throw new BadRequestError("You cannot offer help to your own request");

    const duplicate = await db.query(
      `SELECT 1 FROM offer WHERE user_ID = $1 AND help_request_ID = $2`,
      [data.user_id, data.help_request_id],
    );
    if (duplicate.rows[0])
      throw new BadRequestError("You already sent an offer to this request");

    const result = await db.query(
      `INSERT INTO offer (message, proposed_price, status, created_at,
                          user_ID, help_request_ID)
       VALUES ($1, $2, 'pending', NOW(), $3, $4)
       RETURNING message, proposed_price, status, created_at,
                 user_ID AS user_id, help_request_ID AS help_request_id`,
      [data.message, data.proposed_price, data.user_id, data.help_request_id],
    );
    return result.rows[0];
  }

  static async findByUserAndHelpRequest(userId: number, helpRequestId: number) {
    const result = await db.query(
      `SELECT message, proposed_price, status, created_at,
              user_ID AS user_id, help_request_ID AS help_request_id
       FROM offer
       WHERE user_ID = $1 AND help_request_ID = $2`,
      [userId, helpRequestId],
    );
    return result.rows[0] ?? null;
  }

  static async findAllByUser(userId: number) {
    // existence check
    await User.findById(userId);

    const result = await db.query(
      `SELECT o.message, o.proposed_price, o.status, o.created_at,
              o.help_request_ID AS help_request_id,
              hr.title AS help_request_title,
              hr.status AS help_request_status,
              hr.deadline AS help_request_deadline,
              c.course_code, c.name AS course_name
       FROM offer o
       JOIN help_request hr ON hr.id = o.help_request_ID
       LEFT JOIN help_request_course hrc ON hrc.help_request_ID = hr.id
       LEFT JOIN course c ON c.id = hrc.course_ID
       WHERE o.user_ID = $1
       ORDER BY o.created_at DESC`,
      [userId],
    );
    return result.rows;
  }

  // find all offers
  static async findAllByHelpRequest(
    helpRequestId: number,
    requester: { id: number; isAdmin: boolean },
  ) {
    const requestResult = await db.query(
      `SELECT user_ID FROM help_request WHERE id = $1`,
      [helpRequestId],
    );
    const helpRequest = requestResult.rows[0];
    if (!helpRequest)
      throw new NotFoundError(`No help request with id: ${helpRequestId}`);

    const isOwner = Number(helpRequest.user_id) === Number(requester.id);
    if (!isOwner && !requester.isAdmin)
      throw new ForbiddenError("Only the owner can see the offers");

    const result = await db.query(
      `SELECT o.message, o.proposed_price, o.status, o.created_at,
              ${RANKED_USER_COLUMNS_SQL}
       FROM offer o
       JOIN "user" u ON u.id = o.user_ID
       WHERE o.help_request_ID = $1
       ${RANKED_USERS_ORDER}, o.created_at`,
      [helpRequestId],
    );

    return result.rows.map(
      ({ message, proposed_price, status, created_at, ...user }) => ({
        message,
        proposed_price,
        status,
        created_at,
        user,
      }),
    );
  }
}

export default Offer;
