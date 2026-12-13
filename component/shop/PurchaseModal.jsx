const PurchaseModal = ({
  item,
  balance,
  onConfirm,
  onCancel,
}) => {
  if (!item) return null;

  const insufficientBalance = balance < item.price;

  return (
    <div className="modal-overlay">
      <div className="purchase-modal">
        <button
          className="modal-close"
          onClick={onCancel}
        >
          ×
        </button>

    <div className="purchase-icon">
       <img src={item.image} alt={item.name} />
    </div>

        <h2>Purchase Confirmation</h2>

        <h3>{item.name}</h3>

        <p>{item.description}</p>

        <div className="purchase-details">
          <p>
            Item Price:
            <strong>{item.price} Coins</strong>
          </p>

          <p>
            Item Duration:
            <strong>{item.duration}</strong>
          </p>

          <p>
            Your Balance:
            <strong>{balance} Coins</strong>
          </p>
        </div>

        {insufficientBalance && (
          <p className="error-message">
            Not enough Cyber Coins.
          </p>
        )}

        <div className="purchase-actions">
          <button
            className="confirm-button"
            onClick={onConfirm}
            disabled={insufficientBalance}
          >
            CONFIRM PURCHASE
          </button>

          <button
            className="cancel-button"
            onClick={onCancel}
          >
            CANCEL
          </button>
        </div>
      </div>
    </div>
  );
};

export default PurchaseModal;