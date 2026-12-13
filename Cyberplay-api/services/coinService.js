const db = require("../db");

const updateCoinsForReward = db.prepare(`
  UPDATE player_stats
  SET
    coins = coins + ?,
    updated_at = CURRENT_TIMESTAMP
  WHERE user_id = ?
`);

const updateCoinsForSpending = db.prepare(`
  UPDATE player_stats
  SET
    coins = coins - ?,
    updated_at = CURRENT_TIMESTAMP
  WHERE user_id = ?
  AND coins >= ?
`);

const createTransaction = db.prepare(`
  INSERT INTO coin_transactions (
    user_id,
    amount,
    transaction_type,
    source
  )
  VALUES (?, ?, ?, ?)
`);

const awardTransaction = db.transaction((userId, amount, source) => {
  const result = updateCoinsForReward.run(amount, userId);

  if (result.changes !== 1) {
    throw new Error("Player account not found.");
  }

  createTransaction.run(
    userId,
    amount,
    "reward",
    source
  );

  return getBalance.get(userId).coins;
});

const spendingTransaction = db.transaction((userId, amount, type, source) => {
  const result = updateCoinsForSpending.run(
    amount,
    userId,
    amount
  );

  if (result.changes !== 1) {
    const player = getBalance.get(userId);

    if (!player) {
      throw new Error("Player account not found.");
    }

    throw new Error("Insufficient Cyber Coins.");
  }

  createTransaction.run(
    userId,
    -amount,
    type,
    source
  );

  return getBalance.get(userId).coins;
});

const getBalance = db.prepare(`
  SELECT coins
  FROM player_stats
  WHERE user_id = ?
`);

function validateTransaction(userId, amount, source) {
  if (!Number.isSafeInteger(userId) || userId < 1) {
    throw new Error("Invalid player ID.");
  }

  if (!Number.isSafeInteger(amount) || amount < 1) {
    throw new Error("Amount must be a positive whole number.");
  }

  if (typeof source !== "string" || !source.trim() || source.length > 100) {
    throw new Error("Invalid transaction source.");
  }
}

function awardCoins(userId, amount, source) {
  validateTransaction(userId, amount, source);

  return awardTransaction.immediate(
    userId,
    amount,
    source.trim()
  );
}

function spendCoins(userId, amount, type, source) {
  validateTransaction(userId, amount, source);

  if (!["bet", "purchase"].includes(type)) {
    throw new Error("Invalid spending transaction type.");
  }

  return spendingTransaction.immediate(
    userId,
    amount,
    type,
    source.trim()
  );
}

module.exports = {
  awardCoins,
  spendCoins
};
