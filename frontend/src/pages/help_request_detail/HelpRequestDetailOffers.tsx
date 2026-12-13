import type { HelpRequestOffer } from "../../API/types";
import CardOffer from "./CardOffer";

type HelpRequestDetailOffersProps = {
  offers: HelpRequestOffer[];
};

// owner view: show list of ranked helpers
function HelpRequestDetailOffers({ offers }: HelpRequestDetailOffersProps) {
  return (
    <div className="hrd-box">
      <h2>Offers ({offers.length})</h2>

      {offers.length === 0 ? (
        <p>No one has sent an offer yet.</p>
      ) : (
        <ol className="hrd-offers">
          {offers.map((offer, index) => (
            <li key={offer.user.id}>
              <CardOffer offer={offer} rank={index + 1} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default HelpRequestDetailOffers;
