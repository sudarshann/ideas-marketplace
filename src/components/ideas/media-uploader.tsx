"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { X, ImagePlus, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "@/hooks/use-translation";
import { Label } from "@/components/ui/label";

const MAX_IMAGES = 5;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/jpg"];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

interface MediaUploaderProps {
  images: string[];
  onChange: (urls: string[]) => void;
  sellerId: string;
  ideaId?: string;
}

export function MediaUploader({ images, onChange, sellerId, ideaId }: MediaUploaderProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    if (images.length + files.length > MAX_IMAGES) {
      setError(t("ideaForm.maxImages"));
      return;
    }

    setError("");
    setUploading(true);

    const supabase = createClient();
    const folder = `${sellerId}/${ideaId ?? "draft"}`;
    const newUrls: string[] = [];

    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type)) continue;
      if (file.size > MAX_SIZE_BYTES) continue;

      const ext = file.name.split(".").pop();
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;


      const { error: uploadError } = await supabase.storage
        .from("idea-media")
        .upload(path, file);

      if (uploadError) {
        setError(t("ideaForm.uploadError"));
        continue;
      }

      const { data } = supabase.storage.from("idea-media").getPublicUrl(path);
      newUrls.push(data.publicUrl);
    }

    onChange([...images, ...newUrls]);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeImage(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-2">
      <Label>{t("ideaForm.media")}</Label>
      <p className="text-xs text-muted-foreground">{t("ideaForm.mediaHint")}</p>

      <div className="flex flex-wrap gap-3">
        {images.map((url, i) => (
          <div key={url} className="group relative size-24 overflow-hidden rounded-lg border">
            <Image src={url} alt="" fill className="object-cover" sizes="96px" />
            <button
              type="button"
              onClick={() => removeImage(i)}
              className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
              aria-label="Remove image"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground disabled:opacity-50"
          >
            {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
            <span className="text-[10px]">{uploading ? "..." : "Add"}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
