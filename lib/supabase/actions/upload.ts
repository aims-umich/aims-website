"use server";

import { createClient } from "@/lib/supabase/server";
import { MEDIA_CACHE_SECONDS, mediaPathFromUrl, toMediaUrl } from "@/lib/images/media";
import { optimizeImage, replaceExtension } from "@/lib/images/optimize";

export async function uploadImage(formData: FormData): Promise<string | null> {
  const supabase = await createClient();

  // Admin check
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: admin } = await supabase
    .from("admins")
    .select("email")
    .eq("email", user.email)
    .single();

  if (!admin) throw new Error("Unauthorized");

  const file = formData.get("file") as File;
  const requestedPath = formData.get("path") as string;

  if (!file || !requestedPath) {
    throw new Error("File and path are required");
  }

  // Convert File to ArrayBuffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Determine content type
  let contentType = file.type;
  if (!contentType) {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "jpg" || ext === "jpeg") {
      contentType = "image/jpeg";
    } else if (ext === "png") {
      contentType = "image/png";
    } else if (ext === "gif") {
      contentType = "image/gif";
    } else if (ext === "webp") {
      contentType = "image/webp";
    } else {
      contentType = "image/jpeg";
    }
  }

  // Photos straight from a camera are several MB each, and every visitor
  // downloads them, so store a web-sized copy instead.
  const optimized = await optimizeImage(buffer);
  const path = optimized
    ? replaceExtension(requestedPath, optimized.extension)
    : requestedPath;

  // Upload to storage
  const { error } = await supabase.storage
    .from("media")
    .upload(path, optimized?.data ?? buffer, {
      upsert: true,
      contentType: optimized?.contentType ?? contentType,
      cacheControl: MEDIA_CACHE_SECONDS,
    });

  if (error) {
    console.error("Error uploading image:", error);
    throw error;
  }

  return toMediaUrl(path);
}

export async function deleteImage(url: string | null | undefined): Promise<void> {
  const path = url ? mediaPathFromUrl(url) : null;
  if (!path) return;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: admin } = await supabase
    .from("admins")
    .select("email")
    .eq("email", user.email)
    .single();

  if (!admin) throw new Error("Unauthorized");

  const { error } = await supabase.storage.from("media").remove([path]);

  if (error) {
    console.error("Error deleting image from storage:", error);
  }
}
