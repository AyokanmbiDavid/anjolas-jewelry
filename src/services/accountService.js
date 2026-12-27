
import { supabase } from "./supabaseClient";

export const getAllAccounts = async () => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, full_name, email, phone, gender, role, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map((account) => ({
    ...account,
    role: String(account.role || "user").toLowerCase().trim(),
    name:
      account.full_name ||
      [account.first_name, account.last_name].filter(Boolean).join(" ") ||
      "Unnamed Account",
  }));
};
