const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Set it to your PostgreSQL connection string.");
}

const connectionString = process.env.DATABASE_URL.replace(/([?&]sslmode=)require(?=(&|$))/i, "$1verify-full");

const pool = new Pool({
  connectionString,
  ssl: connectionString.includes("neon.tech") ? { rejectUnauthorized: true } : undefined,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

async function initializeDatabase() {
  const schema = fs.readFileSync(path.join(__dirname, "..", "..", "database", "schema.postgres.sql"), "utf8");
  await pool.query(schema);
}

module.exports = { pool, initializeDatabase };
