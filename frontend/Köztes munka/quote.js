// Az árajánlatkérő űrlap elemei

const quoteForm = document.getElementById("quoteForm");

const services = quoteForm.querySelectorAll('input[name="services[]"]');
const languages = quoteForm.querySelectorAll('input[name="languages[]"]');

const payroll = document.getElementById("payroll");
const payslipCount = document.getElementById("payslipCount");

// Checkboxcsoportok ellenőrzése

function validateCheckboxGroup(checkboxes, message) {
    const selected = Array.from(checkboxes).some(
        checkbox => checkbox.checked
    );

    checkboxes[0].setCustomValidity(selected ? "" : message);
}

// Szolgáltatások ellenőrzése

function validateServices() {
    validateCheckboxGroup(
        services,
        "Kérjük, válasszon legalább egy szolgáltatást!"
    );
}

// Nyelvek ellenőrzése

function validateLanguages() {
    validateCheckboxGroup(
        languages,
        "Kérjük, válasszon legalább egy ügyintézési nyelvet!"
    );
}

// Bérjegyzékszám feltételes kötelezősége

function validatePayslipCount() {
    payslipCount.required = payroll.checked;
}

// Eseményfigyelők

services.forEach(checkbox => {
    checkbox.addEventListener("change", validateServices);
});

languages.forEach(checkbox => {
    checkbox.addEventListener("change", validateLanguages);
});

payroll.addEventListener("change", validatePayslipCount);

// Kezdeti ellenőrzés

validateServices();
validateLanguages();
validatePayslipCount();

// Az űrlap beküldésének tesztelése

quoteForm.addEventListener("submit", function(event) {
    event.preventDefault();

    alert("Az űrlap ellenőrzése sikeres! Az adatbázis-kapcsolat még nem aktív.");
});