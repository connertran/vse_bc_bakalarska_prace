import { Link } from "react-router";
import type { HelpRequestOffer } from "../../API/types";
import { formatDateTime } from "../create_requests/timeFormatHelpers";
import "./HelpRequestDetail.css";

function CardOffer({ offer, rank }: { offer: HelpRequestOffer; rank: number }) {
  const { user } = offer;
  const portfolioPath = `/portfolio/${user.id}`;
  const school = [user.university_name, user.study_program]
    .filter(Boolean) // remove null values
    .join(", ");

  return (
    <article className="hrd-offer">
      <span className="hrd-offer-rank">#{rank}</span>

      <Link to={portfolioPath}>
        <img
          className="hrd-avatar"
          src={user.profile_pic}
          alt=""
          width={56}
          height={56}
        />
      </Link>

      <div className="hrd-offer-body">
        <p className="hrd-offer-name">
          <Link to={portfolioPath}>{user.name}</Link>
          {user.email_verified && user.alt_email_verified && (
            <span className="hrd-verified"> &#10003; Verified student</span>
          )}
        </p>
        {school && <p className="hrd-school">{school}</p>}

        <p className="hrd-school">
          {user.average_rating !== null
            ? `Rating ${user.average_rating.toFixed(1)}`
            : "No reviews yet"}
          {" · "}
          {user.completed_help_requests} students helped
        </p>

        <p className="hrd-offer-message">{offer.message}</p>
        <p className="hrd-school">Sent: {formatDateTime(offer.created_at)}</p>
      </div>

      <p className="hrd-offer-price">{Number(offer.proposed_price)} CZK</p>
    </article>
  );
}
export default CardOffer;
