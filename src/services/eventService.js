
import { supabase } from "./supabaseClient";

const BUCKET = "product-images";

const mapEvent = (event) => ({
  id: event.id,
  name: event.name,
  slug: event.slug,
  description: event.description || "",
  imageUrl: event.image_url || "",
  startsAt: event.starts_at,
  endsAt: event.ends_at,
  status: event.status,
  createdAt: event.created_at,
});

export async function getEvents() {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(mapEvent);
}

export async function uploadEventImage(file) {
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `events/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

export async function createEvent(event) {
  const slug = `${event.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${crypto.randomUUID().slice(0, 8)}`;

  const { data, error } = await supabase
    .from("events")
    .insert({
      name: event.name.trim(),
      slug,
      description: event.description || null,
      image_url: event.imageUrl || null,
      starts_at: event.startsAt,
      ends_at: event.endsAt,
      status: "active",
    })
    .select()
    .single();

  if (error) throw error;

  return mapEvent(data);
}

export async function updateEvent(id, event) {
  const { data, error } = await supabase
    .from("events")
    .update({
      name: event.name.trim(),
      description: event.description || null,
      image_url: event.imageUrl || null,
      starts_at: event.startsAt,
      ends_at: event.endsAt,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return mapEvent(data);
}

export async function deleteEvent(id) {
  const { error: detachError } = await supabase
    .from("products")
    .update({ event_id: null })
    .eq("event_id", id);

  if (detachError) throw detachError;

  const { error } = await supabase
    .from("events")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
