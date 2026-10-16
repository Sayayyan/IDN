import { redirect } from "next/navigation";
import { OnboardingForm } from "@/features/auth/onboarding-form";
import { contentApi } from "@/services/content";
import { getAuthToken, getCurrentUser } from "@/services/server";
import { getLocale } from "@/services/locale";
import type { Country } from "@/types";

export const metadata = { title: "Onboarding" };
export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const token = await getAuthToken();
  if (!token) redirect("/login");

  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // Already onboarded — nothing to do here.
  if (user.profile?.onboardingCompleted) redirect("/dashboard");

  const locale = await getLocale();
  const isId = locale === "id";

  let countries: Country[] = [];
  try {
    countries = await contentApi.countries(false);
  } catch {
    countries = [];
  }

  return (
    <div className="flex w-full flex-1 flex-col">
      <header className="mb-6">
        <h1 className="font-heading text-xl font-semibold text-fg sm:text-2xl">
          {isId ? "Selamat datang di CultureBridge" : "Welcome to CultureBridge"}
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          {isId
            ? "Lengkapi tiga langkah singkat untuk menyiapkan perjalananmu. Navigasi akan terbuka setelah selesai."
            : "Complete three short steps to set up your journey. Navigation unlocks when you're done."}
        </p>
      </header>
      <div className="flex flex-1 items-start justify-center">
        <OnboardingForm countries={countries} />
      </div>
    </div>
  );
}
