import "./HelpRequestDetail.css";

export type OfferAction = "accept" | "decline";

type HelpRequestDetailOfferConfirmProps = {
  action: OfferAction;
  helperName: string;
  isSubmitting: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

// pop-up for confirming accepting / declining an offer
const TEXTS: Record<
  OfferAction,
  { title: string; message: string; button: string }
> = {
  accept: {
    title: "Accept offer",
    message:
      "If you accept this offer, all the other offers of this help request will be automatically declined.",
    button: "Accept offer",
  },
  decline: {
    title: "Decline offer",
    message: "Do you really want to decline this offer?",
    button: "Decline offer",
  },
};

// owner confirms accepting / declining an offer
function HelpRequestDetailOfferConfirm({
  action,
  helperName,
  isSubmitting,
  error,
  onConfirm,
  onClose,
}: HelpRequestDetailOfferConfirmProps) {
  const { title, message, button } = TEXTS[action];

  return (
    <div className="hrd-modal-backdrop" onClick={onClose}>
      <div
        className="hrd-modal"
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <h2>{title}</h2>
        <p>Offer from {helperName}</p>
        <p>{message}</p>

        {error && <p role="alert">{error}</p>}

        <div className="hrd-modal-actions">
          <button type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : button}
          </button>
        </div>
      </div>
    </div>
  );
}

export default HelpRequestDetailOfferConfirm;
