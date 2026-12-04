const { PIXEL_BLASTER_CONFIG } = require("../config/gameConfig");

const ENEMY_TYPES = Object.keys(PIXEL_BLASTER_CONFIG.enemyScores);

function calculatePixelBlasterReward(killCounts) {
  if (
    !killCounts ||
    typeof killCounts !== "object" ||
    Array.isArray(killCounts)
  ) {
    throw new Error("Invalid enemy kill data.");
  }

  const unknownEnemies = Object.keys(killCounts).filter(
    (enemy) => !ENEMY_TYPES.includes(enemy)
  );

  if (unknownEnemies.length > 0) {
    throw new Error("Unknown enemy type detected.");
  }

  let totalScore = 0;
  const validatedKills = {};

  for (const enemy of ENEMY_TYPES) {
    const kills = killCounts[enemy] ?? 0;

    if (!Number.isSafeInteger(kills) || kills < 0) {
      throw new Error(`Invalid kill count for ${enemy}.`);
    }

    validatedKills[enemy] = kills;

    totalScore +=
      kills * PIXEL_BLASTER_CONFIG.enemyScores[enemy];

    if (!Number.isSafeInteger(totalScore)) {
      throw new Error("Calculated score exceeds the allowed limit.");
    }
  }

  const coinsEarned = Math.floor(
    totalScore / PIXEL_BLASTER_CONFIG.pointsPerCyberCoin
  );

  const leftoverPoints =
    totalScore % PIXEL_BLASTER_CONFIG.pointsPerCyberCoin;

  return {
    killCounts: validatedKills,
    totalScore,
    coinsEarned,
    leftoverPoints
  };
}

module.exports = {
  calculatePixelBlasterReward
};