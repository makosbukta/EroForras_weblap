import { createClient } from "@supabase/supabase-js";

// A Supabase kliens létrehozása a környezeti változókból
const sSupabaseCim = process.env.SUPABASE_URL;
const sSupabaseKulcs = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!sSupabaseCim || !sSupabaseKulcs) {
  throw new Error("Hiányzik a SUPABASE_URL vagy a SUPABASE_SERVICE_ROLE_KEY.");
}
export const supabaseKapcsolat = createClient(sSupabaseCim, sSupabaseKulcs);
 
export async function ajanlatkeresMentese(supabase, adat) {
  const { data, error } = await supabase
    .from("ajanlatkeresek") // A táblanév, ahová az adatot menteni szeretnénk
    .insert([adat]) // Az adatot tömbként kell átadni
    .select("id, ugyfelkod, letrehozva") //Visszakérjük az id-t, ugyfelkod-ot és a letrehozva mezőt
    .single();

  if (error) {
    throw error;
  }

  return data; //Visszatérő érték a mentett sor adataival
}