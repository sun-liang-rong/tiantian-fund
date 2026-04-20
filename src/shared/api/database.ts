import Database from '@tauri-apps/plugin-sql'

let db: Database | null = null

export async function initDatabase(): Promise<void> {
  db = await Database.load('sqlite:holdings.db')

  await db.execute(`
    CREATE TABLE IF NOT EXISTS holdings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fund_code TEXT NOT NULL,
      fund_name TEXT,
      shares REAL NOT NULL,
      cost_price REAL NOT NULL,
      total_cost REAL,
      buy_date TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS adjustments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      holding_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      amount REAL,
      shares_change REAL,
      date TEXT,
      note TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (holding_id) REFERENCES holdings(id) ON DELETE CASCADE
    )
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `)
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.')
  }
  return db
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.close()
    db = null
  }
}