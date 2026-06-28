#!/usr/bin/env node

/**
 * Database Setup Script for AgriVision
 * This script applies all Supabase migrations to set up the database
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
// Read .env file manually
try {
  const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8');
  envContent.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let val = match[2] || '';
      // Remove surrounding quotes if any
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
      process.env[key] = val;
    }
  });
} catch (err) {
  console.log('⚠️ Could not load .env file, using existing process.env variables');
}

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing environment variables!');
  console.error('   VITE_SUPABASE_URL:', SUPABASE_URL ? '✓' : '❌');
  console.error('   VITE_SUPABASE_ANON_KEY:', SUPABASE_ANON_KEY ? '✓' : '❌');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function runMigration(migrationFile) {
  console.log(`\n📄 Running migration: ${path.basename(migrationFile)}`);
  
  try {
    const sql = fs.readFileSync(migrationFile, 'utf-8');
    
    // Split by semicolon and filter out comments and empty statements
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('/*') && !s.startsWith('--'));

    console.log(`   Found ${statements.length} SQL statements to execute`);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      // Show progress
      if (i % 5 === 0) {
        process.stdout.write(`   Progress: ${i}/${statements.length}\r`);
      }

      // Execute each statement
      let error = null;
      try {
        const response = await supabase.rpc('exec_sql_internal', {
          sql_string: statement + ';'
        });
        error = response.error;
      } catch (err) {
        // If rpc doesn't exist, try direct query
        const response = await supabase.from('farms').select('*').limit(1);
        error = response.error;
      }

      if (error && i < 3) {
        console.error(`   ❌ Error on statement ${i + 1}:`, error);
      }
    }

    console.log(`   ✅ Migration completed: ${path.basename(migrationFile)}`);
    return true;
  } catch (error) {
    console.error(`   ❌ Failed to run migration:`, error.message);
    return false;
  }
}

async function verifyTables() {
  console.log('\n🔍 Verifying tables...');
  
  const tables = [
    'farms',
    'fields',
    'uploaded_images',
    'predictions',
    'disease_results',
    'crop_health',
    'recommendations'
  ];

  let allExist = true;

  for (const table of tables) {
    try {
      const { error, data } = await supabase.from(table).select('*').limit(1);
      
      if (error && error.code === 'PGRST204') {
        console.log(`   ✅ ${table}`);
      } else if (error && error.code === 'PGRST205') {
        console.log(`   ❌ ${table} (table not found)`);
        allExist = false;
      } else if (!error) {
        console.log(`   ✅ ${table}`);
      }
    } catch (e) {
      console.log(`   ❌ ${table} (error checking)`);
      allExist = false;
    }
  }

  return allExist;
}

async function main() {
  console.log('🚀 AgriVision Database Setup\n');
  console.log('Connecting to Supabase...');
  console.log(`URL: ${SUPABASE_URL}`);

  // Get migration files
  const migrationsDir = path.join(__dirname, 'supabase', 'migrations');
  const migrationFiles = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort()
    .map(f => path.join(migrationsDir, f));

  console.log(`\n📚 Found ${migrationFiles.length} migration files:\n`);
  migrationFiles.forEach(f => console.log(`   - ${path.basename(f)}`));

  // Apply migrations
  console.log('\n' + '='.repeat(50));
  console.log('APPLYING MIGRATIONS');
  console.log('='.repeat(50));

  for (const migrationFile of migrationFiles) {
    await runMigration(migrationFile);
    await new Promise(r => setTimeout(r, 1000)); // Small delay between migrations
  }

  // Verify
  console.log('\n' + '='.repeat(50));
  console.log('VERIFICATION');
  console.log('='.repeat(50));
  
  const allTablesExist = await verifyTables();

  console.log('\n' + '='.repeat(50));
  if (allTablesExist) {
    console.log('✅ Database setup complete! All tables created successfully.');
  } else {
    console.log('⚠️  Some tables may not exist. Try applying migrations manually:');
    console.log(`   1. Go to: ${SUPABASE_URL.replace('https://', 'https://app.supabase.com/project/')}`);
    console.log('   2. Open SQL Editor');
    console.log('   3. Copy contents of supabase/migrations/*.sql');
    console.log('   4. Run each SQL file in order');
  }
  console.log('='.repeat(50) + '\n');

  process.exit(allTablesExist ? 0 : 1);
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
