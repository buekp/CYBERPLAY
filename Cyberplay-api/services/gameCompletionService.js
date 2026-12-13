const db = require("../db");

const {
  calculatePixelBlasterReward
} = require("./rewardService");

const {
  awardCoins
} = require("./coinService");

const GAME_CODE = "pixel_blaster";

const findGameSession = db.prepare(`
  SELECT
    id,
    user_id,
    game_code,
    status,
    started_at,
    expires_at
  FROM game_sessions
  WHERE id = ?
    AND user_id = ?
    AND game_code = ?
`);

const getEnemyKillCounts = db.prepare(`
  SELECT
    enemy_type,
    COUNT(*) AS kills
  FROM game_enemy_kills
  WHERE game_session_id = ?
  GROUP BY enemy_type
`);

const completeSession = db.prepare(`
  UPDATE game_sessions
  SET
    status = 'completed',
    score = ?,
    duration_ms = ?,
    reward_coins = ?,
    completed_at = CURRENT_TIMESTAMP
  WHERE id = ?
    AND user_id = ?
    AND game_code = ?
    AND status = 'active'
    AND expires_at > CURRENT_TIMESTAMP
`);

const incrementGamesPlayed = db.prepare(`
  UPDATE player_stats
  SET
    games_played = games_played + 1,
    updated_at = CURRENT_TIMESTAMP
  WHERE user_id = ?
`);

const getPlayerBalance = db.prepare(`
  SELECT coins
  FROM player_stats
  WHERE user_id = ?
`);

const completeGameTransaction = db.transaction(
  (userId, sessionId) => {
    const session = findGameSession.get(
      sessionId,
      userId,
      GAME_CODE
    );

    if (!session) {
      throw new Error("Game session not found.");
    }

    if (session.status === "completed") {
      throw new Error("Game session has already been completed.");
    }

    if (session.status === "expired") {
      throw new Error("Game session has expired.");
    }

    if (session.status !== "active") {
      throw new Error("Game session is not active.");
    }

    if (
      !db.prepare(`
        SELECT 1
        FROM game_sessions
        WHERE id = ?
          AND expires_at > CURRENT_TIMESTAMP
      `).get(sessionId)
    ) {
      throw new Error("Game session has expired.");
    }

    const killRows = getEnemyKillCounts.all(sessionId);

    const killCounts = {};

    for (const row of killRows) {
      killCounts[row.enemy_type] = row.kills;
    }

    const reward = calculatePixelBlasterReward(killCounts);

    const duration = db.prepare(`
      SELECT MAX(
        0,
        CAST(
          (julianday('now') - julianday(started_at)) * 86400000
          AS INTEGER
        )
      ) AS duration_ms
      FROM game_sessions
      WHERE id = ?
    `).get(sessionId);

    const durationMs = duration.duration_ms;

    const completion = completeSession.run(
      reward.totalScore,
      durationMs,
      reward.coinsEarned,
      sessionId,
      userId,
      GAME_CODE
    );

    if (completion.changes !== 1) {
      throw new Error(
        "Unable to complete game session."
      );
    }

    const statsUpdate = incrementGamesPlayed.run(userId);

    if (statsUpdate.changes !== 1) {
      throw new Error("Player statistics not found.");
    }

    if (reward.coinsEarned > 0) {
      awardCoins(
        userId,
        reward.coinsEarned,
        `pixel_blaster_completion:${sessionId}`
      );
    }

    const balance = getPlayerBalance.get(userId);

    if (!balance) {
      throw new Error("Player account not found.");
    }

    return {
      sessionId,
      status: "completed",
      killCounts: reward.killCounts,
      totalScore: reward.totalScore,
      coinsEarned: reward.coinsEarned,
      leftoverPoints: reward.leftoverPoints,
      durationMs,
      currentBalance: balance.coins
    };
  }
);

function completePixelBlaster(userId, sessionId) {
  if (!Number.isSafeInteger(userId) || userId < 1) {
    throw new Error("Invalid player ID.");
  }

  if (
    typeof sessionId !== "string" ||
    !sessionId.trim()
  ) {
    throw new Error("Invalid game session ID.");
  }

  return completeGameTransaction.immediate(
    userId,
    sessionId
  );
}

module.exports = {
  completePixelBlaster
};
