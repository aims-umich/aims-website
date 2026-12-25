'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/admin'
import { readContent, refreshContent } from '@/lib/supabase/content'
import { inGroup } from '@/lib/supabase/rows'

export async function getResearch() {
  return readContent('research')
}

export async function getResearchByGroup(groupName: string) {
  return inGroup(await readContent('research'), groupName)
}

export async function getRecentResearch(limit: number = 5) {
  return (await readContent('research')).slice(0, limit)
}

export async function upsertResearchItem(item: any) {
  const supabase = await createClient()
  
  await requireAdmin(supabase)

  const { id, ...itemData } = item;
  const payload = id ? { id, ...itemData } : itemData;

  const { data, error } = await supabase
    .from('research')
    .upsert(payload, { onConflict: 'id' })

  if (error) {
    console.error('Error upserting research item:', error)
    throw error
  }

  refreshContent('research')
  return data
}

import { deleteImage } from './upload'

export async function deleteResearchItem(id: string) {
  const supabase = await createClient()
  await requireAdmin(supabase)

  // Fetch data to get image URL before deletion
  const { data: item } = await supabase
    .from('research')
    .select('image_url')
    .eq('id', id)
    .single()
  
  const { error } = await supabase
    .from('research')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting research item:', error)
    throw error
  }
  refreshContent('research')

  // Delete image from storage if it exists
  if (item?.image_url) {
    await deleteImage(item.image_url)
  }
}
