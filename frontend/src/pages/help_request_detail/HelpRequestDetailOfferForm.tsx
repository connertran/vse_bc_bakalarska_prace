import { useState, type FormEvent } from "react";
import API from "../../API/api";
import getCurrentUserId from "../../auth/getCurrentUserId";

const MAX_MESSAGE_LENGTH = 255;

type HelpRequestDetailOfferFormProps = {
  helpRequestId: number;
  onClose: () => void;
  onSent: () => void;
};

function HelpRequestDetailOfferForm({
  helpRequestId,
  onClose,
  onSent,
}: HelpRequestDetailOfferFormProps) {
  const [message, setMessage] = useState("");
  const [proposedPrice, setProposedPrice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    // friendly frontend checks, before backend validation
    const userId = API.token ? getCurrentUserId() : null;
    if (!userId) return setError("You need to be logged in.");
    if (!message.trim()) return setError("Please write a message.");
    if (proposedPrice === "") return setError("Please set a proposed budget.");

    setIsSubmitting(true);
    try {
      await API.createOffer({
        user_id: Number(userId),
        help_request_id: Number(helpRequestId),
        message: message.trim(),
        proposed_price: Number(proposedPrice),
      });
      onSent();
      onClose();
    } catch (err) {
      setError(Array.isArray(err) ? err.join(", ") : "Request failed");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="hrd-modal-backdrop" onClick={onClose}>
      <form
        className="hrd-modal"
        role="dialog"
        aria-label="Offer help"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2>Offer help</h2>

        <label>
          Message
          <textarea
            rows={4}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder="Explain how you can help..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </label>

        <label>
          Proposed budget (CZK)
          <input
            type="number"
            min={0}
            max={99999999}
            step="1"
            value={proposedPrice}
            onChange={(e) => setProposedPrice(e.target.value)}
            required
          />
        </label>

        {error && <p role="alert">{error}</p>}

        <div className="hrd-modal-actions">
          <button type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Sending..." : "Send offer"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default HelpRequestDetailOfferForm;
