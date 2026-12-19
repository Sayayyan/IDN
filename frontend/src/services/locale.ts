import { cookies } from "next/headers";
import { LOCALE_COOKIE, normalizeLocale } from "@/lib/locale";

export async function getLocale() {
  const cookieStore = await cookies();
  return normalizeLocale(cookieStore.get(LOCALE_COOKIE)?.value);
}
