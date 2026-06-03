import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) {
    return db;
  }

  try {
    db = await SQLite.openDatabaseSync('farmlog.db');

    // Enable foreign keys
    await db.execAsync('PRAGMA foreign_keys = ON;');

    // Create all tables
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS crops (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        plantingDate TEXT,
        expectedHarvestDate TEXT,
        area REAL DEFAULT 0,
        variety TEXT,
        notes TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        syncStatus TEXT DEFAULT 'local'
      );

      CREATE INDEX IF NOT EXISTS idx_crops_syncStatus ON crops(syncStatus);
      CREATE INDEX IF NOT EXISTS idx_crops_plantingDate ON crops(plantingDate);

      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        cropId TEXT NOT NULL,
        taskType TEXT NOT NULL,
        taskDate TEXT NOT NULL,
        taskTime TEXT,
        location TEXT,
        photoPath TEXT,
        notes TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        syncStatus TEXT DEFAULT 'local',
        FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_tasks_cropId ON tasks(cropId);
      CREATE INDEX IF NOT EXISTS idx_tasks_taskDate ON tasks(taskDate);
      CREATE INDEX IF NOT EXISTS idx_tasks_syncStatus ON tasks(syncStatus);

      CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        taskId TEXT,
        cropId TEXT NOT NULL,
        expenseType TEXT NOT NULL,
        itemName TEXT,
        amount REAL NOT NULL,
        quantity REAL,
        unit TEXT,
        expenseDate TEXT NOT NULL,
        notes TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        syncStatus TEXT DEFAULT 'local',
        FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE SET NULL,
        FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_expenses_cropId ON expenses(cropId);
      CREATE INDEX IF NOT EXISTS idx_expenses_taskId ON expenses(taskId);
      CREATE INDEX IF NOT EXISTS idx_expenses_expenseDate ON expenses(expenseDate);
      CREATE INDEX IF NOT EXISTS idx_expenses_expenseType ON expenses(expenseType);

      CREATE TABLE IF NOT EXISTS harvests (
        id TEXT PRIMARY KEY,
        cropId TEXT NOT NULL,
        harvestDate TEXT NOT NULL,
        location TEXT,
        quantity REAL NOT NULL,
        unit TEXT NOT NULL,
        unitPrice REAL,
        estimatedRevenue REAL,
        actualRevenue REAL,
        saleChannel TEXT,
        notes TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        syncStatus TEXT DEFAULT 'local',
        FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_harvests_cropId ON harvests(cropId);
      CREATE INDEX IF NOT EXISTS idx_harvests_harvestDate ON harvests(harvestDate);
      CREATE INDEX IF NOT EXISTS idx_harvests_syncStatus ON harvests(syncStatus);

      CREATE TABLE IF NOT EXISTS syncQueue (
        id TEXT PRIMARY KEY,
        entityType TEXT NOT NULL,
        entityId TEXT NOT NULL,
        operation TEXT NOT NULL,
        payload TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        attemptedAt TEXT,
        retryCount INTEGER DEFAULT 0,
        error TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_syncQueue_createdAt ON syncQueue(createdAt);
      CREATE INDEX IF NOT EXISTS idx_syncQueue_retryCount ON syncQueue(retryCount);

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
    `);

    // Initialize default settings
    await db.execAsync(`
      INSERT OR IGNORE INTO settings (key, value, updatedAt) VALUES
        ('language', '"ko"', datetime('now')),
        ('currency', '"KRW"', datetime('now')),
        ('defaultCropUnit', '"kg"', datetime('now')),
        ('theme', '"light"', datetime('now')),
        ('autoBackupEnabled', 'true', datetime('now'));
    `);

    return db;
  } catch (error) {
    throw new Error(`Failed to initialize database: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    return initializeDatabase();
  }
  return db;
}
