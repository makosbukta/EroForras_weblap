// Szerverrel való kommunikáció (GET és POST kérések)
const API_CIM = "/api";

// Szolgáltatások listájának lekérése (GET)
export async function szolgaltatasokLekeres() {
  const valasz = await fetch(`${API_CIM}/services`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!valasz.ok) {
    throw new Error(`GET hiba (${valasz.status})`);
  }

  return valasz.json();
}

// Ajánlatkérő űrlap elküldése (POST)
export async function ajanlatKuldes(urlap) {
  const adatObjektum = urlap instanceof HTMLFormElement ? new FormData(urlap) : null;
  const kuldendoAdat = adatObjektum
    ? Object.fromEntries(adatObjektum.entries())
    : (urlap ?? {});

  try {
    const valasz = await fetch(`${API_CIM}/quote-requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(kuldendoAdat),
    });

    if (!valasz.ok) {
      throw new Error(`POST hiba (${valasz.status})`);
    }

    return await valasz.json();
  } catch {
    // Amíg nincs backend/adatbázis, ezt a visszajelzést kapja a felhasználó
    return {
      ok: false,
      uzenet: "Az űrlap ellenőrzése sikeres! Az adatbázis-kapcsolat még nem aktív.",
    };
  }
}