const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("crypto");

const db = require("../db");

const {
  spawnEnemy,
  defeatEnemy
} = require("../services/enemyService");

const { PIXEL_BLASTER_CONFIG } = require("../config/gameConfig");

test("Pixel Blaster enemy spawning and defeat validation", () => {
  const username = `enemy_test_${randomUUID().slice(0, 8)}`;
  const email = `${username}@example.com`;
  const sessionId = randomUUID();

  const createPlayer = db.prepare(`
    INSERT INTO users (
      username,
      email,
      password_hash
    )
    VALUES (?, ?, ?)
  `);

  const createSession = db.prepare(`
    INSERT INTO game_sessions (
      id,
      user_id,
      game_code,
      expires_at
    )
    VALUES (?, ?, 'pixel_blaster', datetime('now', '+1 day'))
  `);

  const ageLatestSpawn = db.prepare(`
    UPDATE game_enemy_spawns
    SET spawned_at_ms = ?
    WHERE game_session_id = ?
  `);

  let userId;

  try {
    const player = createPlayer.run(
      username,
      email,
      "test_password_hash"
    );

    userId = Number(player.lastInsertRowid);

    createSession.run(sessionId, userId);

    // TEST 1: Backend selects the enemy type and points.

    const firstEnemy = spawnEnemy(userId, sessionId);

    assert.ok(firstEnemy.id);

    assert.ok(
      Object.hasOwn(
        PIXEL_BLASTER_CONFIG.enemyScores,
        firstEnemy.enemyType
      )
    );

    assert.equal(
      firstEnemy.points,
      PIXEL_BLASTER_CONFIG.enemyScores[firstEnemy.enemyType]
    );

    assert.equal(typeof firstEnemy.spawnedAt, "number");

    // TEST 2: Spawn interval is enforced.

    assert.throws(
      () => spawnEnemy(userId, sessionId),
      /Enemy spawn interval has not elapsed/
    );

    // Age the existing spawn to simulate elapsed time.

    ageLatestSpawn.run(
      Date.now() - PIXEL_BLASTER_CONFIG.spawning.minSpawnIntervalMs,
      sessionId
    );

    // TEST 3: Maximum of five active enemies.

    const additionalEnemies = [];

    for (let i = 0; i < 4; i++) {
      const enemy = spawnEnemy(userId, sessionId);

      additionalEnemies.push(enemy);

      ageLatestSpawn.run(
        Date.now() - PIXEL_BLASTER_CONFIG.spawning.minSpawnIntervalMs,
        sessionId
      );
    }

    const activeCount = db.prepare(`
      SELECT COUNT(*) AS total
      FROM game_enemy_spawns
      WHERE game_session_id = ?
        AND status = 'active'
    `).get(sessionId).total;

    assert.equal(
      activeCount,
      PIXEL_BLASTER_CONFIG.spawning.maxActiveEnemies
    );

    assert.throws(
      () => spawnEnemy(userId, sessionId),
      /Maximum active enemy limit reached/
    );

    // TEST 4: Enemy defeat is recorded exactly once.

    const result = defeatEnemy(
      userId,
      sessionId,
      firstEnemy.id
    );

    assert.equal(result.enemyId, firstEnemy.id);
    assert.equal(result.enemyType, firstEnemy.enemyType);
    assert.equal(result.points, firstEnemy.points);
    assert.equal(result.status, "defeated");

    // TEST 5: Duplicate defeats are rejected.

    assert.throws(
      () => defeatEnemy(
        userId,
        sessionId,
        firstEnemy.id
      ),
      /Enemy not found or already defeated/
    );

    // TEST 6: Invalid enemy IDs are rejected.

    assert.throws(
      () => defeatEnemy(
        userId,
        sessionId,
        "invalid-enemy-id"
      ),
      /Enemy not found or already defeated/
    );

    console.log("Enemy service validation passed.");
    console.log("Selected enemy:", firstEnemy);
    console.log("Maximum active enemies:", activeCount);

  } finally {
    if (userId) {
      db.prepare(`
        DELETE FROM users
        WHERE id = ?
      `).run(userId);
    }
  }
});
