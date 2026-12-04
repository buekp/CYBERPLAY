const { randomUUID, randomInt } = require("crypto");
const db = require("../db");

const { PIXEL_BLASTER_CONFIG } = require("../config/gameConfig");

const GAME_CODE = PIXEL_BLASTER_CONFIG.gameCode;
const SPAWNING_CONFIG = PIXEL_BLASTER_CONFIG.spawning;

const ENEMY_WEIGHTS = Object.freeze({
  basic: 50,
  fast: 25,
  armored: 15,
  elite: 8,
  boss: 2
});

const VALID_ENEMIES = Object.keys(
  PIXEL_BLASTER_CONFIG.enemyScores
);

const TOTAL_WEIGHT = Object.values(ENEMY_WEIGHTS).reduce(
  (total, weight) => total + weight,
  0
);

function validateUserId(userId) {
  if (!Number.isSafeInteger(userId) || userId < 1) {
    throw new Error("Invalid player ID.");
  }
}

function validateSessionId(sessionId) {
  if (typeof sessionId !== "string" || !sessionId.trim()) {
    throw new Error("Invalid game session ID.");
  }
}

function validateActiveSession(userId, sessionId) {
  const session = db.prepare(`
    SELECT id
    FROM game_sessions
    WHERE id = ?
      AND user_id = ?
      AND game_code = ?
      AND status = 'active'
      AND expires_at > CURRENT_TIMESTAMP
  `).get(sessionId, userId, GAME_CODE);

  if (!session) {
    throw new Error("Active Pixel Blaster session not found.");
  }

  return session;
}

function selectEnemyType() {
  let selection = randomInt(TOTAL_WEIGHT);

  for (const enemyType of VALID_ENEMIES) {
    selection -= ENEMY_WEIGHTS[enemyType];

    if (selection < 0) {
      return enemyType;
    }
  }

  throw new Error("Unable to select enemy type.");
}

const countActiveEnemies = db.prepare(`
  SELECT COUNT(*) AS total
  FROM game_enemy_spawns
  WHERE game_session_id = ?
    AND status = 'active'
`);

const findLatestSpawn = db.prepare(`
  SELECT spawned_at_ms
  FROM game_enemy_spawns
  WHERE game_session_id = ?
  ORDER BY spawned_at_ms DESC
  LIMIT 1
`);

const insertEnemySpawn = db.prepare(`
  INSERT INTO game_enemy_spawns (
    id,
    game_session_id,
    enemy_type,
    points,
    spawned_at_ms
  )
  VALUES (?, ?, ?, ?, ?)
`);

const findActiveEnemy = db.prepare(`
  SELECT id, enemy_type, points
  FROM game_enemy_spawns
  WHERE id = ?
    AND game_session_id = ?
    AND status = 'active'
`);

const markEnemyDefeated = db.prepare(`
  UPDATE game_enemy_spawns
  SET status = 'defeated',
      defeated_at = CURRENT_TIMESTAMP
  WHERE id = ?
    AND game_session_id = ?
    AND status = 'active'
`);

const insertEnemyKill = db.prepare(`
  INSERT INTO game_enemy_kills (
    game_session_id,
    event_id,
    enemy_type,
    points
  )
  VALUES (?, ?, ?, ?)
`);

const createEnemy = db.transaction((userId, sessionId) => {
  validateActiveSession(userId, sessionId);

  const activeEnemies = countActiveEnemies.get(sessionId).total;

  if (activeEnemies >= SPAWNING_CONFIG.maxActiveEnemies) {
    throw new Error("Maximum active enemy limit reached.");
  }

  const latestSpawn = findLatestSpawn.get(sessionId);
  const currentTime = Date.now();

  if (latestSpawn) {
    const elapsedTime = currentTime - latestSpawn.spawned_at_ms;

    if (elapsedTime < SPAWNING_CONFIG.minSpawnIntervalMs) {
      throw new Error("Enemy spawn interval has not elapsed.");
    }
  }

  const enemyType = selectEnemyType();
  const enemyId = randomUUID();
  const points = PIXEL_BLASTER_CONFIG.enemyScores[enemyType];

  insertEnemySpawn.run(
    enemyId,
    sessionId,
    enemyType,
    points,
    currentTime
  );

  return {
    id: enemyId,
    enemyType,
    points,
    spawnedAt: currentTime
  };
});

const defeatEnemyTransaction = db.transaction(
  (userId, sessionId, enemyId) => {
    validateActiveSession(userId, sessionId);

    const enemy = findActiveEnemy.get(
      enemyId,
      sessionId
    );

    if (!enemy) {
      throw new Error(
        "Enemy not found or already defeated."
      );
    }

    const result = markEnemyDefeated.run(
      enemyId,
      sessionId
    );

    if (result.changes !== 1) {
      throw new Error(
        "Enemy has already been defeated."
      );
    }

    insertEnemyKill.run(
      sessionId,
      enemy.id,
      enemy.enemy_type,
      enemy.points
    );

    return {
      enemyId: enemy.id,
      enemyType: enemy.enemy_type,
      points: enemy.points,
      status: "defeated"
    };
  }
);

function spawnEnemy(userId, sessionId) {
  validateUserId(userId);
  validateSessionId(sessionId);

  return createEnemy.immediate(userId, sessionId);
}

function defeatEnemy(userId, sessionId, enemyId) {
  validateUserId(userId);
  validateSessionId(sessionId);

  if (typeof enemyId !== "string" || !enemyId.trim()) {
    throw new Error("Invalid enemy ID.");
  }

  return defeatEnemyTransaction.immediate(
    userId,
    sessionId,
    enemyId
  );
}

module.exports = {
  spawnEnemy,
  defeatEnemy
};
