import { useState } from "react";
import { Link, useNavigate } from "react-router";
import type { HelpRequestDetail } from "../../API/types";
import HelpRequestDetailOfferForm from "./HelpRequestDetailOfferForm.tsx";

type HelpRequestDetailPosterProps = {
  helpRequest: HelpRequestDetail;
  isOwner: boolean; // to show "send offer" button or "portfolio" button, if owner
};

function HelpRequestDetailPoster({
  helpRequest,
  isOwner,
}: HelpRequestDetailPosterProps) {
  const navigate = useNavigate();
  const [isOfferOpen, setIsOfferOpen] = useState(false);

  const portfolioPath = `/portfolio/${helpRequest.user_id}`;
  const school = [
    helpRequest.poster_university_name,
    helpRequest.poster_faculty_name,
  ]
    .filter(Boolean) // remove null values
    .join(", ");

  return (
    <div className="hrd-box">
      <h2>Posted by</h2>

      <div className="hrd-poster">
        {/*click the portfolio pic or name will be redirected to the portfolio page */}
        <Link to={portfolioPath}>
          <img
            className="hrd-avatar"
            src={helpRequest.poster_profile_pic}
            alt=""
            width={64}
            height={64}
          />
        </Link>
        <div>
          <p>
            <Link to={portfolioPath}>{helpRequest.poster_name}</Link>
            {helpRequest.poster_email_verified && (
              <span className="hrd-verified"> &#10003; Verified student</span>
            )}
          </p>
          {school && <p className="hrd-school">{school}</p>}
        </div>
      </div>

      {isOwner ? (
        <button
          type="button"
          className="hrd-button"
          onClick={() => navigate(portfolioPath)}
        >
          Portfolio
        </button>
      ) : (
        <button
          type="button"
          className="hrd-button"
          onClick={() => setIsOfferOpen(true)}
        >
          Offer help
        </button>
      )}

      {isOfferOpen && (
        <HelpRequestDetailOfferForm onClose={() => setIsOfferOpen(false)} />
      )}
    </div>
  );
}

export default HelpRequestDetailPoster;
