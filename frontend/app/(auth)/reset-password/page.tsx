"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useLocale } from "@/components/locale-provider";

function ResetPasswordForm() {
  const router = useRouter();
  const { locale } = useLocale();
  const isId = locale === "id";
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const linkIncomplete = !token || !email;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth?action=reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          email,
          password,
          password_confirmation: confirmation,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data.errors) {
          const fieldErrors: Record<string, string> = {};
          Object.entries(data.errors).forEach(([key, messages]) => {
            fieldErrors[key] = (messages as string[])[0];
          });
          setErrors(fieldErrors);
        } else {
          setFormError(data.message ?? (isId ? "Kata sandi tidak dapat diatur ulang." : "The password could not be reset."));
        }
        return;
      }

      setDone(true);
      window.setTimeout(() => router.push("/login"), 1800);
    } catch {
      setFormError(isId ? "Terjadi masalah jaringan. Periksa koneksi Anda." : "Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
        <Alert variant="success" title={isId ? "Kata sandi diperbarui" : "Password updated"}>
          {isId
            ? "Semua sesi lama telah diakhiri. Silakan masuk dengan kata sandi baru Anda."
            : "All previous sessions have been ended. Please sign in with your new password."}
        </Alert>
        <p className="mt-6 text-center text-sm text-text-muted">
          <Link href="/login" className="font-semibold text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary">
            {isId ? "Masuk sekarang" : "Sign in now"}
          </Link>
        </p>
      </div>
    );
  }

  if (linkIncomplete) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
        <Alert variant="warning" title={isId ? "Tautan tidak lengkap" : "Incomplete link"}>
          {isId
            ? "Tautan pengaturan ulang tidak memuat token dan email. Minta tautan baru dari halaman lupa kata sandi."
            : "This reset link is missing its token or email. Request a new link from the forgot-password page."}
        </Alert>
        <p className="mt-6 text-center text-sm text-text-muted">
          <Link href="/forgot-password" className="font-semibold text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary">
            {isId ? "Minta tautan baru" : "Request a new link"}
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <h1 className="display-lg text-[1.6rem] text-fg">{isId ? "Atur ulang kata sandi" : "Reset password"}</h1>
        <p className="mt-1 text-sm text-text-muted">
          {isId
            ? `Masukkan kata sandi baru untuk ${email}.`
            : `Enter a new password for ${email}.`}
        </p>
      </div>

      {formError && (
        <Alert variant="danger" className="mb-4">{formError}</Alert>
      )}

      <form onSubmit={handleSubmit} method="post" className="flex flex-col gap-4" noValidate>
        <Input
          label={isId ? "Kata sandi baru" : "New password"}
          type="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <Input
          label={isId ? "Ulangi kata sandi baru" : "Repeat new password"}
          type="password"
          name="password_confirmation"
          autoComplete="new-password"
          required
          minLength={8}
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          error={errors.password_confirmation}
        />
        <p className="text-xs leading-relaxed text-text-muted">
          {isId ? "Minimal 8 karakter." : "At least 8 characters."}
        </p>
        <Button type="submit" isLoading={loading} className="mt-2">
          {isId ? "Simpan kata sandi baru" : "Save new password"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        <Link href="/login" className="font-semibold text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary">
          {isId ? "Kembali ke login" : "Back to login"}
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6" aria-busy="true" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
