const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }

  return data;
}

export const authApi = {
  register: (username, email, password) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password })
    }),

  login: (email, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    }),

  getCurrentPlayer: () =>
    request("/api/auth/me"),

  logout: () =>
    request("/api/auth/logout", {
      method: "POST"
    })
};

export const playerApi = {
  getProfile: () =>
    request("/api/player/profile")
};

export const gameApi = {
  startPixelBlaster: () =>
    request("/api/games/pixel-blaster/start", {
      method: "POST",
      body: JSON.stringify({})
    }),

  spawnPixelBlasterEnemy: (sessionId) =>
    request("/api/games/pixel-blaster/enemies/spawn", {
      method: "POST",
      body: JSON.stringify({ sessionId })
    }),

  defeatPixelBlasterEnemy: (sessionId, enemyId) =>
    request("/api/games/pixel-blaster/enemies/defeat", {
      method: "POST",
      body: JSON.stringify({ sessionId, enemyId })
    }),

  completePixelBlaster: (sessionId) =>
    request("/api/games/pixel-blaster/complete", {
      method: "POST",
      body: JSON.stringify({ sessionId })
    })
};