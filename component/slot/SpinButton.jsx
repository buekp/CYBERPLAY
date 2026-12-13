const SpinButton = ({ onSpin, spinning, disabled }) => {
  return (
    <button
      className="spin-button"
      onClick={onSpin}
      disabled={spinning || disabled}
    >
      {spinning ? "SPINNING..." : "SPIN NOW"}
    </button>
  );
};

export default SpinButton;