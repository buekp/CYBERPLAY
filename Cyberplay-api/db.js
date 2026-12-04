const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "cyberplay.db");

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS player_stats (
    user_id INTEGER PRIMARY KEY,
    coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0),
    xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
    level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
    games_played INTEGER NOT NULL DEFAULT 0 CHECK (games_played >= 0),
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS coin_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    amount INTEGER NOT NULL CHECK (amount != 0),
    transaction_type TEXT NOT NULL,
    source TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_coin_transactions_user
  ON coin_transactions(user_id);

  CREATE TABLE IF NOT EXISTS sessions (
    sid TEXT PRIMARY KEY,
    sess TEXT NOT NULL,
    expired INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_expired
  ON sessions(expired);

  CREATE TABLE IF NOT EXISTS game_sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    game_code TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active'
      CHECK (status IN ('active', 'completed', 'expired')),
    score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
    duration_ms INTEGER CHECK (duration_ms IS NULL OR duration_ms >= 0),
    reward_coins INTEGER NOT NULL DEFAULT 0 CHECK (reward_coins >= 0),
    started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    completed_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_game_sessions_user
  ON game_sessions(user_id);

  CREATE INDEX IF NOT EXISTS idx_game_sessions_status
  ON game_sessions(status);

  CREATE INDEX IF NOT EXISTS idx_game_sessions_expiration
  ON game_sessions(expires_at);

  CREATE TABLE IF NOT EXISTS game_enemy_kills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_session_id TEXT NOT NULL,
    event_id TEXT NOT NULL,
    enemy_type TEXT NOT NULL
      CHECK (
        enemy_type IN (
          'basic',
          'fast',
          'armored',
          'elite',
          'boss'
        )
      ),
    points INTEGER NOT NULL CHECK (points > 0),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (game_session_id)
      REFERENCES game_sessions(id)
      ON DELETE CASCADE,

    UNIQUE (game_session_id, event_id)
  );

  CREATE INDEX IF NOT EXISTS idx_game_enemy_kills_session
  ON game_enemy_kills(game_session_id);

  CREATE TABLE IF NOT EXISTS game_enemy_spawns (
    id TEXT PRIMARY KEY,
    game_session_id TEXT NOT NULL,
    enemy_type TEXT NOT NULL
      CHECK (
        enemy_type IN (
          'basic',
          'fast',
          'armored',
          'elite',
          'boss'
        )
      ),
    points INTEGER NOT NULL CHECK (points > 0),
    status TEXT NOT NULL DEFAULT 'active'
      CHECK (status IN ('active', 'defeated')),
    spawned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    defeated_at DATETIME,

    FOREIGN KEY (game_session_id)
      REFERENCES game_sessions(id)
      ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_game_enemy_spawns_session
  ON game_enemy_spawns(game_session_id);

  CREATE INDEX IF NOT EXISTS idx_game_enemy_spawns_status
  ON game_enemy_spawns(game_session_id, status);
`);

// DATABASE MIGRATION: MILLISECOND SPAWN TIMESTAMPS

const spawnColumns = db.pragma(
  "table_info(game_enemy_spawns)"
);

const hasSpawnTimestampMs = spawnColumns.some(
  (column) => column.name === "spawned_at_ms"
);

if (!hasSpawnTimestampMs) {
  db.exec(`
    ALTER TABLE game_enemy_spawns
    ADD COLUMN spawned_at_ms INTEGER
  `);
}

// Preserve existing spawn records by converting their timestamps.
db.exec(`
  UPDATE game_enemy_spawns
  SET spawned_at_ms = CAST(
    (julianday(spawned_at) - 2440587.5) * 86400000
    AS INTEGER
  )
  WHERE spawned_at_ms IS NULL
`);

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_game_enemy_spawns_timestamp
  ON game_enemy_spawns(
    game_session_id,
    spawned_at_ms
  )
`);

console.log("CYBERPLAY database initialized successfully!");

module.exports = db;
