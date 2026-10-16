"use client";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useLocale } from "@/components/locale-provider";
import { Card } from "@/components/ui/card";

/** Settings page: theme + language. Both switchers already persist globally. */
export default function SettingsPage() {
  const { locale } = useLocale();
  const isId = locale === "id";

  return (
    <div className="w-full">
      <DashboardHeader
        eyebrow={isId ? "Akun" : "Account"}
        title={isId ? "Pengaturan" : "Settings"}
        subtitle={
          isId
            ? "Sesuaikan tampilan dan bahasa aplikasi."
            : "Adjust the app appearance and language."
        }
      />

      <div className="flex flex-col gap-4">
        <Card className="flex items-center justify-between p-5">
          <div>
            <h2 className="font-heading text-base font-semibold text-fg">
              {isId ? "Tema" : "Theme"}
            </h2>
            <p className="mt-0.5 text-sm text-text-muted">
              {isId
                ? "Terang, gelap, atau mengikuti sistem."
                : "Light, dark, or follow the system."}
            </p>
          </div>
          <ThemeToggle />
        </Card>

        <Card className="flex items-center justify-between p-5">
          <div>
            <h2 className="font-heading text-base font-semibold text-fg">
              {isId ? "Bahasa" : "Language"}
            </h2>
            <p className="mt-0.5 text-sm text-text-muted">
              {isId ? "Bahasa Indonesia atau English." : "Bahasa Indonesia or English."}
            </p>
          </div>
          <LanguageSwitcher />
        </Card>
      </div>
    </div>
  );
}
