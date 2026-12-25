import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ffmpegPath from 'ffmpeg-static'
import ffprobe from 'ffprobe-static'

if (!ffmpegPath) throw new Error('ffmpeg-static is not available on this platform')

const source = fileURLToPath(new URL('../../PORTFOLIO/', import.meta.url))
const output = fileURLToPath(new URL('../public/media/', import.meta.url))
const audioOutput = `${output}/audio`
const videoOutput = `${output}/video`
const imageOutput = `${output}/images`
const imagesOnly = process.argv.includes('--images-only')

for (const directory of [audioOutput, videoOutput, imageOutput]) mkdirSync(directory, { recursive: true })

const audio = [
  ['Music_done/Clouds passing by.wav', 'clouds-passing-by.mp3'],
  ['Music_done/Bloom.wav', 'bloom.mp3'],
  ['Music_done/Frozen flowers.wav', 'frozen-flowers.mp3'],
  ['Music_done/Lost.wav', 'lost.mp3'],
  ['Music_done/Sands.wav', 'sands.mp3'],
  ['croaking_music/OST main hall.wav', 'croaking-main-hall.mp3'],
  ['croaking_music/OST sister theme.wav', 'croaking-sister-theme.mp3'],
  ['croaking_music/OST father theme.wav', 'croaking-father-theme.mp3'],
  ['croaking_music/OST ending.wav', 'croaking-ending.mp3'],
  ['totem_music/Track1WIP.mp3', 'totem-track-1.mp3'],
  ['totem_music/Track2WIP.mp3', 'totem-track-2.mp3'],
]

const videos = [
  ['deus_sound.mp4', 'deus', '3'],
  ['Inscr_sound.mp4', 'inscryption', '25'],
  ['3D pillow 2D blanket - gameplay.mp4', 'pillow', '25'],
]

if (!imagesOnly) {
  for (const [input, name] of audio) {
    console.log(`\nAudio: ${input}`)
    execFileSync(ffmpegPath, [
      '-y', '-i', `${source}/${input}`, '-vn',
      '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100',
      `${audioOutput}/${name}`,
    ], { stdio: 'inherit' })
  }

  for (const [input, name, posterTime] of videos) {
    console.log(`\nVideo: ${input}`)
    execFileSync(ffmpegPath, [
      '-y', '-i', `${source}/${input}`,
      '-map', '0:v:0', '-map', '0:a:0',
      '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-preset', 'veryfast',
      '-crf', '27', '-maxrate', '1400k', '-bufsize', '2800k', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart',
      `${videoOutput}/${name}.mp4`,
    ], { stdio: 'inherit' })

    execFileSync(ffmpegPath, [
      '-y', '-ss', posterTime, '-i', `${source}/${input}`, '-frames:v', '1',
      '-vf', 'scale=1280:-2', '-c:v', 'libwebp', '-quality', '82',
      `${imageOutput}/${name}.webp`,
    ], { stdio: 'inherit' })
  }
}

const images = [
  ['deuss.jpg', 'deus-mantle.webp'],
  ['croaking_music/Visual_reference.png', 'croaking-hill.webp'],
  ['totem_music/Visual_reference.png', 'totem.webp'],
  ['hanna-lazar-tQi7rJNZkEo-unsplash.jpg', 'night-city.webp'],
  ['namroud-gorguis-FZWivbri0Xk-unsplash.jpg', 'unused-music.webp'],
]

for (const [input, name] of images) {
  console.log(`\nImage: ${input}`)
  execFileSync(ffmpegPath, [
    '-y', '-i', `${source}/${input}`, '-frames:v', '1',
    '-vf', 'scale=1600:-2', '-c:v', 'libwebp', '-quality', '84',
    `${imageOutput}/${name}`,
  ], { stdio: 'inherit' })
}

copyFileSync(`${source}/sticker.webp`, `${imageOutput}/ogukanba.webp`)

if (!imagesOnly) {
  console.log('\nMedia summary:')
  for (const [input, name] of [...audio.map(([input, name]) => [input, `audio/${name}`]), ...videos.map(([input, name]) => [input, `video/${name}.mp4`])]) {
    const metadata = execFileSync(ffprobe.path, [
      '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', `${output}/${name}`,
    ], { encoding: 'utf8' })
    const duration = Number(JSON.parse(metadata).format.duration)
    console.log(`${name}: ${duration.toFixed(1)}s (source: ${input})`)
  }
}
