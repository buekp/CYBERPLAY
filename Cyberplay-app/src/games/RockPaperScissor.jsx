import React, { useState } from "react";
import "./RockPaperScissors.css";

const choices = [
  { name: "Rock", emoji: "✊" },
  { name: "Paper", emoji: "✋" },
  { name: "Scissors", emoji: "✌️" },
];

const RockPaperScissors = () => {
  const [playerChoice, setPlayerChoice] = useState(null);
  const [computerChoice, setComputerChoice] = useState(null);
  const [result, setResult] = useState("Choose your move!");
  const [playerScore, setPlayerScore] = useState(0);
  const [computerScore, setComputerScore] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const MAX_ROUNDS = 5;

  // Determine winner
  const playGame = (choice) => {
    if (gameOver) return;

    const computer =
      choices[Math.floor(Math.random() * choices.length)];

    setPlayerChoice(choice);
    setComputerChoice(computer);

    let newPlayerScore = playerScore;
    let newComputerScore = computerScore;
    let message = "";

    if (choice.name === computer.name) {
      message = "It's a Draw!";
    } else if (
      (choice.name === "Rock" && computer.name === "Scissors") ||
      (choice.name === "Paper" && computer.name === "Rock") ||
      (choice.name === "Scissors" && computer.name === "Paper")
    ) {
      message = "You Win This Round!";
      newPlayerScore++;
    } else {
      message = "Computer Wins This Round!";
      newComputerScore++;
    }

    const newRounds = rounds + 1;

    setPlayerScore(newPlayerScore);
    setComputerScore(newComputerScore);
    setRounds(newRounds);
    setResult(message);

    if (newRounds >= MAX_ROUNDS) {
      setGameOver(true);
    }
  };

  // Restart game
  const restartGame = () => {
    setPlayerChoice(null);
    setComputerChoice(null);
    setResult("Choose your move!");
    setPlayerScore(0);
    setComputerScore(0);
    setRounds(0);
    setGameOver(false);
  };

  const getFinalResult = () => {
    if (playerScore > computerScore) return "🏆 You Won!";
    if (playerScore < computerScore) return "💻 Computer Won!";
    return "🤝 It's a Tie!";
  };

  return (
    <div className="rps-container">
      <div className="rps-game">

        <h1>✊ Rock Paper Scissors ✌️</h1>

        <p className="rps-subtitle">
          Challenge the computer in a battle of strategy!
        </p>

        {/* Scoreboard */}
        <div className="rps-scoreboard">
          <div className="rps-score">
            <h3>YOU</h3>
            <p>{playerScore}</p>
          </div>

          <div className="rps-vs">VS</div>

          <div className="rps-score">
            <h3>COMPUTER</h3>
            <p>{computerScore}</p>
          </div>
        </div>

        <p className="rps-round">
          Round {rounds} / {MAX_ROUNDS}
        </p>

        {/* Choices */}
        <div className="rps-battle">

          <div className="rps-player">
            <h3>Your Choice</h3>
            <div className="rps-choice-display">
              {playerChoice ? playerChoice.emoji : "❔"}
            </div>
            <p>{playerChoice?.name || "Waiting..."}</p>
          </div>

          <div className="rps-vs">VS</div>

          <div className="rps-computer">
            <h3>Computer Choice</h3>
            <div className="rps-choice-display">
              {computerChoice ? computerChoice.emoji : "❔"}
            </div>
            <p>{computerChoice?.name || "Waiting..."}</p>
          </div>

        </div>

        {/* Result */}
        <div className="rps-result">
          <h2>{result}</h2>
        </div>

        {/* Game Buttons */}
        {!gameOver ? (
          <>
            <h3 className="rps-instruction">
              Choose Your Move
            </h3>

            <div className="rps-buttons">
              {choices.map((choice) => (
                <button
                  key={choice.name}
                  className="rps-button"
                  onClick={() => playGame(choice)}
                >
                  <span>{choice.emoji}</span>
                  <p>{choice.name}</p>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="rps-game-over">
            <h2>GAME OVER</h2>
            <h3>{getFinalResult()}</h3>

            <p>
              Final Score: {playerScore} - {computerScore}
            </p>

            <button
              className="rps-restart"
              onClick={restartGame}
            >
              🔄 Play Again
            </button>
          </div>
        )}

        {/* Instructions */}
        <div className="rps-instructions">
          <h3>📖 How to Play</h3>
          <p>✊ Rock beats Scissors.</p>
          <p>✋ Paper beats Rock.</p>
          <p>✌️ Scissors beats Paper.</p>
          <p>Play 5 rounds and get the highest score!</p>
        </div>

      </div>
    </div>
  );
};

export default RockPaperScissors;