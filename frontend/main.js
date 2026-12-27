import { initServicesEvents } from "./events.js";
import { bindQuoteFormEvents } from "./events.js";
import { kuldArajanlatot } from "./kliens.js";

//Felugro ablak
const servicesEvents = initServicesEvents({
  onOpenModal({ serviceKey }) {
    console.log("Modal megnyitva:", serviceKey);
  },
});

servicesEvents.on("toggle", ({ targetId, isOpen }) => {
  console.log(targetId, isOpen ? "nyitva" : "zárva");
});

//szolgáltatást gomb
export function toggleDescription(button, descEl) {
  const isHidden = descEl.classList.toggle("d-none");
  const isOpen = !isHidden;
  button.setAttribute("aria-expanded", String(isOpen));
  return isOpen;
}

//Űrlap tartalma
export function prepareModalForm(form, serviceKey) {
  if (!form) return;
  form.dataset.service = serviceKey;
  form.innerHTML = "";
}

function validateCheckboxGroup(checkboxes, message) {
  if (!checkboxes?.length) return;
  const selected = checkboxes.some((checkbox) => checkbox.checked);
  checkboxes[0].setCustomValidity(selected ? "" : message);
}

function validatePayslipCount(form) {
  const payroll = form.querySelector("#payroll");
  const payslipCount = form.querySelector("#payslipCount");
  if (!payroll || !payslipCount) return;
  payslipCount.required = payroll.checked;
}

export function initQuoteForm(form = document.getElementById("quoteForm")) {
  if (!form) return () => {};

  const services = [...form.querySelectorAll('input[name="services[]"]')];
  const languages = [...form.querySelectorAll('input[name="languages[]"]')];

  const runServicesValidation = () =>
    validateCheckboxGroup(services, "Kérjük, válasszon legalább egy szolgáltatást!");

  const runLanguagesValidation = () =>
    validateCheckboxGroup(languages, "Kérjük, válasszon legalább egy ügyintézési nyelvet!");

  const runPayslipValidation = () => validatePayslipCount(form);

  runServicesValidation();
  runLanguagesValidation();
  runPayslipValidation();

  return bindQuoteFormEvents(form, {
    onServicesChange: runServicesValidation,
    onLanguagesChange: runLanguagesValidation,
    onPayrollChange: runPayslipValidation,
    async onSubmit(_event, currentForm) {
      if (!currentForm.checkValidity()) {
        currentForm.reportValidity();
        return;
      }
      const result = await kuldArajanlatot(currentForm);
      alert(result.message);
    },
  });
}

const staticForm = document.getElementById("quoteForm");
if (staticForm) {
  initQuoteForm(staticForm);
}
