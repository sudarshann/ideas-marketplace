"use client";

import { useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { CheckCircle2, XCircle, X, ShieldCheck, Clock, FileText, ExternalLink, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { updateVerificationStatus } from "@/app/account/admin/verifications/actions";
import type { VerificationWithProfile } from "@/app/account/admin/verifications/actions";
import type { VerificationStatus } from "@/types";

const statusConfig: Record<
  string,
  { icon: typeof Clock; variant: "secondary" | "default" | "destructive"; labelKey: string }
> = {
  pending: { icon: Clock, variant: "secondary", labelKey: "trust.statusPending" },
  verified: { icon: ShieldCheck, variant: "default", labelKey: "trust.statusVerified" },
  rejected: { icon: XCircle, variant: "destructive", labelKey: "trust.statusRejected" },
};

interface VerificationReviewProps {
  verification: VerificationWithProfile;
  onUpdated: () => void;
}

export function VerificationReview({ verification, onUpdated }: VerificationReviewProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(verification.verifier_notes ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cfg = statusConfig[verification.status] ?? statusConfig.pending;
  const Icon = cfg.icon;
  const profile = verification.profiles;

  const typeLabels: Record<string, string> = {
    identity: t("trust.identity"),
    business: t("trust.business"),
    financial: t("trust.financial"),
  };

  // Document path is stored in verifier_notes for pending items
  const docPath = verification.status === "pending" ? verification.verifier_notes : null;

  async function handleAction(status: VerificationStatus) {
    setLoading(true);
    setError("");
    const result = await updateVerificationStatus(verification.id, status, notes);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
    onUpdated();
  }

  return (
    <>
      <Card className="cursor-pointer transition-colors hover:bg-muted/50" onClick={() => setOpen(true)}>
        <CardContent className="flex items-center gap-4 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
            <User className="size-5 text-muted-foreground" aria-hidden="true" />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {profile?.full_name || t("common.anonymous")}
            </p>
            <p className="text-xs text-muted-foreground">
              {typeLabels[verification.verification_type]} &middot;{" "}
              {new Date(verification.created_at).toLocaleDateString()}
            </p>
          </div>

          <Badge variant={cfg.variant}>
            <Icon className="mr-1 size-3" aria-hidden="true" />
            {t(cfg.labelKey as any)}
          </Badge>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("admin.reviewVerification")}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                <User className="size-5 text-muted-foreground" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium">
                  {profile?.full_name || t("common.anonymous")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("seller.trustScore")}: {profile?.trust_score ?? 0}/100
                </p>
              </div>
            </div>

            <div className="rounded-md border p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{t("trust.verificationType")}</span>
                <span className="text-sm font-medium">{typeLabels[verification.verification_type]}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{t("admin.status")}</span>
                <Badge variant={cfg.variant}>{t(cfg.labelKey as any)}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{t("admin.submittedAt")}</span>
                <span className="text-sm">{new Date(verification.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            {docPath && (
              <a
                href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/verification-docs/${docPath}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-md border p-3 text-sm hover:bg-muted/50 transition-colors"
              >
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                <span className="flex-1 truncate">{t("admin.viewDocument")}</span>
                <ExternalLink className="size-4 text-muted-foreground" aria-hidden="true" />
              </a>
            )}

            <div className="space-y-1.5">
              <Label>{t("admin.notes")}</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t("admin.notesPlaceholder")}
                rows={3}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            {verification.status === "pending" && (
              <div className="flex gap-2">
                <Button
                  onClick={() => handleAction("verified")}
                  disabled={loading}
                  className="flex-1 cursor-pointer gap-2"
                >
                  <ShieldCheck className="mr-1.5 size-4" aria-hidden="true" />
                  {loading ? t("common.loading") : t("admin.approve")}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleAction("rejected")}
                  disabled={loading}
                  className="flex-1 cursor-pointer gap-2"
                >
                  <XCircle className="mr-1.5 size-4" aria-hidden="true" />
                  {loading ? t("common.loading") : t("admin.reject")}
                </Button>
              </div>
            )}

            {verification.status !== "pending" && (
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                className="w-full cursor-pointer gap-2"
              >
                {t("common.back")}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
