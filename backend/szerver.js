import http from "node:http";
import { 
  supabaseKapcsolat,
  ajanlatkeresMentese 
} from "./adatbazis.js";

const port = Number(process.env.PORT) || 3000;

function jsonValasz(res, iStatuszKod, adat) {
  res.writeHead(iStatuszKod, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(adat));
}

async function fnTorzsBeolvasasa(req) {
  let nyers = "";
  for await (const darab of req) {
    nyers += darab;
  }
  return nyers ? JSON.parse(nyers) : {};
}

const szerver = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://localhost:${port}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/teszt-regisztracio") {
    try {
      const torzs = await fnTorzsBeolvasasa(req);
      const sNev = typeof torzs.nev === "string" ? torzs.nev.trim() : "";

      if (!sNev) {
        jsonValasz(res, 400, { ok: false, uzenet: "A név megadása kötelező." });
        return;
      }

      const oMentettSor = await fnTesztNevMentese(sNev);
      jsonValasz(res, 201, { ok: true, adat: oMentettSor });
    } 
    catch (hiba) {
      console.error("Mentési hiba:", hiba);
      const statusz = hiba instanceof SyntaxError ? 400 : 500;
      jsonValasz(res, statusz, {
        ok: false,
        uzenet: hiba.message || "Szerveroldali hiba történt.",
      });
    }
    return;
  }

  jsonValasz(res, 404, { ok: false, uzenet: "A végpont nem található." });
});

szerver.listen(port, () => {
  console.log(`Backend fut: http://localhost:${port}`);
});

// szerver.js (a POST /api/ajanlatkeres ágban)
// 1. CORS-fejléc (ha a frontend másik portról jön, pl. Live Server)
// 2. JSON body beolvasása
// 3. Kötelező mezők és services tömb ellenőrzése
// 4. Mentés a Supabase-be:
let mentett = null;

try {
  mentett = await ajanlatkeresMentese(supabaseKapcsolat, {
    contact_name: payload.contact_name,
    email: payload.email,
    phone: payload.phone ?? null,
    company_name: payload.company_name,
    tax_number: payload.tax_number ?? null,
    industry: payload.industry,
    employee_count: payload.employee_count ?? 0,
    payslip_count: payload.payslip_count ?? null,
    services: payload.services,
    language: payload.language,
    message: payload.message ?? null,
    privacy_acknowledged: true,
  });
} catch (dbHiba) {
  //elkapjuk az adabázis oldali hibának lehetőségét:
  console.error("Adatbázis mentési hiba:", dbHiba); //error üzenet a konzolon

  //válasz üzenet
  res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" }); 
  res.end(JSON.stringify({
    ok: false,
    uzenet: "Az ajánlatkérés mentése sikertelen volt.",
  }));
  return;
}

//itt elkapjuk az érvénytelen mentés lehetőségét
if (!mentett || !mentett.id) {
  res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({
    ok: false,
    uzenet: "A mentés nem adott vissza érvényes rekordot.",
  }));
  return;
}

// Innen biztosan van mentett rekord -> mehet a log, e-mail, 201-es válasz
console.log("Új ajánlatkérés mentve:", {
  id: mentett.id,
  ugyfelkod: mentett.ugyfelkod,
});

//email küldése a rögzítésről(email cím, név, dátum, ügyfélkód): 


//visszajelzés a felhasználónak a sikeres rögzítésről
res.writeHead(201, { "Content-Type": "application/json; charset=utf-8" });
res.end(JSON.stringify({
  ok: true,
  uzenet: "Az árajánlatkérés sikeresen rögzítve.",
  id: mentett.id,
  ugyfelkod: mentett.ugyfelkod,
  emailElkulde,
}));

// Válasz a kliens.js-nek:
// 201 Created + { ok: true, id: mentett.id, ugyfelkod: mentett.ugyfelkod }