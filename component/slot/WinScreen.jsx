const WinScreen = ({ reward, onClose }) => {
  return (
    <div className="result-screen win-screen">
      <div className="result-content">
        <h2>YOU WIN!</h2>
        <p>Your reels stopped on a winning line.</p>

        <h3>+{reward} Cyber Coins</h3>

        <button onClick={onClose}>
          CONTINUE
        </button>
      </div>
    </div>
  );
};

export default WinScreen;