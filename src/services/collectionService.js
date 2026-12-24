
import { supabase } from "./supabaseClient";

const BUCKET = "product-images";

const mapCollection = (item) => ({
  id: item.id,
  name: item.name,
  slug: item.slug,
  description: item.description || "",
  image: item.image_url || "",
  active: item.is_active,
  createdAt: item.created_at,
});

const makeSlug = (name) =>
  name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function getCollections() {
  const { data, error } = await supabase
    .from("collections")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []).map(mapCollection);
}

export async function uploadCollectionImage(file) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("Please select a valid image.");
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error("Image must be smaller than 2MB.");
  }

  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `collections/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });

  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function createCollection(collection) {
  const slug = `${makeSlug(collection.name)}-${crypto.randomUUID().slice(0, 8)}`;

  const { data, error } = await supabase
    .from("collections")
    .insert({
      name: collection.name.trim(),
      slug,
      description: collection.description || null,
      image_url: collection.image || null,
      is_active: collection.active !== false,
    })
    .select()
    .single();

  if (error) throw error;
  return mapCollection(data);
}

export async function updateCollection(id, collection) {
  const { data, error } = await supabase
    .from("collections")
    .update({
      name: collection.name.trim(),
      description: collection.description || null,
      image_url: collection.image || null,
      is_active: collection.active !== false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return mapCollection(data);
}

export async function deleteCollection(id) {
  const { error } = await supabase
    .from("collections")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
