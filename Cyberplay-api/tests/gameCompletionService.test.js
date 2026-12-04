const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("crypto");

const db = require("../db");

const {
  spawnEnemy,
  defeatEnemy
} = require("../services/enemyService");

const {
  completePixelBlaster
} = require("../services/gameCompletionService");

const {
  PIXEL_BLASTER_CONFIG
} = require("../config/gameConfig");

test("should complete Pixel Blaster and award coins exactly once", () => {
  const createTestPlayer = db.prepare(`
    INSERT INTO users (
      username,
      email,
      password_hash
    )
    VALUES (?, ?, ?)
  `);

  const createPlayerStats = db.prepare(`
    INSERT INTO player_stats (user_id, coins)
    VALUES (?, ?)
  `);

  const createGameSession = db.prepare(`
    INSERT INTO game_sessions (
      id,
      user_id,
      game_code,
      expires_at
    )
    VALUES (?, ?, 'pixel_blaster', datetime('now', '+1 day'))
  `);

  const findPlayer = db.prepare(`
    SELECT coins, games_played
    FROM player_stats
    WHERE user_id = ?
  `);

  const findSession = db.prepare(`
    SELECT status, score, reward_coins
    FROM game_sessions
    WHERE id = ?
  `);

  const countTransactions = db.prepare(`
    SELECT COUNT(*) AS total
    FROM coin_transactions
    WHERE user_id = ?
      AND source = ?
  `);

  const simulateElapsedSpawnInterval = db.prepare(`
    UPDATE game_enemy_spawns
    SET spawned_at_ms = ?
    WHERE game_session_id = ?
  `);

  const deleteTestPlayer = db.prepare(`
    DELETE FROM users
    WHERE id = ?
  `);

  const username = `completion_test_${randomUUID().slice(0, 8)}`;
  const email = `${username}@example.com`;
  const sessionId = randomUUID();

  let userId;

  try {
    const player = createTestPlayer.run(
      username,
      email,
      "test_password_hash"
    );

    userId = Number(player.lastInsertRowid);

    createPlayerStats.run(userId, 100);
    createGameSession.run(sessionId, userId);

    // Spawn the first enemy.

    const basicEnemy = spawnEnemy(
      userId,
      sessionId
    );

    assert.ok(basicEnemy.id);

    // Simulate the required 1,500 ms cooldown.

    simulateElapsedSpawnInterval.run(
      Date.now() - PIXEL_BLASTER_CONFIG.spawning.minSpawnIntervalMs,
      sessionId
    );

    // Spawn the second enemy after the simulated cooldown.

    const eliteEnemy = spawnEnemy(
      userId,
      sessionId
    );

    assert.ok(eliteEnemy.id);

    // Defeat both enemies.

    defeatEnemy(
      userId,
      sessionId,
      basicEnemy.id
    );

    defeatEnemy(
      userId,
      sessionId,
      eliteEnemy.id
    );

    // Complete the game.

    const result = completePixelBlaster(
      userId,
      sessionId
    );

    const expectedScore =
      PIXEL_BLASTER_CONFIG.enemyScores[basicEnemy.enemyType] +
      PIXEL_BLASTER_CONFIG.enemyScores[eliteEnemy.enemyType];

    const expectedCoins = Math.floor(
      expectedScore / PIXEL_BLASTER_CONFIG.pointsPerCyberCoin
    );

    const expectedLeftoverPoints =
      expectedScore % PIXEL_BLASTER_CONFIG.pointsPerCyberCoin;

    assert.equal(result.status, "completed");
    assert.equal(result.totalScore, expectedScore);
    assert.equal(result.coinsEarned, expectedCoins);
    assert.equal(result.leftoverPoints, expectedLeftoverPoints);
    assert.equal(result.currentBalance, 100 + expectedCoins);

    // Verify the completed game session.

    const session = findSession.get(sessionId);

    assert.equal(session.status, "completed");
    assert.equal(session.score, expectedScore);
    assert.equal(session.reward_coins, expectedCoins);

    // Verify player statistics.

    const stats = findPlayer.get(userId);

    assert.equal(stats.coins, 100 + expectedCoins);
    assert.equal(stats.games_played, 1);

    // Verify exactly one reward transaction.

    const transactionSource =
      `pixel_blaster_completion:${sessionId}`;

    assert.equal(
      countTransactions.get(userId, transactionSource).total,
      expectedCoins > 0 ? 1 : 0
    );

    // Prevent duplicate game completion and rewards.

    assert.throws(
      () => completePixelBlaster(userId, sessionId),
      /already been completed/
    );

    assert.equal(
      findPlayer.get(userId).coins,
      100 + expectedCoins
    );

    assert.equal(
      countTransactions.get(userId, transactionSource).total,
      expectedCoins > 0 ? 1 : 0
    );

    console.log("Game completion result:", result);

  } finally {
    if (userId) {
      deleteTestPlayer.run(userId);
    }
  }
});
