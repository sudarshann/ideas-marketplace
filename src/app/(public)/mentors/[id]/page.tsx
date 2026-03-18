import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/mentorship/booking-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function MentorDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: mentor } = await supabase
    .from("mentor_profiles")
    .select("*, profiles(id, full_name, avatar_url, bio, location, trust_score)")
    .eq("profile_id", id)
    .single();

  if (!mentor || !mentor.profiles) notFound();

  const profile = mentor.profiles as {
    id: string; full_name: string; avatar_url: string | null;
    bio: string | null; location: string | null; trust_score: number | null;
  };
  const expertise = (mentor.expertise as string[]) || [];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Link href="/mentors" className="text-sm text-muted-foreground hover:underline mb-4 inline-block">
        ← Back to Mentors
      </Link>

      <div className="grid gap-8 md:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <CardContent className="flex items-start gap-4 pt-6">
              <Avatar className="h-20 w-20">
                <AvatarImage src={profile.avatar_url || undefined} />
                <AvatarFallback>{profile.full_name?.[0] || "M"}</AvatarFallback>
              </Avatar>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">{profile.full_name}</h1>
                  {mentor.verified && <Badge variant="secondary">Verified</Badge>}
                </div>
                {profile.location && <p className="text-sm text-muted-foreground">{profile.location}</p>}
                <p className="text-lg font-semibold mt-1">₹{mentor.hourly_rate}/hr</p>
              </div>
            </CardContent>
          </Card>

          {profile.bio && (
            <Card>
              <CardHeader><CardTitle>About</CardTitle></CardHeader>
              <CardContent><p>{profile.bio}</p></CardContent>
            </Card>
          )}

          {mentor.bio_extended && (
            <Card>
              <CardHeader><CardTitle>Expertise & Background</CardTitle></CardHeader>
              <CardContent><p className="whitespace-pre-wrap">{mentor.bio_extended}</p></CardContent>
            </Card>
          )}

          {expertise.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Skills</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {expertise.map((skill) => (
                  <Badge key={skill} variant="outline">{skill}</Badge>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div>
          <Card className="sticky top-4">
            <CardHeader><CardTitle>Book a Session</CardTitle></CardHeader>
            <CardContent>
              <BookingForm
                mentorProfileId={mentor.id}
                mentorName={profile.full_name}
                hourlyRate={mentor.hourly_rate}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
