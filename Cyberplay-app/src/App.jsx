
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/dashboard-preview" element={<Dashboard preview />} />

      <Route path="/arcade" element={<h1>CYBERPLAY ARCADE</h1>} />
      <Route path="/slots" element={<h1>CYBERPLAY SLOTS</h1>} />
      <Route path="/shop" element={<h1>CYBERPLAY SHOP</h1>} />
      <Route path="/inventory" element={<h1>CYBERPLAY INVENTORY</h1>} />

      <Route path="/profile" element={<Profile />} />
      <Route path="/profile-preview" element={<Profile preview />} />

      <Route path="/leaderboard" element={<h1>CYBERPLAY LEADERBOARD</h1>} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
