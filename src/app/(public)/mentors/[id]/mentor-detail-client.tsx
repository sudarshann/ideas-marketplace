"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/hooks/use-translation";
import { BookingForm } from "@/components/mentorship/booking-form";
import { BadgeCheck, MapPin } from "lucide-react";
import { toast } from "sonner";

interface MentorData {
  id: string;
  profileId: string;
  expertise: string[];
  hourlyRate: number;
  availability: Record<string, { start: string; end: string }>;
  bioExtended: string;
  verified: boolean;
  profile: {
    fullName: string;
    avatarUrl: string | null;
    bio: string;
    location: string;
    trustScore: number;
  };
}

const DAY_KEYS = [
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
] as const;


function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function MentorDetailClient({ mentor }: { mentor: MentorData }) {
  const { t } = useTranslation();
  const { profile } = mentor;
  const [booked, setBooked] = useState(false);

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_320px]">
      {/* Left: Mentor info */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            {profile.avatarUrl && (
              <AvatarImage src={profile.avatarUrl} alt={profile.fullName} />
            )}
            <AvatarFallback className="text-lg">
              {getInitials(profile.fullName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{profile.fullName}</h1>
              {mentor.verified && (
                <BadgeCheck className="size-5 text-blue-500" aria-label={t("mentorship.verified")} />
              )}
            </div>
            {profile.location && (
              <p className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-3.5" /> {profile.location}
              </p>
            )}
          </div>
        </div>

        {profile.bio && <p className="text-muted-foreground">{profile.bio}</p>}

        {mentor.bioExtended && (
          <div>
            <h2 className="mb-2 font-semibold">{t("mentorship.bioExtended")}</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed">
              {mentor.bioExtended}
            </p>
          </div>
        )}

        <Separator />

        {/* Expertise */}
        <div>
          <h2 className="mb-2 font-semibold">{t("mentorship.expertise")}</h2>
          <div className="flex flex-wrap gap-2">
            {mentor.expertise.map((tag) => (
              <Badge key={tag} variant="secondary">{tag}</Badge>
            ))}
          </div>
        </div>

        {/* Availability */}
        {Object.keys(mentor.availability).length > 0 && (
          <div>
            <h2 className="mb-2 font-semibold">{t("mentorship.availability")}</h2>
            <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
              {DAY_KEYS.filter((d) => mentor.availability[d]).map((day) => (
                <div key={day} className="rounded-md border px-3 py-2">
                  <span className="font-medium capitalize">
                    {t(`mentorship.${day}` as any)}
                  </span>
                  <p className="text-muted-foreground">
                    {mentor.availability[day].start} – {mentor.availability[day].end}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-lg font-bold">
          ₹{mentor.hourlyRate.toLocaleString("en-IN")}
          <span className="text-sm font-normal text-muted-foreground">
            {t("mentorship.perHour")}
          </span>
        </div>
      </div>

      {/* Right: Booking form */}
      <Card className="h-fit sticky top-24">
        <CardHeader className="pb-2" />
        <CardContent>
          {booked ? (
            <div className="py-8 text-center">
              <p className="text-lg font-semibold text-green-600">
                {t("mentorship.bookingSuccess")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("mentorship.bookingSuccessDesc")}
              </p>
            </div>
          ) : (
            <BookingForm
              mentorProfileId={mentor.id}
              mentorName={profile.fullName}
              hourlyRate={mentor.hourlyRate}
              onSuccess={() => setBooked(true)}
              onError={(msg) => toast.error(msg)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
