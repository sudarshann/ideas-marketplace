import { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "idea-media";
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/jpg"];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface UploadResult {
  path: string;
  publicUrl: string;
}

/**
 * Build a storage path for idea media.
 * Convention: {sellerId}/{ideaId}/{timestamp}-{random}.{ext}
 */
function buildPath(sellerId: string, ideaId: string, fileName: string): string {
  const ext = fileName.split(".").pop() ?? "bin";
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${sellerId}/${ideaId}/${unique}.${ext}`;
}

/**
 * Validate a file before upload.
 * Returns an error message string or null if valid.
 */
function validateFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return `Invalid file type: ${file.type}. Accepted: PNG, JPEG.`;
  }
  if (file.size > MAX_SIZE_BYTES) {
    return `File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max: 10 MB.`;
  }
  return null;
}

/**
 * Upload a media file to the idea-media bucket.
 *
 * @param supabase - An authenticated Supabase client
 * @param file     - The File to upload
 * @param sellerId - The seller's profile id (used as folder prefix)
 * @param ideaId   - The idea id (or "draft" for unsaved ideas)
 * @returns The storage path and public URL, or throws on error
 */
export async function uploadIdeaMedia(
  supabase: SupabaseClient,
  file: File,
  sellerId: string,
  ideaId: string = "draft"
): Promise<UploadResult> {
  const validationError = validateFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const path = buildPath(sellerId, ideaId, file.name);

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const publicUrl = getIdeaMediaUrl(supabase, path);
  return { path, publicUrl };
}

/**
 * Delete a media file from the idea-media bucket.
 *
 * @param supabase - An authenticated Supabase client
 * @param path     - The storage path to delete
 */
export async function deleteIdeaMedia(
  supabase: SupabaseClient,
  path: string
): Promise<void> {
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }
}

/**
 * Get the public URL for a media file in the idea-media bucket.
 *
 * @param supabase - A Supabase client
 * @param path     - The storage path
 * @returns The public URL string
 */
export function getIdeaMediaUrl(
  supabase: SupabaseClient,
  path: string
): string {
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
