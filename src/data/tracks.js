
/**
 * Local music catalog for Yazdan Music.
 */

export const songs = [
  {
    slug: 'dorost-shodani',
    title: 'Dorost shodani',
    audio: '/audio/Dorost Shodani.mp3',
    cover: '/covers/dorost_shodani_cover.jpg',
    releaseDate: '',
    duration: '--:--',
    description: '',
    lyrics: '',
    links: [],
    published: true,
  },

{
  slug: 'shart-mibandam',
  title: 'Shart Mibandam',
  audio: '/audio/Shart. .Master.mp3',
  cover: '/covers/file_00000000894881f4a18b3052defa3c78.jpg',
  releaseDate: '',
  duration: '--:--',
  description: '',
  lyrics: '',
  links: [],
  published: true,
},
]

/** Returns the public URL for an audio file. */
export function getAudioUrl(filename) {
  return filename ? `/audio/${filename.replace(/^\/+/, '')}` : ''
}

/** Returns the public URL for a cover file. */
export function getCoverUrl(filename) {
  return filename ? `/covers/${filename.replace(/^\/+/, '')}` : ''
}
