import { redirect } from "next/navigation";
import { OnboardingForm } from "@/features/auth/onboarding-form";
import { contentApi } from "@/services/content";
import { getAuthToken } from "@/services/server";
import type { Country } from "@/types";

export const metadata = { title: "Onboarding" };
export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const token = await getAuthToken();
  if (!token) redirect("/login");

  let countries: Country[] = [];
  try {
    countries = await contentApi.countries(false);
  } catch {
    countries = [];
  }

  return <OnboardingForm countries={countries} />;
}
