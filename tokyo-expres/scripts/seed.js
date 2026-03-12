#!/usr/bin/env node
/**
 * Seed database with sample data
 */

import { getClient } from '../src/db/neon-client.js';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('🌱 Seeding database...');
  
  const client = getClient();
  
  try {
    // Create admin user with hashed password
    const adminPassword = await bcrypt.hash('admin123', 10);
    
    await client(`
      INSERT INTO users (id, email, password_hash, first_name, last_name, role, status)
      VALUES (
        '550e8400-e29b-41d4-a716-446655440000',
        'admin@tokyoexpress.jp',
        $1,
        'Admin',
        'User',
        'admin',
        'active'
      )
      ON CONFLICT (email) DO UPDATE SET
        password_hash = $1,
        updated_at = NOW()
    `, [adminPassword]);
    
    console.log('✅ Admin user created/updated');
    console.log('   Email: admin@tokyoexpress.jp');
    console.log('   Password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();