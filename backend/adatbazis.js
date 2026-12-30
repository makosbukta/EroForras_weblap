import { createClient } from "@supabase/supabase-js";

const sSupabaseCim = process.env.SUPABASE_URL;
const sSupabaseKulcs = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!sSupabaseCim || !sSupabaseKulcs) {
  throw new Error("Hiányzik a SUPABASE_URL vagy a SUPABASE_SERVICE_ROLE_KEY.");
}

export const supabaseKapcsolat = createClient(sSupabaseCim, sSupabaseKulcs);

export async function fnTesztNevMentese(sNev) {
  const { data: oMentettSor, error: oHiba } = await supabaseKapcsolat
    .from("teszt_regisztraciok")
    .insert([{ nev: sNev }])
    .select()
    .single();

  if (oHiba) {
    throw oHiba;
  }

  return oMentettSor;
}

// adatbazis.js
export async function ajanlatkeresMentese(supabase, adat) {
  const { data, error } = await supabase
    .from("ajanlatkeresek")
    .insert([adat])
    .select("id, ugyfelkod, letrehozva")
    .single();

  if (error) {
    throw error;
  }

  return data;
}