const express = require("express");

const {
  startGameSession
} = require("../services/gameService");

const {
  spawnEnemy,
  defeatEnemy
} = require("../services/enemyService");

const {
  completePixelBlaster
} = require("../services/gameCompletionService");

const router = express.Router();

function requireAuthenticated(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({
      message: "Authentication required."
    });
  }

  next();
}

function handleEnemyError(error, res, next) {
  const badRequestErrors = [
    "Invalid player ID.",
    "Invalid game session ID.",
    "Invalid enemy ID.",
    "Active Pixel Blaster session not found.",
    "Enemy not found or already defeated.",
    "Enemy has already been defeated."
  ];

  const conflictErrors = [
    "Maximum active enemy limit reached.",
    "Enemy spawn interval has not elapsed."
  ];

  if (badRequestErrors.includes(error.message)) {
    return res.status(400).json({
      message: error.message
    });
  }

  if (conflictErrors.includes(error.message)) {
    return res.status(409).json({
      message: error.message
    });
  }

  next(error);
}

// START PIXEL BLASTER
router.post(
  "/pixel-blaster/start",
  requireAuthenticated,
  (req, res, next) => {
    try {
      const session = startGameSession(req.session.userId);

      res.status(201).json({
        message: "Pixel Blaster session started successfully.",
        session: {
          id: session.id,
          gameCode: session.game_code,
          status: session.status,
          startedAt: session.started_at,
          expiresAt: session.expires_at
        }
      });
    } catch (error) {
      if (
        error.message ===
        "You already have an active Pixel Blaster session."
      ) {
        return res.status(409).json({
          message: error.message
        });
      }

      next(error);
    }
  }
);

// SPAWN PIXEL BLASTER ENEMY
router.post(
  "/pixel-blaster/enemies/spawn",
  requireAuthenticated,
  (req, res, next) => {
    try {
      const { sessionId } = req.body || {};

      const enemy = spawnEnemy(
        req.session.userId,
        sessionId
      );

      res.status(201).json({
        message: "Enemy spawned successfully.",
        enemy
      });
    } catch (error) {
      handleEnemyError(error, res, next);
    }
  }
);

// DEFEAT PIXEL BLASTER ENEMY
router.post(
  "/pixel-blaster/enemies/defeat",
  requireAuthenticated,
  (req, res, next) => {
    try {
      const { sessionId, enemyId } = req.body || {};

      const result = defeatEnemy(
        req.session.userId,
        sessionId,
        enemyId
      );

      res.status(200).json({
        message: "Enemy defeated successfully.",
        result
      });
    } catch (error) {
      handleEnemyError(error, res, next);
    }
  }
);

// COMPLETE PIXEL BLASTER
router.post(
  "/pixel-blaster/complete",
  requireAuthenticated,
  (req, res, next) => {
    try {
      const { sessionId } = req.body || {};

      const result = completePixelBlaster(
        req.session.userId,
        sessionId
      );

      res.status(200).json({
        message: "Pixel Blaster completed successfully.",
        result
      });
    } catch (error) {
      if (
        error.message === "Game session not found." ||
        error.message === "Game session has already been completed." ||
        error.message === "Game session has expired." ||
        error.message === "Game session is not active." ||
        error.message === "Invalid game session ID."
      ) {
        return res.status(400).json({
          message: error.message
        });
      }

      next(error);
    }
  }
);

module.exports = router;
