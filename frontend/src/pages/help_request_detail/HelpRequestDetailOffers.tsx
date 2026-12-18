import { useState } from "react";
import API from "../../API/api";
import type { HelpRequestOffer } from "../../API/types";
import CardOffer from "./CardOffer";
import HelpRequestDetailOfferConfirm, {
  type OfferAction,
} from "./HelpRequestDetailOfferConfirm";
import HelpRequestDetailOfferLocked from "./HelpRequestDetailOfferLocked";

type HelpRequestDetailOffersProps = {
  helpRequestId: number;
  // offers can be accepted / declined only after the response deadline (status "in progress")
  canRespond: boolean;
  deadline: string;
  offers: HelpRequestOffer[];
  // after accept / decline, update the offers list - parent component updates and pass down as prop
  onOffersChange: (offers: HelpRequestOffer[]) => void;
};

type PendingAction = { offer: HelpRequestOffer; action: OfferAction };

// owner view: show list of ranked helpers
function HelpRequestDetailOffers({
  helpRequestId,
  canRespond,
  deadline,
  offers,
  onOffersChange,
}: HelpRequestDetailOffersProps) {
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );
  const [isLockedOpen, setIsLockedOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openConfirm(offer: HelpRequestOffer, action: OfferAction) {
    // before the response deadline => show the info pop-up telling the owner that offers cannot be accepted / declined before the deadline
    if (!canRespond) return setIsLockedOpen(true);

    setError(null);
    setPendingAction({ offer, action }); // open the pop-up
  }

  function closeConfirm() {
    setPendingAction(null);
    setError(null);
  }

  async function handleConfirm() {
    if (!pendingAction) return;
    const { offer, action } = pendingAction;

    setIsSubmitting(true);
    setError(null);
    try {
      const updatedOffers = await API.updateOfferStatus(
        helpRequestId,
        offer.user.id,
        action === "accept" ? "accepted" : "rejected",
      );
      onOffersChange(updatedOffers);
      setPendingAction(null);
    } catch (err) {
      console.error("Failed to update the offer:", err);
      setError(Array.isArray(err) ? err.join(", ") : "Request failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="hrd-box">
      <h2>Offers ({offers.length})</h2>

      {offers.length === 0 ? (
        <p>No one has sent an offer yet.</p>
      ) : (
        <ol className="hrd-offers">
          {offers.map((offer, index) => (
            <li key={offer.user.id}>
              <CardOffer
                offer={offer}
                rank={index + 1}
                onAccept={() => openConfirm(offer, "accept")}
                onDecline={() => openConfirm(offer, "decline")}
              />
            </li>
          ))}
        </ol>
      )}

      {isLockedOpen && (
        <HelpRequestDetailOfferLocked
          deadline={deadline}
          onClose={() => setIsLockedOpen(false)}
        />
      )}

      {pendingAction && (
        <HelpRequestDetailOfferConfirm
          action={pendingAction.action}
          helperName={pendingAction.offer.user.name}
          isSubmitting={isSubmitting}
          error={error}
          onConfirm={handleConfirm}
          onClose={closeConfirm}
        />
      )}
    </div>
  );
}

export default HelpRequestDetailOffers;
