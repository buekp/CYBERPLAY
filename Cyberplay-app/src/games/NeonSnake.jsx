import React, { useState, useEffect, useRef } from "react";
import "./NeonSnake.css";

const GRID_SIZE = 20;

const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

const createFood = (snake) => {
  const emptyCells = [];

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!snake.some((part) => part.x === x && part.y === y)) {
        emptyCells.push({ x, y });
      }
    }
  }

  return emptyCells.length
    ? emptyCells[Math.floor(Math.random() * emptyCells.length)]
    : null;
};

const NeonSnake = () => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(() => createFood(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const directionRef = useRef({ x: 1, y: 0 });
  const nextDirectionRef = useRef({ x: 1, y: 0 });

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood(createFood(INITIAL_SNAKE));
    setScore(0);
    setStarted(true);
    setPaused(false);
    setGameOver(false);

    directionRef.current = { x: 1, y: 0 };
    nextDirectionRef.current = { x: 1, y: 0 };
  };

  const changeDirection = (newDirection) => {
    const current = nextDirectionRef.current;

    if (
      newDirection.x === -current.x &&
      newDirection.y === -current.y
    ) {
      return;
    }

    nextDirectionRef.current = newDirection;
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();

      const directions = {
        arrowup: { x: 0, y: -1 },
        w: { x: 0, y: -1 },
        arrowdown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },
        arrowleft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },
        arrowright: { x: 1, y: 0 },
        d: { x: 1, y: 0 },
      };

      if (directions[key]) {
        event.preventDefault();
        changeDirection(directions[key]);
      }

      if (key === " " && started && !gameOver) {
        setPaused((previous) => !previous);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [started, gameOver]);

  // Snake movement and collision detection
  useEffect(() => {
    if (!started || paused || gameOver) return;

    const speed = Math.max(75, 160 - score * 2);

    const interval = setInterval(() => {
      directionRef.current = nextDirectionRef.current;

      const direction = directionRef.current;

      setSnake((previousSnake) => {
        const head = previousSnake[0];

        const newHead = {
          x: head.x + direction.x,
          y: head.y + direction.y,
        };

        const eating = food &&
          newHead.x === food.x &&
          newHead.y === food.y;

        // Wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          setStarted(false);
          return previousSnake;
        }

        // Self collision
        const body = eating
          ? previousSnake
          : previousSnake.slice(0, -1);

        if (
          body.some(
            (part) =>
              part.x === newHead.x &&
              part.y === newHead.y
          )
        ) {
          setGameOver(true);
          setStarted(false);
          return previousSnake;
        }

        const newSnake = [newHead, ...previousSnake];

        if (eating) {
          setScore((previousScore) => {
            const updatedScore = previousScore + 10;

            setHighScore((previousHigh) =>
              Math.max(previousHigh, updatedScore)
            );

            return updatedScore;
          });

          const nextFood = createFood(newSnake);

          setFood(nextFood);

          if (!nextFood) {
            setGameOver(true);
            setStarted(false);
          }
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [started, paused, gameOver, score, food]);

  const togglePause = () => {
    if (started && !gameOver) {
      setPaused((previous) => !previous);
    }
  };

  const renderBoard = () => {
    const cells = [];

    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const isHead =
          snake[0].x === x && snake[0].y === y;

        const isBody = snake.some(
          (part, index) =>
            index !== 0 && part.x === x && part.y === y
        );

        const isFood =
          food && food.x === x && food.y === y;

        let className = "snake-cell";

        if (isHead) className += " snake-head";
        else if (isBody) className += " snake-body";

        if (isFood) className += " snake-food";

        cells.push(
          <div key={`${x}-${y}`} className={className}>
            {isFood ? "●" : ""}
          </div>
        );
      }
    }

    return cells;
  };

  return (
    <div className="neon-snake-container">
      <div className="neon-snake-game">

        <h1>🐍 NEON SNAKE</h1>

        <p className="snake-description">
          Eat the food. Grow your snake. Beat your high score!
        </p>

        {/* Scoreboard */}
        <div className="snake-scoreboard">
          <div className="snake-score-card">
            <span>SCORE</span>
            <h2>{score}</h2>
          </div>

          <div className="snake-score-card">
            <span>HIGH SCORE</span>
            <h2>{highScore}</h2>
          </div>

          <div className="snake-score-card">
            <span>LENGTH</span>
            <h2>{snake.length}</h2>
          </div>
        </div>

        {/* Game Board */}
        <div className="snake-board">
          {renderBoard()}

          {!started && !gameOver && (
            <div className="snake-overlay">
              <h2>READY TO PLAY?</h2>
              <p>Start your neon adventure!</p>
              <button onClick={startGame}>
                START GAME
              </button>
            </div>
          )}

          {paused && (
            <div className="snake-overlay">
              <h2>GAME PAUSED</h2>
              <button onClick={togglePause}>
                RESUME
              </button>
            </div>
          )}

          {gameOver && (
            <div className="snake-overlay">
              <h2>GAME OVER!</h2>
              <p>Your Score: {score}</p>
              <button onClick={startGame}>
                PLAY AGAIN
              </button>
            </div>
          )}
        </div>

        {/* Game Buttons */}
        <div className="snake-buttons">
          <button onClick={togglePause} disabled={!started}>
            {paused ? "▶ RESUME" : "⏸ PAUSE"}
          </button>

          <button onClick={startGame}>
            ↻ RESTART
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="snake-mobile-controls">
          <button onClick={() => changeDirection({ x: 0, y: -1 })}>
            ▲
          </button>

          <div>
            <button onClick={() => changeDirection({ x: -1, y: 0 })}>
              ◀
            </button>

            <button onClick={() => changeDirection({ x: 0, y: 1 })}>
              ▼
            </button>

            <button onClick={() => changeDirection({ x: 1, y: 0 })}>
              ▶
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="snake-instructions">
          <h3>HOW TO PLAY</h3>
          <p>• Use Arrow Keys or WASD to move.</p>
          <p>• Eat the glowing food to earn 10 points.</p>
          <p>• Avoid hitting the walls or yourself.</p>
          <p>• Press SPACE to pause or resume.</p>
        </div>

      </div>
    </div>
  );
};

export default NeonSnake;