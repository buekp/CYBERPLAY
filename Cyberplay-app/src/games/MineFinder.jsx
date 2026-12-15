import React, { useState, useEffect, useCallback } from "react";
import "./MineFinder.css";

const ROWS = 10;
const COLS = 10;
const TOTAL_MINES = 15;

const createBoard = () => {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  );
};

const getNeighbors = (row, col) => {
  const neighbors = [];

  for (let r = row - 1; r <= row + 1; r++) {
    for (let c = col - 1; c <= col + 1; c++) {
      if (
        r >= 0 &&
        r < ROWS &&
        c >= 0 &&
        c < COLS &&
        !(r === row && c === col)
      ) {
        neighbors.push([r, c]);
      }
    }
  }

  return neighbors;
};

const generateBoard = (firstRow, firstCol) => {
  const board = createBoard();
  const safeCells = new Set();

  // Keep the first clicked cell and its neighbors safe.
  safeCells.add(`${firstRow}-${firstCol}`);

  getNeighbors(firstRow, firstCol).forEach(([r, c]) => {
    safeCells.add(`${r}-${c}`);
  });

  let minesPlaced = 0;

  while (minesPlaced < TOTAL_MINES) {
    const row = Math.floor(Math.random() * ROWS);
    const col = Math.floor(Math.random() * COLS);

    if (safeCells.has(`${row}-${col}`) || board[row][col].mine) {
      continue;
    }

    board[row][col].mine = true;
    minesPlaced++;
  }

  // Calculate adjacent mines.
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (board[row][col].mine) continue;

      board[row][col].adjacent = getNeighbors(row, col).filter(
        ([r, c]) => board[r][c].mine
      ).length;
    }
  }

  return board;
};

