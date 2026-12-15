
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPlayerProfile } from "../services/playerService";
import AppShell from "../components/AppShell";

const previewPlayer = {
  username: "PLAYER_ONE",
  coins: 1250,
  xp: 450,
  level: 5,
  games_played: 12
};

const sampleLeaderboard = [
  { rank: 1, username: "RAVEN_X", xp: 12480, avatar: "R", tier: "gold" },
  { rank: 2, username: "KAIRO", xp: 10320, avatar: "K", tier: "silver" },
  { rank: 3, username: "LYNXIE", xp: 9870, avatar: "L", tier: "bronze" },
  { rank: 4, username: "NEONZERO", xp: 8940, avatar: "N" },
  { rank: 5, username: "ASHEN", xp: 8120, avatar: "A" }
];

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-US");
}

function Dashboard({ preview = false }) {
  const {
    player: authPlayer,
    loading: authLoading,
    isAuthenticated
  } = useAuth();

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(!preview);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    if (preview) {
      setProfileLoading(false);
      return;
    }

    let active = true;

    async function loadProfile() {
      if (!isAuthenticated) {
        setProfileLoading(false);
        return;
      }

      try {
        const data = await getPlayerProfile();

        if (active) {
          setProfile(data);
          setProfileError("");
        }
      } catch (error) {
        if (active) {
          setProfileError(error.message || "Unable to load player profile.");
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [isAuthenticated, preview]);

  if (!preview && authLoading) {
    return (
      <main className="dashboard-loading">
        <div className="loading-emblem">C</div>
        <p>INITIALIZING CYBERPLAY...</p>
      </main>
    );
  }

  if (!preview && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const username = preview
    ? previewPlayer.username
    : profile?.username || authPlayer?.username || "PLAYER";

  const coins = preview
    ? previewPlayer.coins
    : profile?.coins ?? authPlayer?.stats?.coins ?? 0;

  const leaderboard = sampleLeaderboard.map((player) => ({
    ...player,
    isCurrentPlayer: player.username === username.toUpperCase()
  }));

  return (
    <AppShell username={username} coins={coins} preview={preview}>
      <main className="cyber-dashboard">
        <div className="dashboard-content">
          {profileError && (
            <div className="dashboard-alert">
              <span className="dashboard-alert-icon">!</span>
              <p>{profileError}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                RETRY
              </button>
            </div>
          )}

          {preview && (
            <div className="dashboard-preview-notice">
              <span />
              PREVIEW MODE — SAMPLE PLAYER DATA
              <Link to="/login">EXIT PREVIEW ↗</Link>
            </div>
          )}

          <section className="dashboard-hero">
            <div className="dashboard-hero-image" />
            <div className="dashboard-hero-shade" />
            <div className="dashboard-hero-grid" />

            <div className="dashboard-hero-content">
              <p className="dashboard-welcome">
                WELCOME BACK, {username.toUpperCase()}
              </p>

              <h1>
                ENTER THE
                <span>GAME.</span>
              </h1>

              <p className="dashboard-hero-description">
                Your next run starts here. Choose your arena,
                build your record, and make every play count.
              </p>
            </div>

            <div className="dashboard-hero-index">
              <span>CP / 001</span>
              <span>NIGHT CITY NETWORK</span>
            </div>
          </section>

          <section className="dashboard-section dashboard-destinations">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-overline">
                  <span>///</span> THE WORLD OF CYBERPLAY
                </span>
                <h2>CHOOSE YOUR ARENA</h2>
              </div>
              <span className="dashboard-section-index">01 / DESTINATIONS</span>
            </div>

            <div className="dashboard-destination-grid">
              <Link
                to="/arcade"
                className="dashboard-destination dashboard-arcade"
              >
                <div className="destination-number">01</div>
                <div className="destination-art destination-arcade-art">
                  <div className="arcade-art-ring" />
                  <div className="arcade-art-machine">
                    <div className="arcade-art-screen">
                      <span>INSERT</span>
                      <strong>COIN</strong>
                    </div>
                    <div className="arcade-art-controls">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                </div>
                <div className="destination-details">
                  <span>THE GAME FLOOR</span>
                  <h3>ARCADE</h3>
                  <p>Enter the collection. Find your next challenge.</p>
                  <span className="destination-link">
                    EXPLORE ARCADE <b>↗</b>
                  </span>
                </div>
              </Link>

              <Link
                to="/slots"
                className="dashboard-destination dashboard-slots"
              >
                <div className="destination-number">02</div>
                <div className="destination-art destination-slots-art">
                  <div className="slots-art-glow" />
                  <div className="slots-art-reels">
                    <span>7</span>
                    <span>7</span>
                    <span>7</span>
                  </div>
                  <div className="slots-art-label">LUCK IS IN PLAY</div>
                </div>
                <div className="destination-details">
                  <span>THE CHANCE ZONE</span>
                  <h3>SLOTS</h3>
                  <p>Take your chance and see what the reels reveal.</p>
                  <span className="destination-link">
                    PLAY SLOTS <b>↗</b>
                  </span>
                </div>
              </Link>

              <Link
                to="/shop"
                className="dashboard-destination dashboard-shop"
              >
                <div className="destination-number">03</div>
                <div className="destination-art destination-shop-art">
                  <div className="shop-art-orbit" />
                  <div className="shop-art-coin">C</div>
                  <div className="shop-art-spark shop-spark-one">✦</div>
                  <div className="shop-art-spark shop-spark-two">✧</div>
                </div>
                <div className="destination-details">
                  <span>THE EXCHANGE</span>
                  <h3>SHOP</h3>
                  <p>Discover items and personalize your player identity.</p>
                  <span className="destination-link">
                    VISIT SHOP <b>↗</b>
                  </span>
                </div>
              </Link>
            </div>
          </section>

          <section className="dashboard-leaderboard-section">
            <div className="dashboard-leaderboard">
              <div className="dashboard-section-heading">
                <div>
                  <span className="dashboard-overline">
                    <span>///</span> GLOBAL RANKINGS
                  </span>
                  <h2>TOP PLAYERS</h2>
                </div>
                <span className="dashboard-section-index">02 / SEASON</span>
              </div>

              <div className="dashboard-leaderboard-list">
                {leaderboard.map((player) => (
                  <div
                    key={player.rank}
                    className={`dashboard-leaderboard-row ${
                      player.isCurrentPlayer ? "is-current-player" : ""
                    }`}
                  >
                    <span
                      className={`leaderboard-position position-${player.tier || "standard"}`}
                    >
                      {String(player.rank).padStart(2, "0")}
                    </span>
                    <span className="dashboard-leaderboard-avatar">
                      {player.avatar}
                    </span>
                    <strong>{player.username}</strong>
                    {player.isCurrentPlayer && <small>YOU</small>}
                    <span className="dashboard-leaderboard-xp">
                      {formatNumber(player.xp)} XP
                    </span>
                  </div>
                ))}
              </div>

              <p className="dashboard-data-note">
                SAMPLE SEASON RANKINGS · LIVE PLAYER RANKINGS NOT YET CONNECTED
              </p>
            </div>
          </section>

          <footer className="dashboard-footer">
            <span>CYBERPLAY © 2026</span>
            <span>ENTER THE GAME. OWN THE NIGHT.</span>
            <span>PLAYER NETWORK / ONLINE</span>
          </footer>
        </div>
      </main>
    </AppShell>
  );
}

export default Dashboard;
