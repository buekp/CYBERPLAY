const express = require("express");
const db = require("../db");

const router = express.Router();

function requireAuthenticated(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({
      message: "Authentication required."
    });
  }

  next();
}

const getPlayerProfile = db.prepare(`
  SELECT
    users.id,
    users.username,
    users.email,
    users.created_at,
    player_stats.coins,
    player_stats.xp,
    player_stats.level,
    player_stats.games_played,
    player_stats.updated_at
  FROM users
  INNER JOIN player_stats
    ON users.id = player_stats.user_id
  WHERE users.id = ?
`);

router.get("/profile", requireAuthenticated, (req, res) => {
  try {
    const player = getPlayerProfile.get(req.session.userId);

    if (!player) {
      return res.status(404).json({
        message: "Player profile not found."
      });
    }

    res.json({
      message: "Player profile retrieved successfully.",
      player
    });
  } catch (error) {
    console.error("Player profile error:", error);

    res.status(500).json({
      message: "Unable to retrieve player profile."
    });
  }
});

module.exports = router;
