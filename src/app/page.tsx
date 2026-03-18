"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Lightbulb,
  TrendingUp,
  Shield,
  Users,
  BarChart3,
  Zap,
  ArrowRight,
  CheckCircle2,
  Star,
  Globe,
  Lock,
  Layers,
  Target,
  Briefcase,
  GraduationCap,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

/* ─── Data ─── */

const STATS = [
  { value: "2,500+", label: "Ideas Listed" },
  { value: "₹1.2Cr+", label: "In Transactions" },
  { value: "850+", label: "Verified Sellers" },
  { value: "98%", label: "Satisfaction Rate" },
];

const BENTO_FEATURES = [
  {
    icon: Lightbulb,
    title: "Idea Pipeline",
    description: "Visual pipeline from draft to sale. Track every idea through review, publishing, and purchase — all in one view.",
    span: "md:col-span-2 md:row-span-2",
    size: "large",
  },
  {
    icon: BarChart3,
    title: "Real-time Analytics",
    description: "Views, saves, inquiries — know what sells.",
    span: "md:col-span-1",
    size: "small",
  },
  {
    icon: Shield,
    title: "Trust Verification",
    description: "Multi-level identity, business & financial checks.",
    span: "md:col-span-1",
    size: "small",
  },
  {
    icon: Users,
    title: "Mentorship Network",
    description: "Book sessions with verified mentors. Get guidance to accelerate execution.",
    span: "md:col-span-2",
    size: "medium",
  },
  {
    icon: Zap,
    title: "Instant Payments",
    description: "Razorpay-powered. Buyers get instant access.",
    span: "md:col-span-1",
    size: "small",
  },
  {
    icon: Globe,
    title: "Bilingual",
    description: "Full English & Tamil support across the platform.",
    span: "md:col-span-1",
    size: "small",
  },
];

const PIPELINE_ITEMS = [
  { name: "AI-Powered Food Delivery", status: "Sold", color: "text-accent" },
  { name: "Sustainable Fashion Brand", status: "Published", color: "text-primary" },
  { name: "EdTech for Rural India", status: "In Review", color: "text-chart-4" },
  { name: "FinTech Micro-Lending", status: "Draft", color: "text-muted-foreground" },
];

const INTEGRATIONS = [
  "Razorpay", "Supabase", "Google Auth", "Recharts", "pgvector", "Deno Edge",
];

const TESTIMONIALS = [
  {
    name: "Priya K.",
    role: "Entrepreneur, Chennai",
    quote: "Listed my first idea and sold it within a week. The trust verification gave buyers real confidence.",
    rating: 5,
  },
  {
    name: "Rajesh M.",
    role: "Startup Founder, Bangalore",
    quote: "Analytics showed me exactly which ideas resonate. My sales doubled after optimizing my listings.",
    rating: 5,
  },
  {
    name: "Anitha S.",
    role: "Business Mentor, Coimbatore",
    quote: "The mentorship booking system is seamless. I can focus on helping people instead of managing schedules.",
    rating: 5,
  },
];

