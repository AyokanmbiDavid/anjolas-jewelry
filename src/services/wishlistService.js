
import { supabase } from "./supabaseClient";

export async function getWishlist(userId) {
  const { data, error } = await supabase
    .from("wishlist_items")
    .select("id, product_id, created_at, product:products(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || [])
    .filter((item) => item.product)
    .map((item) => ({
      ...item.product,
      wishlistItemId: item.id,
    }));
}

export async function addWishlistItem(userId, productId) {
  const { error } = await supabase
    .from("wishlist_items")
    .upsert(
      { user_id: userId, product_id: productId },
      { onConflict: "user_id,product_id", ignoreDuplicates: true }
    );

  if (error) throw error;
}

export async function removeWishlistItem(userId, productId) {
  const { error } = await supabase
    .from("wishlist_items")
    .delete()
    .eq("user_id", userId)
    .eq("product_id", productId);

  if (error) throw error;
}

export async function clearWishlistItems(userId) {
  const { error } = await supabase
    .from("wishlist_items")
    .delete()
    .eq("user_id", userId);

  if (error) throw error;
}
