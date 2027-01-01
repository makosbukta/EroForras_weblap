import http from "node:http";
import { 
  supabaseKapcsolat,
  ajanlatkeresMentese 
} from "./adatbazis.js";

const port = Number(process.env.PORT) || 3000; // elősször a környezeti változóból próbáljuk, ha nincs, akkor 3000

////////////////////////////////////////////////////////////////
/* függvények a szerver.js-ben*/

// ez a függvény JSON formátumban adja vissza a választ a kliensnek
function jsonValasz(res, iStatuszKod, adat) {
  res.writeHead(iStatuszKod, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(adat));
}

function hibaUzenet(res, iStatuszKod, sUzenet) {
  res.writeHead(iStatuszKod, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify({ ok: false, uzenet: sUzenet }));
}

// ez a függvény beolvassa a POST kérés törzsét és JSON-ként visszaadja
async function fnTorzsBeolvasasa(req) {
  let nyers = "";
  for await (const darab of req) {
    nyers += darab;
  }
  return nyers ? JSON.parse(nyers) : {};
}

//////////////////////////////////////////////////////////////////
/* HTTP szerver létrehozása */

const szerver = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://localhost:${port}`); // A teljes URL-t létrehozzuk a kérésből, hogy könnyebben tudjunk dolgozni vele

  // CORS fejlécek beállítása minden válaszhoz
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  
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
    contact_name: payload.contact_name ?? null,
    email: payload.email,
    phone: payload.phone ?? null,
    company_name: payload.company_name,
    tax_number: payload.tax_number ?? null,
    industry: payload.industry,
    employee_count: payload.employee_count ?? 0,
    payslip_count: payload.payslip_count ?? null,
    services: payload.services,
    language: payload.language,
    message: payload.message ?? null

    
  });

  //üzenünk a kliensnek, ha nincs minden kötelező mező kitöltve
  if (!payload.contact_name || !payload.email || !payload.company_name || !payload.employee_count || !payload.services || !payload.language) {
    hibaUzenet(res, 400, "Nincs minden kötelező mező kitöltve.");

    return; //kilépünk a függvényből, nem folytatjuk a mentést
  }
} catch (dbHiba) {
  //elkapjuk az adabázis oldali hibának lehetőségét:
  console.error("Adatbázis mentési hiba:", dbHiba); //error üzenet a konzolon

  //válasz üzenet
  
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

//email küldése a rögzítésről(email cím, név, dátum, ügyfélkód) - még nincs implementálva, de a logban látszik, hogy itt kellene történnie: 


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