-- Szolgáltatások törzsadattáblája

CREATE TABLE public.services (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

-- Szolgáltatások felvitele

INSERT INTO public.services (code, name)
VALUES
    ('payroll', 'Bérszámfejtés'),
    ('labour', 'Munkaügy'),
    ('documentation', 'Munkaügyi dokumentáció');


-- Nyelvek törzsadattáblája

CREATE TABLE public.languages (
    code VARCHAR(2) PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

-- Nyelvek felvitele

INSERT INTO public.languages (code, name)
VALUES
    ('hu', 'Magyar'),
    ('en', 'Angol'),
    ('de', 'Német');


-- Adatbiztonsági beállítások

ALTER TABLE public.services
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.languages
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.services
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE public.languages
FROM PUBLIC, anon, authenticated;