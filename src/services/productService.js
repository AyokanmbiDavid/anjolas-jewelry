
import { supabase } from "./supabaseClient";

const BUCKET = "product-images";
const MAX_IMAGE_SIZE = 7 * 1024 * 1024;
const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const createSlug = (name) =>
  name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const mapProduct = (product) => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  category: product.category,
  collectionId: product.collection_id || "",
  price: Number(product.price),
  compareAtPrice: product.compare_at_price == null ? "" : Number(product.compare_at_price),
  image: product.image || product.images?.[0] || "",
  images: product.images || (product.image ? [product.image] : []),
  description: product.description || "",
  stock: product.stock,
  isActive: product.is_active,
  isNewArrival: product.is_new_arrival,
  eventId: product.event_id || "",
  createdAt: product.created_at,
  updatedAt: product.updated_at,
});

export async function getProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []).map(mapProduct);
}

export async function getEvents() {
  const { data, error } = await supabase
    .from("events")
    .select("id, name, starts_at, ends_at, status")
    .eq("status", "active")
    .gt("ends_at", new Date().toISOString())
    .order("starts_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

const getStoragePathFromUrl = (url) => {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = String(url || "").indexOf(marker);

  if (index === -1) return null;

  return decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
};

export async function deleteProductImages(urls = []) {
  const paths = urls.map(getStoragePathFromUrl).filter(Boolean);
  if (!paths.length) return;

  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error) throw error;
}

export async function uploadProductImages(files) {
  const uploadedUrls = [];
  const uploadedPaths = [];

  try {
    for (const file of files) {
      if (!VALID_IMAGE_TYPES.includes(file.type)) {
        throw new Error(`${file.name}: unsupported image format. Please select a JPG, PNG or WebP image again.`);
      }

      if (file.size > MAX_IMAGE_SIZE) {
        throw new Error(`${file.name}: image exceeds the 7MB limit. Please select a smaller image again.`);
      }

      const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
      const filePath = `products/${crypto.randomUUID()}.${extension}`;

      const { error } = await supabase.storage.from(BUCKET).upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

      if (error) throw error;

      uploadedPaths.push(filePath);

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
      if (!data?.publicUrl) throw new Error("Could not generate an image URL.");

      uploadedUrls.push(data.publicUrl);
    }

    return uploadedUrls;
  } catch (error) {
    if (uploadedPaths.length) {
      const { error: cleanupError } = await supabase.storage.from(BUCKET).remove(uploadedPaths);

      if (cleanupError) {
        console.error("Failed to clean up partially uploaded images:", cleanupError);
      }
    }

    throw new Error(
      `Image upload failed. Any successfully uploaded images were cleaned up where possible. Please select your images again. ${error.message || ""}`
    );
  }
}

export async function createProduct(product) {
  const slug = `${createSlug(product.name)}-${crypto.randomUUID().slice(0, 8)}`;
  const images = product.images || [];

  const { data, error } = await supabase.from("products").insert({
    name: product.name,
    slug,
    category: product.category,
    collection_id: product.collectionId || null,
    price: product.price,
    compare_at_price: product.compareAtPrice,
    image: images[0] || null,
    images,
    description: product.description || null,
    stock: product.stock,
    is_active: product.isActive,
    is_new_arrival: product.isNewArrival,
    event_id: product.eventId || null,
  }).select().single();

  if (error) throw error;
  return mapProduct(data);
}

export async function updateProduct(id, product) {
  const images = product.images || [];

  const { data, error } = await supabase.from("products").update({
    name: product.name,
    category: product.category,
    collection_id: product.collectionId || null,
    price: product.price,
    compare_at_price: product.compareAtPrice,
    image: images[0] || null,
    images,
    description: product.description || null,
    stock: product.stock,
    is_active: product.isActive,
    is_new_arrival: product.isNewArrival,
    event_id: product.eventId || null,
    updated_at: new Date().toISOString(),
  }).eq("id", id).select().single();

  if (error) throw error;
  return mapProduct(data);
}

export async function deleteProduct(id) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}
