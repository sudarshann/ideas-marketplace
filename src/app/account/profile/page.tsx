"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Pencil, Save, X } from "lucide-react";

export default function ProfilePage() {
  const { t } = useTranslation();
  const profile = useAuthStore((s) => s.profile);
  const setProfile = useAuthStore((s) => s.setProfile);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    bio: "",
    phone: "",
    location: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name ?? "",
        bio: profile.bio ?? "",
        phone: profile.phone ?? "",
        location: profile.location ?? "",
      });
    }
  }, [profile]);

  async function handleSave() {
    if (!form.full_name.trim()) {
      setError(t("profile.nameRequired"));
      return;
    }
    setSaving(true);
    setError("");

    const supabase = createClient();

    const { data, error: err } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name.trim(),
        bio: form.bio.trim(),
        phone: form.phone.trim() || null,
        location: form.location.trim(),
      })
      .eq("id", profile!.id)
      .select()
      .single();

    setSaving(false);

    if (err || !data) {
      setError(t("profile.error"));
      return;
    }

    setProfile(data);
    setEditing(false);
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }

  const memberSince = new Date(profile.created_at).toLocaleDateString();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">
          {t("profile.pageTitle")}
        </h1>
        {!editing && (
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer gap-2"
            onClick={() => setEditing(true)}
          >
            <Pencil className="size-4" />

            {t("profile.editProfile")}
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? t("profile.editTitle") : profile.full_name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {editing ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="full_name">{t("profile.displayName")}</Label>
                <Input
                  id="full_name"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">{t("profile.bio")}</Label>
                <Input
                  id="bio"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t("profile.phone")}</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">{t("profile.location")}</Label>
                <Input
                  id="location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-3">
                <Button onClick={handleSave} disabled={saving} className="cursor-pointer gap-2">
                  {saving && <Loader2 className="mr-2 size-4 animate-spin" />}
                  {saving ? t("profile.saving") : <><Save className="size-5" />Save</>}
                </Button>
                <Button variant="outline" className="cursor-pointer gap-2" onClick={() => setEditing(false)}>
                  <X className="size-5" />Cancel
                </Button>
              </div>
            </>

          ) : (
            <dl className="grid gap-4 text-base">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("profile.role")}</dt>
                <dd className="capitalize">{profile.role}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("profile.bio")}</dt>
                <dd>{profile.bio || "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("profile.phone")}</dt>
                <dd>{profile.phone || "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("profile.location")}</dt>
                <dd>{profile.location || "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("profile.memberSince")}</dt>
                <dd>{memberSince}</dd>
              </div>
            </dl>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
