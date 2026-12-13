import { useState } from "react";
import SlotReels from "./SlotReels";
import SpinButton from "./SpinButton";
import WinScreen from "./WinScreen";
import LoseScreen from "./LoseScreen";
import SpinHistory from "./SpinHistory";

import diamondGem from "../../assets/slot/neon rush/Diamond Gem.png";
import flameEmblem from "../../assets/slot/neon rush/Flame Emblem.png";
import lightningEmblem from "../../assets/slot/neon rush/Lightning Emblem.png";
import rocket from "../../assets/slot/neon rush/Rocket.png";
import starburstEmblem from "../../assets/slot/neon rush/Starburst Emblem.png";

import cosmicPlanet from "../../assets/slot/galaxy spin/Cosmic Planet.png";
import galaxyVortex from "../../assets/slot/galaxy spin/Galaxy Vortex.png";
import goldenCrescent from "../../assets/slot/galaxy spin/Golden Crescent.png";
import meteorComet from "../../assets/slot/galaxy spin/Meteor Comet.png";
import orbitalStar from "../../assets/slot/galaxy spin/Orbital Star.png";

import cyberpunkLaptop from "../../assets/slot/cyber fortune/Cyberpunk laptop.png";
import cyberpunkChip from "../../assets/slot/cyber fortune/Cyberpunk Chip.png";
import cyberpunkCrystal from "../../assets/slot/cyber fortune/Cyberpunk Crystal.png";
import cyberpunkGear from "../../assets/slot/cyber fortune/Cyberpunk Gear.png";
import pixelSpace from "../../assets/slot/cyber fortune/Pixel Space.png";

import neonRushLogo from "../../assets/slot/neon rush/Neon Rush Logo.png";
import galaxySpinLogo from "../../assets/slot/galaxy spin/Galaxy Spin Logo.png";
import cyberFortuneLogo from "../../assets/slot/cyber fortune/Cyber Fortune Logo.png";


const slotGames = {
  "Neon Rush": {
    symbols: [
      diamondGem,
      flameEmblem,
      lightningEmblem,
      rocket,
      starburstEmblem,
    ],
  },
  "Galaxy Spin": {
    symbols: [
      cosmicPlanet,
      galaxyVortex,
      goldenCrescent,
      meteorComet,
      orbitalStar
    ],
  },
  "Cyber Fortune": {
    symbols: [
      cyberpunkLaptop,
      cyberpunkChip,
      cyberpunkCrystal,
      cyberpunkGear,
      pixelSpace,
    ],
  },
};

const slotGameLogos = {
  "Neon Rush": neonRushLogo,
  "Galaxy Spin": galaxySpinLogo,
  "Cyber Fortune": cyberFortuneLogo,
};

const createGrid = (symbols) =>
  Array.from({ length: 3 }, () =>
    Array.from(
      { length: 5 },
      () => symbols[Math.floor(Math.random() * symbols.length)],
    ),
  );

const getRandomSymbol = (symbols) =>
  symbols[Math.floor(Math.random() * symbols.length)];

const getRandomSymbolExcept = (symbols, excludedSymbols) => {
  const availableSymbols = symbols.filter(
    (symbol) => !excludedSymbols.includes(symbol),
  );
  return getRandomSymbol(availableSymbols);
};

const createLosingRow = (symbols, excludedSymbolsByColumn = []) => {
  const row = [];

  for (let column = 0; column < 5; column += 1) {
    const excludedSymbols = excludedSymbolsByColumn[column]
      ? [excludedSymbolsByColumn[column]]
      : [];

    if (column >= 2 && row[column - 1] === row[column - 2]) {
      excludedSymbols.push(row[column - 1]);
    }

    row.push(getRandomSymbolExcept(symbols, excludedSymbols));
  }

  return row;
};

const createLosingGrid = (symbols) => {
  const topRow = createLosingRow(symbols);
  const middleRow = createLosingRow(symbols, topRow);

  return [topRow, middleRow, createLosingRow(symbols)];
};

const createWinningRow = (symbols, matchCount) => {
  const winningSymbol = getRandomSymbol(symbols);
  const nextSymbol = getRandomSymbolExcept(symbols, [winningSymbol]);
  const row = Array.from({ length: 5 }, () => getRandomSymbol(symbols));
  const startColumn = Math.floor(Math.random() * (row.length - matchCount + 1));

  for (let column = startColumn; column < startColumn + matchCount; column += 1) {
    row[column] = winningSymbol;
  }

  if (startColumn > 0) {
    row[startColumn - 1] = nextSymbol;
  }

  if (startColumn + matchCount < row.length) {
    row[startColumn + matchCount] = nextSymbol;
  }

  return row;
};

