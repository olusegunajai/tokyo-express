/**
 * Neon DB Client for Tokyo Express CMS
 * Serverless-compatible PostgreSQL client
 */

import { neon, neonConfig } from '@neondatabase/serverless';

// Configure Neon for serverless environments
neonConfig.fetchConnectionCache = true;

// Create database connection
export function getClient() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  return neon(process.env.DATABASE_URL);
}

// Database operations wrapper with error handling
export async function query(sql, params = []) {
  const client = getClient();
  try {
    const result = await client(sql, params);
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Transaction wrapper
export async function transaction(operations) {
  const client = getClient();
  const results = [];
  
  try {
    await client('BEGIN');
    
    for (const op of operations) {
      const result = await client(op.sql, op.params);
      results.push(result);
    }
    
    await client('COMMIT');
    return results;
  } catch (error) {
    await client('ROLLBACK');
    throw error;
  }
}

// Connection health check
export async function healthCheck() {
  try {
    const result = await query('SELECT NOW() as time, version() as version');
    return {
      healthy: true,
      timestamp: result[0].time,
      version: result[0].version
    };
  } catch (error) {
    return {
      healthy: false,
      error: error.message
    };
  }
}