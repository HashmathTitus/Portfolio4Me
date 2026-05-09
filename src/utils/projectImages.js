const modules = import.meta.glob('../assets/**/*.{png,jpg,jpeg,webp,gif,svg}', {
  eager: true,
  import: 'default'
})

export function resolveProjectImage(filename) {
  if (!filename) return ''
  const key = `../assets/${filename}`
  const url = modules[key]
  if (import.meta.env.DEV && !url) {
    console.warn(`[portfolio] Missing image in src/assets/: ${filename}`)
  }
  return url || ''
}

export const resolveAssetImage = resolveProjectImage
