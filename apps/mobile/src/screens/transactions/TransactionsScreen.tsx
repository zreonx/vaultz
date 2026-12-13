import React, { useState, useEffect, useCallback } from "react";
import {
  Alert,
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "@react-navigation/native";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useOfflineSync } from "@/context/OfflineSyncContext";
import { useTheme } from "@/context/ThemeContext";
import { ScreenWrapper } from "@/components/ui/ScreenWrapper";
import { Header } from "@/components/shared/Header";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { PressableScale } from "@/components/ui/PressableScale";
import { CreateTransactionModal } from "./CreateTransactionModal";
import { transactionsApi } from "@/api/transactions";
import { TransactionDto, TransactionType } from "@/types/api";
import { typography, radius, spacing } from "@/theme/tokens";
import { formatMoney } from "@/utils/currency";
import { formatDate } from "@/utils/date";
import { haptics } from "@/utils/haptics";

const FILTER_TABS = ["All", "Expense", "Income", "Transfer"] as const;

export const TransactionsScreen: React.FC = () => {
  const { activeWorkspace, hideBalance, refetchAll } = useWorkspace();
  const {
    pendingQueue,
    pendingCount,
    isSyncing,
    syncVersion,
    syncQueue,
    removeQueuedTransaction,
  } = useOfflineSync();
  const { colors, isDark } = useTheme();
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selectedTab, setSelectedTab] =
    useState<(typeof FILTER_TABS)[number]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionDto | null>(null);

  // Debounce search input cleanly
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Map pending offline items for the active workspace
  const offlineTxList: TransactionDto[] = React.useMemo(() => {
    return pendingQueue
      .filter((q) => !activeWorkspace?.id || q.accountId === activeWorkspace.id)
      .map((q) => ({
        id: q.id,
        accountId: q.accountId,
        accountName: q.accountName,
        type:
          q.type === "Income"
            ? TransactionType.Income
            : q.type === "Transfer"
            ? TransactionType.Transfer
            : TransactionType.Expense,
        typeName: q.type,
        amount: q.amount,
        currency: q.currency,
        currencyCode: q.currency,
        category: q.category,
        categoryName: q.category,
        description: q.description || q.category,
        occurredOn: q.transactionDate.split("T")[0],
        transactionDate: q.transactionDate,
        createdAtUtc: q.createdAt,
        isPendingSync: true,
        syncStatus: q.syncStatus,
      }));
  }, [pendingQueue, activeWorkspace?.id]);

  // Combine offline items at top with server transactions
  const allDisplayedTransactions = React.useMemo(() => {
    const filteredOffline = offlineTxList.filter((tx) => {
      if (selectedTab !== "All" && tx.typeName !== selectedTab) return false;
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        return (
          tx.description?.toLowerCase().includes(q) ||
          tx.category?.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...filteredOffline, ...transactions];
  }, [offlineTxList, transactions, selectedTab, debouncedSearch]);

  const loadTransactions = useCallback(async () => {
    try {
      const res = await transactionsApi.list({
        accountId: activeWorkspace?.id,
        type: selectedTab === "All" ? undefined : selectedTab,
        searchTerm: debouncedSearch || undefined,
        page: 1,
        pageSize: 50,
      });
      setTransactions(res.items || []);
      setPage(res.page || 1);
      setHasNextPage(Boolean(res.hasNextPage));
    } catch {
      // Offline fallback: keep existing list
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspace?.id, selectedTab, debouncedSearch]);

  const loadMoreTransactions = useCallback(async () => {
    if (isLoadingMore || !hasNextPage) return;
    setIsLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await transactionsApi.list({
        accountId: activeWorkspace?.id,
        type: selectedTab === "All" ? undefined : selectedTab,
        searchTerm: debouncedSearch || undefined,
        page: nextPage,
        pageSize: 50,
      });
      setTransactions((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const incoming = (res.items || []).filter((t) => !existingIds.has(t.id));
        return [...prev, ...incoming];
      });
      setPage(res.page || nextPage);
      setHasNextPage(Boolean(res.hasNextPage));
    } catch {
      // Keep loaded items on transient error
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasNextPage, page, activeWorkspace?.id, selectedTab, debouncedSearch]);

  useFocusEffect(
    useCallback(() => {
      void loadTransactions();
    }, [loadTransactions])
  );

  // Refresh server transactions once background offline sync completes
  useEffect(() => {
    if (syncVersion > 0) {
      void loadTransactions();
    }
  }, [syncVersion, loadTransactions]);

  const onRefresh = async () => {
    setRefreshing(true);
    haptics.light();
    await Promise.all([syncQueue(), refetchAll(), loadTransactions()]);
    setRefreshing(false);
  };

  const handleTabChange = (tab: (typeof FILTER_TABS)[number]) => {
    haptics.selection();
    setSelectedTab(tab);
  };

  const handlePressTransaction = (item: TransactionDto) => {
    haptics.light();
    if (item.isPendingSync) {
      if (item.syncStatus === "failed") {
        const queued = pendingQueue.find((q) => q.id === item.id);
        Alert.alert(
          "Offline Sync Failed",
          queued?.errorMessage ||
            "This offline entry could not sync with the server.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Discard Entry",
              style: "destructive",
              onPress: () => void removeQueuedTransaction(item.id),
            },
            {
              text: "Retry Sync",
              onPress: () => void syncQueue(),
            },
          ]
        );
      } else {
        Alert.alert(
          "Pending Sync",
          "This entry is queued offline and will sync automatically when connected.",
          [
            { text: "OK" },
            {
              text: "Retry Now",
              onPress: () => void syncQueue(),
            },
          ]
        );
      }
      return;
    }

    setEditingTx(item);
    setCreateModalVisible(true);
  };

  const renderTransactionItem = ({ item }: { item: TransactionDto }) => {
    const isExpense =
      item.type === TransactionType.Expense || item.typeName === "Expense";
    const isIncome =
      item.type === TransactionType.Income || item.typeName === "Income";
    const curr = item.currency || item.currencyCode;
    const primaryTitle =
      item.description || item.categoryName || item.category || "Transaction";
    const subCategory = item.categoryName || item.category || item.typeName;
    const txDate = item.transactionDate || item.occurredOn || item.createdAtUtc;

    const iconBg = isExpense
      ? colors.dangerSoft
      : isIncome
      ? colors.accentSoft
      : isDark
      ? "rgba(59, 130, 246, 0.14)"
      : "rgba(37, 99, 235, 0.08)";

    const iconColor = isExpense
      ? colors.danger
      : isIncome
      ? colors.accent
      : isDark
      ? "#60A5FA"
      : "#2563EB";

    return (
      <PressableScale
        onPress={() => handlePressTransaction(item)}
        style={[
          styles.txRow,
          {
            backgroundColor: colors.surface,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        <View style={[styles.txIconContainer, { backgroundColor: iconBg }]}>
          <Ionicons
            name={
              isExpense
                ? "arrow-up-outline"
                : isIncome
                ? "arrow-down-outline"
                : "swap-horizontal-outline"
            }
            size={18}
            color={iconColor}
          />
        </View>

        <View style={styles.txDetails}>
          <Text
            style={[styles.txCategory, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {primaryTitle}
          </Text>
          <Text
            style={[styles.txMeta, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {formatDate(txDate)}
            {subCategory && subCategory !== primaryTitle
              ? ` • ${subCategory}`
              : ""}
          </Text>
        </View>

        <View style={styles.amountContainer}>
          <Text
            style={[
              styles.txAmount,
              {
                color: isExpense
                  ? colors.danger
                  : isIncome
                  ? colors.accent
                  : colors.textPrimary,
              },
            ]}
          >
            {hideBalance
              ? "••••"
              : `${isExpense ? "-" : isIncome ? "+" : ""}${formatMoney(item.amount, curr)}`}
          </Text>
          {item.isPendingSync && (
            <View style={styles.pendingBadgeRow}>
              <Ionicons
                name={
                  item.syncStatus === "failed"
                    ? "alert-circle"
                    : "cloud-upload-outline"
                }
                size={11}
                color={
                  item.syncStatus === "failed" ? colors.danger : colors.warning
                }
              />
              <Text
                style={[
                  styles.pendingBadgeText,
                  {
                    color:
                      item.syncStatus === "failed"
                        ? colors.danger
                        : colors.warning,
                  },
                ]}
              >
                {item.syncStatus === "failed" ? "Sync Failed" : "Pending Sync"}
              </Text>
            </View>
          )}
        </View>
      </PressableScale>
    );
  };

  return (
    <ScreenWrapper>
      <Header />

      <View style={styles.container}>
        {/* Offline Sync Banner */}
        {pendingCount > 0 && (
          <View
            style={[
              styles.syncBanner,
              {
                backgroundColor: colors.warningSoft,
                borderColor: isDark ? colors.borderSubtle : colors.warning,
              },
            ]}
          >
            <View style={styles.syncBannerLeft}>
              <Ionicons
                name="cloud-upload-outline"
                size={18}
                color={colors.warning}
              />
              <View style={styles.syncBannerTexts}>
                <Text
                  style={[
                    styles.syncBannerTitle,
                    { color: colors.textPrimary },
                  ]}
                >
                  {pendingCount}{" "}
                  {pendingCount === 1 ? "transaction" : "transactions"} queued
                  offline
                </Text>
                <Text
                  style={[
                    styles.syncBannerSubtitle,
                    { color: colors.textMuted },
                  ]}
                >
                  Will sync automatically once connected
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[
                styles.syncBannerBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubtle,
                },
              ]}
              onPress={() => void syncQueue()}
              disabled={isSyncing}
            >
              <Text
                style={[styles.syncBannerBtnText, { color: colors.accent }]}
              >
                {isSyncing ? "Syncing..." : "Sync Now"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Search Bar */}
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.textMuted}
            style={styles.searchIcon}
          />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search notes, categories..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            selectionColor={colors.accent}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Tabs */}
        <View
          style={[
            styles.filterTabs,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          {FILTER_TABS.map((tab) => {
            const isActive = selectedTab === tab;
            const activeBg =
              tab === "Expense"
                ? colors.dangerSoft
                : tab === "Income"
                ? colors.accentSoft
                : tab === "Transfer"
                ? isDark
                  ? "#192538"
                  : "#EFF6FF"
                : colors.surface;
            const activeBorder =
              tab === "Expense"
                ? isDark
                  ? "rgba(224,108,108,0.38)"
                  : "rgba(180,60,60,0.24)"
                : tab === "Income"
                ? isDark
                  ? "rgba(71,153,128,0.42)"
                  : "rgba(42,107,88,0.26)"
                : tab === "Transfer"
                ? isDark
                  ? "rgba(96,165,250,0.38)"
                  : "rgba(37,99,235,0.24)"
                : colors.border;
            const activeTint =
              tab === "Expense"
                ? colors.danger
                : tab === "Income"
                ? colors.accent
                : tab === "Transfer"
                ? isDark
                  ? "#60A5FA"
                  : "#2563EB"
                : colors.textPrimary;

            return (
              <Pressable
                key={tab}
                style={({ pressed }) => [
                  styles.tabBtn,
                  isActive
                    ? {
                        backgroundColor: activeBg,
                        borderColor: activeBorder,
                      }
                    : {
                        backgroundColor: "transparent",
                        borderColor: "transparent",
                      },
                  pressed ? { opacity: 0.75 } : null,
                ]}
                onPress={() => handleTabChange(tab)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: isActive ? activeTint : colors.textSecondary,
                      fontWeight: isActive ? "700" : "500",
                    },
                  ]}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Transactions List */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Skeleton
              height={58}
              style={{ marginBottom: 8, borderRadius: radius.md }}
            />
            <Skeleton
              height={58}
              style={{ marginBottom: 8, borderRadius: radius.md }}
            />
            <Skeleton
              height={58}
              style={{ marginBottom: 8, borderRadius: radius.md }}
            />
            <Skeleton height={58} style={{ borderRadius: radius.md }} />
          </View>
        ) : (
          <FlatList
            data={allDisplayedTransactions}
            keyExtractor={(item) => item.id}
            renderItem={renderTransactionItem}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.accent}
                colors={[colors.accent]}
              />
            }
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            onEndReached={() => {
              if (hasNextPage && !isLoadingMore) {
                void loadMoreTransactions();
              }
            }}
            onEndReachedThreshold={0.4}
            ListFooterComponent={
              hasNextPage ? (
                <View style={{ paddingVertical: spacing.md, alignItems: "center" }}>
                  <Button
                    title={isLoadingMore ? "Loading..." : "Load More"}
                    variant="secondary"
                    size="sm"
                    isLoading={isLoadingMore}
                    onPress={() => void loadMoreTransactions()}
                  />
                </View>
              ) : undefined
            }
            ListEmptyComponent={
              <Card style={styles.emptyCard}>
                <Ionicons
                  name="receipt-outline"
                  size={36}
                  color={colors.textMuted}
                />
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  No transactions found
                </Text>
                <Text
                  style={[styles.emptySubtitle, { color: colors.textMuted }]}
                >
                  {searchQuery
                    ? "Try adjusting your search query or filter."
                    : "Record your first transaction in this account."}
                </Text>
                {!searchQuery && (
                  <Button
                    title="Log Transaction"
                    variant="secondary"
                    size="sm"
                    leftIcon="add-outline"
                    onPress={() => {
                      setEditingTx(null);
                      setCreateModalVisible(true);
                    }}
                    style={{ marginTop: spacing.md }}
                  />
                )}
              </Card>
            }
          />
        )}

        {/* Floating Action Button */}
        <PressableScale
          style={[
            styles.fab,
            {
              shadowColor: colors.accent,
            },
          ]}
          onPress={() => {
            haptics.light();
            setEditingTx(null);
            setCreateModalVisible(true);
          }}
          accessibilityLabel="Add transaction"
        >
          <LinearGradient
            colors={colors.accentGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Ionicons name="add" size={26} color={colors.accentForeground} />
        </PressableScale>
      </View>

      <CreateTransactionModal
        visible={createModalVisible}
        onClose={() => {
          setCreateModalVisible(false);
          setEditingTx(null);
        }}
        editingTransaction={editingTx}
        onSuccess={loadTransactions}
      />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    height: 42,
    marginBottom: 10,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    paddingVertical: 0,
    fontSize: 14,
  },
  filterTabs: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
    gap: 4,
    marginBottom: 12,
  },
  tabBtn: {
    flex: 1,
    minHeight: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    borderWidth: 1,
  },
  tabText: {
    ...typography.caption,
    fontSize: 12.5,
  },
  loadingContainer: {
    paddingTop: spacing.xs,
  },
  listContent: {
    paddingBottom: spacing.xxl * 2.5,
  },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  separator: {
    height: 8,
  },
  txIconContainer: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  txDetails: {
    flex: 1,
    minWidth: 0,
    marginRight: spacing.sm,
  },
  txCategory: {
    ...typography.body,
    fontWeight: "600",
    fontSize: 14,
  },
  txMeta: {
    ...typography.caption,
    marginTop: 2,
    fontSize: 12,
  },
  amountContainer: {
    alignItems: "flex-end",
    flexShrink: 0,
  },
  pendingBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 3,
  },
  pendingBadgeText: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: "600",
  },
  syncBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.sm,
  },
  syncBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  syncBannerTexts: {
    flex: 1,
  },
  syncBannerTitle: {
    ...typography.caption,
    fontWeight: "700",
    fontSize: 12,
  },
  syncBannerSubtitle: {
    ...typography.caption,
    fontSize: 10,
    marginTop: 1,
  },
  syncBannerBtn: {
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.md,
    marginLeft: spacing.sm,
  },
  syncBannerBtnText: {
    ...typography.caption,
    fontWeight: "700",
    fontSize: 11,
  },
  txAmount: {
    ...typography.bodyLarge,
    fontWeight: "700",
    fontSize: 15,
    fontVariant: ["tabular-nums"],
  },
  emptyCard: {
    alignItems: "center",
    padding: spacing.xxl,
    marginTop: spacing.lg,
  },
  emptyTitle: {
    ...typography.bodyLarge,
    fontWeight: "600",
    marginTop: spacing.md,
  },
  emptySubtitle: {
    ...typography.caption,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 20,
    width: 54,
    height: 54,
    borderRadius: 16,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
  },
});
