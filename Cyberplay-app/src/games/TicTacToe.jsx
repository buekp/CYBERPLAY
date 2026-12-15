import React, { useState } from "react";
import "./TicTacToe.css";

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const TicTacToe = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState("X");
  const [winner, setWinner] = useState(null);
  const [isDraw, setIsDraw] = useState(false);

  const [scores, setScores] = useState({
    X: 0,
    O: 0,
    draws: 0,
  });

  // Check winner
  const checkWinner = (newBoard) => {
    for (const combination of winningCombinations) {
      const [a, b, c] = combination;

      if (
        newBoard[a] &&
        newBoard[a] === newBoard[b] &&
        newBoard[a] === newBoard[c]
      ) {
        return newBoard[a];
      }
    }

    return null;
  };

  // Handle cell click
  const handleCellClick = (index) => {
    if (board[index] || winner || isDraw) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;

    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);

    if (gameWinner) {
      setWinner(gameWinner);

      setScores((prev) => ({
        ...prev,
        [gameWinner]: prev[gameWinner] + 1,
      }));

      return;
    }

    if (newBoard.every((cell) => cell !== null)) {
      setIsDraw(true);

      setScores((prev) => ({
        ...prev,
        draws: prev.draws + 1,
      }));

      return;
    }

    setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
  };

  // Reset board for another round
  const resetBoard = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer("X");
    setWinner(null);
    setIsDraw(false);
  };

  // Reset all scores
  const resetScores = () => {
    resetBoard();

    setScores({
      X: 0,
      O: 0,
      draws: 0,
    });
  };

  return (
    <div className="ttt-container">
      <div className="ttt-game">

        <h1>⭕ Tic Tac Toe ❌</h1>

        <p className="ttt-subtitle">
          Challenge your friend and get three marks in a row!
        </p>

        {/* Scoreboard */}
        <div className="ttt-scoreboard">

          <div className="ttt-score x-score">
            <h3>PLAYER X</h3>
            <p>{scores.X}</p>
          </div>

          <div className="ttt-score draw-score">
            <h3>DRAWS</h3>
            <p>{scores.draws}</p>
          </div>

          <div className="ttt-score o-score">
            <h3>PLAYER O</h3>
            <p>{scores.O}</p>
          </div>

        </div>

        {/* Current Player */}
        {!winner && !isDraw && (
          <div className="ttt-turn">
            <h2>
              Player <span className={currentPlayer}>
                {currentPlayer}
              </span>'s Turn
            </h2>
          </div>
        )}

        {/* Game Board */}
        <div className="ttt-board">
          {board.map((cell, index) => (
            <button
              key={index}
              className={`ttt-cell ${
                cell ? `cell-${cell}` : ""
              }`}
              onClick={() => handleCellClick(index)}
              disabled={Boolean(cell) || Boolean(winner) || isDraw}
              aria-label={`Cell ${index + 1}: ${cell || "empty"}`}
            >
              {cell}
            </button>
          ))
          }

        </div>

        {/* Game Result */}
        {(winner || isDraw) && (
          <div className="ttt-result">
            {winner ? (
              <>
                <h2>🏆 Player {winner} Wins!</h2>
                <p>Congratulations on winning the round!</p>
              </>
            ) : (
              <>
                <h2>🤝 It's a Draw!</h2>
                <p>Good game! Nobody wins this round.</p>
              </>
            )}

            <button
              className="ttt-play-again"
              onClick={resetBoard}
            >
              🔄 Play Again
            </button>
          </div>
        )}

        {/* Controls */}
        <div className="ttt-controls">
          <button onClick={resetBoard}>
            Reset Board
          </button>

          <button onClick={resetScores}>
            Reset Scores
          </button>
        </div>

        {/* Instructions */}
        <div className="ttt-instructions">
          <h3>📖 How to Play</h3>
          <p>1. Player X goes first.</p>
          <p>2. Player O takes the next turn.</p>
          <p>3. Take turns selecting an empty cell.</p>
          <p>4. Get three marks in a row to win.</p>
          <p>5. If all cells are filled without a winner, it's a draw.</p>
        </div>

      </div>
    </div>
  );
};

export default TicTacToe;