import type { HelpRequestWithCourse } from "../../API/types";
import MyRequestsCard from "../my_requests/MyRequestsCard";
import "../my_requests/MyRequests.css";

type ListHelpRequestsProps = {
  requests: HelpRequestWithCourse[];
  isLoaded: boolean;
};

// all help requests for the user's portfolio courses
function ListHelpRequests({ requests, isLoaded }: ListHelpRequestsProps) {
  return (
    <>
      {isLoaded && requests.length === 0 && (
        <p>No help requests for the courses in your portfolio yet.</p>
      )}

      <ul className="mr-list">
        {requests.map((request) => (
          <li key={request.id}>
            <MyRequestsCard request={request} />
          </li>
        ))}
      </ul>
    </>
  );
}

export default ListHelpRequests;
