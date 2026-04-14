import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function run() {
  try {
    console.log('Adding column paymentDetails to orders.orders...');
    await pool.query('ALTER TABLE "orders"."orders" ADD COLUMN IF NOT EXISTS "paymentDetails" JSONB');
    console.log('Success!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await pool.end();
  }
}

run();
