function validateQuote(data) {
    const errors = [];

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return {
            valid: false,
            errors: ["Érvénytelen adatok."]
        };
    }

    // Szöveges mezők ellenőrzése

    function checkText(value, label, maxLength, required = false) {
        if (value == null) value = "";

        if (typeof value !== "string") {
            errors.push(label + ": érvénytelen adat.");
            return null;
        }

        const text = value.trim();

        if (required && !text) {
            errors.push(label + " megadása kötelező.");
        }

        if (text.length > maxLength) {
            errors.push(label + ": túl hosszú adat.");
        }

        return text || null;
    }

    // Számadatok ellenőrzése

    function checkNumber(value, label) {
        const text = String(value ?? "").trim();
        const number = Number(text);

        if (!/^\d+$/.test(text) ||
            !Number.isInteger(number) ||
            number < 0 ||
            number > 2147483647) {
            errors.push(label + ": érvénytelen szám.");
            return null;
        }

        return number;
    }

    // Kapcsolattartási és cégadatok

    const contactName = checkText(
        data.contact_name, "Kapcsolattartó neve", 200, true
    );

    const email = checkText(
        data.email, "E-mail-cím", 254, true
    );

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push("Érvénytelen e-mail-cím.");
    }

    const phone = checkText(
        data.phone, "Telefonszám", 40
    );

    const companyName = checkText(
        data.company_name, "Cégnév", 200, true
    );

    const taxNumber = checkText(
        data.tax_number, "Adószám", 32
    );

    const industry = checkText(
        data.industry, "Ágazat", 50, true
    );

    const employeeCount = checkNumber(
        data.employee_count, "Létszám"
    );

    // Szolgáltatások ellenőrzése

    const allowedServices = [
        "payroll",
        "labour",
        "documentation"
    ];

    const services = Array.isArray(data.services)
        ? [...new Set(data.services)]
        : [];

    if (services.length === 0 ||
        services.some(service => !allowedServices.includes(service))) {
        errors.push("Érvényes szolgáltatás kiválasztása kötelező.");
    }

    // Bérjegyzékek száma

    let payslipCount = null;

    if (services.includes("payroll")) {
        payslipCount = checkNumber(
            data.payslip_count, "Bérjegyzékek száma"
        );
    }

    // Nyelvek ellenőrzése

    const allowedLanguages = ["hu", "en", "de"];

    const languages = Array.isArray(data.languages)
        ? [...new Set(data.languages)]
        : [];

    if (languages.length === 0 ||
        languages.some(language => !allowedLanguages.includes(language))) {
        errors.push("Érvényes nyelv kiválasztása kötelező.");
    }

    // Megjegyzés

    const message = checkText(
        data.message, "Megjegyzés", 2000
    );

    // Adatkezelési tájékoztató tudomásulvétele

    const privacyAccepted = [
        true, "true", "on", "yes", "1"
    ].includes(data.privacy_acknowledged);

    if (!privacyAccepted) {
        errors.push(
            "Az adatkezelési tájékoztató tudomásulvétele kötelező."
        );
    }

    // Hibák visszaadása

    if (errors.length > 0) {
        return {
            valid: false,
            errors: errors
        };
    }

    // Ellenőrzött adatok visszaadása

    return {
        valid: true,
        data: {
            contact_name: contactName,
            email: email,
            phone: phone,
            company_name: companyName,
            tax_number: taxNumber,
            industry: industry,
            employee_count: employeeCount,
            payslip_count: payslipCount,
            services: services,
            languages: languages,
            message: message
        }
    };
}

module.exports = validateQuote;