const express = require("express");
const path = require("path");
const pool = require("./database");
const validateQuote = require("./quoteValidation");
const saveQuoteRequest = require("./quoteRepository");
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
// Árajánlatkérés fogadása és mentése

app.post("/api/quote-requests", async (req, res) => {

    const validation = validateQuote(req.body);

    if (!validation.valid) {
        return res.status(400).json({
            success: false,
            message: "Az űrlap hibás vagy hiányos.",
            errors: validation.errors
        });
    }

    // Adatkezelési tájékoztató verziója

    const data = validation.data;
    data.privacy_notice_version = "1.0";

    // Ideiglenes tesztüzemmód

    if (process.env.QUOTE_TEST_WRITE !== "1") {
        return res.status(200).json({
            success: true,
            stored: false,
            message: "Tesztüzem, az adatmentés nincs engedélyezve."
        });
    }

    if (data.company_name !== "Teszt Kft." ||
        data.email !== "teszt@example.com") {
        return res.status(403).json({
            success: false,
            message: "Jelenleg csak tesztadatok menthetők."
        });
    }

    try {

        const quoteId = await saveQuoteRequest(data);

        return res.status(201).json({
            success: true,
            stored: true,
            quoteId: quoteId,
            message: "Az árajánlatkérés sikeresen mentésre került."
        });

    } catch (error) {

        console.error("Mentési hiba:", error.code || "UNKNOWN");

        return res.status(500).json({
            success: false,
            message: "Hiba történt az adatok mentése során."
        });
    }
});
// Szerver indítása

app.listen(PORT, "127.0.0.1", () => {
    console.log(`Erő Forrás szerver: http://localhost:${PORT}`);
});