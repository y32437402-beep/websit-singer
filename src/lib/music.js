import { createClient } from '@supabase/supabase-js'
import { songs as localSongs } from '../data/tracks.js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
const useSupabaseCatalog = import.meta.env.VITE_MUSIC_SOURCE === 'supabase'

// This client is only used when VITE_MUSIC_SOURCE=supabase.
// The independent admin-panel Supabase upload/authentication code is untouched.
export const musicSupabase = url && key ? createClient(url, key) : null

function mapSupabaseSong(row) {
  const audio = row.audio_path
    ? musicSupabase.storage.from('song-audio').getPublicUrl(row.audio_path).data.publicUrl
    : ''
  const cover = row.cover_path
    ? musicSupabase.storage.from('song-covers').getPublicUrl(row.cover_path).data.publicUrl
    : ''

  return {
    ...row,
    audio,
    cover,
    duration: row.duration || '--:--',
    description: row.description || '',
    releaseDate: row.release_date || '',
    lyrics: row.lyrics || '',
    links: [],
    published: Boolean(audio && cover),
  }
}

/** Read the catalog from Supabase when explicitly enabled. */
export async function getSupabaseSongs() {
  if (!musicSupabase) {
    console.warn('Supabase music catalog requested, but public Supabase configuration is missing.')
    return []
  }

  const { data, error } = await musicSupabase
    .from('songs')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Unable to load songs from Supabase:', error.message)
    return []
  }

  return (data || []).map(mapSupabaseSong)
}

/**
 * The public website uses the local Git-tracked catalog by default.
 * To switch back to Supabase later, set VITE_MUSIC_SOURCE=supabase in Render.
 */
export async function getSongs() {
  return useSupabaseCatalog ? getSupabaseSongs() : localSongs
}

function normalizeTrackIdentifier(value) {
  try { value = decodeURIComponent(value) } catch { /* keep original value */ }
  return String(value || '')
    .normalize('NFKC')
    .trim()
    .toLocaleLowerCase('en')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
}

/**
 * Resolve a track by its URL slug. For convenience, also accepts the exact
 * title in the URL (for example /music/Dorost%20shodani), while generated
 * links continue to use the stable `slug` field.
 */
export async function getSongBySlug(identifier) {
  const songs = await getSongs()
  const wanted = normalizeTrackIdentifier(identifier)
  return songs.find(song =>
    normalizeTrackIdentifier(song.slug) === wanted ||
    normalizeTrackIdentifier(song.title) === wanted
  ) || null
}
