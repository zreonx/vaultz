"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  Download,
  Fingerprint,
  Globe,
  Menu,
  PiggyBank,
  Scale,
  ShieldCheck,
  Target,
  WifiOff,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { useCurrentUser } from "@/hooks/use-auth";
import { formatMoney } from "@/lib/utils/currency";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VaultzLogo } from "@/components/shared/vaultz-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { PublicFooter } from "@/components/shared/public-footer";
import {
  LandingBackground,
  Reveal,
  SavingsSparkline,
} from "@/components/shared/landing-motion";

const HERO_EASE = [0.22, 1, 0.36, 1] as const;

const CAPABILITIES = [
  {
    icon: Scale,
    title: "Exact to the cent",
    description:
      "Every balance, budget, and total stays accurate down to the last cent—so your numbers always match reality.",
  },
  {
    icon: ArrowLeftRight,
    title: "Transfers stay separate",
    description:
      "Moving money from checking into savings updates both accounts without inflating your monthly spending.",
  },
  {
    icon: Globe,
    title: "Multiple currencies",
    description:
      "Hold accounts in USD, EUR, GBP, PHP, JPY, and more side by side, with a clean combined view when you want one.",
  },
  {
    icon: Target,
    title: "Protected savings vaults",
    description:
      "Set aside rent or emergency reserves inside protected vaults so everyday spending stays effortlessly on track.",
  },
  {
    icon: PiggyBank,
    title: "Goals, bills & IOUs",
    description:
      "Follow savings targets, upcoming recurring bills, and shared IOUs in one calm space without juggling spreadsheets.",
  },
  {
    icon: BarChart3,
    title: "Simple reports & export",
    description:
      "See clearly where your money goes each month and download your full transaction history as a spreadsheet anytime.",
  },
];

const MOBILE_POINTS = [
  {
    icon: WifiOff,
    text: "Works offline and syncs automatically when you're back online",
  },
  {
    icon: Fingerprint,
    text: "Unlock privately with Face or Fingerprint on your phone",
  },
  {
    icon: ShieldCheck,
    text: "Stays cleanly in sync with your web account",
  },
];

const PRIVACY_PROMISES = [
  {
    title: "Private by default",
    description:
      "Only you can view or manage your accounts. Your financial records are never shared, rented, or sold.",
  },
  {
    title: "No bank passwords needed",
    description:
      "Keep complete peace of mind without handing over bank logins or connecting risky third-party scrapers.",
  },
  {
    title: "Yours to export anytime",
    description:
      "Protected with encryption and optional 2-step sign-in, with one-click spreadsheet downloads whenever you want.",
  },
];

const FAQ_ITEMS = [
  {
    question: "Is Vaultz free to use on web and Android?",
    answer:
      "Yes. You can create a free account on the web and download the Android app directly from our official release page at no cost.",
  },
  {
    question: "Do I need to connect my bank password?",
    answer:
      "No. Vaultz never asks for your bank username or password. You stay in complete control of every account and entry you track.",
  },
  {
    question: "How do I install the Android app?",
    answer:
      "Tap Download for Android to get the latest release file. Open the downloaded file on your Android phone and allow the install prompt to get started right away.",
  },
  {
    question: "Can I export or delete my financial records?",
    answer:
      "Yes. You can download your history as a spreadsheet anytime inside Reports, edit or remove any record directly, or request full account deletion through our Privacy page.",
  },
  {
    question: "Does Vaultz give financial or tax advice?",
    answer:
      "No. Vaultz is a personal finance organizer designed to help you see your own money clearly. All insights and currency conversions are for personal reference only.",
  },
];

const DEMO_TRANSACTIONS = [
  {
    id: "tx-1",
    date: "Oct 31",
    description: "Monthly Salary Deposit",
    account: "Primary Checking",
    category: "Salary",
    type: "Income" as const,
    amount: 6800.0,
    currency: "USD",
  },
  {
    id: "tx-2",
    date: "Oct 31",
    description: "Monthly Savings Transfer",
    account: "Checking → Savings",
    category: "Transfer",
    type: "Transfer" as const,
    amount: 1500.0,
    currency: "USD",
  },
  {
    id: "tx-3",
    date: "Oct 31",
    description: "Apartment Rent & Utilities",
    account: "Primary Checking",
    category: "Housing",
    type: "Expense" as const,
    amount: 2150.0,
    currency: "USD",
  },
];

