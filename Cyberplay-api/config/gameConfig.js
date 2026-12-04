const PIXEL_BLASTER_CONFIG = Object.freeze({
  gameCode: "pixel_blaster",

  enemyScores: Object.freeze({
    basic: 5,
    fast: 10,
    armored: 20,
    elite: 50,
    boss: 150
  }),

  pointsPerCyberCoin: 10,

  startingLives: 3,

  spawning: Object.freeze({
    maxActiveEnemies: 5,
    minSpawnIntervalMs: 1500
  })
});

module.exports = {
  PIXEL_BLASTER_CONFIG
};
