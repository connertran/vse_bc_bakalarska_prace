import { Link } from "react-router";
import type { HelpRequestWithCourse } from "../../API/types";
import { formatDateTime } from "../create_requests/timeFormatHelpers";

type MyRequestsCardProps = {
  request: HelpRequestWithCourse;
};

function MyRequestsCard({ request }: MyRequestsCardProps) {
  const {
    id,
    title,
    description,
    status,
    urgency,
    budget,
    deadline,
    created_at,
    course_code,
    course_name,
  } = request;

  return (
    // the whole card links to the help request detail page
    <Link to={`/help-requests/${id}`} className="mr-card-link">
      <article className="mr-card">
        {course_code && (
          <p className="mr-course">
            {course_code} - {course_name}
          </p>
        )}

        <header className="mr-card-header">
          <h2>{title}</h2>
          <span className="mr-status">{status}</span>
        </header>

        <p>{description}</p>

        <ul className="mr-meta">
          {urgency && <li>Urgency: {urgency}</li>}
          {budget && <li>Budget: {budget} CZK</li>}
          <li>Posted: {formatDateTime(created_at)}</li>
          <li>Response deadline: {formatDateTime(deadline)}</li>
        </ul>
      </article>
    </Link>
  );
}

export default MyRequestsCard;
