import React, { useState, useEffect, useCallback } from "react";
import "./ColorReflex.css";

const COLORS = [
  { name: "RED", value: "#ff3355" },
  { name: "BLUE", value: "#3388ff" },
  { name: "GREEN", value: "#22dd88" },
  { name: "YELLOW", value: "#ffdd33" },
  { name: "PURPLE", value: "#bb66ff" },
  { name: "ORANGE", value: "#ff8833" },
];

const GAME_TIME = 30;

const ColorReflex = () => {
  const [targetColor, setTargetColor] = useState(null);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState("");
  const [level, setLevel] = useState(1);

  const generateChallenge = useCallback(() => {
    const shuffled = [...COLORS].sort(
      () => Math.random() - 0.5
    );

    const selected = shuffled.slice(0, 4);
    const target = selected[
      Math.floor(Math.random() * selected.length)
    ];

    setTargetColor(target);
    setOptions(selected.sort(() => Math.random() - 0.5));
  }, []);

  const startGame = () => {
    setScore(0);
    setCorrect(0);
    setWrong(0);
    setTimeLeft(GAME_TIME);
    setLevel(1);
    setFeedback("");
    setFeedbackType("");
    setGameOver(false);
    setStarted(true);
    generateChallenge();
  };

  // Countdown timer
  useEffect(() => {
    if (!started || gameOver) return;

    if (timeLeft <= 0) {
      setStarted(false);
      setGameOver(true);
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [started, gameOver, timeLeft]);

  const handleAnswer = (selectedColor) => {
    if (!started || gameOver || !targetColor) return;

    if (selectedColor.name === targetColor.name) {
      setScore((previous) => {
        const updated = previous + 10;
        setHighScore((high) => Math.max(high, updated));
        return updated;
      });

      setCorrect((previous) => previous + 1);
      setFeedback("✓ CORRECT!");
      setFeedbackType("correct");

      setLevel((previous) =>
        Math.floor((correct + 1) / 5) + 1
      );
    } else {
      setWrong((previous) => previous + 1);
      setFeedback("✗ WRONG COLOR!");
      setFeedbackType("wrong");
    }

    generateChallenge();
  };

  return (
    <div className="color-reflex-container">
      <div className="color-reflex-game">

        <h1>🎨 COLOR REFLEX</h1>

        <p className="color-reflex-subtitle">
          Test your speed. Match the correct color!
        </p>

        {/* Scoreboard */}
        <div className="color-reflex-stats">

          <div className="reflex-stat">
            <span>SCORE</span>
            <h2>{score}</h2>
          </div>

          <div className="reflex-stat">
            <span>TIME</span>
            <h2 className={timeLeft <= 10 ? "time-warning" : ""}>
              {timeLeft}s
            </h2>
          </div>

          <div className="reflex-stat">
            <span>LEVEL</span>
            <h2>{level}</h2>
          </div>

        </div>

        <div className="reflex-progress">
          <div
            className="reflex-progress-fill"
            style={{
              width: `${(timeLeft / GAME_TIME) * 100}%`,
            }}
          />
        </div>

        {/* Game Area */}
        <div className="reflex-game-area">

          {!started && !gameOver && (
            <div className="reflex-overlay">
              <h2>READY TO TEST YOUR REFLEX?</h2>
              <p>Choose the color that matches the target.</p>
              <button onClick={startGame}>
                START GAME
              </button>
            </div>
          )}

          {gameOver && (
            <div className="reflex-overlay">
              <h2>⏰ TIME'S UP!</h2>
              <p>Final Score: {score}</p>
              <p>Correct Answers: {correct}</p>
              <p>Wrong Answers: {wrong}</p>
              <button onClick={startGame}>
                PLAY AGAIN
              </button>
            </div>
          )}

          {started && targetColor && (
            <>
              <p className="target-label">
                FIND THIS COLOR
              </p>

              <div
                className="target-color-box"
                style={{
                  backgroundColor: targetColor.value,
                  boxShadow: `0 0 25px ${targetColor.value}`,
                }}
              />

              <h2 className="target-color-name">
                {targetColor.name}
              </h2>

              <div className={`reflex-feedback ${feedbackType}`}>
                {feedback}
              </div>

              <div className="color-options">
                {options.map((color) => (
                  <button
                    key={color.name}
                    className="color-option"
                    style={{
                      backgroundColor: color.value,
                      boxShadow: `0 0 12px ${color.value}66`,
                    }}
                    onClick={() => handleAnswer(color)}
                    aria-label={color.name}
                  >
                    {color.name}
                  </button>
                ))}
              </div>
            </>
          )}

        </div>

        {/* Game Controls */}
        <div className="reflex-buttons">
          <button onClick={startGame}>
            ↻ RESTART
          </button>
        </div>

        {/* Statistics */}
        <div className="reflex-results">
          <div>
            <span>CORRECT</span>
            <h3>{correct}</h3>
          </div>

          <div>
            <span>WRONG</span>
            <h3>{wrong}</h3>
          </div>

          <div>
            <span>HIGH SCORE</span>
            <h3>{highScore}</h3>
          </div>
        </div>

        {/* Instructions */}
        <div className="reflex-instructions">
          <h3>HOW TO PLAY</h3>
          <p>• Look at the target color.</p>
          <p>• Select the matching color button.</p>
          <p>• Earn 10 points for every correct answer.</p>
          <p>• Incorrect answers do not earn points.</p>
          <p>• Finish before the 30-second timer ends.</p>
        </div>

      </div>
    </div>
  );
};

export default ColorReflex;