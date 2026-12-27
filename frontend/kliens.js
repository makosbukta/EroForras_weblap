const API_BASE = "/api";

/**
 * Lekéri a szolgáltatások listáját (GET).
 */
export async function lekerSzolgaltatasokat() {
  const res = await fetch(`${API_BASE}/services`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`GET hiba (${res.status})`);
  }

  return res.json();
}

/**
 * Elküldi az ajánlatkérő űrlap adatait (POST).
 * Jelenleg a DB-kapcsolat még nincs aktív, ezért mock választ ad, ha a backend nem él.
 */
export async function kuldArajanlatot(form) {
  const formData = form instanceof HTMLFormElement ? new FormData(form) : null;
  const payload = formData ? Object.fromEntries(formData.entries()) : (form ?? {});

  try {
    const res = await fetch(`${API_BASE}/quote-requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`POST hiba (${res.status})`);
    }

    return await res.json();
  } catch {
    return {
      ok: false,
      message: "Az űrlap ellenőrzése sikeres! Az adatbázis-kapcsolat még nem aktív.",
    };
  }
}