"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";
import { BadgeCheck } from "lucide-react";

export interface MentorCardData {
  id: string;
  profile_id: string;
  expertise: string[];
  hourly_rate: number;
  verified: boolean;
  bio_extended: string;
  profile: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    bio: string;
  };
}

interface MentorCardProps {
  mentor: MentorCardData;
}

function formatRate(rate: number): string {
  return `₹${rate.toLocaleString("en-IN")}`;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function MentorCard({ mentor }: MentorCardProps) {
  const { t } = useTranslation();
  const { profile } = mentor;

  return (
    <Card className="h-full flex flex-col transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-center gap-3 pb-2">
        <Avatar size="lg">
          {profile.avatar_url && (
            <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
          )}
          <AvatarFallback>{getInitials(profile.full_name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-semibold">{profile.full_name}</span>
            {mentor.verified && (
              <BadgeCheck className="size-4 shrink-0 text-blue-500" aria-label={t("mentorship.verified")} />
            )}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-1">
            {profile.bio || mentor.bio_extended}
          </p>
        </div>
      </CardHeader>

      <CardContent className="flex-1 pb-2">
        {mentor.expertise.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {mentor.expertise.slice(0, 5).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {mentor.expertise.length > 5 && (
              <Badge variant="outline" className="text-xs">
                +{mentor.expertise.length - 5}
              </Badge>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between pt-2">
        <span className="text-base font-bold">
          {formatRate(mentor.hourly_rate)}
          <span className="text-sm font-normal text-muted-foreground">
            {t("mentorship.perHour")}
          </span>
        </span>
        <Link href={`/mentors/${mentor.profile_id}`} className="inline-flex items-center justify-center rounded-md border px-3 py-1 text-sm font-medium hover:bg-muted">

            {t("mentorship.viewProfile")}

</Link>
      </CardFooter>
    </Card>
  );
}
