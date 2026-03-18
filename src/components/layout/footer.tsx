"use client";

import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";
import { Lightbulb } from "lucide-react";
import type { TranslationKey } from "@/lib/i18n/translations";

interface FooterLink {
  href: string;
  label?: string;
  labelKey?: TranslationKey;
}

const PRODUCT_LINKS: FooterLink[] = [
  { href: "/marketplace", labelKey: "nav.marketplace" },
  { href: "/mentors", labelKey: "nav.mentorship" },
  { href: "/community", labelKey: "nav.community" },
  { href: "/services", label: "Partner Services" },
];

const COMPANY_LINKS: FooterLink[] = [
  { href: "#", label: "About" },
  { href: "#", label: "Careers" },
  { href: "#", label: "Blog" },
  { href: "#", label: "Contact" },
];

const RESOURCE_LINKS: FooterLink[] = [
  { href: "#", label: "Documentation" },
  { href: "#", label: "API Reference" },
  { href: "#", label: "Help Center" },
  { href: "#", label: "Status" },
];

export function Footer() {
  const { t } = useTranslation();

  function renderLink(link: FooterLink) {
    return link.labelKey ? t(link.labelKey) : link.label;
  }

  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-7xl px-4 py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
                <Lightbulb className="size-4 text-primary-foreground" />
              </div>
              <span className="text-base font-bold tracking-tight">Ideas Marketplace</span>
            </Link>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              India&apos;s trusted platform for buying, selling, and executing business ideas.
            </p>
          </div>

          {[
            { title: "Product", links: PRODUCT_LINKS },
            { title: "Company", links: COMPANY_LINKS },
            { title: "Resources", links: RESOURCE_LINKS },
          ].map((section) => (
            <div key={section.title}>
              <h4 className="mb-5 text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground">{section.title}</h4>
              <ul className="space-y-2.5">
                {section.links.map((link, i) => (
                  <li key={i}>
                    <Link href={link.href} className="text-base text-foreground/70 transition-colors duration-200 hover:text-foreground cursor-pointer">
                      {renderLink(link)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 sm:flex-row">
          <p className="text-base text-muted-foreground">&copy; {new Date().getFullYear()} Ideas Marketplace. All rights reserved.</p>
          <div className="flex gap-6">
            {["Privacy", "Terms", "Security"].map((label) => (
              <Link key={label} href="#" className="text-base text-muted-foreground transition-colors duration-200 hover:text-foreground cursor-pointer">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
