"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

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
      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          const fieldErrors: Record<string, string> = {};
          Object.entries(data.errors).forEach(([key, msgs]) => {
            fieldErrors[key] = (msgs as string[])[0];
          });
          setErrors(fieldErrors);
        } else {
          setFormError(data.message ?? "Login failed. Please try again.");
        }
        return;
      }

      router.push(redirectTarget);
      router.refresh();
    } catch {
      setFormError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-semibold text-fg">Welcome back</h1>
        <p className="mt-1 text-sm text-text-muted">
          Continue your cross-cultural journey.
        </p>
      </div>

      {formError && (
        <Alert variant="danger" className="mb-4">
          {formError}
        </Alert>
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
          error={errors.email}
        />
        <Input
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <Button type="submit" isLoading={loading} className="mt-2">
          Login
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create one
        </Link>
      </p>

      <p className="mt-4 text-center text-sm text-text-subtle">
        <Link href="/forgot-password" className="hover:text-fg">Forgot password?</Link>
      </p>

      <div className="mt-8 rounded-md border border-dashed border-border p-4 text-xs text-text-subtle">
        <p className="font-semibold text-text-muted">Demo accounts</p>
        <p className="mt-1">User: sofian@culturebridge.test / password123</p>
        <p>Admin: admin@culturebridge.test / password123</p>
      </div>
    </div>
  );
}
