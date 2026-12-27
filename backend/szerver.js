const express = require("express");
const path = require("path");
const pool = require("./database");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// JSON-formátumú adatok fogadása

app.use(express.json({ limit: "16kb" }));

// HTML, CSS és JavaScript fájlok kiszolgálása

app.use(express.static(
    path.join(__dirname, "../frontend")
));

// Képek kiszolgálása

app.use("/images", express.static(
    path.join(__dirname, "../images")
));

// Főoldal

app.get("/", (req, res) => {
    res.redirect("/fooldal.html");
});

// Adatbázis-kapcsolat ellenőrzése

app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.json({
            server: "Működik",
            database: "Kapcsolódva"
        });

    } catch (error) {
        console.error("Adatbázishiba:", error.message);

        res.status(500).json({
            server: "Működik",
            database: "Kapcsolódási hiba"
        });
    }
});

// Szerver indítása

app.listen(PORT, "127.0.0.1", () => {
    console.log(`Erő Forrás szerver: http://localhost:${PORT}`);
});