import React, { useState, useEffect, useRef, useCallback } from "react";
import "./NeonBreaker.css";

const WIDTH = 600;
const HEIGHT = 450;

const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 12;

const BALL_SIZE = 12;

const BRICK_ROWS = 5;
const BRICK_COLUMNS = 9;

const BRICK_WIDTH = 55;
const BRICK_HEIGHT = 18;
const BRICK_GAP = 8;

const createBricks = () => {
  const bricks = [];

  for (let row = 0; row < BRICK_ROWS; row++) {
    for (let col = 0; col < BRICK_COLUMNS; col++) {
      bricks.push({
        x: 18 + col * (BRICK_WIDTH + BRICK_GAP),
        y: 55 + row * (BRICK_HEIGHT + 10),
        width: BRICK_WIDTH,
        height: BRICK_HEIGHT,
        active: true,
        color: [
          "#00ffff",
          "#00aaff",
          "#a855f7",
          "#ff00aa",
          "#ffcc00",
        ][row],
      });
    }
  }

  return bricks;
};

const createInitialState = () => ({
  ball: {
    x: WIDTH / 2,
    y: HEIGHT - 60,
    dx: 3,
    dy: -3,
  },
  paddle: {
    x: WIDTH / 2 - PADDLE_WIDTH / 2,
  },
  bricks: createBricks(),
  score: 0,
  lives: 3,
});