export function LandingPageFeature() {
  const { data: user } = useCurrentUser();
  const [accountingMode, setAccountingMode] = useState<"vaultz" | "naive">(
    "vaultz"
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="never">
      <div className="relative min-h-screen overflow-x-clip bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--accent-soft)] selection:text-[var(--accent)]">
      <LandingBackground />
      {/* Minimalist Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--background)]/92 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <VaultzLogo size={30} />
            <span className="text-[15px] font-semibold tracking-tight">
              {SITE_CONFIG.name}
            </span>
          </Link>

          <nav
            aria-label="Landing Sections"
            className="hidden items-center gap-6 text-sm text-[var(--muted-foreground)] md:flex"
          >
            <a
              href="#features"
              className="transition-colors hover:text-[var(--foreground)]"
            >
              Features
            </a>
            <a
              href="#mobile-app"
              className="transition-colors hover:text-[var(--foreground)]"
            >
              Android App
            </a>
            <a
              href="#privacy"
              className="transition-colors hover:text-[var(--foreground)]"
            >
              Privacy
            </a>
            <a
              href="#faq"
              className="transition-colors hover:text-[var(--foreground)]"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Button asChild size="sm" className="hidden rounded-xl sm:inline-flex">
                <Link href="/dashboard">
                  Open app
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="hidden rounded-xl sm:inline-flex"
                >
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild size="sm" className="hidden rounded-xl sm:inline-flex">
                  <Link href="/register">Get started</Link>
                </Button>
              </>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 w-9 rounded-xl p-0 md:hidden"
              onClick={() => setMobileNavOpen((open) => !open)}
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-4 md:hidden">
            <nav
              aria-label="Mobile Navigation"
              className="flex flex-col space-y-1 text-sm"
            >
              {[
                { href: "#features", label: "Features" },
                { href: "#mobile-app", label: "Android App" },
                { href: "#privacy", label: "Privacy" },
                { href: "#faq", label: "FAQ" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-lg px-3 py-2 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3">
                {user ? (
                  <Button asChild size="sm" className="w-full rounded-xl">
                    <Link href="/dashboard">Open app</Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild variant="outline" size="sm" className="w-full rounded-xl">
                      <Link href="/login">Sign in</Link>
                    </Button>
                    <Button asChild size="sm" className="w-full rounded-xl">
                      <Link href="/register">Get started</Link>
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-6">
        {/* Spacious Editorial Hero */}
        <section className="relative py-16 text-center sm:py-24">

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: HERO_EASE }}
            className="mx-auto max-w-3xl text-4xl font-semibold tracking-[-0.03em] leading-[1.08] sm:text-6xl"
          >
            Your money, clearly in one place.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: HERO_EASE }}
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg"
          >
            Track every account, plan monthly budgets, and grow your savings —
            on web and Android, with zero ads and zero clutter.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: HERO_EASE }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Button asChild size="lg" className="rounded-xl px-6">
              <Link href={user ? "/dashboard" : "/register"}>
                {user ? "Open dashboard" : "Start for free"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-xl px-6"
            >
              <a href="#mobile-app">
                <Download className="h-4 w-4 text-[var(--accent)]" />
                Download for Android
              </a>
            </Button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.22, ease: HERO_EASE }}
            className="mt-5 text-xs text-[var(--muted-foreground)]"
          >
            Free to use · 10+ currencies · No bank login required
          </motion.p>
        </section>

        {/* Elevated Interactive App Preview */}
        <section id="interactive-preview" className="scroll-mt-24 pb-20 sm:pb-24">
          <Reveal y={18} delay={0.1}>
            <Tabs defaultValue="overview" className="space-y-4">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-sm font-medium text-[var(--muted-foreground)]">
                Interactive sample workspace
              </p>

              <TabsList className="w-full rounded-xl sm:w-auto">
                <TabsTrigger value="overview" className="flex-1 rounded-lg text-xs sm:flex-initial">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="ledger" className="flex-1 rounded-lg text-xs sm:flex-initial">
                  Activity
                </TabsTrigger>
                <TabsTrigger value="goals" className="flex-1 rounded-lg text-xs sm:flex-initial">
                  Goals
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3">
                <div className="flex items-center gap-2.5 text-xs text-[var(--muted-foreground)]">
                  <VaultzLogo size={18} />
                  <span className="font-medium text-[var(--foreground)]">
                    Household Overview
                  </span>
                  <span>·</span>
                  <span>USD</span>
                </div>
                <Link
                  href={user ? "/dashboard" : "/login"}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  {user ? "Open full app" : "Sign in to try"}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="p-6 sm:p-8">
                <TabsContent value="overview" className="mt-0">
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: HERO_EASE }}
                    className="space-y-6"
                  >
                    <div className="grid gap-6 border-b border-[var(--border-subtle)] pb-6 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        Total balance
                      </p>
                      <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
                        {formatMoney(56549.5, "USD")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        Income this month
                      </p>
                      <p className="mt-1 text-2xl font-semibold tracking-tight text-[var(--accent)] tabular-nums">
                        +{formatMoney(6800.0, "USD")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        Spent this month
                      </p>
                      <p className="mt-1 text-2xl font-semibold tracking-tight text-[var(--danger)] tabular-nums">
                        -{formatMoney(2360.5, "USD")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        Moved to savings
                      </p>
                      <p className="mt-1 text-2xl font-semibold tracking-tight text-[var(--muted-foreground)] tabular-nums">
                        {formatMoney(1500.0, "USD")}
                      </p>
                    </div>
                  </div>

                    <SavingsSparkline />

                    <div className="grid gap-6 md:grid-cols-3">
                    {[
                      {
                        name: "Housing & Utilities",
                        spent: 2150,
                        limit: 2400,
                        pct: 89.6,
                      },
                      {
                        name: "Dining & Coffee",
                        spent: 142.5,
                        limit: 450,
                        pct: 31.7,
                      },
                      {
                        name: "Subscriptions",
                        spent: 68.0,
                        limit: 150,
                        pct: 45.3,
                      },
                    ].map((b) => (
                      <div key={b.name} className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[var(--foreground)]">
                            {b.name}
                          </span>
                          <span className="text-[var(--muted-foreground)] tabular-nums">
                            {b.pct}%
                          </span>
                        </div>
                        <Progress value={b.pct} />
                        <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                          {formatMoney(b.spent, "USD")} of{" "}
                          {formatMoney(b.limit, "USD")}
                        </p>
                      </div>
                    ))}
                    </div>
                  </motion.div>
                </TabsContent>

                <TabsContent value="ledger" className="mt-0 overflow-x-auto">
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: HERO_EASE }}
                  >
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {DEMO_TRANSACTIONS.map((tx) => (
                        <TableRow key={tx.id}>
                          <TableCell className="text-xs text-[var(--muted-foreground)] tabular-nums">
                            {tx.date}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm font-medium">
                              {tx.description}
                            </div>
                            <div className="text-xs text-[var(--muted-foreground)]">
                              {tx.account}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-[var(--muted-foreground)]">
                            {tx.category}
                          </TableCell>
                          <TableCell
                            className={`text-right text-sm font-semibold tabular-nums ${
                              tx.type === "Income"
                                ? "text-[var(--accent)]"
                                : tx.type === "Expense"
                                ? "text-[var(--danger)]"
                                : "text-[var(--muted-foreground)]"
                            }`}
                          >
                            {tx.type === "Income"
                              ? "+"
                              : tx.type === "Expense"
                              ? "-"
                              : ""}
                            {formatMoney(tx.amount, tx.currency)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  </motion.div>
                </TabsContent>

                <TabsContent value="goals" className="mt-0">
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: HERO_EASE }}
                    className="grid gap-6 md:grid-cols-2"
                  >
                    <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">
                            6-Month Emergency Fund
                          </p>
                          <p className="text-xs text-[var(--muted-foreground)]">
                            Target: June 30, 2027
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                          88.9%
                        </span>
                      </div>
                      <Progress value={88.9} />
                      <div className="flex justify-between text-xs text-[var(--muted-foreground)] tabular-nums">
                        <span>Saved: {formatMoney(40000, "USD")}</span>
                        <span>Goal: {formatMoney(45000, "USD")}</span>
                      </div>
                    </div>

                    <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">
                            Autumn Trip to Japan
                          </p>
                          <p className="text-xs text-[var(--muted-foreground)]">
                            Target: October 15, 2027
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                          61.2%
                        </span>
                      </div>
                      <Progress value={61.2} />
                      <div className="flex justify-between text-xs text-[var(--muted-foreground)] tabular-nums">
                        <span>Saved: {formatMoney(5200, "USD")}</span>
                        <span>Goal: {formatMoney(8500, "USD")}</span>
                      </div>
                    </div>
                  </motion.div>
                </TabsContent>
              </div>
            </div>
          </Tabs>
          </Reveal>
        </section>

        {/* Open Airy Capabilities Grid */}
        <section
          id="features"
          className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-20"
        >
          <Reveal>
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Everything you need, nothing in the way.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                Thoughtful personal finance tools built to keep everyday money
                calm, clear, and predictable.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={index * 0.05} y={12}>
                  <div className="group space-y-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] transition-transform duration-200 group-hover:-translate-y-0.5">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-[15px] font-semibold tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Honest Cash Flow Comparison */}
        <section
          id="invariants"
          className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-20"
        >
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 lg:col-span-6">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Saving money isn&apos;t spending.
                </h2>
                <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                  Many budgeting apps count a{" "}
                  <span className="font-medium text-[var(--foreground)]">
                    $1,500.00
                  </span>{" "}
                  transfer from checking to savings as an expense. Vaultz keeps
                  transfers separate so your monthly spending stays honest.
                </p>

                <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1">
                  <button
                    type="button"
                    onClick={() => setAccountingMode("vaultz")}
                    className={`relative cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      accountingMode === "vaultz"
                        ? "text-[var(--foreground)]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {accountingMode === "vaultz" && (
                      <motion.span
                        layoutId="cashflow-toggle-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-lg bg-[var(--surface)] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">With Vaultz</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountingMode("naive")}
                    className={`relative cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      accountingMode === "naive"
                        ? "text-[var(--foreground)]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {accountingMode === "naive" && (
                      <motion.span
                        layoutId="cashflow-toggle-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-lg bg-[var(--surface)] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">Typical apps</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={accountingMode}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: HERO_EASE }}
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4 text-xs">
                      <span className="font-medium text-[var(--foreground)]">
                        {accountingMode === "vaultz"
                          ? "Transfers kept separate"
                          : "Transfers counted as spending"}
                      </span>
                      <span
                        className={
                          accountingMode === "vaultz"
                            ? "font-medium text-[var(--accent)]"
                            : "font-medium text-[var(--danger)]"
                        }
                      >
                        {accountingMode === "vaultz" ? "Accurate" : "Inflated"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-6 py-5">
                      <div>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          Monthly spending
                        </p>
                        <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
                          {accountingMode === "vaultz"
                            ? formatMoney(2360.5, "USD")
                            : formatMoney(3860.5, "USD")}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          Savings rate
                        </p>
                        <p
                          className={`mt-1 text-2xl font-semibold tracking-tight tabular-nums ${
                            accountingMode === "vaultz"
                              ? "text-[var(--accent)]"
                              : "text-[var(--warning)]"
                          }`}
                        >
                          {accountingMode === "vaultz" ? "65.3%" : "43.2%"}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                      {accountingMode === "vaultz"
                        ? "Your $1,500.00 transfer updates both accounts cleanly without making it look like you spent extra money."
                        : "Counting savings transfers like expenses makes it look like you spent $1,500.00 more than you really did."}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Android Mobile App Showcase */}
        <section id="mobile-app" className="scroll-mt-24 py-6">
          <Reveal>
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-12">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="space-y-5 lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  Android App · v{SITE_CONFIG.androidReleaseVersion}
                </p>

                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Always with you on Android.
                </h2>

                <p className="max-w-lg text-sm leading-relaxed text-[var(--muted-foreground)]">
                  Log a coffee in one tap, even without signal. Everything stays
                  quietly in sync between your phone and computer whenever
                  you&apos;re connected.
                </p>

                <ul className="space-y-3 pt-1">
                  {MOBILE_POINTS.map((point) => {
                    const Icon = point.icon;
                    return (
                      <li
                        key={point.text}
                        className="flex items-center gap-3 text-sm text-[var(--foreground)]"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>{point.text}</span>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Button asChild size="lg" className="rounded-xl px-6">
                    <a
                      href={SITE_CONFIG.androidApkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="h-4 w-4" />
                      Download for Android
                    </a>
                  </Button>
                  <a
                    href={SITE_CONFIG.releasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                  >
                    View release notes →
                  </a>
                </div>
              </div>

              {/* Clean Minimalist Mobile Preview */}
              <div className="flex justify-center lg:col-span-5">
                <div className="vaultz-float-gentle w-full max-w-[290px] rounded-[2rem] border border-[var(--border)] bg-[var(--background)] p-3">
                  <div className="overflow-hidden rounded-[1.5rem] border border-[var(--border-subtle)] bg-[var(--surface)]">
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <VaultzLogo size={22} />
                        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2.5 py-0.5 text-[11px] font-medium">
                          Main Checking
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[var(--accent)]">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse"
                        />
                        Synced
                      </span>
                    </div>

                    <div className="space-y-3.5 p-4">
                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--background)] p-3.5">
                        <p className="text-[10px] font-medium text-[var(--muted-foreground)]">
                          Main Checking Balance
                        </p>
                        <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
                          {formatMoney(14280.45, "USD")}
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] tabular-nums">
                          <div>
                            <span className="text-[var(--muted-foreground)]">
                              Income
                            </span>
                            <p className="font-semibold text-[var(--accent)]">
                              +{formatMoney(6800, "USD")}
                            </p>
                          </div>
                          <div>
                            <span className="text-[var(--muted-foreground)]">
                              Spent
                            </span>
                            <p className="font-semibold text-[var(--danger)]">
                              -{formatMoney(1420.5, "USD")}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-1 text-center text-[10px] font-semibold">
                        <div className="rounded-lg bg-[var(--danger-soft)] py-1.5 text-[var(--danger)]">
                          Expense
                        </div>
                        <div className="rounded-lg py-1.5 text-[var(--muted-foreground)]">
                          Income
                        </div>
                        <div className="rounded-lg py-1.5 text-[var(--muted-foreground)]">
                          Transfer
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] px-3 py-2.5 text-xs">
                        <div>
                          <p className="font-medium">Morning Coffee</p>
                          <p className="text-[10px] text-[var(--muted-foreground)]">
                            Quick Log
                          </p>
                        </div>
                        <span className="font-semibold text-[var(--danger)] tabular-nums">
                          -$5.50
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-5 border-t border-[var(--border-subtle)] bg-[var(--surface)] px-1 py-2.5 text-center text-[9px] font-medium text-[var(--muted-foreground)]">
                      <span className="font-semibold text-[var(--accent)]">
                        Overview
                      </span>
                      <span>Finance</span>
                      <span>Activity</span>
                      <span>Accounts</span>
                      <span>More</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </Reveal>
        </section>

        {/* Privacy & Trust */}
        <section
          id="privacy"
          className="scroll-mt-24 py-16 sm:py-20"
        >
          <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Built around your privacy.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                Clear safeguards for your personal records, with full control to
                export or delete your account anytime.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-medium text-[var(--accent)]">
              <Link href="/privacy" className="hover:underline">
                Privacy Policy
              </Link>
              <Link href="/security" className="hover:underline">
                Security Overview
              </Link>
              <Link href="/terms" className="hover:underline">
                Terms
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-8 border-t border-[var(--border-subtle)] pt-8 md:grid-cols-3">
            {PRIVACY_PROMISES.map((item) => (
              <div key={item.title} className="space-y-2">
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
          </Reveal>
        </section>

        {/* Minimal Hairline FAQ */}
        <section
          id="faq"
          className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-20"
        >
          <Reveal>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Questions &amp; answers
            </h2>

            <div className="mt-8 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {FAQ_ITEMS.map((item) => (
                <details key={item.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-[var(--foreground)]">
                    <span>{item.question}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-[var(--muted-foreground)] transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 max-w-2xl text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Simple Closing CTA */}
        <section className="py-16 text-center sm:py-20">
          <Reveal>
            <div className="mx-auto max-w-lg space-y-5">
              <VaultzLogo size={44} className="mx-auto" />
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Ready for calmer finances?
              </h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Create your free account in under a minute on web or Android.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Button asChild size="lg" className="rounded-xl px-6">
                  <Link href={user ? "/dashboard" : "/register"}>
                    {user ? "Open dashboard" : "Start for free"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="rounded-xl px-6"
                >
                  <a
                    href={SITE_CONFIG.androidApkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="h-4 w-4 text-[var(--accent)]" />
                    Download for Android
                  </a>
                </Button>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <div className="relative z-10">
        <PublicFooter />
      </div>
      </div>
    </MotionConfig>
  );
}
