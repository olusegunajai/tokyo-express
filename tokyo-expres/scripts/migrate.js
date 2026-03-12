#!/usr/bin/env node
/**
 * Database migration script
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { getClient } from '../src/db/neon-client.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function migrate() {
  console.log('🚀 Starting database migration...');
  
  try {
    const client = getClient();
    
    // Read and execute migration files
    const migrationFiles = [
      '001_initial.sql',
      '002_seed_data.sql'
    ];
    
    for (const file of migrationFiles) {
      console.log(`📄 Running ${file}...`);
      const sql = readFileSync(join(__dirname, '../src/db/migrations', file), 'utf8');
      
      // Split SQL into statements and execute
      const statements = sql.split(/;\s*$/m).filter(s => s.trim());
      
      for (const statement of statements) {
        if (statement.trim()) {
          await client(statement);
        }
      }
    }
    
    console.log('✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();