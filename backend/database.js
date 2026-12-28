const path = require("path");
const fs = require("fs");
const { Pool } = require("pg");

// Környezeti változók betöltése

require("dotenv").config({
    path: path.resolve(__dirname, "../.env"),
    quiet: true
});

// PostgreSQL-adatbázis kapcsolat

const pool = new Pool({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,

    ssl: {
        rejectUnauthorized: true,
        ca: fs.readFileSync(
            path.join(__dirname, "supabase-ca.crt"),
            "utf8"
        )
    },

    connectionTimeoutMillis: 10000
});

// Adatbázis-kapcsolat tesztelése

async function testConnection() {
    try {
        await pool.query("SELECT 1");

        console.log("Sikeres PostgreSQL-kapcsolat!");
    } catch (error) {
        console.error("Kapcsolódási hiba:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

if (require.main === module) {
    testConnection();
}

module.exports = pool;