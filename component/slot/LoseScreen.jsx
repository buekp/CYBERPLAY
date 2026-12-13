const LoseScreen = ({ bet, onClose }) => {
  return (
    <div className="result-screen lose-screen">
      <div className="result-content">
        <h2>YOU LOSE!!</h2>
        <p>No winning line this time. Your {bet} coin bet was used.</p>

        <button onClick={onClose}>
          TRY AGAIN
        </button>
      </div>
    </div>
  );
};

export default LoseScreen;