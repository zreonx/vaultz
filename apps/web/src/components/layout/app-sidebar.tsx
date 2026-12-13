"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Calculator,
  CalendarClock,
  Check,
  ChevronsUpDown,
  CreditCard,
  FolderKanban,
  Handshake,
  Heart,
  Landmark,
  LayoutDashboard,
  LogIn,
  LogOut,
  Pencil,
  PiggyBank,
  Plus,
  Settings,
  ShieldCheck,
  StickyNote,
  Target,
  TrendingUp,
  User,
  Wallet,
} from "lucide-react";
import {
  ACCOUNT_NAVIGATION,
  ALL_ACCOUNTS_NAVIGATION,
  SYSTEM_NAVIGATION,
} from "@/config/navigation";
import { useWorkspace } from "@/context/workspace-context";
import { useCurrentUser, useLogoutMutation } from "@/hooks/use-auth";
import { formatMoney } from "@/lib/utils/currency";
import { cn } from "@/lib/utils/cn";
import { VaultzLogo } from "@/components/shared/vaultz-logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";

function getAccountTypeIcon(typeName?: string) {
  const normalized = (typeName ?? "").toLowerCase();
  if (normalized.includes("saving")) return PiggyBank;
  if (normalized.includes("check") || normalized.includes("bank")) return Landmark;
  if (normalized.includes("credit") || normalized.includes("card")) return CreditCard;
  if (normalized.includes("invest")) return TrendingUp;
  return Wallet;
}

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Overview: LayoutDashboard,
  Accounts: Wallet,
  Transactions: ArrowLeftRight,
  "Transaction History": ArrowLeftRight,
  Categories: FolderKanban,
  Budgets: Target,
  "Monthly Finance": Target,
  "Savings Goals": PiggyBank,
  IOUs: Handshake,
  Recurring: CalendarClock,
  Wishlist: Heart,
  "Quick Notes": StickyNote,
  Reports: BarChart3,
  "Calculators & Tools": Calculator,
  Settings: Settings,
};

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogoutMutation();
  const {
    workspaces,
    selectedWorkspaceId,
    activeWorkspace,
    setSelectedWorkspaceId,
    openCreateWorkspaceDialog,
    openEditWorkspaceDialog,
    openTransferDialog,
  } = useWorkspace();
  const isCollapsed = state === "collapsed" && !isMobile;

  const initials = user?.fullName
    ? user.fullName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "VZ"
    : "VZ";

  const ActiveAccountIcon = getAccountTypeIcon(activeWorkspace?.typeName);

  return (
    <Sidebar collapsible="icon" aria-label="Primary Sidebar Navigation">
      <SidebarHeader className="p-0">
        <div
          className={cn(
            "flex h-12 items-center border-b border-[var(--border-subtle)] bg-gradient-to-b from-[var(--accent-soft)]/50 to-transparent",
            isCollapsed ? "justify-center px-2" : "px-3.5"
          )}
        >
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-lg transition-opacity hover:opacity-85"
            aria-label="Vaultz Dashboard"
          >
            <VaultzLogo size={24} />
            {!isCollapsed && (
              <span className="text-[15px] font-semibold tracking-tight text-[var(--foreground)]">
                Vaultz
              </span>
            )}
          </Link>
        </div>

        <div className={cn(isCollapsed ? "px-2 py-2" : "px-2 py-2")}>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className={cn(
                      "border-0 transition-colors shadow-none",
                      isCollapsed
                        ? "mx-auto h-9 w-9 justify-center rounded-lg bg-[var(--accent-soft)]/80 p-0 text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                        : "h-auto rounded-lg bg-transparent px-2 py-1.5 hover:bg-[var(--surface-muted)]/70 data-[state=open]:bg-[var(--surface-muted)]/70"
                    )}
                    tooltip={
                      activeWorkspace
                        ? `${activeWorkspace.name} · ${activeWorkspace.currencyCode}`
                        : "Switch Account"
                    }
                  >
                    {isCollapsed ? (
                      <ActiveAccountIcon className="h-4 w-4 shrink-0" />
                    ) : (
                      <>
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--accent)]/20 bg-[var(--accent-soft)] text-[var(--accent)]">
                          <ActiveAccountIcon className="h-4 w-4" />
                        </div>
                        <div className="grid flex-1 text-left leading-tight">
                          <span className="truncate text-[13px] font-semibold tracking-tight text-[var(--foreground)]">
                            {activeWorkspace
                              ? activeWorkspace.name
                              : "Select Account"}
                          </span>
                          <span className="mt-0.5 truncate text-[11px] text-[var(--muted-foreground)]">
                            {activeWorkspace
                              ? `${activeWorkspace.typeName} · ${activeWorkspace.currencyCode}`
                              : "Personal Account"}
                          </span>
                        </div>
                        <ChevronsUpDown className="ml-auto h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                      </>
                    )}
                  </SidebarMenuButton>
                </DropdownMenuTrigger>

              <DropdownMenuContent
                side={isCollapsed ? "right" : "bottom"}
                align="start"
                sideOffset={isCollapsed ? 12 : 6}
                className="w-76"
              >
                <DropdownMenuLabel className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
                    Accounts
                  </span>
                  <span className="text-[11px] font-normal text-[var(--muted-foreground)]/80 tabular-nums">
                    {workspaces.length} total
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                <div className="max-h-64 space-y-0.5 overflow-y-auto py-0.5">
                  {workspaces.map((ws) => {
                    const isSelected = ws.id === selectedWorkspaceId;
                    const WsIcon = getAccountTypeIcon(ws.typeName);
                    return (
                      <DropdownMenuItem
                        key={ws.id}
                        onSelect={() => setSelectedWorkspaceId(ws.id)}
                        className={cn(
                          "flex items-center justify-between gap-2.5 px-2 py-2",
                          isSelected && "bg-[var(--surface-muted)]/60"
                        )}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <div
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                              isSelected
                                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                                : "bg-[var(--surface-muted)] text-[var(--muted-foreground)]"
                            )}
                          >
                            <WsIcon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[13px] font-medium text-[var(--foreground)]">
                              {ws.name}
                            </div>
                            <div className="truncate text-[11px] text-[var(--muted-foreground)]">
                              {ws.typeName} · {ws.currencyCode}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-xs font-medium tabular-nums text-[var(--foreground)]">
                            {formatMoney(ws.balance, ws.currencyCode)}
                          </span>
                          {isSelected ? (
                            <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                          ) : (
                            <span className="w-3.5" aria-hidden="true" />
                          )}
                        </div>
                      </DropdownMenuItem>
                    );
                  })}
                </div>

                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => router.push("/accounts")}
                  className="text-[var(--foreground)]"
                >
                  <Wallet className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                  <span>Manage accounts</span>
                </DropdownMenuItem>
                {activeWorkspace && (
                  <DropdownMenuItem
                    onSelect={() => openEditWorkspaceDialog(activeWorkspace.id)}
                    className="text-[var(--foreground)]"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    <span className="truncate">Edit {activeWorkspace.name}</span>
                  </DropdownMenuItem>
                )}
                {workspaces.length > 1 && (
                  <DropdownMenuItem
                    onSelect={() => openTransferDialog()}
                    className="text-[var(--foreground)]"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    <span>Transfer funds</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onSelect={() => openCreateWorkspaceDialog()}
                  className="font-medium text-[var(--accent)] focus:bg-[var(--accent-soft)]/70 focus:text-[var(--accent)]"
                >
                  <Plus className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>New account</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* GROUP 1: ALL ACCOUNTS */}
        <SidebarGroup data-tour="sidebar-nav">
          <SidebarGroupLabel className="px-2">
            All accounts
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {ALL_ACCOUNTS_NAVIGATION.map((item) => {
                const Icon = ICONS[item.title] ?? LayoutDashboard;
                const label = item.title;
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={`${label} (All Accounts)`}
                    >
                      <Link
                        href={item.href}
                        onClick={() => {
                          if (isMobile) setOpenMobile(false);
                        }}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!isCollapsed && <span>{label}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* GROUP 2: FOR [ACCOUNT NAME] */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center justify-between px-2">
            <span className="truncate">
              {activeWorkspace && !isCollapsed
                ? `For ${activeWorkspace.name}`
                : "Selected account"}
            </span>
            {!isCollapsed && activeWorkspace && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
              />
            )}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {ACCOUNT_NAVIGATION.map((item) => {
                const Icon = ICONS[item.title] ?? LayoutDashboard;
                const label = item.title;
                const isActive = pathname.startsWith(item.href);

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={`${label} (for ${activeWorkspace ? activeWorkspace.name : "selected account"})`}
                    >
                      <Link
                        href={item.href}
                        onClick={() => {
                          if (isMobile) setOpenMobile(false);
                        }}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!isCollapsed && <span>{label}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* GROUP 3: GENERAL / SYSTEM */}
        <SidebarGroup>
          <SidebarGroupLabel className="px-2">
            General
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {SYSTEM_NAVIGATION.map((item) => {
                const Icon = ICONS[item.title] ?? LayoutDashboard;
                const label = item.title;
                const isActive = pathname.startsWith(item.href);

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={label}
                    >
                      <Link
                        href={item.href}
                        onClick={() => {
                          if (isMobile) setOpenMobile(false);
                        }}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!isCollapsed && <span>{label}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className={cn(isCollapsed ? "px-2 py-2" : "px-2 py-2")}>
        <SidebarMenu>
          <SidebarMenuItem>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className={cn(
                      "border-0 rounded-lg hover:bg-[var(--surface-muted)]/70",
                      isCollapsed
                        ? "mx-auto h-9 w-9 justify-center p-0"
                        : "h-auto px-2 py-1.5"
                    )}
                    tooltip={isCollapsed ? user.fullName : undefined}
                  >
                    <Avatar className="h-8 w-8 shrink-0 rounded-lg">
                      <AvatarFallback className="rounded-lg bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    {!isCollapsed && (
                      <>
                        <div className="grid flex-1 text-left text-xs leading-tight">
                          <span className="truncate font-semibold text-[var(--foreground)]">
                            {user.fullName}
                          </span>
                          <span className="truncate text-[11px] text-[var(--muted-foreground)]">
                            {user.email}
                          </span>
                        </div>
                        <ChevronsUpDown className="ml-auto h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                      </>
                    )}
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side={isCollapsed ? "right" : "top"}
                  align={isCollapsed ? "end" : "start"}
                  sideOffset={isCollapsed ? 12 : 6}
                  className="w-64"
                >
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
                    className="text-[var(--danger)] focus:bg-[var(--danger-soft)] focus:text-[var(--danger)]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <SidebarMenuButton asChild tooltip="Sign In to Vaultz">
                <Link href="/login">
                  <LogIn className="h-4 w-4 shrink-0" />
                  {!isCollapsed && <span>Sign In / Register</span>}
                </Link>
              </SidebarMenuButton>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
