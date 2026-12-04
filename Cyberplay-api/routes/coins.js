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

const getBalance = db.prepare(`
  SELECT coins
  FROM player_stats
  WHERE user_id = ?
`);

const getTransactions = db.prepare(`
  SELECT
    id,
    amount,
    transaction_type,
    source,
    created_at
  FROM coin_transactions
  WHERE user_id = ?
  ORDER BY id DESC
  LIMIT ? OFFSET ?
`);

const getTransactionCount = db.prepare(`
  SELECT COUNT(*) AS total
  FROM coin_transactions
  WHERE user_id = ?
`);

router.get("/balance", requireAuthenticated, (req, res) => {
  try {
    const player = getBalance.get(req.session.userId);

    if (!player) {
      return res.status(404).json({
        message: "Player account not found."
      });
    }

    res.json({
      coins: player.coins
    });
  } catch (error) {
    console.error("Coin balance error:", error);

    res.status(500).json({
      message: "Unable to retrieve coin balance."
    });
  }
});

router.get("/transactions", requireAuthenticated, (req, res) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters."
      });
    }

    const userId = req.session.userId;
    const offset = (page - 1) * limit;

    const transactions = getTransactions.all(
      userId,
      limit,
      offset
    );

    const { total } = getTransactionCount.get(userId);

    res.json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Coin transaction history error:", error);

    res.status(500).json({
      message: "Unable to retrieve transaction history."
    });
  }
});

module.exports = router;
