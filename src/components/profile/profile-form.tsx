"use client";

import { useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AvatarUpload } from "./avatar-upload";
import type { Language } from "@/types";

export interface ProfileFormData {
  full_name: string;
  bio: string;
  avatar_url: string | null;
  phone: string;
  location: string;
  preferred_language: Language;
}

interface ProfileFormProps {
  userId: string;
  initialData: ProfileFormData;
  onSubmit: (data: ProfileFormData) => Promise<void>;
}

export function ProfileForm({ userId, initialData, onSubmit }: ProfileFormProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [fullName, setFullName] = useState(initialData.full_name);
  const [bio, setBio] = useState(initialData.bio);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialData.avatar_url);
  const [phone, setPhone] = useState(initialData.phone ?? "");
  const [location, setLocation] = useState(initialData.location ?? "");
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(
    initialData.preferred_language
  );


  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.full_name = t("profile.nameRequired");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit({
        full_name: fullName.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl,
        phone: phone.trim(),
        location: location.trim(),
        preferred_language: preferredLanguage,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-lg">
      <h2 className="text-lg font-semibold">{t("profile.editTitle")}</h2>

      <AvatarUpload
        userId={userId}
        currentUrl={avatarUrl}
        displayName={fullName}
        onChange={setAvatarUrl}
      />

      <FieldGroup label={t("profile.displayName")} error={errors.full_name}>
        <Input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder={t("profile.displayName")}
        />
      </FieldGroup>

      <FieldGroup label={t("profile.bio")}>
        <Textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder={t("profile.bio")}
          rows={3}
        />
      </FieldGroup>

      <FieldGroup label={t("profile.phone")}>
        <Input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 ..."
        />
      </FieldGroup>

      <FieldGroup label={t("profile.location")}>
        <Input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder={t("profile.location")}
        />
      </FieldGroup>

      <FieldGroup label={t("profile.preferredLanguage")}>
        <Select
          value={preferredLanguage}
          onValueChange={(v) => setPreferredLanguage(v as Language)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">{t("common.english")}</SelectItem>
            <SelectItem value="ta">{t("common.tamil")}</SelectItem>
          </SelectContent>
        </Select>
      </FieldGroup>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? t("profile.saving") : t("common.save")}
        </Button>
      </div>
    </form>
  );
}

function FieldGroup({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
