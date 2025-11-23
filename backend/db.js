const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.PGHOST,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  port: process.env.PGPORT || 5432,
});

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      nombre TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      rol TEXT DEFAULT 'user',
      aprobado BOOLEAN DEFAULT FALSE
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS movimientos (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      descripcion TEXT NOT NULL,
      monto NUMERIC(12,2) NOT NULL,
      tipo TEXT NOT NULL,
      fecha DATE NOT NULL,
      moneda TEXT DEFAULT 'ARS'
    );
  `);

  // Agregar columna moneda si no existe (para bases de datos existentes)
  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name='movimientos' AND column_name='moneda'
      ) THEN
        ALTER TABLE movimientos ADD COLUMN moneda TEXT DEFAULT 'ARS';
      END IF;
    END $$;
  `);
}

module.exports = { pool, initDB };
