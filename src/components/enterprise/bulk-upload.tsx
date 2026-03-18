"use client";

import { useRef, useState } from "react";
import { Upload, Download, FileText, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/hooks/use-translation";

interface RowError {
  row: number;
  errors: string[];
}

interface UploadResult {
  total: number;
  success: number;
  errors: number;
  rowErrors: RowError[];
}

const CSV_TEMPLATE =
  "title,title_ta,description,description_ta,classification,category,price\n" +
  '"My Business Idea","என் வணிக யோசனை","A great idea description","சிறந்த யோசனை விளக்கம்","business","Technology",5000\n';

function downloadTemplate() {
  const blob = new Blob([CSV_TEMPLATE], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ideas-template.csv";
  a.click();
  URL.revokeObjectURL(url);
}


export function BulkUpload() {
  const { t } = useTranslation();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload() {
    if (!file) {
      setError(t("enterprise.bulkUpload.noFile"));
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/enterprise/bulk-upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        return;
      }

      setResult(data);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          {t("enterprise.bulkUpload.title")}
        </CardTitle>
        <CardDescription>
          {t("enterprise.bulkUpload.description")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          variant="outline"
          size="sm"
          onClick={downloadTemplate}
          className="cursor-pointer"
        >
          <Download className="mr-2 h-4 w-4" />
          {t("enterprise.bulkUpload.downloadTemplate")}
        </Button>

        <div className="space-y-2">
          <Label htmlFor="csv-file">
            {t("enterprise.bulkUpload.selectFile")}
          </Label>
          <Input
            id="csv-file"
            ref={fileRef}
            type="file"
            accept=".csv"
            className="cursor-pointer"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setError(null);
              setResult(null);
            }}
          />
        </div>

        <Button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="cursor-pointer"
        >
          <Upload className="mr-2 h-4 w-4" />
          {uploading
            ? t("enterprise.bulkUpload.uploading")
            : t("enterprise.bulkUpload.upload")}
        </Button>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600">
            <XCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-3 rounded-lg border p-4">
            <h4 className="font-medium">
              {t("enterprise.bulkUpload.results")}
            </h4>
            <div className="flex gap-4 text-sm">
              <span className="flex items-center gap-1 text-green-600">
                <CheckCircle className="h-4 w-4" />
                {t("enterprise.bulkUpload.success")}: {result.success}
              </span>
              {result.errors > 0 && (
                <span className="flex items-center gap-1 text-red-600">
                  <XCircle className="h-4 w-4" />
                  {t("enterprise.bulkUpload.errors")}: {result.errors}
                </span>
              )}
            </div>
            {result.rowErrors.length > 0 && (
              <ul className="space-y-1 text-sm text-red-600">
                {result.rowErrors.map((re) => (
                  <li key={re.row}>
                    {t("enterprise.bulkUpload.row")} {re.row}:{" "}
                    {re.errors.join(", ")}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
