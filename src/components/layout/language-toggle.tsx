"use client";

import { useUIStore } from "@/stores/ui-store";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";

export function LanguageToggle() {
  const { language } = useTranslation();
  const setLanguage = useUIStore((s) => s.setLanguage);

  const toggle = () => {
    setLanguage(language === "en" ? "ta" : "en");
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      aria-label={language === "en" ? "Switch to Tamil" : "Switch to English"}
      className="gap-1.5"
    >
      <Languages className="size-4" />
      <span className="text-sm font-medium">
        {language === "en" ? "தமிழ்" : "EN"}
      </span>
    </Button>
  );
}
