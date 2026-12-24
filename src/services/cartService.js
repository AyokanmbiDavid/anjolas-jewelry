
import { supabase } from "./supabaseClient";

export async function getCartItems(userId) {
  const { data, error } = await supabase
    .from("cart_items")
    .select("id, product_id, quantity")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (data || []).map((item) => ({
    productId: item.product_id,
    quantity: item.quantity
  }));
}

export async function addCartItem(userId, productId, quantity, stock) {
  const { data: existing, error: fetchError } = await supabase
    .from("cart_items")
    .select("quantity")
    .eq("user_id", userId)
    .eq("product_id", productId)
    .maybeSingle();

  if (fetchError) throw fetchError;

  const currentQuantity = existing?.quantity || 0;
  const nextQuantity = Math.min(currentQuantity + quantity, stock);

  if (nextQuantity <= currentQuantity) {
    throw new Error("You have reached the available stock limit.");
  }

  const { error } = await supabase
    .from("cart_items")
    .upsert({
      user_id: userId,
      product_id: productId,
      quantity: nextQuantity,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id,product_id" });

  if (error) throw error;
  return nextQuantity;
}

export async function updateCartItem(userId, productId, quantity, stock) {
  const nextQuantity = Math.min(Math.max(0, Number(quantity) || 0), Math.max(0, Number(stock) || 0));

  if (nextQuantity === 0) {
    return removeCartItem(userId, productId);
  }

  const { error } = await supabase
    .from("cart_items")
    .update({
      quantity: nextQuantity,
      updated_at: new Date().toISOString()
    })
    .eq("user_id", userId)
    .eq("product_id", productId);

  if (error) throw error;
  return nextQuantity;
}

export async function removeCartItem(userId, productId) {
  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId)
    .eq("product_id", productId);

  if (error) throw error;
}

export async function clearCartItems(userId) {
  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId);

  if (error) throw error;
}