const NeonBreaker = () => {
  const canvasRef = useRef(null);
  const gameRef = useRef(createInitialState());
  const animationRef = useRef(null);
  const runningRef = useRef(false);

  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [highScore, setHighScore] = useState(0);

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const game = gameRef.current;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Background
    ctx.fillStyle = "#080b18";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Grid effect
    ctx.strokeStyle = "#142039";
    ctx.lineWidth = 1;

    for (let x = 0; x < WIDTH; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, HEIGHT);
      ctx.stroke();
    }

    for (let y = 0; y < HEIGHT; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }

    // Bricks
    game.bricks.forEach((brick) => {
      if (!brick.active) return;

      ctx.shadowBlur = 12;
      ctx.shadowColor = brick.color;
      ctx.fillStyle = brick.color;

      ctx.fillRect(
        brick.x,
        brick.y,
        brick.width,
        brick.height
      );

      ctx.shadowBlur = 0;
    });

    // Paddle
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#00ffff";
    ctx.fillStyle = "#00ffff";

    ctx.fillRect(
      game.paddle.x,
      HEIGHT - 30,
      PADDLE_WIDTH,
      PADDLE_HEIGHT
    );

    // Ball
    ctx.beginPath();
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#ffffff";
    ctx.fillStyle = "#ffffff";

    ctx.arc(
      game.ball.x,
      game.ball.y,
      BALL_SIZE / 2,
      0,
      Math.PI * 2
    );

    ctx.fill();
    ctx.shadowBlur = 0;
  }, []);

  const endGame = useCallback((victory = false) => {
    runningRef.current = false;
    setStarted(false);
    setGameOver(true);
    setWon(victory);
  }, []);

  const updateGame = useCallback(() => {
    if (!runningRef.current) return;

    const game = gameRef.current;
    const ball = game.ball;

    // Move ball
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Wall collision
    if (ball.x <= BALL_SIZE / 2 || ball.x >= WIDTH - BALL_SIZE / 2) {
      ball.dx *= -1;
    }

    if (ball.y <= BALL_SIZE / 2) {
      ball.dy *= -1;
    }

    // Paddle collision
    const paddleY = HEIGHT - 30;

    if (
      ball.dy > 0 &&
      ball.y + BALL_SIZE / 2 >= paddleY &&
      ball.y - BALL_SIZE / 2 <= paddleY + PADDLE_HEIGHT &&
      ball.x >= game.paddle.x &&
      ball.x <= game.paddle.x + PADDLE_WIDTH
    ) {
      const hitPosition =
        (ball.x - (game.paddle.x + PADDLE_WIDTH / 2)) /
        (PADDLE_WIDTH / 2);

      ball.dy = -Math.abs(ball.dy);
      ball.dx = hitPosition * 4.5;

      if (Math.abs(ball.dx) < 1) {
        ball.dx = hitPosition < 0 ? -1 : 1;
      }
    }

    // Bottom collision
    if (ball.y > HEIGHT + BALL_SIZE) {
      game.lives -= 1;
      setLives(game.lives);

      if (game.lives <= 0) {
        endGame(false);
        return;
      }

      game.ball = {
        x: WIDTH / 2,
        y: HEIGHT - 60,
        dx: 3,
        dy: -3,
      };
    }

    // Brick collision
    for (const brick of game.bricks) {
      if (!brick.active) continue;

      if (
        ball.x + BALL_SIZE / 2 > brick.x &&
        ball.x - BALL_SIZE / 2 < brick.x + brick.width &&
        ball.y + BALL_SIZE / 2 > brick.y &&
        ball.y - BALL_SIZE / 2 < brick.y + brick.height
      ) {
        brick.active = false;
        ball.dy *= -1;

        game.score += 10;
        setScore(game.score);

        setHighScore((previous) =>
          Math.max(previous, game.score)
        );

        break;
      }
    }

    // Check victory
    if (game.bricks.every((brick) => !brick.active)) {
      endGame(true);
      return;
    }

    drawGame();

    animationRef.current = requestAnimationFrame(updateGame);
  }, [drawGame, endGame]);

  const startGame = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    gameRef.current = createInitialState();

    setScore(0);
    setLives(3);
    setGameOver(false);
    setWon(false);
    setPaused(false);
    setStarted(true);

    runningRef.current = true;

    drawGame();
    animationRef.current = requestAnimationFrame(updateGame);
  };

  const pauseGame = () => {
    if (!started) return;

    if (!paused) {
      runningRef.current = false;
      cancelAnimationFrame(animationRef.current);
      setPaused(true);
    } else {
      setPaused(false);
      runningRef.current = true;
      animationRef.current = requestAnimationFrame(updateGame);
    }
  };

  // Paddle keyboard controls
  useEffect(() => {
    const handleKeyDown = (event) => {
      const game = gameRef.current;

      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        event.preventDefault();
        game.paddle.x = Math.max(0, game.paddle.x - 30);
        drawGame();
      }

      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        event.preventDefault();
        game.paddle.x = Math.min(
          WIDTH - PADDLE_WIDTH,
          game.paddle.x + 30
        );
        drawGame();
      }

      if (event.code === "Space" && started) {
        event.preventDefault();
        pauseGame();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawGame, started, paused]);

  // Mouse and touch controls
  const movePaddle = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = WIDTH / rect.width;

    const clientX =
      event.clientX ?? event.touches?.[0]?.clientX;

    if (clientX === undefined) return;

    const mouseX = (clientX - rect.left) * scaleX;

    gameRef.current.paddle.x = Math.max(
      0,
      Math.min(WIDTH - PADDLE_WIDTH, mouseX - PADDLE_WIDTH / 2)
    );

    drawGame();
  };

  // Initial canvas rendering and cleanup
  useEffect(() => {
    drawGame();

    return () => {
      runningRef.current = false;

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [drawGame]);

  return (
    <div className="neon-breaker-container">
      <div className="neon-breaker-game">

        <h1>⚡ NEON BREAKER</h1>

        <p className="breaker-subtitle">
          Destroy the bricks. Beat the high score!
        </p>

        {/* Scoreboard */}
        <div className="breaker-stats">
          <div>
            <span>SCORE</span>
            <h2>{score}</h2>
          </div>

          <div>
            <span>HIGH SCORE</span>
            <h2>{highScore}</h2>
          </div>

          <div>
            <span>LIVES</span>
            <h2>{lives} ❤️</h2>
          </div>
        </div>

        {/* Game Canvas */}
        <div className="breaker-canvas-wrapper">
          <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            onMouseMove={movePaddle}
            onTouchMove={movePaddle}
          />

          {!started && (
            <div className="breaker-overlay">
              {gameOver ? (
                <>
                  <h2>{won ? "🏆 YOU WIN!" : "💀 GAME OVER"}</h2>
                  <p>Final Score: {score}</p>
                  <button onClick={startGame}>
                    PLAY AGAIN
                  </button>
                </>
              ) : (
                <>
                  <h2>READY TO BREAK?</h2>
                  <p>Destroy all the neon bricks!</p>
                  <button onClick={startGame}>
                    START GAME
                  </button>
                </>
              )}
            </div>
          )}

          {paused && started && (
            <div className="breaker-overlay">
              <h2>⏸ PAUSED</h2>
              <button onClick={pauseGame}>
                RESUME
              </button>
            </div>
          )}
        </div>

        {/* Game Controls */}
        <div className="breaker-buttons">
          <button onClick={pauseGame} disabled={!started}>
            {paused ? "▶ RESUME" : "⏸ PAUSE"}
          </button>

          <button onClick={startGame}>
            ↻ RESTART
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="breaker-mobile-controls">
          <button
            onClick={() => {
              gameRef.current.paddle.x = Math.max(
                0,
                gameRef.current.paddle.x - 35
              );
              drawGame();
            }}
          >
            ◀ LEFT
          </button>

          <button
            onClick={() => {
              gameRef.current.paddle.x = Math.min(
                WIDTH - PADDLE_WIDTH,
                gameRef.current.paddle.x + 35
              );
              drawGame();
            }}
          >
            RIGHT ▶
          </button>
        </div>

        {/* Instructions */}
        <div className="breaker-instructions">
          <h3>HOW TO PLAY</h3>
          <p>• Move the paddle to bounce the ball.</p>
          <p>• Destroy all bricks to win.</p>
          <p>• Each brick gives you 10 points.</p>
          <p>• You have 3 lives.</p>
          <p>• Use Arrow Keys, A/D, mouse, or touch controls.</p>
          <p>• Press SPACE to pause or resume.</p>
        </div>

      </div>
    </div>
  );
};

export default NeonBreaker;