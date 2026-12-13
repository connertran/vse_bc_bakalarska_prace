import type { HelpRequestWithCourse } from "../../API/types";
import MyRequestsCard from "../my_requests/MyRequestsCard";
import "../my_requests/MyRequests.css";

type HelpRequestDetailRelatedProps = {
  related: HelpRequestWithCourse[];
};

// other help requests from the same course
function HelpRequestDetailRelated({ related }: HelpRequestDetailRelatedProps) {
  return (
    <div className="hrd-box">
      <h2>Other help requests from the same course</h2>

      {related.length === 0 ? (
        <p>No other requests for this course.</p>
      ) : (
        <ul className="mr-list">
          {related.map((request) => (
            <li key={request.id}>
              <MyRequestsCard request={request} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default HelpRequestDetailRelated;
