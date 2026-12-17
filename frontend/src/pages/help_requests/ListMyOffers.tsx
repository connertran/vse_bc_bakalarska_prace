import { useState } from "react";
import type { UserOffer } from "../../API/types";
import MyOffersCard from "./MyOffersCard";
import SegmentedControlOfferStatus, {
  type OfferStatusFilter,
} from "./SegmentedControlOfferStatus";
import "../my_requests/MyRequests.css";

type ListMyOffersProps = {
  offers: UserOffer[];
  isLoaded: boolean;
};

// all offers sent by the user (newest first)
function ListMyOffers({ offers, isLoaded }: ListMyOffersProps) {
  const [statusFilter, setStatusFilter] = useState<OfferStatusFilter>("all");

  // keep the original order (newest first), just filter by status
  const visibleOffers =
    statusFilter === "all"
      ? offers
      : offers.filter((offer) => offer.status === statusFilter);

  return (
    <>
      <SegmentedControlOfferStatus
        status={statusFilter}
        onChange={setStatusFilter}
      />

      {isLoaded && offers.length === 0 && (
        <p>You have not sent any offers yet.</p>
      )}
      {isLoaded && offers.length > 0 && visibleOffers.length === 0 && (
        <p>You have no {statusFilter} offers.</p>
      )}

      <ul className="mr-list">
        {visibleOffers.map((offer) => (
          <li key={offer.help_request_id}>
            <MyOffersCard offer={offer} />
          </li>
        ))}
      </ul>
    </>
  );
}

export default ListMyOffers;
