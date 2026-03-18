"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { createClient } from "@/lib/supabase/client";
import { MentorProfileForm, type MentorProfileFormData } from "@/components/mentorship";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { MentorProfile } from "@/types";

const EMPTY_FORM: MentorProfileFormData = {
  expertise: [],
  hourly_rate: 0,
  availability: {},
  bio_extended: "",
};

export default function MentorProfilePage() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { t } = useTranslation();
  const [mentorProfile, setMentorProfile] = useState<MentorProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const supabase = createClient();
    supabase
      .from("mentor_profiles")
      .select("*")
      .eq("profile_id", profile.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setMentorProfile(data as MentorProfile);
        setLoading(false);
      });
  }, [profile]);


  if (!profile) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  if (loading) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  const initialData: MentorProfileFormData = mentorProfile
    ? {
        expertise: mentorProfile.expertise,
        hourly_rate: mentorProfile.hourly_rate,
        availability: mentorProfile.availability,
        bio_extended: mentorProfile.bio_extended,
      }
    : EMPTY_FORM;

  async function handleSubmit(data: MentorProfileFormData) {
    const supabase = createClient();

    if (mentorProfile) {
      const { error } = await supabase
        .from("mentor_profiles")
        .update({
          expertise: data.expertise,
          hourly_rate: data.hourly_rate,
          availability: data.availability,
          bio_extended: data.bio_extended,
        })
        .eq("id", mentorProfile.id);

      if (error) {
        toast.error(t("mentorship.error"));
        return;
      }
    } else {
      const { error } = await supabase.from("mentor_profiles").insert({
        profile_id: profile!.id,
        expertise: data.expertise,
        hourly_rate: data.hourly_rate,
        availability: data.availability,
        bio_extended: data.bio_extended,
      });

      if (error) {
        toast.error(t("mentorship.error"));
        return;
      }
    }

    toast.success(t("mentorship.saved"));
    router.push("/mentorship/sessions");
  }

  return (
    <div className="max-w-lg space-y-4">
      <Link
        href="/account/mentorship/sessions"
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        <ArrowLeft className="mr-1.5 size-3.5" />
        {t("common.back")}
      </Link>

      <h1 className="text-xl font-semibold">{t("mentorship.profileTitle")}</h1>

      <MentorProfileForm initialData={initialData} onSubmit={handleSubmit} />
    </div>
  );
}
