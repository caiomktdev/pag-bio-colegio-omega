import { ALLOWED_IMAGE_TYPES, MAX_FAVICON_BYTES, MAX_IMAGE_BYTES } from "@/lib/defaults";
import { createClient } from "@/lib/supabase/client";

export function validateImage(file: File, kind: "default" | "favicon" = "default") {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Use JPG, PNG, WEBP, SVG ou ICO.");
  }
  const limit = kind === "favicon" ? MAX_FAVICON_BYTES : MAX_IMAGE_BYTES;
  if (file.size > limit) {
    throw new Error(kind === "favicon" ? "Favicon deve ter no máximo 1 MB." : "A imagem deve ter no máximo 5 MB.");
  }
}

export async function uploadMedia(file: File, folder: string, kind: "default" | "favicon" = "default") {
  validateImage(file, kind);
  const supabase = createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error("Não foi possível enviar a imagem.");
  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return data.publicUrl;
}

export async function removeMedia(publicUrl: string | null | undefined) {
  if (!publicUrl || !publicUrl.includes("/storage/v1/object/public/media/")) return;
  const path = publicUrl.split("/storage/v1/object/public/media/")[1];
  if (!path) return;
  const supabase = createClient();
  await supabase.storage.from("media").remove([path]);
}
