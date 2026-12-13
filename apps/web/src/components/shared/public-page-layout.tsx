import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { VaultzLogo } from "@/components/shared/vaultz-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { PublicFooter } from "@/components/shared/public-footer";
import { Button } from "@/components/ui/button";

interface PublicPageLayoutProps {
  children: React.ReactNode;
}

export function PublicPageLayout({ children }: PublicPageLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <VaultzLogo size={32} />
              <span className="text-base font-semibold tracking-tight">
                Vaultz
              </span>
            </Link>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden text-xs text-[var(--muted-foreground)] sm:inline-flex"
            >
              <Link href="/">
                <ArrowLeft className="h-3.5 w-3.5" />
                Home
              </Link>
            </Button>
          </div>

          <nav
            aria-label="Compliance Navigation"
            className="hidden items-center gap-1 md:flex"
          >
            <Button asChild variant="ghost" size="sm">
              <Link href="/privacy">Privacy</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/terms">Terms</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/security">Security</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/contact">Contact</Link>
            </Button>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
        {children}
      </main>

      <PublicFooter />
    </div>
  );
}
