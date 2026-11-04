const { Client } = require('pg');
const fs = require('fs');

async function runMigration() {
  const client = new Client({
    host: 'aws-0-ap-southeast-2.pooler.supabase.com',
    port: 5432,
    user: 'postgres.uawwjrvnfbrpoqlypart',
    password: 'Jackpot@123456**',
    database: 'postgres',
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log("Connecting to Supabase (ap-southeast-2)...");
    await client.connect();
    console.log("Connected!");

    const sql = fs.readFileSync('supabase_setup.sql', 'utf8');
    await client.query(sql);
    console.log("Migration executed successfully!");

    const res = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';");
    console.log("Public tables:", res.rows.map(r => r.table_name));
  } catch (err) {
    console.error("Migration error:", err.message);
  } finally {
    await client.end();
  }
}

runMigration();
