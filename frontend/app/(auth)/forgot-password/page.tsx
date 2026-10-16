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
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Demo only — real password reset flow not implemented yet
      await new Promise((r) => setTimeout(r, 800));
      setSubmitted(true);
    } catch {
      setError(isId ? "Terjadi kesalahan. Silakan coba lagi." : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <Alert variant="success" title={isId ? "Periksa email Anda" : "Check your email"}>
          {isId
            ? `Jika akun untuk ${email || "email tersebut"} tersedia, tautan pengaturan ulang akan segera dikirim.`
            : `If an account exists for ${email || "that email"}, you'll receive a password reset link shortly.`}
        </Alert>
        <p className="mt-6 text-center text-sm text-text-muted">
          <Link href="/login" className="font-medium text-primary hover:underline">
            ← {isId ? "Kembali ke login" : "Back to login"}
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-semibold text-fg">{isId ? "Lupa kata sandi" : "Forgot password"}</h1>
        <p className="mt-1 text-sm text-text-muted">
          {isId ? "Masukkan email dan kami akan mengirim tautan pengaturan ulang." : "Enter your email and we'll send you a reset link."}
        </p>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">{error}</Alert>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" isLoading={loading} className="mt-2">
          {isId ? "Kirim tautan" : "Send reset link"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        <Link href="/login" className="font-medium text-primary hover:underline">
          ← {isId ? "Kembali ke login" : "Back to login"}
        </Link>
      </p>
    </div>
  );
}
