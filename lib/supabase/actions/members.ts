'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/admin'
import { recordAdminDelete, recordAdminSave, rowBefore } from '@/lib/supabase/audit'
import { readContent, refreshContent } from '@/lib/supabase/content'
import { bySlug } from '@/lib/supabase/rows'

export async function getMembers() {
  return readContent('members')
}

export async function getMemberBySlug(slug: string) {
  return bySlug(await readContent('members'), slug)
}

export async function upsertMember(member: any) {
  const supabase = await createClient()
  
  await requireAdmin(supabase)

  const { id, ...memberData } = member;
  const payload = id ? { id, ...memberData } : memberData;
  const before = await rowBefore(supabase, 'member', id)

  const { data, error } = await supabase
    .from('members')
    .upsert(payload, { onConflict: 'id' });

  if (error) {
    console.error('Error upserting member:', error)
    throw error
  }
  refreshContent('members')
  await recordAdminSave(supabase, 'member', before, payload)

  return data
}

import { deleteImage } from './upload'

export async function deleteMember(id: string) {
  const supabase = await createClient()
  await requireAdmin(supabase)

  // The image URLs are needed after the deletion, and the audit trail keeps the whole row
  const { data: member } = await supabase
    .from('members')
    .select('*')
    .eq('id', id)
    .single()
  
  const { error } = await supabase
    .from('members')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting member:', error)
    throw error
  }
  refreshContent('members')
  await recordAdminDelete('member', id, member)

  // Delete images from storage if they exist
  if (member) {
    if (member.image_url) await deleteImage(member.image_url)
    if (member.hero_image_url) await deleteImage(member.hero_image_url)
  }
}
