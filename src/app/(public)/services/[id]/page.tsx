import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/partner/booking-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Scale, TrendingUp, Megaphone, Cpu } from "lucide-react";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

const TYPE_CONFIG = {
  legal: { icon: Scale, label: "Legal", color: "bg-blue-100 text-blue-700" },
  financial: { icon: TrendingUp, label: "Financial", color: "bg-green-100 text-green-700" },
  marketing: { icon: Megaphone, label: "Marketing", color: "bg-orange-100 text-orange-700" },
  technical: { icon: Cpu, label: "Technical", color: "bg-purple-100 text-purple-700" },
} as const;

type ServiceType = keyof typeof TYPE_CONFIG;

export default async function ServiceDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: service } = await supabase
    .from("partner_services")
    .select(
      "id, partner_id, service_type, title, description, price, active, created_at, partner:profiles!partner_services_partner_id_fkey(id, display_name, avatar_url, bio, location, trust_score)"
    )
    .eq("id", id)
    .eq("active", true)
    .single();

  if (!service) notFound();

  const partner = (
    Array.isArray(service.partner) ? service.partner[0] : service.partner
  ) as {
    id: string;
    display_name: string;
    avatar_url: string | null;
    bio: string | null;
    location: string | null;
    trust_score: number | null;
  } | null;

  const config = TYPE_CONFIG[service.service_type as ServiceType];
  const Icon = config?.icon ?? Cpu;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Link
        href="/services"
        className="text-sm text-muted-foreground hover:underline mb-4 inline-block"
      >
        ← Back to Services
      </Link>

      <div className="grid gap-8 md:grid-cols-[1fr_320px]">
        {/* Left column: service info + partner */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                {config && (
                  <Badge className={`${config.color} border-0 gap-1`}>
                    <Icon className="size-3.5" aria-hidden="true" />
                    {config.label}
                  </Badge>
                )}
              </div>
              <CardTitle className="text-2xl">{service.title}</CardTitle>
              <p className="text-2xl font-bold mt-2">
                ₹{service.price.toLocaleString("en-IN")}
              </p>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-muted-foreground">
                {service.description}
              </p>
            </CardContent>
          </Card>

          {partner && (
            <Card>
              <CardHeader>
                <CardTitle>About the Partner</CardTitle>
              </CardHeader>
              <CardContent className="flex items-start gap-4">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={partner.avatar_url || undefined} />
                  <AvatarFallback>
                    {partner.display_name?.[0] || "P"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-semibold">{partner.display_name}</p>
                  {partner.location && (
                    <p className="text-sm text-muted-foreground">
                      {partner.location}
                    </p>
                  )}
                  {partner.bio && (
                    <p className="text-sm mt-2">{partner.bio}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column: booking form */}
        <div>
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Book this Service</CardTitle>
            </CardHeader>
            <CardContent>
              <BookingForm
                serviceId={service.id}
                serviceTitle={service.title}
                price={service.price}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
