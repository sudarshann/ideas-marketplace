"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/stores/auth-store";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AccountForm } from "@/components/enterprise/account-form";
import { SubscriptionTierDisplay } from "@/components/enterprise/subscription-tier";
import {
  getEnterpriseAccount,
  createEnterpriseAccount,
  updateEnterpriseAccount,
  type EnterpriseAccount,
  type EnterpriseFormData,
} from "./actions";

export default function EnterprisePage() {
  const { t } = useTranslation();
  const { session } = useAuthStore();
  const [account, setAccount] = useState<EnterpriseAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;
    getEnterpriseAccount().then((data) => {
      setAccount(data);
      setLoading(false);
    });
  }, [session?.user?.id]);

  async function handleCreate(data: EnterpriseFormData) {
    await createEnterpriseAccount(data);
    const updated = await getEnterpriseAccount();
    setAccount(updated);
  }

  async function handleUpdate(data: EnterpriseFormData) {
    await updateEnterpriseAccount(data);
    const updated = await getEnterpriseAccount();
    setAccount(updated);
    setEditing(false);
  }

  if (loading) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  if (!account) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold">{t("enterprise.pageTitle")}</h1>
        <p className="text-muted-foreground">{t("enterprise.noAccount")}</p>
        <AccountForm onSubmit={handleCreate} mode="create" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t("enterprise.pageTitle")}</h1>

      {editing ? (
        <AccountForm
          initialData={{
            company_name: account.company_name,
            company_size: account.company_size,
            industry: account.industry,
          }}
          onSubmit={handleUpdate}
          mode="edit"
        />
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>{account.company_name}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={account.verified ? "default" : "secondary"}>
                {account.verified
                  ? t("enterprise.verified")
                  : t("enterprise.unverified")}
              </Badge>
              <button
                onClick={() => setEditing(true)}
                className="text-sm text-primary underline-offset-4 hover:underline cursor-pointer"
              >
                {t("common.edit")}
              </button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <InfoRow
              label={t("enterprise.companySize")}
              value={`${account.company_size} ${t("enterprise.employees")}`}
            />
            <InfoRow label={t("enterprise.industry")} value={account.industry} />
            <InfoRow
              label={t("enterprise.memberSince")}
              value={new Date(account.created_at).toLocaleDateString()}
            />
          </CardContent>
        </Card>
      )}

      <SubscriptionTierDisplay currentTier={account.subscription_tier} />
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
