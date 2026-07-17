db.run(`
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const express = require("express");
const multer = require("multer");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));
app.use(express.json());

const db = new sqlite3.Database("database.sqlite");

// Bildlagring
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Skapa tabeller
db.run(`CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT,
  image_path TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

db.run(`CREATE TABLE IF NOT EXISTS scores (
  username TEXT PRIMARY KEY,
  count INTEGER DEFAULT 0
)`);

// Hämta feed
app.get("/api/feed", (req, res) => {
  db.all("SELECT * FROM posts ORDER BY created_at DESC", (err, rows) => {
    res.json(rows);
  });
});

// Hämta topplista
app.get("/api/toplist", (req, res) => {
  db.all("SELECT * FROM scores ORDER BY count DESC", (err, rows) => {
    res.json(rows);
  });
});

// Ladda upp korvbild
app.post("/api/upload", upload.single("image"), (req, res) => {
  const username = req.body.username;
  const imagePath = req.file.filename;

  db.run("INSERT INTO posts (username, image_path) VALUES (?, ?)", [username, imagePath]);
  db.run("INSERT INTO scores (username, count) VALUES (?, 1) ON CONFLICT(username) DO UPDATE SET count = count + 1");

  res.json({ success: true });
});

// Ta bort inlägg (admin)
app.post("/api/delete", (req, res) => {
  const { id, password } = req.body;

  if (password !== "korv123") return res.status(403).json({ error: "Fel lösenord" });

  db.run("DELETE FROM posts WHERE id = ?", [id], () => {
    res.json({ success: true });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servern kör på port ${PORT}`));

