import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export const metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-semibold text-fg">Reset your password</h1>
        <p className="mt-1 text-sm text-text-muted">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      <Alert variant="info" className="mb-4">
        Password reset is not yet wired to email in this development build.
        Contact your admin to reset a password manually.
      </Alert>

      <form className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          required
          disabled
        />
        <Button type="submit" disabled>
          Send reset link
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        <Link href="/login" className="font-medium text-primary hover:underline">
          ← Back to login
        </Link>
      </p>
    </div>
  );
}
