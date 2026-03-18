"use client";

import { useState, useRef } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { Upload, FileText, X } from "lucide-react";
import type { VerificationType } from "@/types";

const BUCKET = "verification-docs";
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
];

interface VerificationFormProps {
  profileId: string;
  onSuccess: () => void;
}

export function VerificationForm({ profileId, onSuccess }: VerificationFormProps) {
  const { t } = useTranslation();
  const fileRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<VerificationType | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setError(t("trust.invalidFileType"));
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      setError(t("trust.fileTooLarge"));
      return;
    }
    setError("");
    setFile(selected);
  }

  function removeFile() {
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
  }


  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!type) {
      setError(t("trust.typeRequired"));
      return;
    }
    if (!file) {
      setError(t("trust.fileRequired"));
      return;
    }

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      // Upload document to storage
      const filePath = `${profileId}/${type}/${Date.now()}-${file.name}`;
      const { error: uploadErr } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, { contentType: file.type, upsert: false });

      if (uploadErr) throw new Error(uploadErr.message);

      // Insert verification request
      const { error: insertErr } = await supabase
        .from("trust_verifications")
        .insert({
          profile_id: profileId,
          verification_type: type,
          status: "pending",
          verifier_notes: filePath,
        });

      if (insertErr) throw new Error(insertErr.message);

      onSuccess();
      setType("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err: any) {
      setError(err.message || t("trust.submitError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <h3 className="text-base font-semibold">
            {t("trust.requestVerification")}
          </h3>

          <div className="flex flex-col gap-1.5">
            <Label>{t("trust.verificationType")}</Label>
            <Select
              value={type}
              onValueChange={(v) => setType(v as VerificationType)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("trust.selectType")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="identity">{t("trust.identity")}</SelectItem>
                <SelectItem value="business">{t("trust.business")}</SelectItem>
                <SelectItem value="financial">{t("trust.financial")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t("trust.uploadDocument")}</Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
                className="cursor-pointer"
              >
                <Upload className="mr-1.5 size-3.5" aria-hidden="true" />
                {t("trust.chooseFile")}
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileChange}
                className="hidden"
                aria-label={t("trust.uploadDocument")}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {t("trust.fileHint")}
            </p>

            {file && (
              <div className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                <span className="flex-1 truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={removeFile}
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label={t("trust.removeFile")}
                >
                  <X className="size-4" />
                </button>
              </div>
            )}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            type="submit"
            disabled={loading || !type || !file}
            className="cursor-pointer gap-2"
          >
            <Upload className="size-5" />{loading ? t("common.loading") : t("common.submit")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
