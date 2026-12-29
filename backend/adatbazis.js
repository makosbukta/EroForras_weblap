import { createClient } from "@supabase/supabase-js";

const sSupabaseCim = process.env.SUPABASE_URL;
const sSupabaseKulcs = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!sSupabaseCim || !sSupabaseKulcs) {
  throw new Error("Hiányzik a SUPABASE_URL vagy a SUPABASE_SERVICE_ROLE_KEY.");
}

export const oSupabaseKapcsolat = createClient(sSupabaseCim, sSupabaseKulcs);

export async function fnTesztNevMentese(sNev) {
  const { data: oMentettSor, error: oHiba } = await oSupabaseKapcsolat
    .from("teszt_regisztraciok")
    .insert([{ nev: sNev }])
    .select()
    .single();

  if (oHiba) {
    throw oHiba;
  }

  return oMentettSor;
}