const SpinHistory = ({ history, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="history-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="spin-history"
        id="spin-history-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="spin-history-title"
      >
        <div className="spin-history-header">
          <h3 id="spin-history-title">SPIN HISTORY</h3>
          <button
            className="history-close"
            onClick={onClose}
            aria-label="Close spin history"
          >
            ×
          </button>
        </div>

        {history.length === 0 ? (
          <p className="empty-history">
            No spin records yet.
          </p>
        ) : (
          <div className="history-list">
            {history.map((item) => (
              <div className="history-item" key={item.id}>
                <div>
                  <strong>{item.game}</strong>
                  <p>
                    Bet {item.bet} coins
                    {item.winningLines > 0 && ` · ${item.winningLines} winning line${item.winningLines > 1 ? "s" : ""}`}
                  </p>
                </div>

                <span className={item.won ? "history-win" : "history-lose"}>
                  {item.won ? `+${item.reward} Coins` : `-${item.bet} Coins`}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SpinHistory;