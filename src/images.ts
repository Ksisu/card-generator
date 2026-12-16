// Images are stored in the template as data URLs. Large photos are scaled down so the
// template stays small enough to save in the browser and to download as JSON.
const MAX_SIDE = 1600

export interface LoadedImage {
  src: string
  width: number
  height: number
}

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function imageSize(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth || 1, height: img.naturalHeight || 1 })
    img.onerror = () => reject(new Error('image load failed'))
    img.src = src
  })
}

export async function loadImageFile(file: File): Promise<LoadedImage> {
  const src = await readAsDataUrl(file)
  const size = await imageSize(src)
  const longest = Math.max(size.width, size.height)
  if (file.type === 'image/svg+xml' || longest <= MAX_SIDE) return { src, ...size }

  const scale = MAX_SIDE / longest
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(size.width * scale)
  canvas.height = Math.round(size.height * scale)
  const img = new Image()
  img.src = src
  await img.decode()
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png'
  return { src: canvas.toDataURL(type, 0.92), width: canvas.width, height: canvas.height }
}
