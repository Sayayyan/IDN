"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useLocale } from "@/components/locale-provider";
import { GoogleAuthButton } from "@/components/google-auth-button";

export default function LoginPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const isId = locale === "id";
  const searchParams = useSearchParams();
  const requestedRedirect = searchParams.get("redirect");
  const redirectTarget = requestedRedirect?.startsWith("/") && !requestedRedirect.startsWith("//")
    ? requestedRedirect
    : "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const googleError = searchParams.get("google_error");
  const googleErrorMessage = googleError
    ? googleError === "not_configured"
      ? (isId ? "Login Google belum dikonfigurasi oleh administrator." : "Google login has not been configured by the administrator.")
      : googleError === "cancelled"
        ? (isId ? "Login Google dibatalkan." : "Google login was cancelled.")
        : googleError === "invalid_state"
          ? (isId ? "Sesi login Google tidak valid atau telah kedaluwarsa. Silakan coba lagi." : "The Google login session is invalid or expired. Please try again.")
          : googleError === "unavailable"
            ? (isId ? "Layanan Google sedang tidak dapat dihubungi. Silakan coba lagi sebentar lagi." : "The Google service could not be reached. Please try again shortly.")
            : (isId ? "Login Google gagal. Silakan coba lagi." : "Google login failed. Please try again.")
    : "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth?action=login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data.errors) {
          const fieldErrors: Record<string, string> = {};
          Object.entries(data.errors).forEach(([key, msgs]) => {
            fieldErrors[key] = (msgs as string[])[0];
          });
          setErrors(fieldErrors);
        } else {
          setFormError(data.message ?? (isId ? "Login gagal. Silakan coba lagi." : "Login failed. Please try again."));
        }
        return;
      }

      const destination = requestedRedirect
        ? redirectTarget
        : data.data?.role === "admin" ? "/admin" : "/dashboard";
      router.push(destination);
      router.refresh();
    } catch {
      setFormError(isId ? "Terjadi masalah jaringan. Periksa koneksi Anda." : "Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-lg sm:p-8">
        <div className="mb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">{isId ? "Selamat datang kembali" : "Welcome back"}</p>
          <h1 className="font-heading text-2xl font-semibold text-fg">{isId ? "Masuk ke CultureBridge" : "Login to CultureBridge"}</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            {isId ? "Lanjutkan perjalanan belajar lintas budaya Anda." : "Continue your cross-cultural learning journey."}
          </p>
        </div>

        {(formError || googleErrorMessage) && (
          <Alert variant="danger" className="mb-4">
            {formError || googleErrorMessage}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label={isId ? "Email" : "Email"}
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <Input
            label={isId ? "Kata sandi" : "Password"}
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              {isId ? "Lupa kata sandi?" : "Forgot password?"}
            </Link>
          </div>
          <Button type="submit" isLoading={loading} className="mt-1 w-full">
            {isId ? "Masuk" : "Login"}
          </Button>
        </form>

        <div className="mt-6 border-t border-border pt-5">
          <p className="mb-3 text-center text-xs font-medium text-text-subtle">
            {isId ? "Masuk dengan Google" : "Sign in with Google"}
          </p>
          <GoogleAuthButton redirect={requestedRedirect} />
        </div>

        <p className="mt-6 text-center text-sm text-text-muted">
          {isId ? "Belum memiliki akun?" : "Don't have an account?"}{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            {isId ? "Daftar sekarang" : "Create one"}
          </Link>
        </p>
      </div>

    </div>
  );
}
