import { supabase } from "./supabaseClient";

const DEFAULT_SETTINGS = {
  name: "Anjola's Jewelry",
  whatsappNumber: "",
  email: "",
  address: "",
  currency: "NGN",
  description: "Luxury jewelry for every occasion.",
};

const toFrontend = (row) => ({
  name: row.name,
  whatsappNumber: row.whatsapp_number,
  email: row.email,
  address: row.address,
  currency: row.currency,
  description: row.description,
});

const toDatabase = (settings) => ({
  id: "main",
  name: settings.name,
  whatsapp_number: settings.whatsappNumber,
  email: settings.email,
  address: settings.address,
  currency: settings.currency,
  description: settings.description,
  updated_at: new Date().toISOString(),
});

export async function getStoreSettings() {
  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", "main")
    .single();

  if (error) throw error;
  return { ...DEFAULT_SETTINGS, ...toFrontend(data) };
}

export async function saveStoreSettings(settings) {
  const { data, error } = await supabase
    .from("store_settings")
    .upsert(toDatabase(settings), { onConflict: "id" })
    .select()
    .single();

  if (error) throw error;
  return { ...DEFAULT_SETTINGS, ...toFrontend(data) };
}