-- Árajánlatkérések és szolgáltatások kapcsolata

CREATE TABLE public.quote_services (
    quote_request_id BIGINT NOT NULL,
    service_code TEXT NOT NULL,

    PRIMARY KEY (quote_request_id, service_code),

    CONSTRAINT fk_quote_service_request
        FOREIGN KEY (quote_request_id)
        REFERENCES public.quote_requests(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_quote_service
        FOREIGN KEY (service_code)
        REFERENCES public.services(code)
        ON DELETE RESTRICT
);


-- Árajánlatkérések és nyelvek kapcsolata

CREATE TABLE public.quote_languages (
    quote_request_id BIGINT NOT NULL,
    language_code VARCHAR(2) NOT NULL,

    PRIMARY KEY (quote_request_id, language_code),

    CONSTRAINT fk_quote_language_request
        FOREIGN KEY (quote_request_id)
        REFERENCES public.quote_requests(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_quote_language
        FOREIGN KEY (language_code)
        REFERENCES public.languages(code)
        ON DELETE RESTRICT
);


-- Indexek

CREATE INDEX idx_quote_services_service
ON public.quote_services(service_code);

CREATE INDEX idx_quote_languages_language
ON public.quote_languages(language_code);


-- Adatbiztonsági beállítások

ALTER TABLE public.quote_services
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.quote_languages
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.quote_services
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE public.quote_languages
FROM PUBLIC, anon, authenticated;