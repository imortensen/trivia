import { getDatabase, initializeDatabase } from './db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize database first
initializeDatabase();

/**
 * Run a specific migration file
 */
function runMigration(migrationFile) {
  const db = getDatabase();
  const migrationPath = path.join(__dirname, 'migrations', migrationFile);
  
  console.log(`\n📦 Running migration: ${migrationFile}`);
  
  try {
    // Read the migration SQL file
    const sql = fs.readFileSync(migrationPath, 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    // Execute in a transaction
    db.transaction(() => {
      for (const statement of statements) {
        console.log(`   Executing: ${statement.substring(0, 50)}...`);
        db.prepare(statement).run();
      }
    })();
    
    console.log(`✅ Migration ${migrationFile} completed successfully`);
    return true;
  } catch (error) {
    console.error(`❌ Migration ${migrationFile} failed:`, error.message);
    return false;
  }
}

/**
 * Run all pending migrations
 */
function runAllMigrations() {
  const migrationsDir = path.join(__dirname, 'migrations');
  
  // Check if migrations directory exists
  if (!fs.existsSync(migrationsDir)) {
    console.log('No migrations directory found');
    return;
  }
  
  // Get all .sql files in migrations directory
  const migrationFiles = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sql'))
    .sort(); // Sort to ensure migrations run in order
  
  if (migrationFiles.length === 0) {
    console.log('No migrations to run');
    return;
  }
  
  console.log(`\n🚀 Running ${migrationFiles.length} migration(s)...\n`);
  
  let successCount = 0;
  for (const file of migrationFiles) {
    if (runMigration(file)) {
      successCount++;
    }
  }
  
  console.log(`\n✅ ${successCount}/${migrationFiles.length} migrations completed successfully`);
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllMigrations();
}

export { runMigration, runAllMigrations };

