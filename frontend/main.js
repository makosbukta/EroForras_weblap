import {
  oldalEsemenyekInditasa,
  quoteFormInditasa,
  leirasValtas,
  urlapKlonozasaSablonbol,
  mottoGorgetesKezeles,
} from "./fuggvenyek.js";
import { fnAjanlatkeresKuldese } from "./kliens.js";

// ============================================================================
// 1. FŐOLDAL (Állapot, konfiguráció, kikommentelt DOM-referenciák)
// ============================================================================

// DOM-referenciák (csak tájékoztatásul, a lekérés a hívásnál/indításnál történik):
// - Mottó konténer: #motto-container

const fooldalKonfig = {
  gorgetesiKuszobPx: 50,
  mottoKicsiMeret: "3rem",
  mottoAlapMeret: "4rem",
};

const fooldalAllapot = {
  mottoElem: document.getElementById("motto-container"),
};

// ============================================================================
// 2. SZOLGÁLTATÁSOK OLDAL (Állapot, konfiguráció, kikommentelt DOM-referenciák)
// ============================================================================

// DOM-referenciák:
// - Központi gomb: #felugroAblakGomb
// - Alcím gombok: .subtitle-toggle
// - Felugró ablak (modal): #serviceModal
// - Modal törzs: #serviceModal .modal-body

const szolgaltatasokKonfig = {
  alapSzolgaltatasKulcs: "arajanlatkeres",
  elerhetoSzolgaltatasok: ["payroll", "labour", "documentation"],
  elerhetoNyelvek: ["hu", "en", "de"],
};

const szolgaltatasokAllapot = {
  ajanlatGomb: document.getElementById("felugroAblakGomb"),
  alcimGombok: Array.from(document.querySelectorAll(".subtitle-toggle")),
  felugroAblakElem: document.getElementById("serviceModal"),
  bootstrapAblak: null,
};

szolgaltatasokAllapot.bootstrapAblak =
  szolgaltatasokAllapot.felugroAblakElem && window.bootstrap?.Modal
    ? window.bootstrap.Modal.getOrCreateInstance(szolgaltatasokAllapot.felugroAblakElem)
    : null;

// ============================================================================
// 3. ÁRAJÁNLATKÉRŐ ŰRLAP (Állapot, konfiguráció, kikommentelt DOM-referenciák)
// ============================================================================

// DOM-referenciák:
// - Sablon: #quoteFormTemplate / #formTemplate
// - Fix űrlap: #quoteForm
// - Visszajelző elem: #quoteFeedback (ha van a HTML-ben)
// - Mezők: input[name="services[]"], input[name="language"], #payroll, #payslipCount

const urlapKonfig = {
  sablonAzonositok: ["quoteFormTemplate", "formTemplate"],
  urlapSzelektor: "#quoteForm",
  visszajelzesSzelektor: "#quoteFeedback",
};

const urlapAllapot = {
  elozoTakaritas: null,
  fixUrlap: document.getElementById("quoteForm"),
  visszajelzesElem: document.getElementById("quoteFeedback"),
};

// ============================================================================
// 4. ESEMÉNYEK BEKÖTÉSE (Csak függvényhívások)
// ============================================================================

// Főoldal
window.addEventListener("scroll", () => {
  mottoGorgetesKezeles(
    fooldalAllapot.mottoElem,
    fooldalKonfig.gorgetesiKuszobPx,
    fooldalKonfig.mottoKicsiMeret,
    fooldalKonfig.mottoAlapMeret
  );
});

// Szolgáltatások oldal + modal-ba klónozott űrlap
const szolgaltatasEsemenyek = oldalEsemenyekInditasa({
  ajanlatGomb: szolgaltatasokAllapot.ajanlatGomb,
  alcimGombok: szolgaltatasokAllapot.alcimGombok,
  alcimKattintas({ gomb, leirasElem }) {
    return leirasValtas(gomb, leirasElem);
  },
  ablakMegnyitas({ szolgaltatasKulcs }) {
    urlapAllapot.elozoTakaritas?.();

    const ablakTorzs = szolgaltatasokAllapot.felugroAblakElem
      ? szolgaltatasokAllapot.felugroAblakElem.querySelector(".modal-body")
      : null;

    const sablonElem =
      document.getElementById(urlapKonfig.sablonAzonositok[0]) ||
      document.getElementById(urlapKonfig.sablonAzonositok[1]);

    const betoltottUrlap = urlapKlonozasaSablonbol(
      ablakTorzs,
      sablonElem,
      urlapKonfig.urlapSzelektor
    );
    if (!betoltottUrlap) return;

    betoltottUrlap.dataset.service = szolgaltatasKulcs;

    const visszajelzes =
      betoltottUrlap.querySelector(urlapKonfig.visszajelzesSzelektor) ||
      urlapAllapot.visszajelzesElem;

    urlapAllapot.elozoTakaritas = quoteFormInditasa({
      form: betoltottUrlap,
      visszajelzesElem: visszajelzes,
      kuldesFv: fnAjanlatkeresKuldese,
    });

    szolgaltatasokAllapot.bootstrapAblak?.show();
  },
});

szolgaltatasEsemenyek.esemeny("valtas", ({ celAzonosito, nyitvaVan }) => {
  console.log(celAzonosito, nyitvaVan ? "nyitva" : "zárva");
});

// Ha az űrlap fixen a lapon van (nem sablonból)
if (urlapAllapot.fixUrlap) {
  urlapAllapot.elozoTakaritas = quoteFormInditasa({
    form: urlapAllapot.fixUrlap,
    visszajelzesElem: urlapAllapot.visszajelzesElem,
    kuldesFv: fnAjanlatkeresKuldese,
  });
}