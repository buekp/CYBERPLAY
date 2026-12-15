import React, { useState, useEffect, useRef, useCallback } from "react";
import "./CyberInvaders.css";

const WIDTH = 600;
const HEIGHT = 500;

const PLAYER_WIDTH = 42;
const PLAYER_HEIGHT = 30;
const BULLET_SPEED = 7;

const createEnemies = () => {
  const enemies = [];

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 8; col++) {
      enemies.push({
        x: 45 + col * 65,
        y: 55 + row * 48,
        width: 32,
        height: 27,
        alive: true,
      });
    }
  }

  return enemies;
};

const createGame = () => ({
  player: {
    x: WIDTH / 2 - PLAYER_WIDTH / 2,
    y: HEIGHT - 55,
  },
  bullets: [],
  enemyBullets: [],
  enemies: createEnemies(),
  enemyDirection: 1,
  score: 0,
  lives: 3,
  frame: 0,
});

const CyberInvaders = () => {
  const canvasRef = useRef(null);
  const gameRef = useRef(createGame());
  const animationRef = useRef(null);
  const keysRef = useRef({});
  const runningRef = useRef(false);
  const lastShotRef = useRef(0);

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
    ctx.fillStyle = "#070b18";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Stars
    for (let i = 0; i < 55; i++) {
      const x = (i * 97) % WIDTH;
      const y = (i * 137) % HEIGHT;

      ctx.fillStyle = "#29476c";
      ctx.fillRect(x, y, 2, 2);
    }

    // Player spaceship
    ctx.save();
    ctx.shadowColor = "#00ffff";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#00ffff";

    ctx.beginPath();
    ctx.moveTo(
      game.player.x + PLAYER_WIDTH / 2,
      game.player.y
    );
    ctx.lineTo(
      game.player.x + PLAYER_WIDTH,
      game.player.y + PLAYER_HEIGHT
    );
    ctx.lineTo(
      game.player.x,
      game.player.y + PLAYER_HEIGHT
    );
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Enemies
    game.enemies.forEach((enemy, index) => {
      if (!enemy.alive) return;

      const colors = ["#ff3377", "#bb55ff", "#00ccff"];
      ctx.save();
      ctx.shadowColor = colors[Math.floor(index / 8)];
      ctx.shadowBlur = 12;
      ctx.fillStyle = colors[Math.floor(index / 8)];

      // Alien body
      ctx.fillRect(
        enemy.x + 5,
        enemy.y + 5,
        enemy.width - 10,
        enemy.height - 10
      );

      // Alien antennae
      ctx.fillRect(enemy.x, enemy.y, 7, 7);
      ctx.fillRect(enemy.x + enemy.width - 7, enemy.y, 7, 7);

      // Alien eyes
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(enemy.x + 9, enemy.y + 10, 4, 4);
      ctx.fillRect(enemy.x + 20, enemy.y + 10, 4, 4);

      ctx.restore();
    });

    // Player bullets
    ctx.save();
    ctx.shadowColor = "#00ffff";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#00ffff";

    game.bullets.forEach((bullet) => {
      ctx.fillRect(bullet.x, bullet.y, 5, 14);
    });

    ctx.restore();

    // Enemy bullets
    ctx.save();
    ctx.shadowColor = "#ff3377";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#ff3377";

    game.enemyBullets.forEach((bullet) => {
      ctx.fillRect(bullet.x, bullet.y, 5, 12);
    });

    ctx.restore();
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
    game.frame++;

    // Player movement
    if (keysRef.current.ArrowLeft || keysRef.current.a) {
      game.player.x -= 6;
    }

    if (keysRef.current.ArrowRight || keysRef.current.d) {
      game.player.x += 6;
    }

    game.player.x = Math.max(
      0,
      Math.min(WIDTH - PLAYER_WIDTH, game.player.x)
    );

    // Shooting
    if (
      keysRef.current.Space &&
      game.frame - lastShotRef.current > 12
    ) {
      game.bullets.push({
        x: game.player.x + PLAYER_WIDTH / 2 - 2,
        y: game.player.y,
      });

      lastShotRef.current = game.frame;
    }

    // Move player bullets
    game.bullets.forEach((bullet) => {
      bullet.y -= BULLET_SPEED;
    });

    game.bullets = game.bullets.filter(
      (bullet) => bullet.y > -20
    );

    // Move enemies
    const aliveEnemies = game.enemies.filter(
      (enemy) => enemy.alive
    );

    const enemySpeed = 0.6 + game.score / 1500;

    let hitEdge = false;

    aliveEnemies.forEach((enemy) => {
      enemy.x += enemySpeed * game.enemyDirection;

      if (
        enemy.x <= 5 ||
        enemy.x + enemy.width >= WIDTH - 5
      ) {
        hitEdge = true;
      }
    });

    if (hitEdge) {
      game.enemyDirection *= -1;

      aliveEnemies.forEach((enemy) => {
        enemy.y += 15;
      });
    }

    // Enemy shooting
    if (game.frame % 65 === 0 && aliveEnemies.length > 0) {
      const shooter =
        aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];

      game.enemyBullets.push({
        x: shooter.x + shooter.width / 2,
        y: shooter.y + shooter.height,
      });
    }

    // Move enemy bullets
    game.enemyBullets.forEach((bullet) => {
      bullet.y += 4;
    });

    game.enemyBullets = game.enemyBullets.filter(
      (bullet) => bullet.y < HEIGHT
    );

    // Player bullet and enemy collision
    game.bullets = game.bullets.filter((bullet) => {
      let hit = false;

      game.enemies.forEach((enemy) => {
        if (!enemy.alive) return;

        if (
          bullet.x >= enemy.x &&
          bullet.x <= enemy.x + enemy.width &&
          bullet.y <= enemy.y + enemy.height &&
          bullet.y + 14 >= enemy.y
        ) {
          enemy.alive = false;
          hit = true;
          game.score += 10;
        }
      });

      return !hit;
    });

    setScore(game.score);

    setHighScore((previous) =>
      Math.max(previous, game.score)
    );

    // Enemy bullets hitting player
    const player = game.player;

    game.enemyBullets = game.enemyBullets.filter((bullet) => {
      const hit =
        bullet.x >= player.x &&
        bullet.x <= player.x + PLAYER_WIDTH &&
        bullet.y >= player.y &&
        bullet.y <= player.y + PLAYER_HEIGHT;

      if (hit) {
        game.lives -= 1;
        setLives(game.lives);
      }

      return !hit;
    });

    // Enemy reaches player
    const enemyReachedPlayer = game.enemies.some(
      (enemy) =>
        enemy.alive &&
        enemy.y + enemy.height >= player.y
    );

    if (game.lives <= 0 || enemyReachedPlayer) {
      endGame(false);
      return;
    }

    // Victory
    if (game.enemies.every((enemy) => !enemy.alive)) {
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

    gameRef.current = createGame();
    keysRef.current = {};
    lastShotRef.current = 0;

    setScore(0);
    setLives(3);
    setStarted(true);
    setPaused(false);
    setGameOver(false);
    setWon(false);

    runningRef.current = true;

    drawGame();
    animationRef.current = requestAnimationFrame(updateGame);
  };

  const togglePause = () => {
    if (!started) return;

    if (!paused) {
      runningRef.current = false;
      cancelAnimationFrame(animationRef.current);
      setPaused(true);
      keysRef.current = {};
    } else {
      setPaused(false);
      runningRef.current = true;
      animationRef.current = requestAnimationFrame(updateGame);
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();

      if (
        ["arrowleft", "arrowright", " "].includes(key)
      ) {
        event.preventDefault();
      }

      if (key === "arrowleft" || key === "a") {
        keysRef.current.ArrowLeft = true;
        keysRef.current.a = true;
      }

      if (key === "arrowright" || key === "d") {
        keysRef.current.ArrowRight = true;
        keysRef.current.d = true;
      }

      if (event.code === "Space") {
        keysRef.current.Space = true;
      }

      if (key === "escape" && started) {
        togglePause();
      }
    };

    const handleKeyUp = (event) => {
      const key = event.key.toLowerCase();

      if (key === "arrowleft" || key === "a") {
        keysRef.current.ArrowLeft = false;
        keysRef.current.a = false;
      }

      if (key === "arrowright" || key === "d") {
        keysRef.current.ArrowRight = false;
        keysRef.current.d = false;
      }

      if (event.code === "Space") {
        keysRef.current.Space = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [started, paused]);

  useEffect(() => {
    return () => {
      runningRef.current = false;

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const holdControl = (control) => {
    keysRef.current[control] = true;
  };

  const releaseControl = (control) => {
    keysRef.current[control] = false;
  };

  return (
    <div className="cyber-invaders-container">
      <div className="cyber-invaders-game">

        <h1>👾 CYBER INVADERS</h1>

        <p className="invaders-subtitle">
          Defend your galaxy. Destroy the invaders!
        </p>

        <div className="invaders-stats">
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
    
        <div className="invaders-canvas-wrapper">
          <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
          />

          {!started && (
            <div className="invaders-overlay">
              {gameOver ? (
                <>
                  <h2>{won ? "🏆 VICTORY!" : "💀 GAME OVER"}</h2>
                  <p>Final Score: {score}</p>
                  <button onClick={startGame}>
                    PLAY AGAIN
                  </button>
                </>
              ) : (
                <>
                  <h2>READY TO FIGHT?</h2>
                  <p>Destroy all enemy invaders!</p>
                  <button onClick={startGame}>
                    START GAME
                  </button>
                </>
              )}
            </div>
          )}

          {paused && started && (
            <div className="invaders-overlay">
              <h2>⏸ PAUSED</h2>
              <button onClick={togglePause}>
                RESUME
              </button>
            </div>
          )}
        </div>

        <div className="invaders-buttons">
          <button onClick={togglePause} disabled={!started}>
            {paused ? "▶ RESUME" : "⏸ PAUSE"}
          </button>

          <button onClick={startGame}>
            ↻ RESTART
          </button>
        </div>

        <div className="invaders-mobile-controls">
          <button
            onPointerDown={() => holdControl("ArrowLeft")}
            onPointerUp={() => releaseControl("ArrowLeft")}
            onPointerLeave={() => releaseControl("ArrowLeft")}
            onPointerCancel={() => releaseControl("ArrowLeft")}
          >
            ◀ LEFT
          </button>

          <button
            onPointerDown={() => holdControl("Space")}
            onPointerUp={() => releaseControl("Space")}
            onPointerLeave={() => releaseControl("Space")}
            onPointerCancel={() => releaseControl("Space")}
          >
            🔫 FIRE
          </button>

          <button
            onPointerDown={() => holdControl("ArrowRight")}
            onPointerUp={() => releaseControl("ArrowRight")}
            onPointerLeave={() => releaseControl("ArrowRight")}
            onPointerCancel={() => releaseControl("ArrowRight")}
          >
            RIGHT ▶
          </button>
        </div>

        <div className="invaders-instructions">
          <h3>HOW TO PLAY</h3>
          <p>• Use LEFT and RIGHT arrows to move.</p>
          <p>• Press SPACE to shoot.</p>
          <p>• Destroy enemies to earn 10 points.</p>
          <p>• Avoid enemy projectiles.</p>
          <p>• You have 3 lives.</p>
          <p>• Press ESC to pause.</p>
        </div>

      </div>
    </div>
  );
};

export default CyberInvaders;
