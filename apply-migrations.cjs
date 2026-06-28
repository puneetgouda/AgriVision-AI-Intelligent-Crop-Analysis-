const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

console.log('🚀 Supabase Live Database Migrations Runner\n');

// 1. Parse .env file manually
let supabaseUrl = '';
let databasePassword = '';

try {
  const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8');
  envContent.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let val = match[2] || '';
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
      
      if (key === 'VITE_SUPABASE_URL') supabaseUrl = val.trim();
      if (key === 'SUPABASE_DB_PASSWORD') databasePassword = val.trim();
    }
  });
} catch (err) {
  console.error('❌ Error: Could not read .env file.');
  process.exit(1);
}

// 2. Validate environment details
if (!supabaseUrl) {
  console.error('❌ Error: VITE_SUPABASE_URL is not set in your .env file.');
  process.exit(1);
}

if (!databasePassword) {
  console.error('❌ Error: SUPABASE_DB_PASSWORD is not set in your .env file.');
  console.error('\n📝 INSTRUCTIONS:');
  console.error('   Please open the .env file and append your database password:');
  console.error('   SUPABASE_DB_PASSWORD=your_actual_database_password');
  process.exit(1);
}

// Extract project ref (subdomain) from Supabase URL
// Example URL: https://zfbcwovczcznetfhnqtn.supabase.co
const match = supabaseUrl.match(/https?:\/\/([^.]+)\.supabase\.(co|net|in)/);
if (!match) {
  console.error(`❌ Error: Could not parse project ref from URL: ${supabaseUrl}`);
  process.exit(1);
}
const projectRef = match[1];
const dbHost = 'aws-1-ap-northeast-1.pooler.supabase.com';
const dbUser = `postgres.${projectRef}`;

console.log(`Connecting to: ${dbHost}`);
console.log('Database Name: postgres');
console.log(`Database User: ${dbUser}\n`);

// 3. Create PG client
const client = new Client({
  host: dbHost,
  port: 6543,
  database: 'postgres',
  user: dbUser,
  password: databasePassword,
  ssl: {
    rejectUnauthorized: false // Required for Supabase direct Postgres connections
  }
});

async function main() {
  await client.connect();
  console.log('✅ Connected to PostgreSQL database.');

  // Find migration files
  const migrationsDir = path.join(__dirname, 'supabase', 'migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  console.log(`Found ${files.length} migration files to apply.`);

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    console.log(`\n📄 Applying migration: ${file}...`);
    
    const sql = fs.readFileSync(filePath, 'utf-8');
    
    // Execute SQL content in a single transaction block
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('COMMIT');
      console.log(`   ✅ Successfully applied ${file}`);
    } catch (dbError) {
      await client.query('ROLLBACK');
      console.error(`   ❌ Failed to apply ${file}:`, dbError.message);
      throw dbError;
    }
  }

  console.log('\n==============================================');
  console.log('🎉 Live database migrations applied successfully!');
  console.log('==============================================\n');
}

main()
  .catch(err => {
    console.error('\n❌ Setup Failed:', err.message);
    process.exit(1);
  })
  .finally(() => {
    client.end();
  });
