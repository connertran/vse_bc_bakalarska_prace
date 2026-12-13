"use strict";

import db from "../db";
import { BadRequestError, NotFoundError } from "../expressError";
import User from "./user";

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
}

export default Offer;