const MineFinder = () => {
  const [board, setBoard] = useState(createBoard);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [flags, setFlags] = useState(0);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [firstMove, setFirstMove] = useState(true);
  const [flagMode, setFlagMode] = useState(false);

  const resetGame = () => {
    setBoard(createBoard());
    setStarted(false);
    setGameOver(false);
    setWon(false);
    setFlags(0);
    setScore(0);
    setSeconds(0);
    setFirstMove(true);
    setFlagMode(false);
  };

  // Timer
  useEffect(() => {
    if (!started || gameOver || won) return;

    const timer = setInterval(() => {
      setSeconds((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [started, gameOver, won]);

  // Reveal nearby empty cells.
  const revealEmptyCells = (currentBoard, row, col) => {
    const queue = [[row, col]];
    const visited = new Set();

    while (queue.length > 0) {
      const [r, c] = queue.shift();
      const key = `${r}-${c}`;

      if (visited.has(key)) continue;
      visited.add(key);

      const cell = currentBoard[r][c];

      if (cell.mine || cell.flagged || cell.revealed) continue;

      cell.revealed = true;

      if (cell.adjacent === 0) {
        getNeighbors(r, c).forEach(([nr, nc]) => {
          if (!currentBoard[nr][nc].revealed) {
            queue.push([nr, nc]);
          }
        });
      }
    }
  };

  const checkWin = (currentBoard) => {
    const safeCells = currentBoard.flat().filter(
      (cell) => !cell.mine
    );

    return safeCells.every((cell) => cell.revealed);
  };

  const revealCell = (row, col) => {
    if (gameOver || won) return;

    let currentBoard = board.map((line) =>
      line.map((cell) => ({ ...cell }))
    );

    let cell = currentBoard[row][col];

    if (flagMode) {
      toggleFlag(row, col);
      return;
    }

    if (cell.revealed || cell.flagged) return;

    // Generate mines after the first click.
    if (firstMove) {
      currentBoard = generateBoard(row, col);
      setFirstMove(false);
      setStarted(true);
      cell = currentBoard[row][col];
    }

    // Mine hit.
    if (cell.mine) {
      currentBoard.forEach((line) =>
        line.forEach((item) => {
          if (item.mine) item.revealed = true;
        })
      );

      setBoard(currentBoard);
      setGameOver(true);
      return;
    }

    // Reveal selected cell and connected empty cells.
    if (cell.adjacent === 0) {
      revealEmptyCells(currentBoard, row, col);
    } else {
      cell.revealed = true;
    }

    const newScore = currentBoard
      .flat()
      .filter((item) => item.revealed && !item.mine).length;

    setScore(newScore);
    setBoard(currentBoard);

    if (checkWin(currentBoard)) {
      setWon(true);
      setStarted(false);
    }
  };

  const toggleFlag = (row, col) => {
    if (gameOver || won) return;

    const currentBoard = board.map((line) =>
      line.map((cell) => ({ ...cell }))
    );

    const cell = currentBoard[row][col];

    if (cell.revealed) return;

    if (!cell.flagged && flags >= TOTAL_MINES) return;

    cell.flagged = !cell.flagged;

    setFlags((previous) =>
      cell.flagged ? previous + 1 : previous - 1
    );

    setBoard(currentBoard);
  };

  const handleRightClick = (event, row, col) => {
    event.preventDefault();
    toggleFlag(row, col);
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      seconds
    ).padStart(2, "0")}`;
  };

  const getCellContent = (cell) => {
    if (cell.flagged && !cell.revealed) return "🚩";
    if (!cell.revealed) return "";

    if (cell.mine) return "💣";
    if (cell.adjacent === 0) return "";

    return cell.adjacent;
  };

  return (
    <div className="minefinder-container">
      <div className="minefinder-game">

        <h1>💣 MINE FINDER</h1>

        <p className="minefinder-subtitle">
          Find the safe tiles. Avoid the hidden mines!
        </p>

        {/* Scoreboard */}
        <div className="minefinder-stats">
          <div>
            <span>MINES</span>
            <h2>{TOTAL_MINES - flags}</h2>
          </div>

          <div>
            <span>SCORE</span>
            <h2>{score}</h2>
          </div>

          <div>
            <span>TIME</span>
            <h2>{formatTime(seconds)}</h2>
          </div>
        </div>

        {/* Game Status */}
        <div className="minefinder-status">
          {won
            ? "🏆 YOU WIN!"
            : gameOver
            ? "💥 GAME OVER!"
            : started
            ? "Find all safe tiles!"
            : "Ready to play?"}
        </div>

        {/* Game Board */}
        <div className="minefinder-board">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <button
                key={`${rowIndex}-${colIndex}`}
                className={[
                  "minefinder-cell",
                  cell.revealed ? "revealed" : "",
                  cell.mine && cell.revealed ? "mine-hit" : "",
                  cell.flagged && !cell.revealed ? "flagged" : "",
                  cell.revealed && cell.adjacent
                    ? `number-${cell.adjacent}`
                    : "",
                ].join(" ")}
                onClick={() => revealCell(rowIndex, colIndex)}
                onContextMenu={(event) =>
                  handleRightClick(event, rowIndex, colIndex)
                }
                disabled={gameOver || won || cell.revealed}
              >
                {getCellContent(cell)}
              </button>
            ))
          )}
        </div>

        {/* Controls */}
        <div className="minefinder-controls">
          <button
            className={flagMode ? "active" : ""}
            onClick={() => setFlagMode((previous) => !previous)}
            disabled={gameOver || won}
          >
            🚩 {flagMode ? "FLAG MODE ON" : "FLAG MODE"}
          </button>

          <button onClick={resetGame}>
            🔄 RESTART
          </button>
        </div>

        {/* Instructions */}
        <div className="minefinder-instructions">
          <h3>HOW TO PLAY</h3>
          <p>• Click a tile to reveal it.</p>
          <p>• Numbers show how many mines are nearby.</p>
          <p>• Use Flag Mode or right-click to mark mines.</p>
          <p>• Avoid revealing a mine.</p>
          <p>• Reveal all safe tiles to win!</p>
        </div>

      </div>
    </div>
  );
};

export default MineFinder;