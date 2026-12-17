import { Link } from "react-router";
import type { UserOffer } from "../../API/types";
import { formatDateTime } from "../create_requests/timeFormatHelpers";

function MyOffersCard({ offer }: { offer: UserOffer }) {
  const {
    help_request_id,
    help_request_title,
    help_request_status,
    help_request_deadline,
    course_code,
    course_name,
    message,
    proposed_price,
    status,
    created_at,
  } = offer;

  return (
    <Link to={`/help-requests/${help_request_id}`} className="mr-card-link">
      <article className="mr-card">
        {course_code && (
          <p className="mr-course">
            {course_code} - {course_name}
          </p>
        )}

        <header className="mr-card-header">
          <h2>{help_request_title}</h2>
          <span className="mr-status">Offer: {status}</span>
        </header>

        <p>{message}</p>

        <ul className="mr-meta">
          <li>Your price: {Number(proposed_price)} CZK</li>
          <li>Request status: {help_request_status}</li>
          <li>Sent: {formatDateTime(created_at)}</li>
          <li>Response deadline: {formatDateTime(help_request_deadline)}</li>
        </ul>
      </article>
    </Link>
  );
}

export default MyOffersCard;
