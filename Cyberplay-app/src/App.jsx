
import { Navigate, Route, Routes } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<h1>CYBERPLAY LOGIN</h1>} />
      <Route path="/register" element={<h1>CYBERPLAY REGISTER</h1>} />
      <Route path="/dashboard" element={<h1>CYBERPLAY DASHBOARD</h1>} />
      <Route path="/arcade" element={<h1>CYBERPLAY ARCADE</h1>} />
      <Route path="/slots" element={<h1>CYBERPLAY SLOTS</h1>} />
      <Route path="/shop" element={<h1>CYBERPLAY SHOP</h1>} />
      <Route path="/inventory" element={<h1>CYBERPLAY INVENTORY</h1>} />
      <Route path="/profile" element={<h1>CYBERPLAY PROFILE</h1>} />
      <Route path="/leaderboard" element={<h1>CYBERPLAY LEADERBOARD</h1>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
