import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import path from 'path';
import { visits } from './schema';

// Create database file in project root
const dbPath = path.join(process.cwd(), 'visitor-id.db');
const sqlite = new Database(dbPath);

// Enable foreign keys
sqlite.pragma('foreign_keys = ON');

// Create Drizzle instance
export const db = drizzle(sqlite, { schema: { visits } });

// Initialize database tables
export function initializeDatabase() {
  // Create visits table if it doesn't exist
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS visits (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      creation_key TEXT NOT NULL UNIQUE,
      selections TEXT NOT NULL,
      revision INTEGER NOT NULL DEFAULT 0,
      visitor_name TEXT NOT NULL DEFAULT '来場者',
      hanakotaba TEXT,
      flowers TEXT,
      created_at INTEGER NOT NULL DEFAULT ${Date.now()}
    );
  `);
  
  // Create index for faster lookups
  sqlite.exec(`
    CREATE INDEX IF NOT EXISTS idx_visits_code ON visits(code);
    CREATE INDEX IF NOT EXISTS idx_visits_creation_key ON visits(creation_key);
  `);
}

// Get database connection
export function getDatabase() {
  return db;
}
