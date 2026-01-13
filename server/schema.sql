CREATE TABLE IF NOT EXISTS highlight_scripts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prompt TEXT,
  title TEXT,
  summary TEXT,
  scenes_json TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
