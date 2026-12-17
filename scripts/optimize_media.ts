/**
 * Moves images that rows still link by their Supabase URL to /media/ links, and replaces
 * large ones with web-sized copies (see lib/images/optimize.ts).
 *
 *   npx tsx scripts/optimize_media.ts           dry run: reads only, reports the savings
 *   npx tsx scripts/optimize_media.ts --apply   uploads the copies and updates the database
 *
 * Originals stay in the bucket, and the old value of every changed row is written to
 * .media-migration/ first, so the change can be undone. Images already linked as /media/
 * are skipped, so it is safe to run again.
 */
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import { createHash } from 'crypto'
import * as fs from 'fs'
import * as path from 'path'
import { MEDIA_CACHE_SECONDS, toMediaUrl, writeMediaToDisk } from '../lib/images/media'
import { optimizeImage, replaceExtension } from '../lib/images/optimize'

dotenv.config({ path: '.env.local', quiet: true })

const APPLY = process.argv.includes('--apply')
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
// The dry run only needs what any visitor can read.
const supabaseKey = APPLY
  ? process.env.SUPABASE_SERVICE_ROLE_KEY!
  : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

const TABLES = ['members', 'news', 'research', 'recent_research', 'projects', 'gallery_items']
const MEDIA_PREFIX = `${supabaseUrl}/storage/v1/object/public/media/`
const MEDIA_URL = new RegExp(`${MEDIA_PREFIX.replace(/[.]/g, '\\.')}[^\\s"'<>)\\\\]+`, 'g')
const OUTPUT_DIR = '.media-migration'

async function loadOriginal(mediaPath: string): Promise<Buffer> {
  // Most originals are also in public/, so read them there and save the egress.
  const { data: info } = await supabase.storage.from('media').info(mediaPath)
  const localPath = path.join('public', mediaPath)
  if (info?.size && fs.existsSync(localPath) && fs.statSync(localPath).size === info.size) {
    return fs.readFileSync(localPath)
  }
  const { data, error } = await supabase.storage.from('media').download(mediaPath)
  if (error) throw error
  downloaded++
  return Buffer.from(await data.arrayBuffer())
}

let downloaded = 0

async function main() {
  const rowsByTable: Record<string, any[]> = {}
  const urls = new Set<string>()
  for (const table of TABLES) {
    const { data, error } = await supabase.from(table).select('*')
    if (error) throw new Error(`${table}: ${error.message}`)
    rowsByTable[table] = data
    for (const url of JSON.stringify(data).match(MEDIA_URL) ?? []) urls.add(url)
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true })
  const replacements = new Map<string, string>()
  const uploads: { mediaPath: string; data: Buffer; contentType: string }[] = []
  const report: { path: string; before: number; after: number }[] = []

  for (const url of urls) {
    const mediaPath = decodeURIComponent(url.slice(MEDIA_PREFIX.length))
    let original: Buffer
    try {
      original = await loadOriginal(mediaPath)
    } catch (error) {
      console.warn(`Skipped, cannot read: ${mediaPath}`, (error as Error).message)
      continue
    }
    const optimized = await optimizeImage(original)
    report.push({
      path: mediaPath,
      before: original.length,
      after: optimized?.data.length ?? original.length,
    })
    if (!optimized) {
      replacements.set(url, toMediaUrl(mediaPath))
      await writeMediaToDisk(mediaPath, original)
      continue
    }

    // The content hash gives the copy its own path, so it can be cached for a year.
    const hash = createHash('sha256').update(optimized.data).digest('hex').slice(0, 10)
    const newPath = replaceExtension(mediaPath, optimized.extension).replace(
      /\.webp$/,
      `-${hash}.webp`
    )
    replacements.set(url, toMediaUrl(newPath))
    uploads.push({ mediaPath: newPath, data: optimized.data, contentType: optimized.contentType })
    // Local pages then never have to download it.
    await writeMediaToDisk(newPath, optimized.data)
  }

  const changes: { table: string; id: string; before: any; after: any }[] = []
  for (const table of TABLES) {
    for (const row of rowsByTable[table]) {
      const before: any = {}
      const after: any = {}
      for (const [column, value] of Object.entries(row)) {
        const json = JSON.stringify(value)
        const updated = json?.replace(MEDIA_URL, (url) => replacements.get(url) ?? url)
        if (updated !== json) {
          before[column] = value
          after[column] = JSON.parse(updated)
        }
      }
      if (Object.keys(after).length > 0) changes.push({ table, id: row.id, before, after })
    }
  }

  const mb = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`
  const folders = new Map<string, { files: number; before: number; after: number }>()
  for (const { path: p, before, after } of report) {
    const key = p.split('/')[0]
    const entry = folders.get(key) ?? { files: 0, before: 0, after: 0 }
    entry.files++
    entry.before += before
    entry.after += after
    folders.set(key, entry)
  }
  for (const [folder, { files, before, after }] of folders) {
    console.log(`${folder.padEnd(20)} ${String(files).padStart(4)} files  ${mb(before)} -> ${mb(after)}`)
  }
  const total = (key: 'before' | 'after') => report.reduce((sum, r) => sum + r[key], 0)
  console.log(`Total: ${report.length} files, ${mb(total('before'))} -> ${mb(total('after'))}`)
  console.log(`To upload: ${uploads.length} files. Rows to update: ${changes.length}. Downloaded: ${downloaded}.`)

  const changesPath = path.join(OUTPUT_DIR, `changes-${APPLY ? Date.now() : 'dry-run'}.json`)
  fs.writeFileSync(changesPath, JSON.stringify(changes, null, 2))
  console.log(`URL changes saved to ${changesPath}`)

  if (!APPLY) {
    console.log('Dry run: nothing was uploaded or updated.')
    return
  }

  for (const { mediaPath, data, contentType } of uploads) {
    const { error } = await supabase.storage
      .from('media')
      .upload(mediaPath, data, { upsert: true, contentType, cacheControl: MEDIA_CACHE_SECONDS })
    if (error) throw new Error(`Upload failed for ${mediaPath}: ${error.message}`)
  }
  // Only after every upload has worked, so no row ever points at a missing file.
  for (const { table, id, after } of changes) {
    const { data, error } = await supabase.from(table).update(after).eq('id', id).select('id')
    if (error) throw new Error(`Update failed for ${table} ${id}: ${error.message}`)
    if (data.length !== 1) throw new Error(`Update changed ${data.length} rows for ${table} ${id}`)
  }
  console.log(`Uploaded ${uploads.length} files and updated ${changes.length} rows.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
