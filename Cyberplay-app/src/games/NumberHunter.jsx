import React, { useState, useEffect, useCallback } from "react";
import "./NumberHunter.css";

const NumberHunter = () => {
  const [target, setTarget] = useState(0);
  const [numbers, setNumbers] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const [message, setMessage] = useState("Find the correct number!");

  // Generate random numbers
  const generateNumbers = useCallback(() => {
    const randomTarget = Math.floor(Math.random() * 20) + 1;
    const randomNumbers = new Set([randomTarget]);

    while (randomNumbers.size < 12) {
      randomNumbers.add(Math.floor(Math.random() * 20) + 1);
    }

    const shuffled = [...randomNumbers].sort(() => Math.random() - 0.5);

    setTarget(randomTarget);
    setNumbers(shuffled);
  }, []);

  // Start game
  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    setStarted(true);
    setMessage("Find the correct number!");
    generateNumbers();
  };

  // Check selected number
  const handleNumberClick = (number) => {
    if (gameOver || !started) return;

    if (number === target) {
      setScore((prev) => prev + 10);
      setMessage("Correct! +10 points");
      generateNumbers();
    } else {
      setScore((prev) => Math.max(0, prev - 5));
      setMessage("Wrong number! -5 points");
    }
  };

  // Timer
  useEffect(() => {
    if (!started || gameOver) return;

    if (timeLeft <= 0) {
      setGameOver(true);
      setMessage("Time's up!");
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [started, timeLeft, gameOver]);

  return (
    <div className="number-hunter">
      <div className="game-container">

        <h1>🎯 Number Hunter</h1>
        <p className="subtitle">
          Find the target number before time runs out!
        </p>

        <div className="game-stats">
          <div className="stat-box">
            <h3>Score</h3>
            <p>{score}</p>
          </div>

          <div className="stat-box">
            <h3>Time</h3>
            <p>{timeLeft}s</p>
          </div>
        </div>

        {!started ? (
          <div className="start-screen">
            <h2>Ready to Play?</h2>
            <p>
              Select the correct number shown on the screen.
              Earn 10 points for every correct answer.
            </p>
            <button onClick={startGame}>
              Start Game
            </button>
          </div>
        ) : gameOver ? (
          <div className="game-over">
            <h2>🏆 Game Over!</h2>
            <p>Your Final Score: {score}</p>
            <button onClick={startGame}>
              Play Again
            </button>
          </div>
        ) : (
          <>
            <div className="target-box">
              <h2>Find This Number</h2>
              <div className="target-number">{target}</div>
            </div>

            <p className="game-message">{message}</p>

            <div className="number-grid">
              {numbers.map((number, index) => (
                <button
                  key={index}
                  className="number-button"
                  onClick={() => handleNumberClick(number)}
                >
                  {number}
                </button>
              ))}
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default NumberHunter;