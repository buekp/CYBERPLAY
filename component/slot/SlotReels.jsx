const SlotReels = ({ grid, reelTracks, spinning, spinId, winningLines }) => {
  return (
    <div className={`slot-grid${spinning ? " is-spinning" : ""}`}>
      {grid[0].map((_, columnIndex) => {
        const symbols = spinning
          ? reelTracks[columnIndex]
          : grid.map((row) => row[columnIndex]);

        return (
          <div
            className="slot-reel-window"
            key={columnIndex}
            style={{
              "--column": columnIndex,
              "--reel-duration": `${1.4 + columnIndex * 0.2}s`,
              "--reel-delay": `${columnIndex * 0.2}s`,
            }}
          >
            <div className="slot-reel-track" key={spinId}>
              {symbols.map((symbol, symbolIndex) => {
                const activeWinningLines = spinning
                  ? []
                  : winningLines.filter((line) =>
                      line.type === "vertical"
                        ? line.column === columnIndex
                        : line.row === symbolIndex &&
                          columnIndex >= line.startColumn &&
                          columnIndex < line.startColumn + line.count,
                    );
                const hasHorizontalLine = activeWinningLines.some(
                  (line) => line.type === "horizontal",
                );
                const hasVerticalLine = activeWinningLines.some(
                  (line) => line.type === "vertical",
                );

                return (
                  <div
                    className={`slot-cell${activeWinningLines.length ? " winning-cell" : ""}${hasHorizontalLine ? " winning-horizontal" : ""}${hasVerticalLine ? " winning-vertical" : ""}`}
                    key={`${symbolIndex}-${symbol}`}
                  >
                    <img className="slot-symbol" src={symbol} alt="Slot symbol" />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SlotReels;