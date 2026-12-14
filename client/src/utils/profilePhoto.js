const defaultPhoto = `${import.meta.env.BASE_URL}dummy_user.png`
// Existing accounts and the profile removal endpoint can return this placeholder.
const legacyDefaultPhoto = 'https://ik.imagekit.io/ufopzzlbh/nop.jpeg'

export function hasCustomProfilePhoto(src) {
  if (typeof src !== 'string') return false
  const url = src.trim()
  return Boolean(url && url !== legacyDefaultPhoto && url !== defaultPhoto)
}

export function profilePhotoSrc(src) {
  return hasCustomProfilePhoto(src) ? src.trim() : defaultPhoto
}
