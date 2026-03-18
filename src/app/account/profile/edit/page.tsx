"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { createClient } from "@/lib/supabase/client";
import { ProfileForm, type ProfileFormData } from "@/components/profile";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function EditProfilePage() {
  const router = useRouter();
  const { profile, setProfile } = useAuthStore();
  const { t } = useTranslation();

  if (!profile) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  const initialData: ProfileFormData = {
    full_name: profile.full_name,
    bio: profile.bio,
    avatar_url: profile.avatar_url,
    phone: profile.phone ?? "",
    location: profile.location ?? "",
    preferred_language: profile.preferred_language,
  };

  async function handleSubmit(data: ProfileFormData) {
    const supabase = createClient();

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: data.full_name,
        bio: data.bio,
        avatar_url: data.avatar_url,
        phone: data.phone || null,
        location: data.location,
        preferred_language: data.preferred_language,
      })
      .eq("id", profile!.id);

    if (error) {
      toast.error(t("profile.error"));
      return;
    }

    setProfile({ ...profile!, ...data });
    toast.success(t("profile.saved"));
    router.push("/account/profile");
  }

  return (
    <div className="max-w-lg space-y-4">
      <Link
        href="/account/profile"
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        <ArrowLeft className="mr-1.5 size-3.5" />
        {t("common.back")}
      </Link>

      <ProfileForm
        userId={profile.id}
        initialData={initialData}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
