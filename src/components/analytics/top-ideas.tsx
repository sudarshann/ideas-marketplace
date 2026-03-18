"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";

export interface TopIdea {
  id: string;
  title: string;
  title_ta?: string;
  views: number;
  saves: number;
  inquiries: number;
}

export function TopIdeas({ ideas }: { ideas: TopIdea[] }) {
  const { t, language } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          {t("analytics.topIdeas")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {ideas.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            {t("analytics.noData")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">
                    {t("analytics.ideaTitle")}
                  </th>
                  <th className="pb-2 pr-4 text-right font-medium">
                    {t("analytics.views")}
                  </th>
                  <th className="pb-2 pr-4 text-right font-medium">
                    {t("analytics.saves")}
                  </th>
                  <th className="pb-2 text-right font-medium">
                    {t("analytics.inquiries")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {ideas.map((idea) => (
                  <tr key={idea.id} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">
                      {language === "ta" && idea.title_ta
                        ? idea.title_ta
                        : idea.title}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">
                      {idea.views.toLocaleString()}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">
                      {idea.saves.toLocaleString()}
                    </td>
                    <td className="py-3 text-right tabular-nums">
                      {idea.inquiries.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
