/*
 * fuggvenyek.js
 * Újrahasználható eseménykezelő-, validációs- és UI-segédfüggvények.
 * Fontos: ez a fájl nem kér le fixen DOM-elemeket a saját logikáján belül
 * (kivéve az aria-controls által hivatkozott cél-leírást), hanem paraméterként kapja őket.
 */

// ============================================================================
// 1. ADATTISZTÍTÓ ÉS SEGÉDFÜGGVÉNYEK
// ============================================================================

//Üres vagy nem szöveges értéket null-ra alakít, egyébként levágja a szélső szóközöket.
export function uresNullra(ertek) {
  const tisztitott = typeof ertek === "string" ? ertek.trim() : "";
  return tisztitott === "" ? null : tisztitott;
}

//Szöveges bemenetet egész számmá alakít; üres vagy érvénytelen esetben null-t ad.
export function szamVagyNull(ertek) {
  const tisztitott = typeof ertek === "string" ? ertek.trim() : "";
  if (tisztitott === "") return null;

  const szam = Number.parseInt(tisztitott, 10);
  return Number.isNaN(szam) ? null : szam;
}

//Ellenőrzi, hogy egy jelölőnégyzet-csoportban van-e legalább egy bepipált elem.
export function jelolocsoportEllenorzes(jelolonegyzetek, hibaUzenet) {
  if (!Array.isArray(jelolonegyzetek) || jelolonegyzetek.length === 0) return;

  const vanKivalasztott = jelolonegyzetek.some((elem) => elem.checked);
  jelolonegyzetek[0].setCustomValidity(vanKivalasztott ? "" : hibaUzenet);
}

// ============================================================================
// 2. MEGJELENÍTÉSI (UI) FÜGGVÉNYEK
// ============================================================================

//Lenyitja vagy becsukja a kiválasztott szolgáltatás leírását, és frissíti az aria-expanded értéket.
export function leirasValtas(gomb, leirasElem) {
  if (!gomb || !leirasElem) return false;

  const rejtveLett = leirasElem.classList.toggle("d-none");
  const nyitvaVan = !rejtveLett;
  gomb.setAttribute("aria-expanded", String(nyitvaVan));
  return nyitvaVan;
}

//Kiüríti a célkonténert, és beklónozza az űrlapsablont (<template>).
export function urlapKlonozasaSablonbol(celKontener, sablonElem, urlapSzelektor = "#quoteForm") {
  if (!celKontener || !sablonElem || !sablonElem.content) return null;

  celKontener.innerHTML = "";
  const masolat = sablonElem.content.cloneNode(true);
  celKontener.appendChild(masolat);

  return celKontener.querySelector(urlapSzelektor) || celKontener.querySelector("form");
}

//Görgetéskor összenyomja vagy visszaállítja a főoldali mottó betűméretét.
export function mottoGorgetesKezeles(mottoElem, kuszobPx = 50, kicsiMeret = "3rem", alapMeret = "4rem") {
  if (!mottoElem) return;

  const gorgetettTav = window.scrollY || document.body.scrollTop || document.documentElement.scrollTop;
  mottoElem.style.fontSize = gorgetettTav > kuszobPx ? kicsiMeret : alapMeret;
}

// ============================================================================
// 3. SZOLGÁLTATÁSOK OLDAL ESEMÉNYEI
// ============================================================================

