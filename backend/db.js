const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'simuladores_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

// Auto-create tables on startup
const initDB = async () => {
  try {
    // Create simulators table first (referenced by reviews FK)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS simulators (
        id VARCHAR(100) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- Insert default 'general' simulator if not exists
      INSERT INTO simulators (id, name, description)
      VALUES ('general', 'General', 'Reseñas generales del centro de simuladores')
      ON CONFLICT (id) DO NOTHING;
    `);

    // Drop the foreign key if it exists, then recreate reviews without it
    // (safer approach: just make sure the FK target exists)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        company_name VARCHAR(255) NOT NULL,
        simulator_id VARCHAR(100) NOT NULL DEFAULT 'general',
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        visit_date DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_reviews_simulator_id ON reviews(simulator_id);
      CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
    `);

    // Create visits table for the visit registry
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visits (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        institution_type VARCHAR(50) NOT NULL DEFAULT 'empresa',
        institution_name VARCHAR(255) NOT NULL,
        dni VARCHAR(20),
        email VARCHAR(255),
        phone VARCHAR(50),
        visit_objective TEXT,
        observations TEXT,
        signed BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- Alter column just in case it was created with VARCHAR(20) previously
      ALTER TABLE visits ALTER COLUMN institution_type TYPE VARCHAR(50);

      CREATE INDEX IF NOT EXISTS idx_visits_created_at ON visits(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_visits_institution ON visits(institution_type);
      CREATE INDEX IF NOT EXISTS idx_visits_dni ON visits(dni);
    `);

    console.log('✅ Database tables verified/created successfully');
  } catch (err) {
    console.error('⚠️  Could not auto-create tables:', err.message);
  }
};

// Run init on module load
initDB();

// Test connection
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
