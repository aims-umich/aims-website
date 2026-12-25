"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { readContent, refreshContent } from "@/lib/supabase/content";
import { inGroup } from "@/lib/supabase/rows";

export async function getProjectsByGroup(group: string) {
  return inGroup(await readContent("projects"), group);
}

export async function upsertProject(project: any) {
  const supabase = await createClient();
  await requireAdmin(supabase);
  
  // Extract id from project and remove it from payload if it's empty to allow Supabase to generate one
  const { id, ...projectData } = project;
  const payload = id ? { id, ...projectData } : projectData;

  const { data, error } = await supabase
    .from("projects")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();

  if (error) {
    console.error("Error upserting project:", error);
    throw new Error(error.message);
  }

  refreshContent("projects");
  return data;
}

export async function deleteProject(id: string) {
  const supabase = await createClient();
  await requireAdmin(supabase);
  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    console.error("Error deleting project:", error);
    throw new Error(error.message);
  }

  refreshContent("projects");
  return true;
}
