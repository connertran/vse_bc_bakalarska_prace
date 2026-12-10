import { useEffect, useState } from "react";
import API from "../../API/api";
import type { HelpRequestWithCourse } from "../../API/types";
import getCurrentUserId from "../../auth/getCurrentUserId";
import LoggedInStatusRedirection from "../../auth/LoggedInStatusRedirection";
import MyRequestsCard from "./MyRequestsCard.tsx";
import "./MyRequests.css";

function MyRequests() {
  const userId = API.token ? getCurrentUserId() : null;

  const [requests, setRequests] = useState<HelpRequestWithCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    const id = userId;
    let isCurrent = true;

    async function loadMyRequests() {
      try {
        const data = await API.getUserHelpRequests(id);
        if (isCurrent) setRequests(data);
      } catch (err) {
        console.error("Failed to load the requests:", err);
        if (isCurrent) setError("Could not load your requests.");
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadMyRequests();
    return () => {
      isCurrent = false;
    };
  }, [userId]);

  return (
    <main className="mr-page">
      <LoggedInStatusRedirection />
      <h1>My requests</h1>

      {isLoading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {!isLoading && !error && requests.length === 0 && (
        <p>You haven't posted any requests yet.</p>
      )}

      <ul className="mr-list">
        {requests.map((request) => (
          <li key={request.id}>
            <MyRequestsCard request={request} />
          </li>
        ))}
      </ul>
    </main>
  );
}

export default MyRequests;
