/*
Itt van az összes oldal összes elemének az esemény figyelői.
*/

// Szolgáltatások oldal eseményei (alcím lenyitás + felugró ablak megnyitása)
export function oldalEsemenyekInditasa({ alcimKattintas, ablakMegnyitas } = {}) {
  const ajanlatGomb = document.getElementById("felugroAblakGomb");
  const alcimGombok = Array.from(document.querySelectorAll(".subtitle-toggle"));

  const feliratkozok = {
    valtas: [],
    megnyitas: [],
  };

  // Az 5 alcím nyitása / zárása kattintásra
  alcimGombok.forEach((gomb) => {
    gomb.addEventListener("click", () => {
      const celAzonosito = gomb.getAttribute("aria-controls");
      const leirasElem = celAzonosito ? document.getElementById(celAzonosito) : null;
      if (!leirasElem) return;

      const nyitvaVan = alcimKattintas
        ? alcimKattintas({ gomb, leirasElem, celAzonosito })
        : !leirasElem.classList.contains("d-none");

      const adat = { gomb, leirasElem, celAzonosito, nyitvaVan };
      feliratkozok.valtas.forEach((fv) => fv(adat));
    });
  });

  // 1 központi "Ajánlatot kérek" gomb kattintása
  if (ajanlatGomb) {
    ajanlatGomb.addEventListener("click", () => {
      const adat = { gomb: ajanlatGomb, szolgaltatasKulcs: "arajanlatkeres" };
      ablakMegnyitas?.(adat);
      feliratkozok.megnyitas.forEach((fv) => fv(adat));
    });
  }

  return {
    esemeny(nev, fv) {
      if (feliratkozok[nev]) feliratkozok[nev].push(fv);
    },
  };
}

// Ajánlatkérő űrlap mezőinek és beküldésének eseményei
export function urlapEsemenyekBekotese(
  urlap,
  { szolgaltatasValtas, nyelvValtas, berfejtValtas, bekuldes } = {}
) {
  if (!urlap) return () => {};

  const szolgaltatasok = Array.from(urlap.querySelectorAll('input[name="services[]"]'));
  const nyelvek = Array.from(urlap.querySelectorAll('input[name="languages[]"]'));
  const berfejt = urlap.querySelector("#payroll");

  const kezeloSzolgaltatas = () => szolgaltatasValtas?.(szolgaltatasok);
  const kezeloNyelv = () => nyelvValtas?.(nyelvek);
  const kezeloBerfejt = () => berfejtValtas?.(berfejt);
  const kezeloBekuldes = (esemenyObj) => {
    esemenyObj.preventDefault();
    bekuldes?.(esemenyObj, urlap);
  };

  szolgaltatasok.forEach((jelolonegyzet) =>
    jelolonegyzet.addEventListener("change", kezeloSzolgaltatas)
  );
  nyelvek.forEach((jelolonegyzet) =>
    jelolonegyzet.addEventListener("change", kezeloNyelv)
  );
  if (berfejt) berfejt.addEventListener("change", kezeloBerfejt);
  urlap.addEventListener("submit", kezeloBekuldes);

  // Visszaadunk egy takarító függvényt, hogy újranyitáskor ne duplázódjanak a figyelők
  return () => {
    szolgaltatasok.forEach((jelolonegyzet) =>
      jelolonegyzet.removeEventListener("change", kezeloSzolgaltatas)
    );
    nyelvek.forEach((jelolonegyzet) =>
      jelolonegyzet.removeEventListener("change", kezeloNyelv)
    );
    if (berfejt) berfejt.removeEventListener("change", kezeloBerfejt);
    urlap.removeEventListener("submit", kezeloBekuldes);
  };
}

export function onScrollFunction() {
  if (document.body.scrollTop > 50 || document.documentElement.scrollTop > 50) {
    document.getElementById("motto-container").style.fontSize = "3rem";
  } else {
    document.getElementById("motto-container").style.fontSize = "4rem";
  }
}