import { formatDateTime } from "../create_requests/timeFormatHelpers";
import "./HelpRequestDetail.css";

type HelpRequestDetailOfferLockedProps = {
  deadline: string; // response deadline (ISO date-time)
  onClose: () => void;
};

// pop-up: to prevent the HR owner from accepting / declining offers before the response deadline
function HelpRequestDetailOfferLocked({
  deadline,
  onClose,
}: HelpRequestDetailOfferLockedProps) {
  return (
    <div className="hrd-modal-backdrop" onClick={onClose}>
      <div
        className="hrd-modal"
        role="dialog"
        aria-label="Response deadline"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Response deadline</h2>
        <p>
          You can only accept or decline offers after the response deadline (
          {formatDateTime(deadline)}).
        </p>

        <div className="hrd-modal-actions">
          <button type="button" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

export default HelpRequestDetailOfferLocked;
