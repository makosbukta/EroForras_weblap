const pool = require("./database");

// Árajánlatkérés mentése az adatbázisba

async function saveQuoteRequest(data) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Cégadatok mentése

        const company = await client.query(
            `INSERT INTO public.companies
            (company_name, tax_number, industry)
            VALUES ($1, $2, $3)
            RETURNING id`,
            [
                data.company_name,
                data.tax_number,
                data.industry
            ]
        );

        const companyId = company.rows[0].id;

        // 2. Kapcsolattartó mentése

        const contact = await client.query(
            `INSERT INTO public.contacts
            (company_id, contact_name, email, phone)
            VALUES ($1, $2, $3, $4)
            RETURNING id`,
            [
                companyId,
                data.contact_name,
                data.email,
                data.phone
            ]
        );

        const contactId = contact.rows[0].id;

        // 3. Árajánlatkérés mentése

        const quote = await client.query(
            `INSERT INTO public.quote_requests
            (contact_id, employee_count, payslip_count,
             message, privacy_notice_version,
             privacy_notice_acknowledged_at)
            VALUES ($1, $2, $3, $4, $5, NOW())
            RETURNING id`,
            [
                contactId,
                data.employee_count,
                data.payslip_count,
                data.message,
                data.privacy_notice_version
            ]
        );

        const quoteId = quote.rows[0].id;

        // 4. Igényelt szolgáltatások mentése

        for (const service of data.services) {
            await client.query(
                `INSERT INTO public.quote_services
                (quote_request_id, service_code)
                VALUES ($1, $2)`,
                [quoteId, service]
            );
        }

        // 5. Kiválasztott nyelvek mentése

        for (const language of data.languages) {
            await client.query(
                `INSERT INTO public.quote_languages
                (quote_request_id, language_code)
                VALUES ($1, $2)`,
                [quoteId, language]
            );
        }

        await client.query("COMMIT");

        return quoteId;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
}

module.exports = saveQuoteRequest;