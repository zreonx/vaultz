"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeftRight,
  ArrowRight,
  PiggyBank,
  Plus,
  Wallet,
} from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { formatRecordedTime, formatTableDate } from "@/lib/utils/date";
import { formatMoney } from "@/lib/utils/currency";
import { useWorkspace } from "@/context/workspace-context";
import { useCurrentUser } from "@/hooks/use-auth";
import { DataTableShell } from "@/components/shared/data-table";
import { LedgerCardFragment } from "@/components/shared/ledger-accent";
import { PageHeader } from "@/components/shared/page-header";
import { QuickLogBar } from "@/features/dashboard/quick-log-bar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TransactionType,
  type DashboardSummaryResponse,
} from "@/types/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SimpleTooltip } from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function DashboardOverviewFeature() {
  const { data: user } = useCurrentUser();
  const {
    workspaces,
    isLoadingWorkspaces,
    selectedWorkspaceId,
    activeWorkspace,
    activeCurrencyCode,
    setSelectedWorkspaceId,
    openTransferDialog,
    openCreateTransactionDialog,
  } = useWorkspace();

  const queryUrl = activeWorkspace?.id
    ? `/api/v1/dashboard?baseCurrency=${activeCurrencyCode}&accountId=${activeWorkspace.id}`
    : `/api/v1/dashboard?baseCurrency=${activeCurrencyCode}`;

  const { data: summary, isLoading: isLoadingSummary } = useQuery({
    queryKey: ["dashboard", activeCurrencyCode, activeWorkspace?.id],
    queryFn: () => apiClient.get<DashboardSummaryResponse>(queryUrl),
    enabled: Boolean(user && activeWorkspace?.id),
  });

  const visibleRecentTransactions = summary?.recentTransactions ?? [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <PageHeader
        title="Overview"
        contextBadge={activeWorkspace?.name}
        description={
          activeWorkspace
            ? `Account activity and monthly performance for ${activeWorkspace.name} (${activeWorkspace.currencyCode}).`
            : "Account activity and financial performance."
        }
        actions={
          <>
            {workspaces.length > 1 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openTransferDialog(activeWorkspace?.id)}
                className="gap-1.5"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--accent)]" />
                Transfer
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              data-tour="add-transaction-btn"
              onClick={() => openCreateTransactionDialog()}
              className="gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Transaction
            </Button>
          </>
        }
      />

      {/* Accounts Switcher Bar */}
      <section
        data-tour="accounts-bar"
        className="space-y-2 transition-all duration-300"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Wallet className="h-3.5 w-3.5 text-[var(--accent)]" />
            <h2 className="text-xs font-medium tracking-wide text-[var(--muted-foreground)]">
              Accounts ({workspaces.length})
            </h2>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {isLoadingWorkspaces ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 space-y-1.5"
              >
                <div className="flex justify-between items-center">
                  <Skeleton className="h-4 w-12 rounded-md" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))
          ) : (
            workspaces.map((ws) => {
              const isSelected = selectedWorkspaceId === ws.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => setSelectedWorkspaceId(ws.id)}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? "border-[var(--accent)]/75 bg-[var(--accent-soft)]/35 shadow-xs"
                      : "border-[var(--border-subtle)] bg-[var(--surface)] hover:border-[var(--border)] hover:bg-[var(--surface-muted)]/30"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-[var(--muted-foreground)]">
                        {ws.currencyCode}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent)]">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                          />
                          Active
                        </span>
                      ) : (
                        <span className="truncate text-[11px] text-[var(--muted-foreground)]">
                          {ws.typeName}
                        </span>
                      )}
                    </div>
                    <div className="truncate text-[13px] font-semibold text-[var(--foreground)]">
                      {ws.name}
                    </div>
                    <div className="text-[15px] font-semibold tracking-tight tabular-nums text-[var(--foreground)]">
                      {formatMoney(ws.balance, ws.currencyCode)}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* 1-Tap Quick Log Shortcuts */}
      {activeWorkspace && <QuickLogBar account={activeWorkspace} />}

      {/* KPI Metric Strip: Strictly Scoped to Active Account */}
      {isLoadingSummary ? (
        <div className="grid divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-4 space-y-1.5">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-6 w-24 my-1" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      ) : user && summary && summary.scopedAccount && activeWorkspace ? (
        <div className="relative overflow-hidden grid divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--accent)]/25 bg-[var(--surface)] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <LedgerCardFragment />
          <div className="relative z-10 p-4 space-y-0.5">
            <p className="text-xs text-[var(--muted-foreground)]">
              {activeWorkspace.name} Balance
            </p>
            <p className="text-xl font-semibold tracking-tight tabular-nums text-[var(--foreground)]">
              {formatMoney(
                summary.scopedAccount.balance,
                summary.scopedAccount.currencyCode
              )}
            </p>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              {summary.scopedAccount.typeName} · {summary.scopedAccount.currencyCode}
            </p>
          </div>

          <div className="relative z-10 p-4 space-y-0.5">
            <p className="text-xs text-[var(--muted-foreground)]">
              Income this month
            </p>
            <p className="text-xl font-semibold tracking-tight text-[var(--accent)] tabular-nums">
              +
              {formatMoney(
                summary.scopedAccount.monthlyIncome,
                summary.scopedAccount.currencyCode
              )}
            </p>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Inflow to {activeWorkspace.name}
            </p>
          </div>

          <div className="relative z-10 p-4 space-y-0.5">
            <p className="text-xs text-[var(--muted-foreground)]">
              Spent this month
            </p>
            <p className="text-xl font-semibold tracking-tight text-[var(--danger)] tabular-nums">
              -
              {formatMoney(
                summary.scopedAccount.monthlyExpense,
                summary.scopedAccount.currencyCode
              )}
            </p>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Outflow from {activeWorkspace.name}
            </p>
          </div>

          <div className="relative z-10 p-4 space-y-0.5">
            <p className="text-xs text-[var(--muted-foreground)]">
              Net cash flow
            </p>
            <p
              className={`text-xl font-semibold tracking-tight tabular-nums ${
                summary.scopedAccount.monthlyNetCashFlow >= 0
                  ? "text-[var(--accent)]"
                  : "text-[var(--danger)]"
              }`}
            >
              {summary.scopedAccount.monthlyNetCashFlow >= 0 ? "+" : ""}
              {formatMoney(
                summary.scopedAccount.monthlyNetCashFlow,
                summary.scopedAccount.currencyCode
              )}
            </p>
            <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
              Transfers: {formatMoney(summary.scopedAccount.monthlyTransfersVolume, summary.scopedAccount.currencyCode)}
            </p>
          </div>
        </div>
      ) : null}

          <section className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <DataTableShell
                title={
                  activeWorkspace
                    ? `Recent Activity in ${activeWorkspace.name}`
                    : "Recent Activity"
                }
                description={
                  activeWorkspace
                    ? `Latest transactions scoped to ${activeWorkspace.name} (${activeWorkspace.currencyCode}).`
                    : "Latest deposits, expenses, and account transfers."
                }
                actions={
                  <Button asChild variant="ghost" size="sm" className="gap-1 text-xs hover:text-[var(--accent)]">
                    <Link href="/transactions">
                      View All <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                }
                isLoading={isLoadingSummary}
                loadingColumns={3}
                loadingRows={5}
                isEmpty={visibleRecentTransactions.length === 0}
                emptyTitle="No transactions recorded yet"
                emptyDescription="Record an income, expense, or transfer funds between accounts."
                emptyIcon={
                  <ArrowLeftRight className="h-4 w-4 text-[var(--muted-foreground)] mt-0.5" />
                }
                emptyAction={
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openCreateTransactionDialog()}
                    className="gap-1.5 shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Transaction
                  </Button>
                }
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Account &amp; Description</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleRecentTransactions.map((tx) => {
                      const isCrossCurrencyTransfer =
                        tx.type === TransactionType.Transfer &&
                        tx.destinationCurrencyCode &&
                        tx.destinationCurrencyCode !== tx.currencyCode &&
                        tx.destinationAmount;

                      return (
                        <TableRow key={tx.id}>
                          <TableCell className="tabular-nums text-xs">
                            <div className="font-medium text-[var(--foreground)]">
                              {formatTableDate(tx.occurredOn)}
                            </div>
                            {tx.createdAtUtc && (
                              <SimpleTooltip content={`Recorded at ${new Date(tx.createdAtUtc).toLocaleString()}`}>
                                <div className="text-[11px] text-[var(--muted-foreground)] cursor-default">
                                  {formatRecordedTime(tx.createdAtUtc)}
                                </div>
                              </SimpleTooltip>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {tx.description}
                            </div>
                            <div className="text-xs text-[var(--muted-foreground)]">
                              {tx.accountName}
                              {tx.destinationAccountName
                                ? ` → ${tx.destinationAccountName}`
                                : ""}
                            </div>
                          </TableCell>
                          <TableCell
                            className={`text-right font-semibold tabular-nums ${
                              tx.type === TransactionType.Income
                                ? "text-[var(--accent)]"
                                : tx.type === TransactionType.Expense
                                  ? "text-[var(--danger)]"
                                  : ""
                            }`}
                          >
                            <div>
                              {formatMoney(tx.amount, tx.currencyCode)}
                            </div>
                            {isCrossCurrencyTransfer && (
                              <div className="text-[11px] font-normal text-[var(--accent)]">
                                →{" "}
                                {formatMoney(
                                  tx.destinationAmount!,
                                  tx.destinationCurrencyCode!
                                )}
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </DataTableShell>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Monthly Finance & Pacing</CardTitle>
                    <CardDescription>
                      {activeWorkspace
                        ? `Monthly budgets for ${activeWorkspace.name}`
                        : summary
                          ? `Spending pace for ${summary.year}-${String(summary.month).padStart(2, "0")}`
                          : "Spending pace for current cycle"}
                    </CardDescription>
                  </div>
                  <Button asChild variant="ghost" size="sm" className="hover:text-[var(--accent)]">
                    <Link href="/monthly-finance">
                      Manage <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {isLoadingSummary ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="space-y-2 py-1">
                        <div className="flex justify-between">
                          <Skeleton className="h-3.5 w-24" />
                          <Skeleton className="h-3.5 w-28" />
                        </div>
                        <Skeleton className="h-2 w-full rounded-full" />
                      </div>
                    ))
                  ) : !summary || summary.budgets.length === 0 ? (
                    <Alert variant="muted">
                      <AlertTitle>No active monthly plan yet</AlertTitle>
                      <AlertDescription>
                        Allocate your available cash into monthly budgets (e.g. 50/30/20) under Monthly Finance.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    summary.budgets.map((b) => (
                      <div
                        key={b.id}
                        className="space-y-1.5 rounded-xl p-2 transition-colors hover:bg-[var(--surface-muted)]/50"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{
                                backgroundColor: b.categoryColorHex || "var(--accent)",
                              }}
                            />
                            <span className="font-semibold text-[var(--foreground)] truncate">
                              {b.categoryName}
                            </span>
                            {!activeWorkspace && b.accountName && (
                              <Badge
                                variant="neutral"
                                className="text-[10px] px-1.5 py-0 shrink-0"
                              >
                                {b.accountName}
                              </Badge>
                            )}
                          </div>
                          <span
                            className={`text-[11px] font-semibold tabular-nums shrink-0 ml-2 ${
                              b.isOverBudget
                                ? "text-[var(--danger)]"
                                : "text-[var(--accent)]"
                            }`}
                          >
                            {b.isOverBudget
                              ? `Over by ${formatMoney(Math.abs(b.remainingAmount), b.currencyCode)}`
                              : `${formatMoney(b.remainingAmount, b.currencyCode)} left`}
                          </span>
                        </div>
                        <Progress
                          value={b.utilizationPercent}
                          indicatorClassName={
                            b.isOverBudget
                              ? "bg-[var(--danger)]"
                              : "bg-[var(--accent)]"
                          }
                        />
                        <div className="flex justify-between text-[11px] text-[var(--muted-foreground)] tabular-nums">
                          <span>
                            Spent: {formatMoney(b.spentAmount, b.currencyCode)} of{" "}
                            {formatMoney(b.limitAmount, b.currencyCode)}
                          </span>
                          <span>{b.utilizationPercent.toFixed(0)}%</span>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Savings Goals</CardTitle>
                    <CardDescription>
                      {activeWorkspace
                        ? `Goals linked to ${activeWorkspace.name}`
                        : "Progress toward your future plans"}
                    </CardDescription>
                  </div>
                  <Button asChild variant="ghost" size="sm" className="hover:text-[var(--accent)]">
                    <Link href="/savings">
                      View Goals <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {isLoadingSummary ? (
                    Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="space-y-2 py-1">
                        <div className="flex justify-between">
                          <Skeleton className="h-3.5 w-28" />
                          <Skeleton className="h-3.5 w-24" />
                        </div>
                        <Skeleton className="h-2 w-full rounded-full" />
                      </div>
                    ))
                  ) : !summary || summary.savingsGoals.length === 0 ? (
                    <Alert variant="muted">
                      <PiggyBank className="h-4 w-4 text-[var(--accent)]" />
                      <AlertTitle>No savings goals yet</AlertTitle>
                      <AlertDescription>
                        Create a goal in Savings Goals to start setting money
                        aside.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    summary.savingsGoals.map((g) => (
                      <div key={g.id} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium">{g.name}</span>
                          <span className="tabular-nums text-[var(--muted-foreground)]">
                            {formatMoney(g.currentAmount, g.currencyCode)} /{" "}
                            {formatMoney(g.targetAmount, g.currencyCode)}
                          </span>
                        </div>
                        <Progress value={g.progressPercent} />
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </section>
    </div>
  );
}
