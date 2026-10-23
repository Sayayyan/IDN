"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useLocale } from "@/components/locale-provider";

export default function ForgotPasswordPage() {
  const { locale } = useLocale();
  const isId = locale === "id";
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [fieldError, setFieldError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mailer, setMailer] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldError("");
    setFormError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth?action=forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data.errors?.email) {
          setFieldError((data.errors.email as string[])[0]);
        } else {
          setFormError(data.message ?? (isId ? "Permintaan gagal. Silakan coba lagi." : "The request failed. Please try again."));
        }
        return;
      }

      setMailer(typeof data.data?.mailer === "string" ? data.data.mailer : null);
      setSubmitted(true);
    } catch {
      setFormError(isId ? "Terjadi masalah jaringan. Periksa koneksi Anda." : "Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
        <Alert variant="success" title={isId ? "Periksa email Anda" : "Check your email"}>
          {isId
            ? "Jika akun untuk email tersebut tersedia, tautan pengaturan ulang kata sandi sudah dikirim."
            : "If an account exists for that email, a password reset link has been sent."}
        </Alert>
        {mailer === "log" && (
          <p className="mt-4 text-sm leading-relaxed text-text-muted">
            {isId
              ? "Lingkungan demo ini memakai pengiriman email ke log server, bukan kotak masuk. Tautan reset tercatat di backend/storage/logs/laravel.log. Untuk pengiriman sungguhan, atur MAIL_MAILER yang sesuai."
              : "This demo environment delivers mail to the server log instead of an inbox. The reset link is written to backend/storage/logs/laravel.log. Configure a real MAIL_MAILER for actual delivery."}
          </p>
        )}
        <p className="mt-4 text-sm leading-relaxed text-text-muted">
          {isId
            ? "Sudah punya tautan? Buka halaman pengaturan ulang kata sandi dari tautan tersebut."
            : "Already have the link? Open the password reset page from that link."}
        </p>
        <p className="mt-6 text-center text-sm text-text-muted">
          <Link href="/login" className="font-semibold text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary">
            {isId ? "Kembali ke login" : "Back to login"}
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <h1 className="display-lg text-[1.6rem] text-fg">{isId ? "Lupa kata sandi" : "Forgot password"}</h1>
        <p className="mt-1 text-sm text-text-muted">
          {isId ? "Masukkan email akun Anda dan kami akan mengirimkan tautan pengaturan ulang." : "Enter your account email and we will send a reset link."}
        </p>
      </div>

      {formError && (
        <Alert variant="danger" className="mb-4">{formError}</Alert>
      )}

      <form onSubmit={handleSubmit} method="post" className="flex flex-col gap-4" noValidate>
        <Input
          label={isId ? "Email" : "Email"}
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldError}
        />
        <Button type="submit" isLoading={loading} className="mt-2">
          {isId ? "Kirim tautan" : "Send reset link"}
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
