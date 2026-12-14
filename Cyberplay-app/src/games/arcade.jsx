* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Arial, sans-serif;
  background: #101020;
  color: white;
  text-align: center;
}

.app {
  min-height: 100vh;
  padding: 25px;
}

header {
  padding: 25px;
  color: #00eaff;
}

header h1 {
  font-size: 38px;
}

.score {
  background: #222244;
  padding: 15px;
  border-radius: 12px;
  margin: 20px auto;
  max-width: 300px;
  color: #ffd700;
  font-size: 20px;
}

nav {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  margin: 25px 0;
}

button {
  background: #5c35c9;
  color: white;
  border: none;
  padding: 12px 18px;
  margin: 6px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
  transition: 0.2s;
}

button:hover {
  background: #00bcd4;
  transform: scale(1.05);
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

main {
  background: #1c1c35;
  border: 1px solid #45456b;
  border-radius: 15px;
  padding: 30px;
  max-width: 650px;
  min-height: 300px;
  margin: 30px auto;
}

main h2 {
  color: #00eaff;
  margin-bottom: 20px;
}

main p {
  margin: 15px;
}

input {
  padding: 12px;
  border-radius: 8px;
  border: none;
  margin: 10px;
  width: 150px;
}

.memory {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  max-width: 300px;
  margin: 20px auto;
}

.memory button {
  font-size: 28px;
  height: 75px;
}

.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  max-width: 300px;
  margin: 20px auto;
}

.board button {
  height: 85px;
  font-size: 32px;
}

.green {
  background: green;
}

main h3 {
  color: #ffd700;
  margin: 20px;
}

footer {
  margin-top: 40px;
  color: #aaa;
}