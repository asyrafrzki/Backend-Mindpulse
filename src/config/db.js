const { Pool } = require("pg");

const pool = new Pool({
  user: process.env.USER,
  host: process.env.HOST,
  database: process.env.DATABASE_NAME,
  password: String(process.env.PASSWORD || ""),
  port: process.env.DB_PORT || 5432,
  // ssl: {
  //   rejectUnauthorized: false
  // }
});

module.exports = pool;
