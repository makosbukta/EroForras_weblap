const API_BASE_URL = "http://localhost:3000";

export async function fnAjanlatkeresKuldese(adat) {
    const valasz = await fetch(`${API_BASE_URL}/api/ajanlatkeres`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adat)
    });

    const valaszAdat = await valasz.json().catch(() => ({}));

    if (!valasz.ok) {
        throw new Error(valaszAdat.uzenet || "Sikertelen mentés.");
    }

    return valaszAdat;
}