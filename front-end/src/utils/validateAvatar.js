export const avatarTypes = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const maxAvatarSize = 2 * 1024 * 1024;

export function validateAvatar(file) {
  if (!file) return "";
  if (!avatarTypes.includes(file.type)) return "Choose a PNG, JPEG, WebP or SVG image.";
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > maxAvatarSize) return "Avatar file size exceeds 2 MB.";
  return "";
}
