import { redirect } from "next/navigation";
import { OnboardingForm } from "@/features/auth/onboarding-form";
import { OnboardingAside } from "@/features/auth/onboarding-aside";
import { LearningStages } from "@/components/layout/learning-stages";
import { contentApi } from "@/services/content";
import { getAuthToken, getCurrentUser } from "@/services/server";
import { getLocale } from "@/services/locale";
import type { Country } from "@/types";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Orientasi" : "Onboarding" };
}
export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const token = await getAuthToken();
  if (!token) redirect("/login");

  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // Already onboarded, nothing to do here.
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
            ? "Lengkapi tiga langkah singkat untuk menyiapkan perjalananmu."
            : "Complete three short steps to set up your journey."}
        </p>
      </header>
      <div className="grid flex-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-8">
          <div className="surface-plate flex justify-center rounded-lg p-5 sm:p-8">
            <OnboardingForm countries={countries} />
          </div>
          <section aria-labelledby="stages-title">
            <h2 id="stages-title" className="kicker mb-3">
              {isId ? "Alur belajarmu di setiap journey" : "Your path in every journey"}
            </h2>
            <LearningStages isId={isId} className="grid-cols-2 md:grid-cols-4" />
          </section>
        </div>
        <OnboardingAside isId={isId} />
      </div>
    </div>
  );
}
