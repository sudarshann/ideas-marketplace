"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/stores/auth-store";
import { ServiceForm, type ServiceFormData } from "@/components/partner";
import { createService } from "../actions";

export default function NewServicePage() {
  const { t } = useTranslation();
  const { session } = useAuthStore();
  const router = useRouter();

  async function handleSubmit(data: ServiceFormData) {
    await createService(data);
    router.push("/partner/services");
  }

  if (!session?.user?.id) return null;

  return (
    <div className="max-w-2xl">
      <ServiceForm mode="create" onSubmit={handleSubmit} />
    </div>
  );
}
