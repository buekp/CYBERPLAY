import React, { useState, useRef, useEffect } from "react";
import "./ReactionRush.css";

const TOTAL_ROUNDS = 5;

const ReactionRush = () => {
  const [gameState, setGameState] = useState("ready");
  const [round, setRound] = useState(0);
  const [reactionTime, setReactionTime] = useState(null);
  const [results, setResults] = useState([]);
  const [score, setScore] = useState(0);
  const [bestTime, setBestTime] = useState(null);
  const [message, setMessage] = useState(
    "Test your reaction speed!"
  );

  const startTimeRef = useRef(null);
  const timeoutRef = useRef(null);
  const gameStateRef = useRef("ready");

  // Change game state
  const changeState = (state) => {
    gameStateRef.current = state;
    setGameState(state);
  };

  // Start a new round
  const startRound = () => {
    if (round >= TOTAL_ROUNDS) {
      finishGame(results);
      return;
    }

    changeState("waiting");
    setReactionTime(null);
    setMessage("Wait for the GREEN screen...");

    const randomDelay = Math.floor(
      Math.random() * 3000
    ) + 2000;

    timeoutRef.current = setTimeout(() => {
      changeState("go");
      setMessage("CLICK NOW!");
      startTimeRef.current = performance.now();
    }, randomDelay);
  };

  // Start game
  const startGame = () => {
    clearTimeout(timeoutRef.current);

    setRound(0);
    setScore(0);
    setResults([]);
    setReactionTime(null);
    setMessage("Get ready!");
    changeState("ready");

    setTimeout(() => {
      startRound();
    }, 500);
  };

  // Handle screen click
  const handleClick = () => {
    if (gameStateRef.current === "waiting") {
      clearTimeout(timeoutRef.current);

      setMessage("Too Early! Wait for the green screen.");
      changeState("early");
      return;
    }

    if (gameStateRef.current === "go") {
      const elapsed = Math.round(
        performance.now() - startTimeRef.current
      );

      const points = Math.max(
        0,
        1000 - elapsed
      );

      setReactionTime(elapsed);
      setScore((previous) => previous + points);

      setResults((previous) => {
        const updated = [...previous, elapsed];

        if (updated.length >= TOTAL_ROUNDS) {
          setTimeout(() => finishGame(updated), 800);
        }

        return updated;
      });

      setRound((previous) => previous + 1);

      setBestTime((previous) =>
        previous === null
          ? elapsed
          : Math.min(previous, elapsed)
      );

      setMessage(`Your reaction time: ${elapsed} ms`);
      changeState("result");
    }
  };

  // Finish game
  const finishGame = (finalResults) => {
    clearTimeout(timeoutRef.current);

    const totalScore = finalResults.reduce(
      (total, time) => total + Math.max(0, 1000 - time),
      0
    );

    setScore(totalScore);
    changeState("finished");
    setMessage("Reaction Challenge Completed!");
  };

  // Continue to next round
  const nextRound = () => {
    if (round >= TOTAL_ROUNDS) {
      finishGame(results);
    } else {
      startRound();
    }
  };

  // Retry after false start
  const retryRound = () => {
    startRound();
  };

  // Calculate average reaction time
  const averageTime =
    results.length > 0
      ? Math.round(
          results.reduce((total, time) => total + time, 0) /
            results.length
        )
      : 0;

  // Cleanup timer
  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  // Determine background color
  const getScreenClass = () => {
    switch (gameState) {
      case "waiting":
        return "reaction-waiting";
      case "go":
        return "reaction-go";
      case "early":
        return "reaction-early";
      case "result":
        return "reaction-result";
      default:
        return "reaction-ready";
    }
  };

  return (
    <div className="reaction-container">
      <div className="reaction-game">

        <h1>⚡ Reaction Rush</h1>

        <p className="reaction-subtitle">
          Test your reflexes and reaction speed!
        </p>

        {/* Statistics */}
        <div className="reaction-stats">

          <div className="reaction-stat">
            <h3>Round</h3>
            <p>{round}/{TOTAL_ROUNDS}</p>
          </div>

          <div className="reaction-stat">
            <h3>Score</h3>
            <p>{score}</p>
          </div>

          <div className="reaction-stat">
            <h3>Best Time</h3>
            <p>{bestTime !== null ? `${bestTime}ms` : "--"}</p>
          </div>

        </div>

        {/* Reaction Area */}
        <button
          className={`reaction-area ${getScreenClass()}`}
          onClick={handleClick}
          disabled={
            gameState === "ready" ||
            gameState === "result" ||
            gameState === "early" ||
            gameState === "finished"
          }
        >
          {gameState === "ready" && (
            <>
              <span>🎯</span>
              <h2>READY?</h2>
              <p>Press Start Game below</p>
            </>
          )}

          {gameState === "waiting" && (
            <>
              <span>⏳</span>
              <h2>WAIT...</h2>
              <p>Don't click yet!</p>
            </>
          )}

          {gameState === "go" && (
            <>
              <span>⚡</span>
              <h2>CLICK NOW!</h2>
              <p>Tap anywhere in this area!</p>
            </>
          )}

          {gameState === "early" && (
            <>
              <span>❌</span>
              <h2>TOO EARLY!</h2>
              <p>Wait for the green signal.</p>
            </>
          )}

          {gameState === "result" && (
            <>
              <span>🏁</span>
              <h2>{reactionTime} ms</h2>
              <p>Your reaction time</p>
            </>
          )}

          {gameState === "finished" && (
            <>
              <span>🏆</span>
              <h2>GAME COMPLETE!</h2>
              <p>Challenge finished!</p>
            </>
          )}
        </button>

        {/* Message */}
        <div className="reaction-message">
          {message}
        </div>

        {/* Controls */}
        <div className="reaction-controls">

          {gameState === "ready" && (
            <button onClick={startGame}>
              ▶ Start Game
            </button>
          )}

          {gameState === "result" && (
            <button onClick={nextRound}>
              {round >= TOTAL_ROUNDS
                ? "View Final Results"
                : "Next Round"}
            </button>
          )}

          {gameState === "early" && (
            <button onClick={retryRound}>
              🔄 Try Again
            </button>
          )}

          {gameState === "finished" && (
            <button onClick={startGame}>
              🔄 Play Again
            </button>
          )}

        </div>

        {/* Results */}
        {gameState === "finished" && (
          <div className="reaction-final">
            <h2>🏆 Final Results</h2>

            <p>Total Score: {score}</p>
            <p>Average Reaction: {averageTime} ms</p>
            <p>Best Reaction: {bestTime} ms</p>

            <h3>Round Results</h3>

            <div className="reaction-results">
              {results.map((time, index) => (
                <div key={index} className="reaction-result-item">
                  <span>Round {index + 1}</span>
                  <strong>{time} ms</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="reaction-instructions">
          <h3>📖 How to Play</h3>
          <p>1. Press Start Game.</p>
          <p>2. Wait until the screen turns green.</p>
          <p>3. Click as quickly as possible.</p>
          <p>4. Avoid clicking before the green signal.</p>
          <p>5. Complete all 5 rounds to get your final score.</p>
        </div>

      </div>
    </div>
  );
};

export default ReactionRush;