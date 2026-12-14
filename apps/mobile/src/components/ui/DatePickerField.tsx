import React, { useMemo, useState } from "react";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { radius, spacing, typography } from "@/theme/tokens";
import {
  addLocalDays,
  getLocalDateString,
  getRelativeDateParts,
  parseLocalDate,
} from "@/utils/date";
import { haptics } from "@/utils/haptics";

export interface DatePickerFieldProps {
  label?: string;
  value: string; // YYYY-MM-DD
  onChange: (isoDate: string) => void;
  error?: string;
  hint?: string;
  minDate?: string;
  maxDate?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  containerStyle?: ViewStyle;
}

const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;
const MONTH_SHORT_ROWS = [
  [
    { label: "Jan", index: 0 },
    { label: "Feb", index: 1 },
    { label: "Mar", index: 2 },
  ],
  [
    { label: "Apr", index: 3 },
    { label: "May", index: 4 },
    { label: "Jun", index: 5 },
  ],
  [
    { label: "Jul", index: 6 },
    { label: "Aug", index: 7 },
    { label: "Sep", index: 8 },
  ],
  [
    { label: "Oct", index: 9 },
    { label: "Nov", index: 10 },
    { label: "Dec", index: 11 },
  ],
] as const;

export const DatePickerField: React.FC<DatePickerFieldProps> = ({
  label,
  value,
  onChange,
  error,
  hint,
  minDate,
  maxDate,
  open,
  onOpenChange,
  disabled = false,
  containerStyle,
}) => {
  const { colors, isDark } = useTheme();
  const [internalOpen, setInternalOpen] = useState(false);

  const initialDate = parseLocalDate(value) ?? new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [pickerMode, setPickerMode] = useState<"days" | "months">("days");

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const setOpenState = (next: boolean) => {
    if (!isControlled) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };

  const now = new Date();
  const todayIso = getLocalDateString(now);
  const yesterdayIso = getLocalDateString(addLocalDays(now, -1));

  const parsedSelected = parseLocalDate(value);
  const selectedIso = parsedSelected ? getLocalDateString(parsedSelected) : null;

  const parsedMin = parseLocalDate(minDate);
  const minIso = parsedMin ? getLocalDateString(parsedMin) : null;
  const parsedMax = parseLocalDate(maxDate);
  const maxIso = parsedMax ? getLocalDateString(parsedMax) : null;

  const isDateDisabled = (iso: string): boolean => {
    if (minIso && iso < minIso) return true;
    if (maxIso && iso > maxIso) return true;
    return false;
  };

  const { prefix, formatted } = getRelativeDateParts(value);

  const handleToggleOpen = () => {
    if (disabled) return;
    Keyboard.dismiss();
    haptics.selection();

    if (!isOpen) {
      const anchor = parseLocalDate(value) ?? new Date();
      setViewYear(anchor.getFullYear());
      setViewMonth(anchor.getMonth());
      setPickerMode("days");
    }
    setOpenState(!isOpen);
  };

  const handleSelectDate = (iso: string) => {
    if (disabled || isDateDisabled(iso)) return;
    haptics.selection();
    onChange(iso);
    setOpenState(false);
  };

  const handlePrev = () => {
    haptics.selection();
    if (pickerMode === "months") {
      setViewYear((y) => y - 1);
      return;
    }
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNext = () => {
    haptics.selection();
    if (pickerMode === "months") {
      setViewYear((y) => y + 1);
      return;
    }
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const weeks = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(d);
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    const rows: Array<Array<number | null>> = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [viewYear, viewMonth]);

  const todayDisabled = isDateDisabled(todayIso);
  const yesterdayDisabled = isDateDisabled(yesterdayIso);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      )}

      <Pressable
        onPress={handleToggleOpen}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label || "Date"}
        accessibilityState={{ expanded: isOpen, disabled }}
        style={({ pressed }) => [
          styles.trigger,
          {
            backgroundColor: isOpen ? colors.surfaceSubtle : colors.surface,
            borderColor: error
              ? colors.danger
              : isOpen
              ? colors.accent
              : colors.borderSubtle,
            borderWidth: isOpen ? 1 : StyleSheet.hairlineWidth,
            opacity: disabled ? 0.55 : pressed ? 0.8 : 1,
          },
        ]}
      >
        <Ionicons
          name="calendar-outline"
          size={18}
          color={
            error
              ? colors.danger
              : isOpen
              ? colors.accent
              : colors.textMuted
          }
          style={styles.leftIcon}
        />

        <Text style={styles.valueText} numberOfLines={1}>
          {prefix ? (
            <>
              <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>
                {prefix}
              </Text>
              <Text style={{ color: colors.textSecondary, fontWeight: "400" }}>
                {` · ${formatted}`}
              </Text>
            </>
          ) : (
            <Text style={{ color: colors.textPrimary, fontWeight: "500" }}>
              {formatted}
            </Text>
          )}
        </Text>

        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={16}
          color={colors.textMuted}
        />
      </Pressable>

      {isOpen && (
        <View
          style={[
            styles.panel,
            {
              backgroundColor: isDark ? colors.surfaceSubtle : colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          {/* Quick Presets */}
          <View style={styles.presetRow}>
            {(
              [
                { label: "Today", iso: todayIso, isDisabled: todayDisabled },
                {
                  label: "Yesterday",
                  iso: yesterdayIso,
                  isDisabled: yesterdayDisabled,
                },
              ] as const
            ).map((preset) => {
              const isSelected = selectedIso === preset.iso;
              return (
                <Pressable
                  key={preset.label}
                  onPress={() => handleSelectDate(preset.iso)}
                  disabled={preset.isDisabled || disabled}
                  style={({ pressed }) => [
                    styles.presetPill,
                    {
                      backgroundColor: isSelected
                        ? colors.accentMuted
                        : isDark
                        ? colors.surface
                        : colors.surfaceMuted,
                      borderColor: isSelected
                        ? colors.accent
                        : colors.borderSubtle,
                      opacity: preset.isDisabled
                        ? 0.45
                        : pressed
                        ? 0.78
                        : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.presetText,
                      {
                        color: isSelected
                          ? colors.accent
                          : colors.textSecondary,
                        fontWeight: isSelected ? "700" : "500",
                      },
                    ]}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Month / Year Navigation Header */}
          <View style={styles.navHeader}>
            <Pressable
              onPress={handlePrev}
              accessibilityRole="button"
              accessibilityLabel={
                pickerMode === "months" ? "Previous year" : "Previous month"
              }
              style={({ pressed }) => [
                styles.navBtn,
                {
                  backgroundColor: isDark
                    ? colors.surface
                    : colors.surfaceSubtle,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Ionicons
                name="chevron-back"
                size={18}
                color={colors.textPrimary}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                haptics.selection();
                setPickerMode((m) => (m === "days" ? "months" : "days"));
              }}
              accessibilityRole="button"
              accessibilityLabel="Switch month or day view"
              style={({ pressed }) => [
                styles.navTitleBtn,
                { opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <Text style={[styles.navTitle, { color: colors.textPrimary }]}>
                {pickerMode === "months"
                  ? String(viewYear)
                  : `${MONTH_NAMES[viewMonth]} ${viewYear}`}
              </Text>
              <Ionicons
                name={pickerMode === "months" ? "chevron-up" : "chevron-down"}
                size={14}
                color={colors.textMuted}
              />
            </Pressable>

            <Pressable
              onPress={handleNext}
              accessibilityRole="button"
              accessibilityLabel={
                pickerMode === "months" ? "Next year" : "Next month"
              }
              style={({ pressed }) => [
                styles.navBtn,
                {
                  backgroundColor: isDark
                    ? colors.surface
                    : colors.surfaceSubtle,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textPrimary}
              />
            </Pressable>
          </View>

          {pickerMode === "days" ? (
            <View>
              {/* Weekday Header Row */}
              <View style={styles.weekRow}>
                {WEEKDAY_LABELS.map((wd) => (
                  <View key={wd} style={styles.dayCellWrapper}>
                    <Text
                      style={[styles.weekdayText, { color: colors.textMuted }]}
                    >
                      {wd}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Calendar Weeks */}
              {weeks.map((week, rowIdx) => (
                <View key={`week-${rowIdx}`} style={styles.weekRow}>
                  {week.map((dayNum, colIdx) => {
                    if (dayNum === null) {
                      return (
                        <View
                          key={`empty-${rowIdx}-${colIdx}`}
                          style={styles.dayCellWrapper}
                        />
                      );
                    }

                    const cellIso = `${viewYear}-${String(
                      viewMonth + 1
                    ).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                    const isSelected = cellIso === selectedIso;
                    const isToday = cellIso === todayIso;
                    const cellDisabled = isDateDisabled(cellIso);

                    return (
                      <View key={cellIso} style={styles.dayCellWrapper}>
                        <Pressable
                          onPress={() => handleSelectDate(cellIso)}
                          disabled={cellDisabled || disabled}
                          accessibilityRole="button"
                          accessibilityLabel={cellIso}
                          accessibilityState={{
                            selected: isSelected,
                            disabled: cellDisabled,
                          }}
                          style={({ pressed }) => [
                            styles.dayBtn,
                            isSelected
                              ? { backgroundColor: colors.accent }
                              : isToday
                              ? {
                                  backgroundColor: colors.accentSoft,
                                  borderWidth: 1,
                                  borderColor: colors.accent,
                                }
                              : { backgroundColor: "transparent" },
                            pressed && !cellDisabled ? { opacity: 0.78 } : null,
                          ]}
                        >
                          <Text
                            style={[
                              styles.dayText,
                              {
                                color: cellDisabled
                                  ? colors.textDisabled
                                  : isSelected
                                  ? colors.accentForeground
                                  : isToday
                                  ? colors.accent
                                  : colors.textPrimary,
                                fontWeight:
                                  isSelected || isToday ? "700" : "500",
                              },
                            ]}
                          >
                            {dayNum}
                          </Text>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.monthsGrid}>
              {MONTH_SHORT_ROWS.map((row, rowIdx) => (
                <View key={`mrow-${rowIdx}`} style={styles.monthRow}>
                  {row.map((m) => {
                    const isActive = m.index === viewMonth;
                    return (
                      <Pressable
                        key={m.label}
                        onPress={() => {
                          haptics.selection();
                          setViewMonth(m.index);
                          setPickerMode("days");
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isActive }}
                        style={({ pressed }) => [
                          styles.monthBtn,
                          {
                            backgroundColor: isActive
                              ? colors.accentMuted
                              : isDark
                              ? colors.surface
                              : colors.surfaceSubtle,
                            borderColor: isActive
                              ? colors.accent
                              : colors.borderSubtle,
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.monthText,
                            {
                              color: isActive
                                ? colors.accent
                                : colors.textPrimary,
                              fontWeight: isActive ? "700" : "500",
                            },
                          ]}
                        >
                          {m.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {error}
        </Text>
      ) : hint ? (
        <Text style={[styles.hintText, { color: colors.textMuted }]}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 10,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 46,
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  valueText: {
    flex: 1,
    minWidth: 0,
    ...typography.body,
  },
  panel: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  presetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  presetPill: {
    minHeight: 34,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  presetText: {
    ...typography.caption,
    fontSize: 12,
  },
  navHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  navTitleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  navTitle: {
    ...typography.bodyLarge,
    fontSize: 15,
    fontWeight: "600",
  },
  weekRow: {
    flexDirection: "row",
  },
  dayCellWrapper: {
    flex: 1,
    alignItems: "stretch",
    justifyContent: "center",
  },
  weekdayText: {
    ...typography.caption,
    textAlign: "center",
    fontWeight: "600",
    paddingVertical: spacing.xs,
  },
  dayBtn: {
    height: 38,
    borderRadius: radius.md,
    margin: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    ...typography.body,
    fontSize: 13,
    fontVariant: ["tabular-nums"],
  },
  monthsGrid: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  monthRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  monthBtn: {
    flex: 1,
    height: 40,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  monthText: {
    ...typography.body,
    fontSize: 13,
  },
  errorText: {
    ...typography.caption,
    marginTop: 4,
  },
  hintText: {
    ...typography.caption,
    marginTop: 4,
  },
});