const createVerticalWinningGrid = (symbols) => {
  const winningColumn = Math.floor(Math.random() * 5);
  const winningSymbol = getRandomSymbol(symbols);
  const otherSymbols = symbols.filter((symbol) => symbol !== winningSymbol);
  const grid = Array.from({ length: 3 }, (_, rowIndex) =>
    Array.from({ length: 5 }, (_, column) =>
      column === winningColumn
        ? winningSymbol
        : otherSymbols[(rowIndex + column) % otherSymbols.length],
    ),
  );

  return grid;
};

const createCrossWinningGrid = (symbols) => {
  const grid = createLosingGrid(symbols);
  const winningSymbol = getRandomSymbol(symbols);
  const otherSymbols = symbols.filter((symbol) => symbol !== winningSymbol);

  grid[0][0] = otherSymbols[0];
  grid[1][0] = otherSymbols[1];
  grid[2][0] = winningSymbol;

  grid.forEach((row) => {
    row[1] = winningSymbol;
  });

  grid[0][2] = otherSymbols[2];
  grid[1][2] = otherSymbols[3];
  grid[2][2] = winningSymbol;
  grid[2][3] = getRandomSymbolExcept(symbols, [winningSymbol]);

  return grid;
};

const createTripleWinningGrid = (symbols) => {
  const grid = createLosingGrid(symbols);
  const winningSymbol = getRandomSymbol(symbols);
  const otherSymbols = symbols.filter((symbol) => symbol !== winningSymbol);

  grid[0][0] = winningSymbol;
  grid[1][0] = winningSymbol;
  grid[2][0] = winningSymbol;
  grid[0][1] = winningSymbol;
  grid[1][1] = winningSymbol;
  grid[2][1] = winningSymbol;
  grid[0][2] = otherSymbols[0];
  grid[1][2] = otherSymbols[1];
  grid[2][2] = winningSymbol;
  grid[0][3] = otherSymbols[2];
  grid[1][3] = otherSymbols[3];
  grid[2][3] = getRandomSymbolExcept(symbols, [winningSymbol]);

  return grid;
};

const createWinningGrid = (symbols, matchCount) => {
  const grid = createLosingGrid(symbols);
  grid[2] = createWinningRow(symbols, matchCount);
  return grid;
};

const createSpinGrid = (symbols) => {
  // 40% wins average 2.5x the bet, including multi-line outcomes.
  if (Math.random() >= 0.4) return createLosingGrid(symbols);

  const prizeRoll = Math.random();
  if (prizeRoll < 0.421875) return createVerticalWinningGrid(symbols);
  if (prizeRoll < 0.84375) return createWinningGrid(symbols, 3);
  if (prizeRoll < 0.89375) return createCrossWinningGrid(symbols);
  if (prizeRoll < 0.94375) return createTripleWinningGrid(symbols);
  if (prizeRoll < 0.99375) return createWinningGrid(symbols, 4);
  return createWinningGrid(symbols, 5);
};

const getPayout = (grid, bet) => {
  const multipliers = { 3: 2, 4: 5, 5: 10 };
  const winningLines = [];
  let payout = 0;

  grid.forEach((row, rowIndex) => {
    let startColumn = 0;

    while (startColumn < row.length) {
      let endColumn = startColumn + 1;
      while (endColumn < row.length && row[endColumn] === row[startColumn]) {
        endColumn += 1;
      }

      const matchCount = endColumn - startColumn;
      if (matchCount >= 3) {
        winningLines.push({
          type: "horizontal",
          row: rowIndex,
          startColumn,
          count: matchCount,
          symbol: row[startColumn],
        });
        payout += bet * multipliers[matchCount];
      }

      startColumn = endColumn;
    }
  });

  for (let column = 0; column < grid[0].length; column += 1) {
    if (grid[0][column] === grid[1][column] && grid[1][column] === grid[2][column]) {
      winningLines.push({
        type: "vertical",
        column,
        count: 3,
        symbol: grid[0][column],
      });
      payout += bet * multipliers[3];
    }
  }

  return { payout, winningLines };
};

