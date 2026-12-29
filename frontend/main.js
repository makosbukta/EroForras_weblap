import { oldalEsemenyekInditasa, urlapEsemenyekBekotese } from "./events.js";
import { ajanlatKuldes } from "./kliens.js";

// --- Referencia a HTML elemekhez (kommentben, átláthatóság miatt) ---
// Felugró ablak: #serviceModal
// Felugró ablak törzse (ide kerül a klónozott űrlap): .modal-body
// Űrlap sablon: #quoteFormTemplate
// Központi gomb: #felugroAblakGomb
// Alcím gombok: .subtitle-toggle
// Űrlap mezők: input[name="services[]"], input[name="languages[]"], #payroll, #payslipCount

const felugroAblakElem = document.getElementById("serviceModal");
const bootstrapAblak =
  felugroAblakElem && window.bootstrap && window.bootstrap.Modal
    ? window.bootstrap.Modal.getOrCreateInstance(felugroAblakElem)
    : null;

// Ebben tároljuk az előző űrlap takarító függvényét
let elozoUrlapTakaritas = null;

// --- Megjelenítéshez tartozó függvények ---

// Lenyitja vagy becsukja a kiválasztott szolgáltatás leírását
export function leirasValtas(gomb, leirasElem) {
  const rejtveLett = leirasElem.classList.toggle("d-none");
  const nyitvaVan = !rejtveLett;
  gomb.setAttribute("aria-expanded", String(nyitvaVan));
  return nyitvaVan;
}

// Kiüríti a felugró ablakot, és frissen beklónozza a <template>-ből az űrlapot
// Kiüríti az űrlap konténert, és beklónozza a #formTemplate tartalmát
export function urlapKlonozasaSablonbol(celKontener, sablonAzonosito = "formTemplate") {
  const sablon = document.getElementById(sablonAzonosito);
  if (!celKontener || !sablon) return null;

  celKontener.innerHTML = "";
  const masolat = sablon.content.cloneNode(true);
  celKontener.appendChild(masolat);

  return celKontener.querySelector("#quoteForm") || celKontener.querySelector("form");
}

// --- Űrlap ellenőrzése (korábbi quote.js logika) ---

// Ellenőrzi, hogy egy jelölőnégyzet-csoportban van-e legalább egy bepipált elem
function jelolocsoportEllenorzes(jelolonegyzetek, hibaUzenet) {
  if (!jelolonegyzetek || jelolonegyzetek.length === 0) return;
  const vanKivalasztott = jelolonegyzetek.some((elem) => elem.checked);
  jelolonegyzetek[0].setCustomValidity(vanKivalasztott ? "" : hibaUzenet);
}

// Ha be van pipálva a bérszámfejtés, kötelezővé teszi a bérjegyzék darabszámot
function berjegyzekSzamEllenorzes(urlap) {
  const berfejt = urlap.querySelector("#payroll");
  const berjegyzekSzam = urlap.querySelector("#payslipCount");
  if (!berfejt || !berjegyzekSzam) return;
  berjegyzekSzam.required = berfejt.checked;
}

// Beköti az ellenőrzést és a beküldést az adott űrlapra
export function urlapInditasa(urlap) {
  if (!urlap) return () => {};

  const szolgaltatasok = Array.from(urlap.querySelectorAll('input[name="services[]"]'));
  const nyelvek = Array.from(urlap.querySelectorAll('input[name="languages[]"]'));

  const szolgaltatasEllenorzes = () =>
    jelolocsoportEllenorzes(szolgaltatasok, "Kérjük, válasszon legalább egy szolgáltatást!");
  const nyelvEllenorzes = () =>
    jelolocsoportEllenorzes(nyelvek, "Kérjük, válasszon legalább egy ügyintézési nyelvet!");
  const berfejtEllenorzes = () => berjegyzekSzamEllenorzes(urlap);

  // Kezdeti állapot beállítása megnyitáskor
  szolgaltatasEllenorzes();
  nyelvEllenorzes();
  berfejtEllenorzes();

  return urlapEsemenyekBekotese(urlap, {
    szolgaltatasValtas: szolgaltatasEllenorzes,
    nyelvValtas: nyelvEllenorzes,
    berfejtValtas: berfejtEllenorzes,
    async bekuldes(_esemenyObj, aktualisUrlap) {
      if (!aktualisUrlap.checkValidity()) {
        aktualisUrlap.reportValidity();
        return;
      }
      const eredmeny = await ajanlatKuldes(aktualisUrlap);
      alert(eredmeny.uzenet);
    },
  });
}

// --- Oldal összekötése ---

const esemenyek = oldalEsemenyekInditasa({
  alcimKattintas({ gomb, leirasElem }) {
    return leirasValtas(gomb, leirasElem);
  },
  ablakMegnyitas({ szolgaltatasKulcs }) {
    if (elozoUrlapTakaritas) elozoUrlapTakaritas();

    const ablakTorzs = felugroAblakElem
      ? felugroAblakElem.querySelector(".modal-body")
      : null;
    const betoltottUrlap = urlapKlonozasaSablonbol(ablakTorzs);
    if (!betoltottUrlap) return;

    betoltottUrlap.dataset.service = szolgaltatasKulcs;
    elozoUrlapTakaritas = urlapInditasa(betoltottUrlap);

    if (bootstrapAblak) bootstrapAblak.show();
    console.log("Ablak megnyitva:", szolgaltatasKulcs);
  },
});

esemenyek.esemeny("valtas", ({ celAzonosito, nyitvaVan }) => {
  console.log(celAzonosito, nyitvaVan ? "nyitva" : "zárva");
});

// Ha az űrlap nem sablonból, hanem fixen a lapon van, itt is elindul
const fixUrlap = document.getElementById("quoteForm");
if (fixUrlap) {
  elozoUrlapTakaritas = urlapInditasa(fixUrlap);
}

//összemenő mottó:
window.onscroll = function() {scrollFunction()};

function scrollFunction() {
  if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
    document.getElementById("motto-container").style.fontSize = "3rem";
  } else {
    document.getElementById("motto-container").style.fontSize = "4rem";
  }
}