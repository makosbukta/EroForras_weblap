import http from "node:http";
import { fnTesztNevMentese } from "./adatbazis.js";

const iPort = Number(process.env.PORT) || 3000;

function fnJsonValasz(oRes, iStatuszKod, oAdat) {
  oRes.writeHead(iStatuszKod, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  oRes.end(JSON.stringify(oAdat));
}

async function fnTorzsBeolvasasa(oReq) {
  let sNyers = "";
  for await (const oDarab of oReq) {
    sNyers += oDarab;
  }
  return sNyers ? JSON.parse(sNyers) : {};
}

const oSzerver = http.createServer(async (oReq, oRes) => {
  const oUrl = new URL(oReq.url || "/", `http://localhost:${iPort}`);

  if (oReq.method === "OPTIONS") {
    oRes.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    oRes.end();
    return;
  }

  if (oReq.method === "POST" && oUrl.pathname === "/api/teszt-regisztracio") {
    try {
      const oTorzs = await fnTorzsBeolvasasa(oReq);
      const sNev = typeof oTorzs.nev === "string" ? oTorzs.nev.trim() : "";

      if (!sNev) {
        fnJsonValasz(oRes, 400, { ok: false, uzenet: "A név megadása kötelező." });
        return;
      }

      const oMentettSor = await fnTesztNevMentese(sNev);
      fnJsonValasz(oRes, 201, { ok: true, adat: oMentettSor });
    } 
    catch (oHiba) {
      console.error("Mentési hiba:", oHiba);
      const iStatusz = oHiba instanceof SyntaxError ? 400 : 500;
      fnJsonValasz(oRes, iStatusz, {
        ok: false,
        uzenet: oHiba.message || "Szerveroldali hiba történt.",
      });
    }
    return;
  }

  fnJsonValasz(oRes, 404, { ok: false, uzenet: "A végpont nem található." });
});

oSzerver.listen(iPort, () => {
  console.log(`Backend fut: http://localhost:${iPort}`);
});