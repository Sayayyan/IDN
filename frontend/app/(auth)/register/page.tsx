"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useLocale } from "@/components/locale-provider";
import { GoogleAuthButton } from "@/components/google-auth-button";

export default function RegisterPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const isId = locale === "id";
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    passwordConfirmation: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setFormError("");

    if (form.password !== form.passwordConfirmation) {
      setErrors({ passwordConfirmation: isId ? "Konfirmasi kata sandi tidak cocok." : "Passwords do not match." });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth?action=register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          password_confirmation: form.passwordConfirmation,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data.errors) {
          const fieldErrors: Record<string, string> = {};
          Object.entries(data.errors).forEach(([key, msgs]) => {
            const field = key === "password_confirmation" ? "passwordConfirmation" : key;
            fieldErrors[field] = (msgs as string[])[0];
          });
          setErrors(fieldErrors);
        } else {
          setFormError(data.message ?? (isId ? "Pendaftaran gagal." : "Registration failed."));
        }
        return;
      }

      router.push("/onboarding");
      router.refresh();
    } catch {
      setFormError(isId ? "Terjadi masalah jaringan. Silakan coba lagi." : "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-lg sm:p-8">
        <div className="mb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">{isId ? "Mulai belajar" : "Start learning"}</p>
          <h1 className="font-heading text-2xl font-semibold text-fg">{isId ? "Buat akun Anda" : "Create your account"}</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            {isId ? "Mulai jelajahi bahasa dan budaya hari ini. Gratis." : "Start exploring languages and cultures today. It's free."}
          </p>
        </div>

        {formError && (
          <Alert variant="danger" className="mb-4">{formError}</Alert>
        )}

        <GoogleAuthButton />

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs text-text-subtle">{isId ? "atau daftar dengan email" : "or register with email"}</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label={isId ? "Nama" : "Name"}
            name="name"
            autoComplete="name"
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            error={errors.name}
          />
          <Input
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            error={errors.email}
          />
          <Input
            label={isId ? "Kata sandi" : "Password"}
            type="password"
            name="password"
            autoComplete="new-password"
            required
            hint={isId ? "Minimal 8 karakter." : "At least 8 characters."}
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            error={errors.password}
          />
          <Input
            label={isId ? "Konfirmasi kata sandi" : "Confirm password"}
            type="password"
            name="passwordConfirmation"
            autoComplete="new-password"
            required
            value={form.passwordConfirmation}
            onChange={(e) => update("passwordConfirmation", e.target.value)}
            error={errors.passwordConfirmation}
          />
          <Button type="submit" isLoading={loading} className="mt-2 w-full">
            {isId ? "Buat akun" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-text-muted">
          {isId ? "Sudah memiliki akun?" : "Already have an account?"}{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            {isId ? "Masuk" : "Login"}
          </Link>
        </p>
      </div>
    </div>
  );
}
