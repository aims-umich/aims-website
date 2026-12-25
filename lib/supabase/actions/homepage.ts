"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { readContent, refreshContent } from "@/lib/supabase/content";

export async function getHomepageRecentResearch() {
  const [newest] = await readContent("recent_research");
  return newest ?? null;
}

export async function upsertHomepageRecentResearch(item: any) {
  const supabase = await createClient();
  
  await requireAdmin(supabase);

  const payload: any = {
    title: item.title,
    group_name: item.group_name,
    authors: item.authors,
    journal: item.journal,
    year: item.year?.toString(),
    abstract: item.abstract,
    doi: item.doi,
    image_url: item.image_url,
    pdf_url: item.pdf_url,
  };

  if (item.id) {
    payload.id = item.id;
  }

  const { data, error } = await supabase
    .from("recent_research")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();

  if (error) {
    console.error("Error upserting homepage research:", error);
    throw new Error(error.message);
  }

  refreshContent("recent_research");
  return data;
}