const TIERS = [
  {
    name: "Student",
    icon: GraduationCap,
    desc: "Explore and learn",
    features: ["Browse all ideas", "Community access", "Basic search", "Save favorites"],
  },
  {
    name: "Builder",
    icon: Briefcase,
    desc: "Buy, sell, and grow",
    features: ["Everything in Student", "List & sell ideas", "Analytics dashboard", "Mentorship booking", "Execution tracking"],
    highlighted: true,
  },
  {
    name: "Enterprise",
    icon: Layers,
    desc: "Scale your organization",
    features: ["Everything in Builder", "Bulk CSV upload", "API access", "Priority support", "Advanced analytics", "Dedicated account"],
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden py-32 lg:py-40">
        {/* Subtle grid pattern */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,oklch(0.52_0.21_270/0.03)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.52_0.21_270/0.03)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,oklch(0.52_0.21_270/0.06),transparent_50%)]" />

        <div className="relative mx-auto max-w-7xl px-4">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-primary/20 bg-primary/5 px-5 py-2 text-base font-medium text-primary">
              <Sparkles className="size-4" />
              India&apos;s #1 Business Ideas Marketplace
            </div>

            <h1 className="text-6xl font-bold leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl">
              Where bold ideas
              <br />
              <span className="text-primary">become business</span>
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-xl leading-relaxed text-muted-foreground sm:text-2xl">
              The trusted platform where entrepreneurs list, discover, and purchase
              validated business ideas. From concept to execution — powered by
              verification, analytics, and mentorship.
            </p>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-5">
              <Link href="/register">
                <Button size="lg" className="cursor-pointer gap-3 rounded-xl px-12 text-lg font-semibold h-14">
                  Start Free Trial
                  <ArrowRight className="size-5" />
                </Button>
              </Link>
              <Link href="/marketplace">
                <Button variant="outline" size="lg" className="cursor-pointer gap-2.5 rounded-xl px-10 text-lg h-14">
                  Browse Marketplace
                  <ArrowUpRight className="size-5" />
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex items-center justify-center gap-8 text-base text-muted-foreground">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="size-5 text-accent" />
                No credit card required
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="size-5 text-accent" />
                14-day free trial
              </span>
              <span className="hidden items-center gap-1.5 sm:flex">
                <CheckCircle2 className="size-5 text-accent" />
                Cancel anytime
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="border-y">
        <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <div key={stat.label} className={`px-8 py-14 text-center ${i < 3 ? "border-r" : ""}`}>
              <p className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">{stat.value}</p>
              <p className="mt-2 text-base text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ BENTO FEATURES ═══ */}
      <section className="py-32 lg:py-40">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-20">
            <p className="mb-4 text-base font-semibold uppercase tracking-[0.2em] text-primary">Platform</p>
            <h2 className="max-w-xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Everything you need to trade ideas
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-4 md:auto-rows-[200px]">
            {BENTO_FEATURES.map((f) => (
              <div
                key={f.title}
                className={`group cursor-pointer rounded-2xl border bg-card p-6 transition-all duration-200 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5 ${f.span}`}
              >
                <div className="flex h-full flex-col">
                  <div className="mb-4 inline-flex size-12 items-center justify-center rounded-xl bg-primary/10">
                    <f.icon className="size-6 text-primary" />
                  </div>
                  <h3 className={`font-bold tracking-tight ${f.size === "large" ? "text-2xl" : "text-lg"}`}>
                    {f.title}
                  </h3>
                  <p className={`mt-3 leading-relaxed text-muted-foreground ${f.size === "large" ? "text-base max-w-sm" : "text-sm"}`}>
                    {f.description}
                  </p>
                  {f.size === "large" && (
                    <div className="mt-auto pt-4">
                      <span className="inline-flex items-center gap-1.5 text-base font-medium text-primary">
                        Learn more <ArrowRight className="size-4" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PIPELINE PREVIEW ═══ */}
      <section className="border-y bg-card py-32 lg:py-40">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            <div>
              <p className="mb-4 text-base font-semibold uppercase tracking-[0.2em] text-primary">Pipeline</p>
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                From concept to revenue, visualized
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
                Every idea moves through a clear pipeline. You always know what&apos;s
                in draft, under review, live on the marketplace, or already sold.
              </p>
              <ul className="mt-8 space-y-3">
                {[
                  "Drag-and-drop pipeline management",
                  "Automated review status transitions",
                  "Real-time buyer inquiry alerts",
                  "Revenue forecasting per idea",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-base font-medium">
                    <CheckCircle2 className="size-6 shrink-0 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="mt-10 inline-block">
                <Button size="lg" className="cursor-pointer gap-2.5 rounded-xl px-10 h-14 text-lg font-semibold">
                  Try Pipeline View
                  <ArrowRight className="size-5" />
                </Button>
              </Link>
            </div>

            {/* Pipeline card */}
            <div className="relative">
              <div className="rounded-2xl border bg-background p-6 shadow-xl shadow-primary/5">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="size-4 text-primary" />
                    <span className="text-base font-semibold">Pipeline Overview</span>
                  </div>
                  <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">Live</span>
                </div>

                {/* Mini bar chart */}
                <div className="mb-5 grid grid-cols-4 gap-2">
                  {[
                    { label: "Draft", count: 12, h: "h-16", color: "bg-foreground/10" },
                    { label: "Review", count: 8, h: "h-12", color: "bg-chart-4/30" },
                    { label: "Published", count: 24, h: "h-24", color: "bg-primary/20" },
                    { label: "Sold", count: 18, h: "h-20", color: "bg-accent/20" },
                  ].map((s) => (
                    <div key={s.label} className="flex flex-col items-center gap-1.5">
                      <div className={`w-full rounded-lg ${s.color} ${s.h} flex items-end justify-center pb-2`}>
                        <span className="text-xl font-bold">{s.count}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{s.label}</span>
                    </div>
                  ))}
                </div>

                {/* Idea list */}
                <div className="space-y-2">
                  {PIPELINE_ITEMS.map((idea) => (
                    <div key={idea.name} className="flex items-center justify-between rounded-xl border px-5 py-3 text-base">
                      <span className="font-medium">{idea.name}</span>
                      <span className={`text-sm font-semibold ${idea.color}`}>{idea.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating badge */}
              <div className="absolute -right-3 -top-3 rounded-xl border bg-card px-5 py-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="size-4 text-accent" />
                  <span className="text-base font-bold text-accent">+34%</span>
                  <span className="text-sm text-muted-foreground">this month</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ INTEGRATIONS ═══ */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4">
          <p className="mb-10 text-center text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Powered by industry-leading technology
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {INTEGRATIONS.map((name) => (
              <span key={name} className="rounded-full border px-6 py-2.5 text-base font-medium text-foreground/70 transition-colors duration-200 hover:border-primary/20 hover:text-foreground">
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══ */}
      <section className="border-y bg-card py-32 lg:py-40">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-20">
            <p className="mb-4 text-base font-semibold uppercase tracking-[0.2em] text-primary">Success Stories</p>
            <h2 className="max-w-lg text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Trusted by entrepreneurs across India
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="flex flex-col rounded-2xl border bg-background p-6">
                <div className="mb-5 flex gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="size-5 fill-chart-4 text-chart-4" />
                  ))}
                </div>
                <p className="flex-1 text-base leading-relaxed text-muted-foreground">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-6 border-t pt-5">
                  <p className="text-base font-semibold">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section className="py-32 lg:py-40">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-20 text-center">
            <p className="mb-4 text-base font-semibold uppercase tracking-[0.2em] text-primary">Pricing</p>
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Choose your path
            </h2>
            <p className="mx-auto mt-5 max-w-md text-lg text-muted-foreground">
              Start free. Scale when you&apos;re ready. No hidden fees.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`relative flex flex-col rounded-2xl border p-8 transition-all duration-200 ${
                  tier.highlighted
                    ? "border-primary bg-card shadow-xl shadow-primary/10 ring-1 ring-primary/20"
                    : "bg-card hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5"
                }`}
              >
                {tier.highlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-primary px-5 py-1.5 text-sm font-semibold text-primary-foreground">
                    Most Popular
                  </div>
                )}
                <div className="mb-4 inline-flex size-10 items-center justify-center rounded-xl bg-primary/10">
                  <tier.icon className="size-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold">{tier.name}</h3>
                <p className="mt-2 text-base text-muted-foreground">{tier.desc}</p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-base">
                      <CheckCircle2 className="size-4 shrink-0 text-accent" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className="mt-8 block">
                  <Button
                    className="w-full cursor-pointer rounded-xl h-13 text-base font-semibold"
                    variant={tier.highlighted ? "default" : "outline"}
                  >
                    Get Started
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TRUST BAR ═══ */}
      <section className="border-y bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-3">
          {[
            { icon: Lock, title: "Secure Payments", desc: "Razorpay-powered transactions" },
            { icon: Shield, title: "Verified Sellers", desc: "Multi-level trust verification" },
            { icon: Globe, title: "Bilingual Support", desc: "English & Tamil interface" },
          ].map((item, i) => (
            <div key={item.title} className={`flex items-center gap-5 px-10 py-8 ${i < 2 ? "md:border-r" : ""}`}>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <item.icon className="size-6 text-primary" />
              </div>
              <div>
                <p className="text-base font-semibold">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section className="relative overflow-hidden py-32 lg:py-40">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,oklch(0.52_0.21_270/0.06),transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Your next big idea is waiting.
            <br />
            <span className="text-primary">Make it happen.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-lg text-muted-foreground sm:text-xl">
            Join thousands of entrepreneurs already buying, selling, and executing
            business ideas on the platform built for bold thinkers.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="cursor-pointer gap-3 rounded-xl px-12 text-lg font-semibold h-14">
                Start Your Free Trial
                <ArrowRight className="size-5" />
              </Button>
            </Link>
            <Link href="/marketplace">
              <Button variant="outline" size="lg" className="cursor-pointer rounded-xl px-10 text-lg h-14">
                Explore Marketplace
              </Button>
            </Link>
          </div>
          <p className="mt-6 text-base text-muted-foreground">
            Free 14-day trial · No credit card · Cancel anytime
          </p>
        </div>
      </section>
    </div>
  );
}