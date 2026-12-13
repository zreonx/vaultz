"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import { useCurrentUser, useLogoutMutation } from "@/hooks/use-auth";
import { useExchangeRates } from "@/hooks/use-exchange-rates";
import { formatMoney } from "@/lib/utils/currency";
import { VaultzLogo } from "@/components/shared/vaultz-logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SimpleTooltip } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { DASHBOARD_NAVIGATION } from "@/config/navigation";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { NotificationBell } from "@/components/layout/notification-bell";

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: user } = useCurrentUser();
  useExchangeRates();
  const logoutMutation = useLogoutMutation();
  const { activeWorkspace } = useWorkspace();

  const [isBalanceHidden, setIsBalanceHidden] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("vaultz.hide_header_balance");
      if (stored === "true") {
        setIsBalanceHidden(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleHideBalance = () => {
    setIsBalanceHidden((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("vaultz.hide_header_balance", String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const activeNavItem =
    DASHBOARD_NAVIGATION.find((item) =>
      item.href === "/dashboard"
        ? pathname === "/dashboard"
        : pathname.startsWith(item.href)
    ) ?? DASHBOARD_NAVIGATION[0];

  const pageTitle = activeNavItem?.title ?? "Overview";

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "VZ";

  return (
    <header className="sticky top-0 z-30 h-12 shrink-0 border-b border-[var(--border-subtle)] bg-[var(--background)]/85 backdrop-blur-md">
      <div className="flex h-full w-full items-center justify-between gap-3 px-4 sm:px-5">
        {/* Left: Sidebar Toggle + Page Title + Active Account Pill */}
        <div className="flex min-w-0 items-center gap-2.5">
          <SidebarTrigger className="h-8 w-8 shrink-0 rounded-lg border-0 hover:bg-[var(--surface-muted)]" />
          <Separator orientation="vertical" className="h-4 shrink-0 bg-[var(--border-subtle)]" />
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/dashboard"
              aria-label="Vaultz Dashboard"
              className="inline-flex shrink-0 items-center lg:hidden"
            >
              <VaultzLogo size={20} />
            </Link>
            <span className="truncate text-[13px] font-semibold tracking-tight text-[var(--foreground)]">
              {pageTitle}
            </span>

            {activeNavItem?.scope === "account" && activeWorkspace && (
              <span className="hidden truncate text-xs text-[var(--muted-foreground)] sm:inline">
                · {activeWorkspace.name}
              </span>
            )}

            {activeWorkspace && (
              <SimpleTooltip content={isBalanceHidden ? "Show balance" : "Hide balance"}>
                <button
                  type="button"
                  data-tour="header-balance-pill"
                  onClick={toggleHideBalance}
                  aria-label={isBalanceHidden ? "Show balance" : "Hide balance"}
                  className="group hidden cursor-pointer select-none items-center gap-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent-soft)]/50 px-2.5 py-0.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--accent-soft)]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] lg:inline-flex"
                >
                  <span className="font-semibold text-[var(--accent)]">
                    {activeWorkspace.currencyCode}
                  </span>
                  <span className="text-[var(--muted-foreground)]">·</span>
                  <span className="tabular-nums font-medium">
                    {isBalanceHidden
                      ? "••••••"
                      : formatMoney(
                          activeWorkspace.balance,
                          activeWorkspace.currencyCode
                        )}
                  </span>
                  {isBalanceHidden ? (
                    <EyeOff className="h-3 w-3 text-[var(--muted-foreground)] transition-colors group-hover:text-[var(--foreground)]" />
                  ) : (
                    <Eye className="h-3 w-3 text-[var(--muted-foreground)] transition-colors group-hover:text-[var(--foreground)]" />
                  )}
                </button>
              </SimpleTooltip>
            )}
          </div>
        </div>

        {/* Right: Theme Toggle + Notifications + User Menu */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          {user && <NotificationBell />}
          {user ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-8 gap-2 rounded-lg border-0 pl-2 pr-2.5 text-xs hover:bg-[var(--surface-muted)]/70 focus-visible:ring-0"
                  >
                    <Avatar className="h-7 w-7 rounded-lg">
                      <AvatarFallback className="rounded-lg bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)]">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-[110px] truncate font-medium sm:inline">
                      {user.fullName}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel className="flex items-center gap-2.5 px-2.5 py-2 font-normal">
                    <Avatar className="h-9 w-9 shrink-0 rounded-lg">
                      <AvatarFallback className="rounded-lg bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="truncate text-[13px] font-semibold text-[var(--foreground)]">
                        {user.fullName}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[var(--muted-foreground)]">
                        {user.email}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--background)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--muted-foreground)]">
                      {user.defaultCurrencyCode}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => router.push("/settings")}>
                    <User className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    <span>Profile &amp; Preferences</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => router.push("/settings?tab=security")}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    <span>Password &amp; Security</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => router.push("/settings?tab=notifications")}
                  >
                    <Bell className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    <span>Notifications</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push("/accounts")}>
                    <Wallet className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    <span>Manage Accounts</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => logoutMutation.mutate()}
                    disabled={logoutMutation.isPending}
                    className="text-[var(--danger)] focus:bg-[var(--danger-soft)] focus:text-[var(--danger)]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/login">
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Get Started</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
