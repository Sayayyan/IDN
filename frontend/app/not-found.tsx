import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-heading text-6xl font-semibold text-primary">404</p>
      <h1 className="font-heading text-2xl font-semibold text-fg">Page not found</h1>
      <p className="max-w-md text-text-muted">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-2 flex gap-3">
        <Link href="/">
          <Button>Back home</Button>
        </Link>
        <Link href="/explore">
          <Button variant="outline">Explore cultures</Button>
        </Link>
      </div>
    </div>
  );
}
