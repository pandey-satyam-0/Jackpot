const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://postgres.uawwjrvnfbrpoqlypart:Jackpot%40123456**@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to Postgres successfully!');
    
    // Add legal_name column if not present
    await client.query('ALTER TABLE public.players ADD COLUMN IF NOT EXISTS legal_name VARCHAR(120);');
    console.log('ALTER TABLE SUCCESS: legal_name column created or verified.');

    // Also populate existing players' legal_name from their username if null
    await client.query('UPDATE public.players SET legal_name = username WHERE legal_name IS NULL;');
    console.log('Existing players updated with fallback legal_name.');

    // Verify columns
    const cols = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'players'
      ORDER BY ordinal_position;
    `);
    console.log('Columns in players table:');
    cols.rows.forEach(r => console.log(` - ${r.column_name} (${r.data_type})`));
  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    await client.end();
  }
}

run();
