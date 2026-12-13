import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicOnlyGuard } from "@/components/auth/public-only-guard";
import { HeroAmbientGrid } from "@/components/shared/landing-motion";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";

export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <PublicOnlyGuard>
        <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[var(--background)] p-6">
          <HeroAmbientGrid />
          <div className="relative z-10 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <Button asChild variant="ghost" size="sm" className="-ml-2">
                <Link href="/">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Home
                </Link>
              </Button>
              <ThemeToggle />
            </div>
            {children}
          </div>
        </div>
      </PublicOnlyGuard>
    </Suspense>
  );
}
