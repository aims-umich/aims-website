"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { recordAdminDelete, recordAdminSave, rowBefore } from "@/lib/supabase/audit";
import { readContent, refreshContent } from "@/lib/supabase/content";
import { flagged, homepagePhotos } from "@/lib/supabase/rows";

// Gallery Actions
export async function getGalleryItems(homepageOnly: boolean = false) {
  const photos = await readContent("gallery_items");
  return homepageOnly ? flagged(photos) : photos;
}

export async function getHomepageGalleryItems() {
  return homepagePhotos(await readContent("gallery_items"));
}

export async function upsertGalleryItem(item: any) {
  const supabase = await createClient();

  await requireAdmin(supabase);

  const { id, ...itemData } = item;
  const payload = id ? { id, ...itemData } : itemData;
  const before = await rowBefore(supabase, "gallery", id);

  const { data, error } = await supabase
    .from("gallery_items")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    console.error("Error upserting gallery item:", error);
    throw error;
  }
  refreshContent("gallery_items");
  await recordAdminSave(supabase, "gallery", before, payload);

  return data;
}

import { deleteImage } from './upload'

export async function deleteGalleryItem(id: string) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  // The image URL is needed after the deletion, and the audit trail keeps the whole row
  const { data: item } = await supabase
    .from("gallery_items")
    .select("*")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("gallery_items").delete().eq("id", id);

  if (error) {
    console.error("Error deleting gallery item:", error);
    throw error;
  }
  refreshContent("gallery_items");
  await recordAdminDelete("gallery", id, item);

  // Delete image from storage if it exists
  if (item?.src) {
    await deleteImage(item.src);
  }
}

// Map Actions
export async function getMapConnections() {
  return readContent("map_connections");
}

export async function addMapConnection(start: any, end: any) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  // 1. Ensure locations exist
  const { data: startLoc } = await supabase
    .from("map_locations")
    .upsert(start, { onConflict: "country" })
    .select()
    .single();

  const { data: endLoc } = await supabase
    .from("map_locations")
    .upsert(end, { onConflict: "country" })
    .select()
    .single();

  if (!startLoc || !endLoc) throw new Error("Could not create locations");

  // 2. Create connection
  const { data, error } = await supabase.from("map_connections").insert({
    start_location_id: startLoc.id,
    end_location_id: endLoc.id,
  });

  if (error) {
    console.error("Error adding map connection:", error);
    throw error;
  }

  refreshContent("map_connections");
  return data;
}
