/**
 * Generate a unique filename for Vercel Blob storage
 */
export function generateBlobFilename(
  originalFilename: string,
  prefix: string
): string {
  const ext = originalFilename.split(".").pop() || "jpg"
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  return `${prefix}/${timestamp}-${random}.${ext}`
}