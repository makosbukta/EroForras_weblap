export async function kuldSzolgaltatasKerest(payload) {
  return fetch("/api/services", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}