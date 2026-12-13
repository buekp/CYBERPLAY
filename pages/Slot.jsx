import { useState } from "react";
import SlotMachine from "../components/slot/SlotMachine";
import neonrushLogo from "../assets/slot/neon rush/Neon Rush Logo.png";
import galaxyspinLogo from "../assets/slot/galaxy spin/Galaxy Spin Logo.png";
import cyberfortuneLogo from "../assets/slot/cyber fortune/Cyber Fortune Logo.png";

const Slots = ({ balance, setBalance }) => {
  const [selectedGame, setSelectedGame] = useState(null);

  const games = [
    {
      name: "Neon Rush",
      description: "A fast-paced neon-themed slot game.",
      icon: neonrushLogo,
    },
    {
      name: "Galaxy Spin",
      description: "Explore the galaxy with cosmic symbols.",
      icon: galaxyspinLogo,
    },
    {
      name: "Cyber Fortune",
      description: "Discover futuristic cyber symbols.",
      icon: cyberfortuneLogo,
    },
  ];

  if (selectedGame) {
    return (
      <div className={`slot-game-page ${selectedGame.toLowerCase().replaceAll(" ", "-")}-page`}>
        <SlotMachine
          gameName={selectedGame}
          balance={balance}
          setBalance={setBalance}
          onBack={() => setSelectedGame(null)}
        />
      </div>
    );
  }

  return (
    <div className="slots-page">
      <div className="slots-heading">
        <h1>CYBER SLOT MACHINES</h1>
        <p>Choose a machine to start playing.</p>
      </div>
      <div className="shop-balance selection-balance">
        <span aria-hidden="true">💰</span>
        <div>
          <small>Cyber Coins:</small>
          <h3>{balance}</h3>
        </div>
      </div>

      <div className="slot-game-list">
        {games.map((game) => (
          <button
            key={game.name}
            className="slot-game-card"
            onClick={() => setSelectedGame(game.name)}
          >
            <span className="game-icon">
              <img src={game.icon} alt={`${game.name} logo`} />
            </span>
            <h3>{game.name}</h3>
            <p>{game.description}</p>
            <span className="play-game-label">PLAY GAME</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Slots;