const SlotMachine = ({ gameName = "Neon Rush", balance, setBalance, onBack }) => {
  const game = slotGames[gameName] || slotGames["Neon Rush"];
  const [bet, setBet] = useState(10);
  const [showBetOptions, setShowBetOptions] = useState(false);
  const [reels, setReels] = useState(() => createGrid(game.symbols));
  const [reelTracks, setReelTracks] = useState([]);
  const [spinId, setSpinId] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [winningLines, setWinningLines] = useState([]);
  const betOptions = [5, 10, 20, 30, 40, 50].filter(
    (amount) => amount <= balance,
  );

  const spin = () => {
    if (spinning || bet > balance || balance < 10) return;

    setShowBetOptions(false);
    const newGrid = createSpinGrid(game.symbols);
    const tracks = newGrid[0].map((_, columnIndex) => [
      ...Array.from({ length: 12 }, () =>
        game.symbols[Math.floor(Math.random() * game.symbols.length)],
      ),
      ...newGrid.map((row) => row[columnIndex]),
    ]);
    setBalance((previous) => previous - bet);
    setWinningLines([]);
    setReelTracks(tracks);
    setSpinId((previous) => previous + 1);
    setSpinning(true);
    setResult(null);

    setTimeout(() => {
      const { payout, winningLines: lines } = getPayout(newGrid, bet);
      const won = payout > 0;
      setReels(newGrid);
      setWinningLines(lines);
      setBalance((previous) => previous + payout);

      const record = {
        id: Date.now(),
        game: gameName,
        won,
        reward: payout,
        bet,
        winningLines: lines.length,
      };

      setHistory((previous) => [
        record,
        ...previous,
      ].slice(0, 10));

      setResult(won ? "win" : "lose");
      setSpinning(false);
    }, 3100);
  };

  const closeResult = () => {
    setResult(null);
  };

  return (
    <div className={`slot-machine ${gameName.toLowerCase().replaceAll(" ", "-")}`}>
      <div className="slot-game-toolbar">
        <button className="back-to-games" onClick={onBack} disabled={spinning}>
          ← All Games
        </button>
        <button
          className="history-toggle"
          onClick={() => setShowHistory(true)}
          aria-expanded={showHistory}
          aria-controls="spin-history-dialog"
        >
          Spin History
        </button>
      </div>

      <div className="slot-header">
        <h2>
          <img
            className="slot-header-logo"
            src={slotGameLogos[gameName] || slotGameLogos["Neon Rush"]}
            alt={`${gameName} logo`}
          />
        </h2>
      </div>

      <div className="slot-display" aria-label="Three rows and five reels">
        <SlotReels
          grid={reels}
          reelTracks={reelTracks}
          spinning={spinning}
          spinId={spinId}
          winningLines={winningLines}
        />
      </div>

      <div className="slot-controls-row">
        <div className="slot-balance">
          <span aria-hidden="true">🪙</span>
          <div>
            <small>Your Balance</small>
            <strong>{balance} Coins</strong>
          </div>
        </div>

        <div className="slot-winnings" aria-live="polite">
          <small>Winnings</small>
          <strong>{history[0]?.reward ?? 0} Coins</strong>
        </div>

        <div className="bet-controls">
          <span>BET</span>
          <div className="bet-picker">
            <button
              type="button"
              className="bet-picker-toggle"
              onClick={() => setShowBetOptions((previous) => !previous)}
              disabled={spinning}
              aria-expanded={showBetOptions}
              aria-controls="bet-options"
              aria-label={`Bet amount: ${bet} coins`}
            >
              <span>{bet}</span>
              <small>Coins</small>
              <span className="bet-picker-arrow" aria-hidden="true">▼</span>
            </button>
            <div
              className="bet-picker-options"
              id="bet-options"
              role="group"
              aria-label="Choose bet amount"
              hidden={!showBetOptions}
            >
              {betOptions.length > 0 ? betOptions.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  className={amount === bet ? "selected" : ""}
                  onClick={() => {
                    setBet(amount);
                    setShowBetOptions(false);
                  }}
                  aria-pressed={amount === bet}
                >
                  {amount} Coins
                </button>
              )) : (
                <span className="bet-options-empty">Not enough coins to bet.</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <SpinButton
        onSpin={spin}
        spinning={spinning}
        disabled={bet > balance || balance < 10}
      />
      {balance < 10 && <p className="bet-message">Not enough coins to place a bet.</p>}

      {result === "win" && (
        <WinScreen
          reward={history[0]?.reward || 0}
          onClose={closeResult}
        />
      )}

      {result === "lose" && (
        <LoseScreen bet={history[0]?.bet} onClose={closeResult} />
      )}

      <SpinHistory
        history={history}
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
      />
    </div>
  );
};

export default SlotMachine;