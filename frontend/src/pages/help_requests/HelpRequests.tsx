import { useEffect, useState } from "react";
import API from "../../API/api";
import type { HelpRequestWithCourse, UserOffer } from "../../API/types";
import getCurrentUserId from "../../auth/getCurrentUserId";
import LoggedInStatusRedirection from "../../auth/LoggedInStatusRedirection";
import ListHelpRequests from "./ListHelpRequests";
import ListMyOffers from "./ListMyOffers";
import SegmentedControlHelpRequests, {
  type Segment,
} from "./SegmentedControlHelpRequests";
import "../my_requests/MyRequests.css";

function HelpRequests() {
  const userId = API.token ? getCurrentUserId() : null;

  const [segment, setSegment] = useState<Segment>("requests");
  const [requests, setRequests] = useState<HelpRequestWithCourse[]>([]);
  const [offers, setOffers] = useState<UserOffer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    const id = userId;
    let isCurrent = true;

    async function loadRequests() {
      try {
        // loading help requests & own offers (newest first)
        const [requestsData, offersData] = await Promise.all([
          API.getPortfolioHelpRequests(id),
          API.getUserOffers(id),
        ]);
        if (isCurrent) {
          setRequests(requestsData);
          setOffers(offersData);
        }
      } catch (err) {
        console.error("Failed to load the help requests:", err);
        if (isCurrent) setError("Could not load help requests.");
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadRequests();
    return () => {
      isCurrent = false;
    };
  }, [userId]);

  const isRequestsSegment = segment === "requests";
  // loaded successfully => show the list
  const isLoaded = !isLoading && !error;

  return (
    <main className="mr-page">
      <LoggedInStatusRedirection />
      <h1>Help requests</h1>

      <SegmentedControlHelpRequests segment={segment} onChange={setSegment} />

      {isLoading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}

      {isRequestsSegment ? (
        <ListHelpRequests requests={requests} isLoaded={isLoaded} />
      ) : (
        <ListMyOffers offers={offers} isLoaded={isLoaded} />
      )}
    </main>
  );
}

export default HelpRequests;
