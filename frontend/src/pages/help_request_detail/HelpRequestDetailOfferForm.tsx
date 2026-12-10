type HelpRequestDetailOfferFormProps = {
  onClose: () => void;
};

function HelpRequestDetailOfferForm({
  onClose,
}: HelpRequestDetailOfferFormProps) {
  return (
    <div className="hrd-modal-backdrop" onClick={onClose}>
      <form
        className="hrd-modal"
        role="dialog"
        aria-label="Offer help"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => e.preventDefault()}
      >
        <h2>Offer help</h2>

        <label>
          Message
          <textarea
            rows={4}
            maxLength={255}
            placeholder="Explain how you can help..."
          />
        </label>

        <label>
          Proposed time
          <input type="datetime-local" />
        </label>

        <label>
          Proposed budget (CZK)
          <input type="number" min={0} step="1" />
        </label>

        <div className="hrd-modal-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled>
            Send offer
          </button>
        </div>
      </form>
    </div>
  );
}

export default HelpRequestDetailOfferForm;
