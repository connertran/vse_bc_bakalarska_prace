import { useEffect, useState } from "react";
import { useParams } from "react-router";
import API from "../../API/api";
import type {
  HelpRequestDetail as HelpRequestDetailData,
  HelpRequestOffer,
  HelpRequestWithCourse,
} from "../../API/types";
import getCurrentUserId from "../../auth/getCurrentUserId";
import LoggedInStatusRedirection from "../../auth/LoggedInStatusRedirection";
import { formatDateTime } from "../create_requests/timeFormatHelpers";
import HelpRequestDetailOffers from "./HelpRequestDetailOffers.tsx";
import HelpRequestDetailPoster from "./HelpRequestDetailPoster.tsx";
import HelpRequestDetailRelated from "./HelpRequestDetailRelated.tsx";
import "./HelpRequestDetail.css";

type DetailResponse = {
  id: string;
  helpRequest: HelpRequestDetailData | null;
  related: HelpRequestWithCourse[]; // loaded for non-owner
  offers: HelpRequestOffer[]; // loaded for help request owner
  hasSentOffer: boolean;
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
        const helpRequest = await API.getHelpRequest(requestId);
        const isOwner = Number(currentUserId) === Number(helpRequest.user_id);

        // owner => show list of ranked helpers, others => related requests
        let related: HelpRequestWithCourse[] = [];
        let offers: HelpRequestOffer[] = [];
        let hasSentOffer = false;
        if (isOwner) offers = await API.getHelpRequestOffers(requestId);
        else {
          const [relatedRequests, userOffer] = await Promise.all([
            API.getRelatedHelpRequests(requestId),
            currentUserId ? API.getUserOffer(currentUserId, requestId) : null,
          ]);
          related = relatedRequests;
          hasSentOffer = userOffer !== null;
        }

        if (!isCancelled)
          setResponse({
            id,
            helpRequest,
            related,
            offers,
            hasSentOffer,
            error: null,
          });
      } catch (err) {
        console.error("Failed to load the help request:", err);
        if (!isCancelled)
          setResponse({
            id,
            helpRequest: null,
            related: [],
            offers: [],
            hasSentOffer: false,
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
  }, [id, currentUserId]);

  const isLoading = response?.id !== id;
  const helpRequest = isLoading ? null : response.helpRequest;
  const related = isLoading ? [] : response.related;
  const offers = isLoading ? [] : response.offers;
  const isOwner =
    helpRequest !== null &&
    Number(currentUserId) === Number(helpRequest.user_id);

  // after accept / decline, update the offers list
  function handleOffersChange(updatedOffers: HelpRequestOffer[]) {
    setResponse((prev) => (prev ? { ...prev, offers: updatedOffers } : prev));
  }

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

              {isOwner ? (
                // if own onwer show list of ranked helpers
                <HelpRequestDetailOffers
                  helpRequestId={helpRequest.id}
                  // after the response deadline -> status "in progress"
                  canRespond={helpRequest.status === "in progress"}
                  deadline={helpRequest.deadline}
                  offers={offers}
                  onOffersChange={handleOffersChange}
                />
              ) : (
                <HelpRequestDetailRelated related={related} />
              )}
            </section>

            <aside className="hrd-side">
              <HelpRequestDetailPoster
                helpRequest={helpRequest}
                // to show "send offer" button or "portfolio" button, if owner
                isOwner={isOwner}
                // to show "offer sent" instead of "offer help"
                hasSentOffer={response?.hasSentOffer ?? false}
              />
            </aside>
          </div>
        </>
      )}
    </main>
  );
}

export default HelpRequestDetail;
