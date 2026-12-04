const { randomUUID } = require("crypto");
const db = require("../db");

const GAME_CODE = "pixel_blaster";

const expireOldSessions = db.prepare(`
  UPDATE game_sessions
  SET status = 'expired'
  WHERE user_id = ?
    AND game_code = ?
    AND status = 'active'
    AND expires_at <= CURRENT_TIMESTAMP
`);

const findActiveSession = db.prepare(`
  SELECT *
  FROM game_sessions
  WHERE user_id = ?
    AND game_code = ?
    AND status = 'active'
    AND expires_at > CURRENT_TIMESTAMP
`);

const createSession = db.prepare(`
  INSERT INTO game_sessions (
    id,
    user_id,
    game_code,
    expires_at
  )
  VALUES (
    ?,
    ?,
    ?,
    datetime('now', '+1 day')
  )
`);

const findSessionById = db.prepare(`
  SELECT *
  FROM game_sessions
  WHERE id = ?
    AND user_id = ?
    AND game_code = ?
`);

const createGameSession = db.transaction((userId) => {
  expireOldSessions.run(userId, GAME_CODE);

  const existingSession = findActiveSession.get(
    userId,
    GAME_CODE
  );

  if (existingSession) {
    throw new Error("You already have an active Pixel Blaster session.");
  }

  const sessionId = randomUUID();

  createSession.run(
    sessionId,
    userId,
    GAME_CODE
  );

  return findSessionById.get(
    sessionId,
    userId,
    GAME_CODE
  );
});

function validateUserId(userId) {
  if (!Number.isSafeInteger(userId) || userId < 1) {
    throw new Error("Invalid player ID.");
  }
}

function startGameSession(userId) {
  validateUserId(userId);

  return createGameSession.immediate(userId);
}

function getGameSession(userId, sessionId) {
  validateUserId(userId);

  if (typeof sessionId !== "string" || !sessionId.trim()) {
    throw new Error("Invalid game session ID.");
  }

  const session = findSessionById.get(
    sessionId,
    userId,
    GAME_CODE
  );

  if (!session) {
    throw new Error("Game session not found.");
  }

  if (session.status === "active" && new Date(session.expires_at) <= new Date()) {
    db.prepare(`
      UPDATE game_sessions
      SET status = 'expired'
      WHERE id = ?
        AND user_id = ?
        AND status = 'active'
    `).run(sessionId, userId);

    throw new Error("Game session has expired.");
  }

  return session;
}

module.exports = {
  startGameSession,
  getGameSession
};
