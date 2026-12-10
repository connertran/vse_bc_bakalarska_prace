import { useEffect, useState } from "react";
import { useParams } from "react-router";
import API from "../../API/api";
import type {
  HelpRequestDetail as HelpRequestDetailData,
  HelpRequestWithCourse,
} from "../../API/types";
import getCurrentUserId from "../../auth/getCurrentUserId";
import LoggedInStatusRedirection from "../../auth/LoggedInStatusRedirection";
import { formatDateTime } from "../create_requests/timeFormatHelpers";
import MyRequestsCard from "../my_requests/MyRequestsCard";
import HelpRequestDetailPoster from "./HelpRequestDetailPoster.tsx";
import "../my_requests/MyRequests.css";
import "./HelpRequestDetail.css";

type DetailResponse = {
  id: string;
  helpRequest: HelpRequestDetailData | null;
  related: HelpRequestWithCourse[];
  error: string | null;
};

function HelpRequestDetail() {
  const { id = "" } = useParams();
  const currentUserId = API.token ? getCurrentUserId() : null;

  const [response, setResponse] = useState<DetailResponse | null>(null);

  useEffect(() => {
    // cancel when the route changed before the API finished
    let isCancelled = false;
    const requestId = Number(id);

    async function loadHelpRequest() {
      try {
        const [helpRequest, related] = await Promise.all([
          API.getHelpRequest(requestId),
          API.getRelatedHelpRequests(requestId),
        ]);
        if (!isCancelled)
          setResponse({ id, helpRequest, related, error: null });
      } catch (err) {
        console.error("Failed to load the help request:", err);
        if (!isCancelled)
          setResponse({
            id,
            helpRequest: null,
            related: [],
            error: Array.isArray(err) ? err.join(", ") : "Request failed",
          });
      }
    }

    // we assume that this is always true
    // because if the user is not logged in, the LoggedInStatusRedirection handles the redirect
    if (API.token) loadHelpRequest();
    return () => {
      isCancelled = true;
    };
  }, [id]);

  const isLoading = response?.id !== id;
  const helpRequest = isLoading ? null : response.helpRequest;
  const related = isLoading ? [] : response.related;

  return (
    <main className="hrd-page">
      <LoggedInStatusRedirection />

      {isLoading && <p>Loading...</p>}
      {!isLoading && response.error && <p role="alert">{response.error}</p>}

      {helpRequest && (
        <>
          <header className="hrd-header">
            <h1>{helpRequest.title}</h1>
            <ul className="hrd-meta">
              {helpRequest.course_code && (
                <li>
                  {helpRequest.course_code} - {helpRequest.course_name}
                </li>
              )}
              {helpRequest.university_name && (
                <li>
                  {helpRequest.university_name}
                  {helpRequest.faculty_name && `, ${helpRequest.faculty_name}`}
                </li>
              )}
              <li>Posted: {formatDateTime(helpRequest.created_at)}</li>
              <li className="hrd-deadline">
                Response deadline: {formatDateTime(helpRequest.deadline)}
              </li>
            </ul>
          </header>

          <div className="hrd-layout">
            <section className="hrd-main">
              <div className="hrd-box">
                <h2>Details</h2>
                <p className="hrd-description">{helpRequest.description}</p>
              </div>

              <ul className="hrd-chips">
                <li>Status: {helpRequest.status}</li>
                <li>Urgency: {helpRequest.urgency ?? "Not specified"}</li>
                <li>
                  Budget:{" "}
                  {helpRequest.budget
                    ? `${helpRequest.budget} CZK`
                    : "Not specified"}
                </li>
              </ul>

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
            </section>

            <aside className="hrd-side">
              <HelpRequestDetailPoster
                helpRequest={helpRequest}
                // to show "send offer" button or "portfolio" button, if owner
                isOwner={Number(currentUserId) === Number(helpRequest.user_id)}
              />
            </aside>
          </div>
        </>
      )}
    </main>
  );
}

export default HelpRequestDetail;
