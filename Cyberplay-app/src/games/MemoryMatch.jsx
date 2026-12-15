import React, { useState, useEffect, useCallback } from "react";
import "./MemoryMatch.css";

const cardEmojis = [
  "🚀", "🎮", "👾", "💎",
  "⭐", "🔥", "🎯", "🛸"
];

const createCards = () => {
  const cards = [...cardEmojis, ...cardEmojis]
    .map((emoji, index) => ({
      id: index,
      emoji
    }))
    .sort(() => Math.random() - 0.5);

  return cards;
};

const MemoryMatch = () => {
  const [cards, setCards] = useState(createCards);
  const [flippedCards, setFlippedCards] = useState([]);
  const [matchedCards, setMatchedCards] = useState([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState("Match all the pairs!");

  // Start game
  const startGame = () => {
    setCards(createCards());
    setFlippedCards([]);
    setMatchedCards([]);
    setMoves(0);
    setScore(0);
    setTimeLeft(60);
    setStarted(true);
    setGameOver(false);
    setMessage("Find matching pairs!");
  };

  // Handle card click
  const handleCardClick = (card) => {
    if (
      !started ||
      gameOver ||
      flippedCards.length === 2 ||
      flippedCards.includes(card.id) ||
      matchedCards.includes(card.id)
    ) {
      return;
    }

    const newFlipped = [...flippedCards, card.id];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((prev) => prev + 1);

      const firstCard = cards.find(
        (item) => item.id === newFlipped[0]
      );

      const secondCard = card;

      if (firstCard.emoji === secondCard.emoji) {
        setMatchedCards((prev) => {
          const updated = [...prev, ...newFlipped];

          if (updated.length === cards.length) {
            setGameOver(true);
            setMessage("Congratulations! You matched all pairs!");
          }

          return updated;
        });

        setScore((prev) => prev + 20);
        setMessage("Perfect Match! +20 points");

        setFlippedCards([]);
      } else {
        setMessage("Not a match! Try again.");

        setTimeout(() => {
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  // Timer
  useEffect(() => {
    if (!started || gameOver) return;

    if (timeLeft <= 0) {
      setGameOver(true);
      setMessage("Time's up! Game Over!");
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [started, timeLeft, gameOver]);

  // Check if all cards are matched
  const isWinner = matchedCards.length === cards.length;

  return (
    <div className="memory-container">
      <div className="memory-game">

        <h1>🧠 Memory Match</h1>

        <p className="memory-subtitle">
          Test your memory and match all identical cards!
        </p>

        {/* Game Stats */}
        <div className="memory-stats">

          <div className="memory-stat">
            <h3>Score</h3>
            <p>{score}</p>
          </div>

          <div className="memory-stat">
            <h3>Moves</h3>
            <p>{moves}</p>
          </div>

          <div className="memory-stat">
            <h3>Time</h3>
            <p>{timeLeft}s</p>
          </div>

        </div>

        {/* Start Screen */}
        {!started ? (
          <div className="memory-start">
            <h2>Ready to Challenge Your Memory?</h2>

            <p>
              Flip two cards at a time and find matching pairs.
              Match all 8 pairs before the timer runs out!
            </p>

            <button onClick={startGame}>
              Start Game
            </button>
          </div>
        ) : (
          <>
            <div className="memory-message">
              {message}
            </div>

            {/* Memory Cards */}
            <div className="memory-grid">
              {cards.map((card) => {
                const isFlipped =
                  flippedCards.includes(card.id) ||
                  matchedCards.includes(card.id);

                return (
                  <button
                    key={card.id}
                    className={`memory-card ${
                      isFlipped ? "flipped" : ""
                    } ${
                      matchedCards.includes(card.id)
                        ? "matched"
                        : ""
                    }`}
                    onClick={() => handleCardClick(card)}
                    disabled={
                      gameOver ||
                      flippedCards.length === 2 ||
                      isFlipped
                    }
                  >
                    <span>
                      {isFlipped ? card.emoji : "?"}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Game Over Screen */}
        {gameOver && (
          <div className="memory-game-over">
            <h2>
              {isWinner ? "🏆 YOU WIN!" : "⏰ GAME OVER!"}
            </h2>

            <p>Final Score: {score}</p>
            <p>Total Moves: {moves}</p>
            <p>Matched Pairs: {matchedCards.length / 2} / 8</p>

            <button onClick={startGame}>
              🔄 Play Again
            </button>
          </div>
        )}

        {/* Instructions */}
        <div className="memory-instructions">
          <h3>📖 How to Play</h3>
          <p>1. Click any card to reveal its symbol.</p>
          <p>2. Click another card to find its match.</p>
          <p>3. Matching pairs earn 20 points.</p>
          <p>4. Match all 8 pairs before time runs out!</p>
        </div>

      </div>
    </div>
  );
};

export default MemoryMatch;