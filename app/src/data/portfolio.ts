export type MusicProjectId = 'deus' | 'croaking' | 'unused'

export type Track = {
  id: string
  title: string
  project: MusicProjectId
  src: string
  length: string
  tone: 'moss' | 'mist' | 'ember'
  cover?: string
}

export type VideoWork = {
  id: 'inscryption' | 'deus' | 'pillow'
  title: string
  src: string
  poster: string
  length: string
}

const deusCover = './media/images/deus-mantle.webp'
const croakingCover = './media/images/croaking-hill.webp'
const unusedCover = './media/images/unused-music.webp'

export const deusTracks: Track[] = [
  { id: 'clouds-passing-by', title: 'Clouds passing by', project: 'deus', src: './media/audio/clouds-passing-by.mp3', length: '2:20', tone: 'mist', cover: deusCover },
  { id: 'bloom', title: 'Bloom', project: 'deus', src: './media/audio/bloom.mp3', length: '3:10', tone: 'moss', cover: deusCover },
  { id: 'frozen-flowers', title: 'Frozen flowers', project: 'deus', src: './media/audio/frozen-flowers.mp3', length: '3:28', tone: 'mist', cover: deusCover },
  { id: 'lost', title: 'Lost', project: 'deus', src: './media/audio/lost.mp3', length: '4:17', tone: 'ember', cover: deusCover },
  { id: 'sands', title: 'Sands', project: 'deus', src: './media/audio/sands.mp3', length: '3:39', tone: 'moss', cover: deusCover },
]

export const croakingTracks: Track[] = [
  { id: 'croaking-main-hall', title: 'Main hall', project: 'croaking', src: './media/audio/croaking-main-hall.mp3', length: '2:00', tone: 'mist', cover: croakingCover },
  { id: 'croaking-sister-theme', title: 'Sister theme', project: 'croaking', src: './media/audio/croaking-sister-theme.mp3', length: '0:50', tone: 'mist', cover: croakingCover },
  { id: 'croaking-father-theme', title: 'Father theme', project: 'croaking', src: './media/audio/croaking-father-theme.mp3', length: '3:00', tone: 'mist', cover: croakingCover },
  { id: 'croaking-ending', title: 'Ending', project: 'croaking', src: './media/audio/croaking-ending.mp3', length: '2:53', tone: 'mist', cover: croakingCover },
]

export const unusedTracks: Track[] = [
  { id: 'unused-track-1', title: 'Track 1 · WIP', project: 'unused', src: './media/audio/totem-track-1.mp3', length: '0:49', tone: 'moss', cover: unusedCover },
  { id: 'unused-track-2', title: 'Track 2 · WIP', project: 'unused', src: './media/audio/totem-track-2.mp3', length: '1:14', tone: 'moss', cover: unusedCover },
]

export const videoWorks: VideoWork[] = [
  { id: 'inscryption', title: 'Inscryption', src: './media/video/inscryption.mp4', poster: './media/images/inscryption.webp', length: '1:13' },
  { id: 'deus', title: 'Deus Mantle', src: './media/video/deus.mp4', poster: './media/images/deus.webp', length: '1:22' },
  { id: 'pillow', title: '3D Pillow 2D Blanket', src: './media/video/pillow.mp4', poster: './media/images/pillow.webp', length: '1:20' },
]
