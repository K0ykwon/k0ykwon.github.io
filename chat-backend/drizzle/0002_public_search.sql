-- Only public document data lives here. No visitor text or query vectors.
CREATE TABLE IF NOT EXISTS rag_manifest (
  id INTEGER PRIMARY KEY CHECK(id=1),
  checked INTEGER NOT NULL,
  digest TEXT NOT NULL,
  body TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rag_vectors (
  digest TEXT PRIMARY KEY,
  vector TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS rag_lease (
  id INTEGER PRIMARY KEY CHECK(id=1),
  owner TEXT NOT NULL,
  expires INTEGER NOT NULL
);
