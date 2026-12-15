import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { useAuth } from "../context/AuthContext";
import { playerApi } from "../services/api";
import "../styles/profile.css";

const previewPlayer = {
  username: "PLAYER_ONE",
  email: "player.one@cyberplay.test",
  coins: 1250,
  xp: 450,
  level: 5,
  games_played: 12,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-12-09T00:00:00.000Z"
};

const avatarFiles = import.meta.glob(
  "../assets/avatars/*.{png,jpg,jpeg,webp}",
  {
    eager: true,
    import: "default"
  }
);

const avatars = Object.entries(avatarFiles)
  .map(([path, image]) => ({
    id: path.split("/").pop(),
    image
  }))
  .sort((a, b) => a.id.localeCompare(b.id));

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-US");
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}

function getInitial(username) {
  return username?.trim()?.charAt(0)?.toUpperCase() || "P";
}

function Profile({ preview = false }) {
  const {
    player: authPlayer,
    loading: authLoading,
    isAuthenticated,
    logout
  } = useAuth();

  const navigate = useNavigate();

  const [profile, setProfile] = useState(preview ? previewPlayer : null);
  const [profileLoading, setProfileLoading] = useState(!preview);
  const [profileError, setProfileError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(
    avatars[0]?.image || ""
  );
  const [pendingAvatar, setPendingAvatar] = useState(
    avatars[0]?.image || ""
  );

  const loadProfile = useCallback(async () => {
    if (preview) {
      setProfile(previewPlayer);
      setProfileError("");
      setProfileLoading(false);
      return;
    }

    try {
      setProfileLoading(true);
      setProfileError("");

      const data = await playerApi.getProfile();
      setProfile(data.player);
    } catch (error) {
      setProfileError(
        error.message || "Unable to load your player profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }, [preview]);

  useEffect(() => {
    if (preview) {
      setProfile(previewPlayer);
      setProfileLoading(false);
      return;
    }

    if (authLoading || !isAuthenticated) return;

    loadProfile();
  }, [preview, authLoading, isAuthenticated, loadProfile]);

  useEffect(() => {
    if (!avatarModalOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setAvatarModalOpen(false);
        setPendingAvatar(selectedAvatar);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [avatarModalOpen, selectedAvatar]);

  function openAvatarModal() {
    setPendingAvatar(selectedAvatar);
    setAvatarModalOpen(true);
  }

  function closeAvatarModal() {
    setPendingAvatar(selectedAvatar);
    setAvatarModalOpen(false);
  }

  function applyAvatar() {
    setSelectedAvatar(pendingAvatar);
    setAvatarModalOpen(false);
  }

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setProfileError(error.message || "Unable to log out.");
      setLoggingOut(false);
    }
  }

  if (!preview && authLoading) {
    return (
      <main className="profile-loading-screen">
        <div className="profile-loading-emblem">C</div>
        <p>LOADING PLAYER PROFILE...</p>
      </main>
    );
  }

  if (!preview && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const username = profile?.username || authPlayer?.username || "PLAYER";
  const email = profile?.email || authPlayer?.email || "—";
  const coins = profile?.coins ?? 0;
  const xp = profile?.xp ?? 0;
  const level = profile?.level ?? 1;
  const gamesPlayed = profile?.games_played ?? 0;

  return (
    <AppShell username={username} coins={coins} preview={preview}>
      <main className="profile-page">
        {preview && (
          <div className="profile-preview-banner">
            <span>PREVIEW MODE / SAMPLE PLAYER DATA</span>
            <Link to="/dashboard-preview">EXIT PREVIEW ↗</Link>
          </div>
        )}

        {profileLoading ? (
          <section className="profile-state-panel">
            <div className="profile-loading-emblem">C</div>
            <p>RETRIEVING PLAYER DATA...</p>
          </section>
        ) : profileError ? (
          <section className="profile-state-panel profile-error-panel">
            <span className="profile-error-icon">!</span>
            <h2>PROFILE UNAVAILABLE</h2>
            <p>{profileError}</p>
            <button type="button" onClick={loadProfile}>
              TRY AGAIN ↗
            </button>
          </section>
        ) : (
          <>
          <div className="profile-back-wrapper">
  <Link
    to={preview ? "/dashboard-preview" : "/dashboard"}
    className="profile-back-link"
    aria-label="Back to dashboard"
  >
    <span>←</span>
    <span className="profile-back-tooltip">BACK TO DASHBOARD</span>
  </Link>
</div>

            <header className="profile-heading">
              <div>
                <span className="profile-kicker">
                  <span className="profile-kicker-mark" />
                  PLAYER DOSSIER
                </span>
                <h1>
                  YOUR <span>IDENTITY.</span>
                </h1>
                <p>YOUR PLAYER. YOUR STYLE. YOUR RECORD.</p>
              </div>
            </header>

            <section className="profile-dossier">
              <div className="profile-dossier-content">
                <button
                  type="button"
                  className="profile-avatar-frame"
                  onClick={openAvatarModal}
                  aria-label="Customize player avatar"
                >
                  {selectedAvatar ? (
                    <img
                      src={selectedAvatar}
                      alt={`${username} avatar`}
                      className="profile-avatar-image"
                    />
                  ) : (
                    <span className="profile-avatar-fallback">
                      {getInitial(username)}
                    </span>
                  )}

                  <span className="profile-avatar-edit">
                    EDIT
                  </span>
                </button>

                <div className="profile-player-identity">
                  <span className="profile-micro-label">PLAYER</span>
                  <h2>{username}</h2>
                  <p>{email}</p>

                  <div className="profile-player-tags">
                    <span>CYBERPLAY MEMBER</span>
                    <span>LEVEL {formatNumber(level)}</span>
                  </div>
                </div>

                <div className="profile-rank-block">
                  <span className="profile-micro-label">PLAYER LEVEL</span>
                  <strong>{String(level).padStart(2, "0")}</strong>
                  <span className="profile-rank-caption">CURRENT LEVEL</span>
                </div>
              </div>
            </section>

            <section className="profile-performance">
              <div className="profile-section-heading">
                <div>
                  <span className="profile-section-kicker">
                    PLAYER STATISTICS
                  </span>
                  <h2>YOUR RECORD</h2>
                </div>
              </div>

              <div className="profile-record-grid">
                <article className="profile-record-card">
                  <span className="profile-record-icon">✦</span>
                  <span className="profile-micro-label">
                    TOTAL EXPERIENCE
                  </span>
                  <strong>{formatNumber(xp)}</strong>
                  <span className="profile-record-foot">
                    ACCUMULATED XP
                  </span>
                </article>

                <article className="profile-record-card">
                  <span className="profile-record-icon">▣</span>
                  <span className="profile-micro-label">
                    GAMES PLAYED
                  </span>
                  <strong>{formatNumber(gamesPlayed)}</strong>
                  <span className="profile-record-foot">
                    TOTAL GAME SESSIONS
                  </span>
                </article>

                <article className="profile-record-card">
                  <span className="profile-record-icon">◈</span>
                  <span className="profile-micro-label">
                    PLAYER LEVEL
                  </span>
                  <strong>{formatNumber(level)}</strong>
                  <span className="profile-record-foot">
                    CURRENT LEVEL
                  </span>
                </article>
              </div>
            </section>
          </>
        )}

        <footer className="profile-footer">
          <span>CYBERPLAY © 2026</span>
          <span>ENTER THE GAME. OWN THE NIGHT.</span>
        </footer>

        {avatarModalOpen && (
          <div
            className="profile-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeAvatarModal();
              }
            }}
          >
            <section
              className="profile-avatar-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-avatar-modal-title"
            >
              <div className="profile-modal-header">
                <div>
                  <span className="profile-section-kicker">
                    PLAYER CUSTOMIZATION
                  </span>
                  <h2 id="profile-avatar-modal-title">
                    SELECT YOUR AVATAR
                  </h2>
                  <p>Choose the identity you want to represent.</p>
                </div>

                <button
                  type="button"
                  className="profile-modal-close"
                  onClick={closeAvatarModal}
                  aria-label="Close avatar selection"
                >
                  ×
                </button>
              </div>

              {avatars.length > 0 ? (
                <>
                  <div className="profile-modal-preview">
                    <div className="profile-modal-preview-image">
                      {pendingAvatar ? (
                        <img src={pendingAvatar} alt="Selected avatar preview" />
                      ) : (
                        <span>{getInitial(username)}</span>
                      )}
                    </div>

                    <div>
                      <span className="profile-micro-label">
                        CURRENT SELECTION
                      </span>
                      <strong>{username}</strong>
                      <p>
                        {avatars.findIndex(
                          (avatar) => avatar.image === pendingAvatar
                        ) >= 0
                          ? `AVATAR ${String(
                              avatars.findIndex(
                                (avatar) => avatar.image === pendingAvatar
                              ) + 1
                            ).padStart(2, "0")}`
                          : "DEFAULT AVATAR"}
                      </p>
                    </div>
                  </div>

                  <div className="profile-modal-gallery">
                    {avatars.map((avatar, index) => (
                      <button
                        key={avatar.id}
                        type="button"
                        className={`profile-modal-avatar ${
                          pendingAvatar === avatar.image ? "selected" : ""
                        }`}
                        onClick={() => setPendingAvatar(avatar.image)}
                        aria-label={`Select avatar ${index + 1}`}
                        aria-pressed={pendingAvatar === avatar.image}
                      >
                        <img
                          src={avatar.image}
                          alt={`Avatar ${index + 1}`}
                        />
                        <span>
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {pendingAvatar === avatar.image && (
                          <span className="profile-modal-avatar-check">
                            ✓
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="profile-avatar-empty">
                  <span>+</span>
                  <div>
                    <h3>NO AVATARS FOUND</h3>
                    <p>
                      Add your avatar images to
                      <strong> src/assets/avatars </strong>
                      to make them available here.
                    </p>
                  </div>
                </div>
              )}

              <div className="profile-modal-footer">
                <span>
                  {avatars.length} AVATARS AVAILABLE
                </span>

                <div>
                  <button
                    type="button"
                    className="profile-modal-cancel"
                    onClick={closeAvatarModal}
                  >
                    CANCEL
                  </button>

                  <button
                    type="button"
                    className="profile-modal-confirm"
                    onClick={applyAvatar}
                    disabled={!pendingAvatar}
                  >
                    APPLY AVATAR ↗
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </AppShell>
  );
}

export default Profile;