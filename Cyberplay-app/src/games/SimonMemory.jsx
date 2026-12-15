import React, { useState, useEffect, useRef } from "react";
import "./SimonMemory.css";

const colors = [
  { name: "Green", value: "#00ff88", frequency: 329.63 },
  { name: "Red", value: "#ff3864", frequency: 261.63 },
  { name: "Yellow", value: "#ffdf35", frequency: 392.00 },
  { name: "Blue", value: "#00c8ff", frequency: 440.00 },
];

const SimonMemory = () => {
  const [sequence, setSequence] = useState([]);
  const [playerSequence, setPlayerSequence] = useState([]);
  const [activeColor, setActiveColor] = useState(null);
  const [level, setLevel] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [isShowingSequence, setIsShowingSequence] = useState(false);
  const [message, setMessage] = useState("Remember the color sequence!");

  const audioContextRef = useRef(null);
  const sequenceRef = useRef([]);
  const showingRef = useRef(false);
  const gameOverRef = useRef(false);
  const roundRef = useRef(0);

  // Play sound
  const playSound = (frequency) => {
    try {
      const AudioContext =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContext) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }

      const audio = audioContextRef.current;

      if (audio.state === "suspended") {
        audio.resume();
      }

      const oscillator = audio.createOscillator();
      const gain = audio.createGain();

      oscillator.frequency.value = frequency;
      oscillator.type = "sine";

      gain.gain.setValueAtTime(0.15, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + 0.25
      );

      oscillator.connect(gain);
      gain.connect(audio.destination);

      oscillator.start();
      oscillator.stop(audio.currentTime + 0.25);
    } catch (error) {
      console.log("Audio is unavailable.");
    }
  };

  // Flash a color
  const flashColor = (index) => {
    setActiveColor(index);

    playSound(colors[index].frequency);

    setTimeout(() => {
      setActiveColor(null);
    }, 400);
  };

  // Show sequence
  const showSequence = (currentSequence) => {
    showingRef.current = true;
    setIsShowingSequence(true);
    setPlayerSequence([]);
    setMessage("Watch carefully!");

    currentSequence.forEach((colorIndex, position) => {
      setTimeout(() => {
        if (gameOverRef.current) return;
        flashColor(colorIndex);
      }, position * 850 + 500);
    });

    setTimeout(() => {
      if (gameOverRef.current) return;

      showingRef.current = false;
      setIsShowingSequence(false);
      setMessage("Your turn! Repeat the sequence.");
    }, currentSequence.length * 850 + 500);
  };

  // Start game
  const startGame = () => {
    const firstColor = Math.floor(Math.random() * 4);
    const newSequence = [firstColor];

    sequenceRef.current = newSequence;
    roundRef.current = 1;
    gameOverRef.current = false;
    showingRef.current = true;

    setSequence(newSequence);
    setPlayerSequence([]);
    setLevel(1);
    setScore(0);
    setTimeLeft(60);
    setGameOver(false);
    setGameStarted(true);

    showSequence(newSequence);
  };

  // Handle player color click
  const handleColorClick = (index) => {
    if (
      !gameStarted ||
      gameOverRef.current ||
      showingRef.current
    ) {
      return;
    }

    flashColor(index);

    const newPlayerSequence = [...playerSequence, index];
    setPlayerSequence(newPlayerSequence);

    const currentPosition = newPlayerSequence.length - 1;

    // Check answer
    if (sequenceRef.current[currentPosition] !== index) {
      gameOverRef.current = true;
      setGameOver(true);
      setGameStarted(false);
      setMessage("Wrong sequence! Game Over!");
      return;
    }

    // Check if sequence is complete
    if (newPlayerSequence.length === sequenceRef.current.length) {
      const newScore = score + 10;
      const nextLevel = roundRef.current + 1;

      setScore(newScore);
      setLevel(nextLevel);
      setMessage("Correct! Get ready for the next level.");

      roundRef.current = nextLevel;

      const nextColor = Math.floor(Math.random() * 4);
      const newSequence = [...sequenceRef.current, nextColor];

      sequenceRef.current = newSequence;
      setSequence(newSequence);

      showingRef.current = true;

      setTimeout(() => {
        if (!gameOverRef.current) {
          showSequence(newSequence);
        }
      }, 1000);
    }
  };

  // Timer
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          gameOverRef.current = true;
          setGameOver(true);
          setGameStarted(false);
          setMessage("Time's up! Game Over!");
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameOver]);

  // Cleanup audio
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return (
    <div className="simon-container">
      <div className="simon-game">

        <h1>🧠 Simon Memory</h1>

        <p className="simon-subtitle">
          Watch the colors and repeat the sequence!
        </p>

        {/* Scoreboard */}
        <div className="simon-stats">

          <div className="simon-stat">
            <h3>Score</h3>
            <p>{score}</p>
          </div>

          <div className="simon-stat">
            <h3>Level</h3>
            <p>{level}</p>
          </div>

          <div className="simon-stat">
            <h3>Time</h3>
            <p>{timeLeft}s</p>
          </div>

        </div>

        {/* Game Message */}
        <div className="simon-message">
          {message}
        </div>

        {/* Simon Board */}
        <div className="simon-board">
          {colors.map((color, index) => (
            <button
              key={color.name}
              className={`simon-button simon-${color.name.toLowerCase()} ${
                activeColor === index ? "active" : ""
              }`}
              style={{
                "--button-color": color.value
              }}
              onClick={() => handleColorClick(index)}
              disabled={
                !gameStarted ||
                gameOver ||
                isShowingSequence
              }
              aria-label={color.name}
            >
              {activeColor === index ? "●" : ""}
            </button>
          ))}
        </div>

        {/* Start and Game Over */}
        {!gameStarted && !gameOver && (
          <div className="simon-start">
            <h2>Ready to Play?</h2>
            <p>
              Memorize the color pattern and repeat it correctly.
              Each level adds another color!
            </p>

            <button onClick={startGame}>
              ▶ Start Game
            </button>
          </div>
        )}

        {gameOver && (
          <div className="simon-game-over">
            <h2>🏆 GAME OVER!</h2>
            <p>Final Score: {score}</p>
            <p>Level Reached: {level}</p>

            <button onClick={startGame}>
              🔄 Play Again
            </button>
          </div>
        )}

        {/* Instructions */}
        <div className="simon-instructions">
          <h3>📖 How to Play</h3>
          <p>1. Press Start Game.</p>
          <p>2. Watch the colors light up.</p>
          <p>3. Remember the correct sequence.</p>
          <p>4. Repeat the sequence by clicking the colors.</p>
          <p>5. Every successful round increases the difficulty.</p>
        </div>

      </div>
    </div>
  );
};

export default SimonMemory;


