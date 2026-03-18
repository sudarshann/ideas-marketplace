import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";
import { cn } from "@/lib/utils";
import type { Classification } from "@/types";

const classificationStyles: Record<Classification, string> = {
  business: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  entrepreneur:
    "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  startup:
    "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
};

const classificationKeys: Record<Classification, "idea.business" | "idea.entrepreneur" | "idea.startup"> = {
  business: "idea.business",
  entrepreneur: "idea.entrepreneur",
  startup: "idea.startup",
};

interface ClassificationBadgeProps {
  classification: Classification;
  className?: string;
}

export function ClassificationBadge({
  classification,
  className,
}: ClassificationBadgeProps) {
  const { t } = useTranslation();

  return (
    <Badge
      variant="secondary"
      className={cn(
        "border-0 font-semibold",
        classificationStyles[classification],
        className
      )}
    >
      {t(classificationKeys[classification])}
    </Badge>
  );
}