//Beköti a szolgáltatások oldal alcím-lenyitóit és a központi ajánlatkérő gombját.
export function oldalEsemenyekInditasa({
  ajanlatGomb,
  alcimGombok = [],
  alcimKattintas,
  ablakMegnyitas,
} = {}) {
  const feliratkozok = {
    valtas: [],
    megnyitas: [],
  };

  // Alcímek nyitása / zárása kattintásra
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

  // Központi "Ajánlatot kérek" gomb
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

// ============================================================================
// 4. ŰRLAP (QUOTE FORM) ESEMÉNYEI ÉS BEKÜLDÉSE
// ============================================================================

//Ellenőrzi a bérjegyzék darabszám mező kötelezettségét a bérszámfejtés állapota alapján.
export function berjegyzekSzamEllenorzes(berszamfejtesCheckbox, berjegyzekSzamInput) {
  if (!berszamfejtesCheckbox || !berjegyzekSzamInput) return;
  berjegyzekSzamInput.required = berszamfejtesCheckbox.checked;
}

//Beköti a #quoteForm validálását és aszinkron beküldését.
export function quoteFormInditasa({ form, visszajelzesElem = null, kuldesFv }) {
  if (!form || typeof kuldesFv !== "function") return () => { };

  const szolgaltatasInputok = Array.from(form.querySelectorAll('input[name="services[]"]'));
  const nyelvInputok = Array.from(form.querySelectorAll('input[name="language"], input[name="languages[]"]'));
  const berszamfejtesCheckbox = form.querySelector("#payroll");
  const berjegyzekSzamInput = form.querySelector("#payslipCount");
  const kuldesGomb = form.querySelector('button[type="submit"]');

  const allapotFrissites = () => {
    jelolocsoportEllenorzes(szolgaltatasInputok, "Kérjük, válasszon legalább egy szolgáltatást!");
    if (nyelvInputok.length > 0 && nyelvInputok[0].type === "checkbox") {
      jelolocsoportEllenorzes(nyelvInputok, "Kérjük, válasszon legalább egy ügyintézési nyelvet!");
    }
    berjegyzekSzamEllenorzes(berszamfejtesCheckbox, berjegyzekSzamInput);
  };

  allapotFrissites();

  const onChange = () => allapotFrissites();
  form.addEventListener("change", onChange);

  const onSubmit = async (esemeny) => {
    esemeny.preventDefault();
    allapotFrissites();

    const formAdat = new FormData(form);
    const szolgaltatasok = formAdat
      .getAll("services[]")
      .map((v) => String(v).trim())
      .filter(Boolean);

    if (szolgaltatasok.length === 0) {
      if (visszajelzesElem) {
        visszajelzesElem.textContent = "Legalább egy szolgáltatást válassz ki.";
      }
      form.reportValidity();
      return;
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const nyelvErtek = String(
      formAdat.get("language") || formAdat.get("languages[]") || ""
    ).trim();

    const payload = {
      contact_name: String(formAdat.get("contact_name") || "").trim(),
      email: String(formAdat.get("email") || "").trim(),
      phone: uresNullra(formAdat.get("phone")),
      company_name: String(formAdat.get("company_name") || "").trim(),
      tax_number: uresNullra(formAdat.get("tax_number")),
      industry: String(formAdat.get("industry") || "").trim(),
      employee_count: szamVagyNull(formAdat.get("employee_count")) ?? 0,
      payslip_count: szamVagyNull(formAdat.get("payslip_count")),
      services: szolgaltatasok,
      language: nyelvErtek,
      message: uresNullra(formAdat.get("message")),
      privacy_acknowledged: formAdat.get("privacy_acknowledged") === "1",
    };

    if (kuldesGomb) kuldesGomb.disabled = true;

    try {
      const eredmeny = await kuldesFv(payload);

      if (!eredmeny.ok) {
        if (visszajelzesElem) {
          visszajelzesElem.textContent = `Hiba: ${eredmeny.adat?.uzenet || "Sikertelen mentés."}`;
        }
        return;
      }

      if (visszajelzesElem) {
        visszajelzesElem.textContent = "Az árajánlatkérés sikeresen elküldve.";
      }
      form.reset();
      allapotFrissites();
    } catch {
      if (visszajelzesElem) {
        visszajelzesElem.textContent = "Hálózati hiba történt a küldés során.";
      }
    } finally {
      if (kuldesGomb) kuldesGomb.disabled = false;
    }
  };

  form.addEventListener("submit", onSubmit);

  return () => {
    form.removeEventListener("change", onChange);
    form.removeEventListener("submit", onSubmit);
  };
}