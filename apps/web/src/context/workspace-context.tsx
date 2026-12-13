"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeftRight, Globe, Pencil, Plus, Trash2, Wallet } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import {
  CURRENCY_METADATA,
  convertReferenceAmount,
  formatMoney,
  getReferenceExchangeRate,
  type SupportedCurrencyCode,
} from "@/lib/utils/currency";
import { useCurrentUser } from "@/hooks/use-auth";
import { useExchangeRates } from "@/hooks/use-exchange-rates";
import {
  AccountType,
  TransactionType,
  type AccountResponse,
  type TransactionResponse,
} from "@/types/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { toast } from "@/components/ui/toast";
import { CreateTransactionDialog } from "@/components/shared/create-transaction-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SearchableCurrencySelect } from "@/components/shared/searchable-currency-select";
import { CurrencyIcon } from "@/components/shared/currency-icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STORAGE_KEY = "vaultz.active_account_id";

interface WorkspaceContextValue {
  workspaces: AccountResponse[];
  isLoadingWorkspaces: boolean;
  selectedWorkspaceId: string; // "all" or account.id
  activeWorkspace: AccountResponse | null;
  defaultWorkspace: AccountResponse | null;
  activeCurrencyCode: string;
  setSelectedWorkspaceId: (id: string) => void;
  openCreateWorkspaceDialog: () => void;
  openEditWorkspaceDialog: (workspaceId?: string) => void;
  openDeleteWorkspaceDialog: (workspaceId?: string) => void;
  openTransferDialog: (fromWorkspaceId?: string, toWorkspaceId?: string) => void;
  openCreateTransactionDialog: (
    initialType?: TransactionType,
    initialAccountId?: string,
    lockAccount?: boolean
  ) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider.");
  }
  return ctx;
}

function getLocalTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const { data: fxRates } = useExchangeRates();
  const queryClient = useQueryClient();

  const { data: workspaces = [], isLoading: isLoadingWorkspaces } = useQuery({
    queryKey: ["accounts"],
    queryFn: () => apiClient.get<AccountResponse[]>("/api/v1/accounts"),
    enabled: Boolean(user),
  });

  // If user is authenticated but has no accounts, redirect them to complete onboarding
  useEffect(() => {
    if (!isLoadingWorkspaces && user && workspaces.length === 0) {
      router.replace("/onboarding");
    }
  }, [isLoadingWorkspaces, user, workspaces.length, router]);

  const [selectedWorkspaceId, setSelectedWorkspaceIdState] =
    useState<string>("");

  // Load saved account selection (ignoring legacy "all")
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && saved !== "all") {
        setSelectedWorkspaceIdState(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Ensure selectedWorkspaceId always refers to a valid existing account
  useEffect(() => {
    if (!isLoadingWorkspaces && workspaces.length > 0) {
      const exists = workspaces.some((w) => w.id === selectedWorkspaceId);
      if (!exists) {
        const preferredId =
          workspaces.find((w) => w.isDefault)?.id ?? workspaces[0]?.id;
        if (preferredId) {
          setSelectedWorkspaceIdState(preferredId);
          try {
            window.localStorage.setItem(STORAGE_KEY, preferredId);
          } catch {
            // Ignore
          }
        }
      }
    }
  }, [isLoadingWorkspaces, workspaces, selectedWorkspaceId]);

  const setSelectedWorkspaceId = useCallback((id: string) => {
    if (!id || id === "all") return;
    setSelectedWorkspaceIdState(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const defaultWorkspace = useMemo(
    () => workspaces.find((w) => w.isDefault) ?? workspaces[0] ?? null,
    [workspaces]
  );

  const activeWorkspace = useMemo(
    () =>
      workspaces.find((w) => w.id === selectedWorkspaceId) ??
      defaultWorkspace ??
      null,
    [selectedWorkspaceId, workspaces, defaultWorkspace]
  );

  const activeCurrencyCode =
    activeWorkspace?.currencyCode ?? user?.defaultCurrencyCode ?? "USD";

  // --- Create New Account Modal State ---
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<number>(AccountType.Checking);
  const [newCurrency, setNewCurrency] = useState<string>("USD");
  const [newInitialBalance, setNewInitialBalance] = useState<string>("0");
  const [newIsDefault, setNewIsDefault] = useState<boolean>(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const openCreateWorkspaceDialog = useCallback(() => {
    setNewName("");
    setNewType(AccountType.Checking);
    setNewCurrency(activeCurrencyCode);
    setNewInitialBalance("0");
    setNewIsDefault(workspaces.length === 0);
    setCreateError(null);
    setIsCreateOpen(true);
  }, [activeCurrencyCode, workspaces.length]);

  const createWorkspaceMutation = useMutation({
    mutationFn: (payload: {
      name: string;
      type: number;
      currencyCode: string;
      initialBalance: number;
      isDefault: boolean;
    }) => apiClient.post<AccountResponse>("/api/v1/accounts", payload),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: ["accounts"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setSelectedWorkspaceId(created.id);
      setIsCreateOpen(false);
      toast.success(`Account "${created.name}" created successfully!`);
    },
    onError: (err) => {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not create account. Please check your details.";
      setCreateError(msg);
      toast.error(msg);
    },
  });

  const handleCreateSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setCreateError(null);

    if (!newName.trim()) {
      setCreateError("Please enter an account name.");
      return;
    }

    createWorkspaceMutation.mutate({
      name: newName.trim(),
      type: newType,
      currencyCode: newCurrency,
      initialBalance: Number(newInitialBalance) || 0,
      isDefault: newIsDefault,
    });
  };

  // --- Edit Account Modal State ---
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState<AccountResponse | null>(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState<number>(AccountType.Checking);
  const [editError, setEditError] = useState<string | null>(null);

  const openEditWorkspaceDialog = useCallback(
    (workspaceId?: string) => {
      const target = workspaceId
        ? workspaces.find((w) => w.id === workspaceId)
        : activeWorkspace;
      if (!target) return;
      setEditingWorkspace(target);
      setEditName(target.name);
      setEditType(target.type);
      setEditError(null);
      setIsEditOpen(true);
    },
    [activeWorkspace, workspaces]
  );

  const updateWorkspaceMutation = useMutation({
    mutationFn: (payload: { id: string; name: string; type: number }) =>
      apiClient.put<AccountResponse>(`/api/v1/accounts/${payload.id}`, {
        name: payload.name,
        type: payload.type,
      }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["accounts"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setIsEditOpen(false);
      toast.success(`Account renamed to "${updated.name}" successfully!`);
    },
    onError: (err) => {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not update account. Please try again.";
      setEditError(msg);
      toast.error(msg);
    },
  });

  const handleEditSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setEditError(null);

    if (!editName.trim()) {
      setEditError("Please enter an account name.");
      return;
    }

    if (!editingWorkspace) return;

    updateWorkspaceMutation.mutate({
      id: editingWorkspace.id,
      name: editName.trim(),
      type: editType,
    });
  };

  // --- Delete Account Modal State ---
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingWorkspace, setDeletingWorkspace] = useState<AccountResponse | null>(null);

  const openDeleteWorkspaceDialog = useCallback(
    (workspaceId?: string) => {
      const target = workspaceId
        ? workspaces.find((w) => w.id === workspaceId)
        : activeWorkspace;
      if (!target) return;
      setDeletingWorkspace(target);
      setIsDeleteOpen(true);
    },
    [activeWorkspace, workspaces]
  );

  const deleteWorkspaceMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/api/v1/accounts/${id}`),
    onSuccess: (_data, deletedId) => {
      const currentAccounts =
        queryClient.getQueryData<AccountResponse[]>(["accounts"]) ?? workspaces;
      const remaining = currentAccounts.filter((w) => w.id !== deletedId);

      queryClient.setQueryData<AccountResponse[]>(["accounts"], remaining);

      if (
        selectedWorkspaceId === deletedId ||
        !remaining.some((w) => w.id === selectedWorkspaceId)
      ) {
        const nextWorkspace =
          remaining.find((w) => w.isDefault) ?? remaining[0];
        if (nextWorkspace) {
          setSelectedWorkspaceId(nextWorkspace.id);
        }
      }

      queryClient.removeQueries({ queryKey: ["account-allocations", deletedId] });
      queryClient.removeQueries({ queryKey: ["quick-log-presets", deletedId] });

      void queryClient.invalidateQueries({ queryKey: ["accounts"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      void queryClient.invalidateQueries({ queryKey: ["account-allocations"] });
      void queryClient.invalidateQueries({ queryKey: ["quick-log-presets"] });
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      void queryClient.invalidateQueries({ queryKey: ["savings-goals"] });
      void queryClient.invalidateQueries({ queryKey: ["lending"] });
      void queryClient.invalidateQueries({ queryKey: ["recurring-transactions"] });
      void queryClient.invalidateQueries({ queryKey: ["reports"] });

      setIsDeleteOpen(false);
      setDeletingWorkspace(null);
      toast.success("Account deleted successfully.");
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : "Failed to delete account.";
      toast.error(msg);
    },
  });

  // --- Create Transaction Modal State ---
  const [isTransactionOpen, setIsTransactionOpen] = useState(false);
  const [txInitialType, setTxInitialType] = useState<TransactionType>(
    TransactionType.Expense
  );
  const [txInitialAccountId, setTxInitialAccountId] = useState<string>("");
  const [txLockAccount, setTxLockAccount] = useState<boolean>(false);

  const openCreateTransactionDialog = useCallback(
    (
      initialType?: TransactionType,
      initialAccountId?: string,
      lockAccount: boolean = false
    ) => {
      setTxInitialType(initialType ?? TransactionType.Expense);
      setTxInitialAccountId(
        initialAccountId ?? activeWorkspace?.id ?? workspaces[0]?.id ?? ""
      );
      setTxLockAccount(lockAccount);
      setIsTransactionOpen(true);
    },
    [activeWorkspace, workspaces]
  );

  // --- Transfer Between Accounts Modal State ---
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [fromId, setFromId] = useState<string>("");
  const [toId, setToId] = useState<string>("");
  const [transferAmount, setTransferAmount] = useState<string>("");
  const [destinationAmount, setDestinationAmount] = useState<string>("");
  const [transferDate, setTransferDate] = useState<string>(getLocalTodayIso());
  const [transferDescription, setTransferDescription] = useState<string>(
    "Account Transfer"
  );
  const [transferError, setTransferError] = useState<string | null>(null);

  const openTransferDialog = useCallback(
    (initialFromId?: string, initialToId?: string) => {
      const defaultFrom =
        initialFromId ||
        activeWorkspace?.id ||
        workspaces[0]?.id ||
        "";
      const defaultTo =
        initialToId ||
        workspaces.find((w) => w.id !== defaultFrom)?.id ||
        "";

      setFromId(defaultFrom);
      setToId(defaultTo);
      setTransferAmount("");
      setDestinationAmount("");
      setTransferDate(getLocalTodayIso());
      setTransferDescription("Transfer between accounts");
      setTransferError(null);
      setIsTransferOpen(true);
    },
    [activeWorkspace, workspaces]
  );

  const fromWorkspace = workspaces.find((w) => w.id === fromId);
  const toWorkspace = workspaces.find((w) => w.id === toId);
  const isCrossCurrency =
    Boolean(fromWorkspace) &&
    Boolean(toWorkspace) &&
    fromWorkspace!.currencyCode !== toWorkspace!.currencyCode;

  useEffect(() => {
    const numericAmount = Number(transferAmount) || 0;
    if (isCrossCurrency && fromWorkspace && toWorkspace && numericAmount > 0) {
      const converted = convertReferenceAmount(
        numericAmount,
        fromWorkspace.currencyCode,
        toWorkspace.currencyCode
      );
      setDestinationAmount(String(converted));
    } else if (!isCrossCurrency && numericAmount > 0) {
      setDestinationAmount(String(numericAmount));
    } else {
      setDestinationAmount("");
    }
  }, [transferAmount, isCrossCurrency, fromWorkspace, toWorkspace, fxRates]);

  const transferMutation = useMutation({
    mutationFn: (payload: {
      accountId: string;
      destinationAccountId: string;
      type: number;
      amount: number;
      destinationAmount: number | null;
      occurredOn: string;
      description: string;
    }) => apiClient.post<TransactionResponse>("/api/v1/transactions", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["accounts"] });
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["reports"] });
      setIsTransferOpen(false);
      toast.success("Transfer completed successfully!");
    },
    onError: (err) => {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not complete transfer between accounts.";
      setTransferError(msg);
      toast.error(msg);
    },
  });

  const handleTransferSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setTransferError(null);

    if (!fromId || !toId) {
      setTransferError("Please select both a source and destination account.");
      return;
    }

    if (fromId === toId) {
      setTransferError(
        "Source and destination accounts must be different."
      );
      return;
    }

    const parsedAmount = Number(transferAmount);
    if (!parsedAmount || parsedAmount <= 0) {
      setTransferError("Please enter a transfer amount greater than zero.");
      return;
    }

    const parsedDestAmount = Number(destinationAmount);

    transferMutation.mutate({
      accountId: fromId,
      destinationAccountId: toId,
      type: TransactionType.Transfer,
      amount: parsedAmount,
      destinationAmount:
        isCrossCurrency && parsedDestAmount > 0 ? parsedDestAmount : null,
      occurredOn: transferDate,
      description: transferDescription.trim() || "Account Transfer",
    });
  };

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      workspaces,
      isLoadingWorkspaces,
      selectedWorkspaceId,
      activeWorkspace,
      defaultWorkspace,
      activeCurrencyCode,
      setSelectedWorkspaceId,
      openCreateWorkspaceDialog,
      openEditWorkspaceDialog,
      openDeleteWorkspaceDialog,
      openTransferDialog,
      openCreateTransactionDialog,
    }),
    [
      workspaces,
      isLoadingWorkspaces,
      selectedWorkspaceId,
      activeWorkspace,
      defaultWorkspace,
      activeCurrencyCode,
      setSelectedWorkspaceId,
      openCreateWorkspaceDialog,
      openEditWorkspaceDialog,
      openDeleteWorkspaceDialog,
      openTransferDialog,
      openCreateTransactionDialog,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}

      {/* Global Dialog 1: Create New Account */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90dvh] flex flex-col p-0 overflow-hidden gap-0">
          <DialogHeader className="px-6 pt-5 pb-3.5 border-b border-[var(--border-subtle)] shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[var(--accent)]" />
              Add New Account
            </DialogTitle>
            <DialogDescription>
              Each account operates in a single fixed currency. You can create
              as many accounts as you need and transfer between them anytime.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="overflow-y-auto px-6 py-4 space-y-4 flex-1 min-h-0">
            {createError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Could not create account</AlertTitle>
                <AlertDescription>{createError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="global-acc-name">Account Name</Label>
              <Input
                id="global-acc-name"
                placeholder="e.g., Primary Checking, Seoul Savings, Cash Wallet"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5 min-w-0">
                <Label htmlFor="global-acc-type">Account Type</Label>
                <Select
                  value={String(newType)}
                  onValueChange={(v) => setNewType(Number(v))}
                >
                  <SelectTrigger id="global-acc-type" aria-label="Account Type">
                    <SelectValue placeholder="Checking" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={String(AccountType.Checking)}>
                      Checking
                    </SelectItem>
                    <SelectItem value={String(AccountType.Savings)}>
                      Savings
                    </SelectItem>
                    <SelectItem value={String(AccountType.Cash)}>
                      Cash Wallet
                    </SelectItem>
                    <SelectItem value={String(AccountType.CreditCard)}>
                      Credit Card
                    </SelectItem>
                    <SelectItem value={String(AccountType.Investment)}>
                      Investment
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="global-acc-currency">
                  Account Currency
                </Label>
                <SearchableCurrencySelect
                  id="global-acc-currency"
                  value={newCurrency}
                  onValueChange={setNewCurrency}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="global-acc-balance">
                Starting Balance ({newCurrency})
              </Label>
              <div className="relative">
                <div className="absolute left-3 top-2.5 h-4 w-4 flex items-center justify-center text-[var(--muted-foreground)] pointer-events-none">
                  <CurrencyIcon currency={newCurrency} className="h-4 w-4 text-[var(--muted-foreground)]" />
                </div>
                <Input
                  id="global-acc-balance"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="pl-9 tabular-nums font-medium [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  value={newInitialBalance}
                  onChange={(e) => setNewInitialBalance(e.target.value)}
                />
              </div>
              <p className="text-[11px] text-[var(--muted-foreground)]">
                All transactions inside this account will be recorded in{" "}
                <strong>{newCurrency}</strong>.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="global-acc-default"
                className="h-4 w-4 rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
                checked={newIsDefault}
                onChange={(e) => setNewIsDefault(e.target.checked)}
              />
              <Label
                htmlFor="global-acc-default"
                className="cursor-pointer text-xs font-normal text-[var(--muted-foreground)] select-none"
              >
                Set as default account
              </Label>
            </div>
            </div>

            <DialogFooter className="px-6 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--surface-muted)]/40">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createWorkspaceMutation.isPending}
              >
                <Plus className="h-4 w-4" />
                {createWorkspaceMutation.isPending
                  ? "Adding…"
                  : "Add Account"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Global Dialog 2: Transfer Between Accounts (Same or Different Currency) */}
      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col p-0 overflow-hidden gap-0">
          <DialogHeader className="px-6 pt-5 pb-3.5 border-b border-[var(--border-subtle)] shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4 text-[var(--accent)]" />
              Transfer Between Accounts
            </DialogTitle>
            <DialogDescription>
              Move funds between any two accounts—whether they share the same
              currency or use different currencies.
            </DialogDescription>
          </DialogHeader>

          {workspaces.length < 2 ? (
            <div className="space-y-4 px-6 py-4">
              <Alert variant="muted">
                <Wallet className="h-4 w-4" />
                <AlertTitle>Add a second account to transfer</AlertTitle>
                <AlertDescription>
                  You currently have {workspaces.length} account. Create another
                  account (in the same or a different currency) to transfer money
                  between them.
                </AlertDescription>
              </Alert>
              <DialogFooter>
                <Button
                  type="button"
                  onClick={() => {
                    setIsTransferOpen(false);
                    openCreateWorkspaceDialog();
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add Another Account
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <form onSubmit={handleTransferSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="overflow-y-auto px-6 py-4 space-y-4 flex-1 min-h-0">
              {transferError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Could not complete transfer</AlertTitle>
                  <AlertDescription>{transferError}</AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5 min-w-0">
                  <Label>From Account</Label>
                  <div className="flex h-10 items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--background)]/65 px-3 text-xs">
                    <span className="truncate font-semibold text-[var(--foreground)]">
                      {fromWorkspace?.name} ({fromWorkspace?.currencyCode})
                    </span>
                    <span className="ml-2 shrink-0 text-[11px] tabular-nums text-[var(--muted-foreground)]">
                      {fromWorkspace &&
                        formatMoney(
                          fromWorkspace.balance,
                          fromWorkspace.currencyCode
                        )}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="transfer-to-acc">To Account</Label>
                  <Select value={toId} onValueChange={setToId}>
                    <SelectTrigger
                      id="transfer-to-acc"
                      aria-label="To Account"
                    >
                      <SelectValue placeholder="Select destination" />
                    </SelectTrigger>
                    <SelectContent>
                      {workspaces
                        .filter((ws) => ws.id !== fromId)
                        .map((ws) => (
                          <SelectItem key={ws.id} value={ws.id}>
                            {ws.name} ({ws.currencyCode} ·{" "}
                            {formatMoney(ws.balance, ws.currencyCode)})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="transfer-amount">
                    Amount Sent{" "}
                    {fromWorkspace ? `(${fromWorkspace.currencyCode})` : ""}
                  </Label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--muted-foreground)]">
                      <CurrencyIcon
                        currency={fromWorkspace?.currencyCode ?? "USD"}
                        className="h-4 w-4"
                      />
                    </div>
                    <Input
                      id="transfer-amount"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="pl-8 tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      value={transferAmount}
                      onChange={(e) => setTransferAmount(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="transfer-date">Date</Label>
                  <DatePicker
                    id="transfer-date"
                    aria-label="Transfer Date"
                    value={transferDate}
                    onChange={setTransferDate}
                  />
                </div>
              </div>

              {fromWorkspace && toWorkspace && (
                <Alert variant="muted">
                  <Globe className="h-4 w-4" />
                  <AlertTitle className="flex items-center justify-between text-xs">
                    <span>
                      {isCrossCurrency
                        ? `Cross-Currency Transfer (${fromWorkspace.currencyCode} → ${toWorkspace.currencyCode})`
                        : `Same-Currency Transfer (${fromWorkspace.currencyCode})`}
                    </span>
                    <Badge variant="default" className="tabular-nums">
                      1 {fromWorkspace.currencyCode} ={" "}
                      {getReferenceExchangeRate(
                        fromWorkspace.currencyCode,
                        toWorkspace.currencyCode
                      )}{" "}
                      {toWorkspace.currencyCode}
                    </Badge>
                  </AlertTitle>
                  {isCrossCurrency ? (
                    <AlertDescription className="mt-2 space-y-2">
                      <p>
                        Converted using{" "}
                        {fxRates?.isLiveFeedActive
                          ? "live market exchange rates"
                          : "reference exchange rates"}
                        . You can adjust the exact amount received in{" "}
                        <strong>{toWorkspace.name}</strong> below:
                      </p>
                      <div className="space-y-1">
                        <Label
                          htmlFor="transfer-dest-amount"
                          className="text-[11px]"
                        >
                          Amount Received in {toWorkspace.name} (
                          {toWorkspace.currencyCode})
                        </Label>
                        <Input
                          id="transfer-dest-amount"
                          type="number"
                          step="0.01"
                          className="h-8 text-xs tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                          value={destinationAmount}
                          onChange={(e) => setDestinationAmount(e.target.value)}
                        />
                      </div>
                    </AlertDescription>
                  ) : (
                    <AlertDescription className="mt-1">
                      Both accounts use{" "}
                      <strong>
                        {fromWorkspace.currencyCode} (
                        {
                          CURRENCY_METADATA[
                            fromWorkspace.currencyCode as SupportedCurrencyCode
                          ]?.name ?? fromWorkspace.currencyCode
                        }
                        )
                      </strong>
                      , so the exact same amount will be credited to{" "}
                      <strong>{toWorkspace.name}</strong>.
                    </AlertDescription>
                  )}
                </Alert>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="transfer-desc">Note / Description</Label>
                <Textarea
                  id="transfer-desc"
                  rows={2}
                  placeholder="Transfer between accounts"
                  value={transferDescription}
                  onChange={(e) => setTransferDescription(e.target.value)}
                  required
                />
              </div>

              {toWorkspace && (
                <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    <span>Destination Account</span>
                    <Badge variant="default" className="font-mono text-[10px]">
                      {toWorkspace.currencyCode}
                    </Badge>
                  </div>
                  <div className="text-sm font-bold text-[var(--foreground)]">
                    {toWorkspace.name}
                  </div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    Funds will be deposited directly into <strong>{toWorkspace.name}</strong>.
                  </div>
                </div>
              )}
              </div>

              <DialogFooter className="px-6 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--surface-muted)]/40">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsTransferOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={transferMutation.isPending}>
                  <ArrowLeftRight className="h-4 w-4" />
                  {transferMutation.isPending
                    ? "Transferring…"
                    : "Complete Transfer"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      {/* Global Dialog 3: Edit Account */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90dvh] flex flex-col p-0 overflow-hidden gap-0">
          <DialogHeader className="px-6 pt-5 pb-3.5 border-b border-[var(--border-subtle)] shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-4 w-4 text-[var(--accent)]" />
              Edit Account
            </DialogTitle>
            <DialogDescription>
              Update the name or classification of your financial account.
            </DialogDescription>
          </DialogHeader>

          {editingWorkspace && (
            <form onSubmit={handleEditSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="overflow-y-auto px-6 py-4 space-y-4 flex-1 min-h-0">
              {editError && (
                <div className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/10 p-3 text-xs text-[var(--danger)]">
                  {editError}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="edit-account-name">Account Name</Label>
                <Input
                  id="edit-account-name"
                  placeholder="e.g. Main Checking, Daily Cash"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="edit-account-type">Account Type</Label>
                  <Select
                    value={String(editType)}
                    onValueChange={(val) => setEditType(Number(val))}
                  >
                    <SelectTrigger id="edit-account-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={String(AccountType.Checking)}>
                        Checking
                      </SelectItem>
                      <SelectItem value={String(AccountType.Savings)}>
                        Savings
                      </SelectItem>
                      <SelectItem value={String(AccountType.CreditCard)}>
                        Credit Card
                      </SelectItem>
                      <SelectItem value={String(AccountType.Cash)}>
                        Cash
                      </SelectItem>
                      <SelectItem value={String(AccountType.Investment)}>
                        Investment
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <Label>Fixed Currency</Label>
                  <div className="flex h-10 items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/50 px-3 text-xs text-[var(--muted-foreground)]">
                    <span className="font-semibold text-[var(--foreground)]">
                      {editingWorkspace.currencyCode}
                    </span>
                    <Badge variant="neutral" className="text-[10px]">
                      Locked
                    </Badge>
                  </div>
                  <p className="text-[10px] text-[var(--muted-foreground)]">
                    Currency is locked to preserve ledger integrity.
                  </p>
                </div>
              </div>
              </div>

              <DialogFooter className="px-6 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--surface-muted)]/40 flex-row flex-wrap items-center justify-between sm:justify-between gap-2">
                {workspaces.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      const targetId = editingWorkspace.id;
                      setIsEditOpen(false);
                      openDeleteWorkspaceDialog(targetId);
                    }}
                    className="text-red-500 hover:text-red-600 hover:bg-red-500/10 gap-1.5 text-xs mr-auto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Account
                  </Button>
                ) : (
                  <div />
                )}
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditOpen(false)}
                    disabled={updateWorkspaceMutation.isPending}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={updateWorkspaceMutation.isPending}
                  >
                    {updateWorkspaceMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Global Dialog 4: Create Transaction */}
      <CreateTransactionDialog
        open={isTransactionOpen}
        onOpenChange={setIsTransactionOpen}
        defaultAccountId={txInitialAccountId}
        defaultType={txInitialType}
        lockAccount={txLockAccount}
      />

      {/* Global Dialog 5: Delete Account Confirmation */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <Trash2 className="h-4 w-4" />
              Delete Financial Account
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete{" "}
              <strong className="text-[var(--foreground)]">
                {deletingWorkspace?.name}
              </strong>
              ?
            </DialogDescription>
          </DialogHeader>

          {workspaces.length <= 1 ? (
            <div className="space-y-4 py-2">
              <Alert variant="muted">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Cannot Delete Only Account</AlertTitle>
                <AlertDescription>
                  You cannot delete your only account. Vaultz requires at least one active account to function.
                </AlertDescription>
              </Alert>
              <DialogFooter>
                <Button type="button" onClick={() => setIsDeleteOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-4 py-1">
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs text-red-600 dark:text-red-400 space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  This action is permanent and cannot be undone.
                </p>
                <p className="text-[11px] leading-relaxed text-red-600/90 dark:text-red-400/90">
                  Deleting this account will permanently delete all its recorded
                  transactions, budget allocations, and history. If this was your
                  default account, default status will automatically reassign to another account.
                </p>
              </div>

              {deletingWorkspace && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--background)]/65 p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Account Name:</span>
                    <span className="font-semibold text-[var(--foreground)]">{deletingWorkspace.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Current Balance:</span>
                    <span className="font-semibold tabular-nums text-[var(--foreground)]">
                      {formatMoney(deletingWorkspace.balance, deletingWorkspace.currencyCode)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Base Currency:</span>
                    <span className="font-semibold text-[var(--foreground)]">{deletingWorkspace.currencyCode}</span>
                  </div>
                </div>
              )}

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDeleteOpen(false)}
                  disabled={deleteWorkspaceMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    if (deletingWorkspace) {
                      deleteWorkspaceMutation.mutate(deletingWorkspace.id);
                    }
                  }}
                  disabled={deleteWorkspaceMutation.isPending}
                >
                  {deleteWorkspaceMutation.isPending ? "Deleting..." : "Delete Account"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </WorkspaceContext.Provider>
  );
}
