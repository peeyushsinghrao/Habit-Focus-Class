import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useRef } from "react";
import {
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { DayRecord } from "@/context/TrackerContext";
import { useColors } from "@/hooks/useColors";

const LABEL_W = 126;
const CELL_SIZE = 38;
const CELL_PAD = 3;
const TOTAL_CELL = CELL_SIZE + CELL_PAD * 2;
const HEADER_H = 58;
const ROW_H = 42;
const SECTION_H = 28;
const SUMMARY_W = 52;

interface HabitDef {
  key: string;
  label: string;
  section: "study" | "fitness";
}

const HABITS: HabitDef[] = [
  { key: "studyCompleted", label: "Study Done", section: "study" },
  { key: "homeworkDone", label: "Homework", section: "study" },
  { key: "bodyExercise", label: "Body Exercise", section: "fitness" },
  { key: "jawlineExercise", label: "Jawline", section: "fitness" },
  { key: "heightExercise", label: "Height", section: "fitness" },
];

interface HabitGridProps {
  days: DayRecord[];
  currentDay: number;
  totalDays: number;
  onToggle: (day: number, habitKey: string) => Promise<void>;
}

function CheckCell({
  done,
  upcoming,
  isToday,
  onPress,
}: {
  done: boolean;
  upcoming: boolean;
  isToday: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = async () => {
    if (upcoming) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.7, duration: 70, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 300, friction: 8 }),
    ]).start();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <View
      style={[
        styles.cellWrapper,
        {
          width: TOTAL_CELL,
          height: ROW_H,
          backgroundColor: isToday ? colors.todayCol : "transparent",
        },
      ]}
    >
      <TouchableOpacity onPress={handlePress} disabled={upcoming} activeOpacity={0.8}>
        <Animated.View
          style={[
            styles.checkbox,
            {
              backgroundColor: done ? colors.checkedBg : colors.card,
              borderColor: done ? colors.checked : colors.gridBorder,
              opacity: upcoming ? 0.28 : 1,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {done && <Feather name="check" size={14} color={colors.checked} />}
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
}

function DayHeader({ day, isToday }: { day: number; isToday: boolean }) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.dayHeaderCell,
        {
          width: TOTAL_CELL,
          height: HEADER_H,
          backgroundColor: isToday ? colors.gridHeader : "transparent",
        },
      ]}
    >
      <Text style={[styles.dayNum, { color: isToday ? colors.primary : colors.mutedForeground }]}>
        {day}
      </Text>
      {isToday && (
        <View style={[styles.todayDot, { backgroundColor: colors.primary }]} />
      )}
    </View>
  );
}

function SummaryHeaderCell({ label }: { label: string }) {
  const colors = useColors();
  return (
    <View style={[styles.summaryHeaderCell, { width: SUMMARY_W, height: HEADER_H }]}>
      <Text style={[styles.summaryHeaderText, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function SummaryCell({ value, color }: { value: string | number; color?: string }) {
  const colors = useColors();
  return (
    <View style={[styles.summaryDataCell, { width: SUMMARY_W, height: ROW_H }]}>
      <Text style={[styles.summaryDataText, { color: color ?? colors.primary }]}>{value}</Text>
    </View>
  );
}

function SectionRow({ label, dayCount }: { label: string; dayCount: number }) {
  const colors = useColors();
  return (
    <View style={[styles.sectionRow, { backgroundColor: colors.gridHeader }]}>
      {/* This is aligned inside the scrollable area — label comes from left column */}
      {Array.from({ length: dayCount }).map((_, i) => (
        <View key={i} style={{ width: TOTAL_CELL, height: SECTION_H }} />
      ))}
      <View style={{ width: SUMMARY_W, height: SECTION_H }} />
      <View style={{ width: SUMMARY_W, height: SECTION_H }} />
      <View style={{ width: SUMMARY_W, height: SECTION_H }} />
    </View>
  );
}

function TotalRow({ days, currentDay }: { days: DayRecord[]; currentDay: number }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row" }}>
      {days.map((d) => {
        const upcoming = d.day > currentDay;
        const total = upcoming
          ? 0
          : [d.studyCompleted, d.homeworkDone, d.bodyExercise, d.jawlineExercise, d.heightExercise].filter(Boolean).length;
        const isToday = d.day === currentDay;
        return (
          <View
            key={d.day}
            style={[
              styles.totalCell,
              {
                width: TOTAL_CELL,
                height: ROW_H,
                backgroundColor: isToday ? colors.todayCol : "transparent",
              },
            ]}
          >
            <Text style={[styles.totalNum, { color: upcoming ? colors.gridBorder : total === 5 ? colors.complete : colors.foreground }]}>
              {upcoming ? "·" : total}
            </Text>
          </View>
        );
      })}
      <View style={{ width: SUMMARY_W }} />
      <View style={{ width: SUMMARY_W }} />
      <View style={{ width: SUMMARY_W }} />
    </View>
  );
}

function PctRow({ days, currentDay }: { days: DayRecord[]; currentDay: number }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row" }}>
      {days.map((d) => {
        const upcoming = d.day > currentDay;
        const total = upcoming
          ? 0
          : [d.studyCompleted, d.homeworkDone, d.bodyExercise, d.jawlineExercise, d.heightExercise].filter(Boolean).length;
        const pct = Math.round((total / 5) * 100);
        const isToday = d.day === currentDay;
        return (
          <View
            key={d.day}
            style={[
              styles.totalCell,
              {
                width: TOTAL_CELL,
                height: ROW_H,
                backgroundColor: isToday ? colors.todayCol : "transparent",
              },
            ]}
          >
            <Text
              style={[
                styles.pctText,
                {
                  color: upcoming
                    ? colors.gridBorder
                    : pct === 100
                    ? colors.complete
                    : pct > 0
                    ? colors.partial
                    : colors.gridBorder,
                },
              ]}
            >
              {upcoming ? "·" : `${pct}%`}
            </Text>
          </View>
        );
      })}
      <View style={{ width: SUMMARY_W }} />
      <View style={{ width: SUMMARY_W }} />
      <View style={{ width: SUMMARY_W }} />
    </View>
  );
}

export function HabitGrid({ days, currentDay, totalDays, onToggle }: HabitGridProps) {
  const colors = useColors();
  const headerScrollRef = useRef<ScrollView>(null);
  const bodyScrollRef = useRef<ScrollView>(null);
  const isSyncingFromHeader = useRef(false);
  const isSyncingFromBody = useRef(false);

  useEffect(() => {
    if (currentDay > 4 && days.length > 0) {
      const targetX = Math.max(0, (currentDay - 3) * TOTAL_CELL);
      setTimeout(() => {
        headerScrollRef.current?.scrollTo({ x: targetX, animated: false });
        bodyScrollRef.current?.scrollTo({ x: targetX, animated: false });
      }, 300);
    }
  }, []);

  const handleHeaderScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isSyncingFromBody.current) return;
    isSyncingFromHeader.current = true;
    bodyScrollRef.current?.scrollTo({ x: e.nativeEvent.contentOffset.x, animated: false });
    requestAnimationFrame(() => { isSyncingFromHeader.current = false; });
  }, []);

  const handleBodyScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isSyncingFromHeader.current) return;
    isSyncingFromBody.current = true;
    headerScrollRef.current?.scrollTo({ x: e.nativeEvent.contentOffset.x, animated: false });
    requestAnimationFrame(() => { isSyncingFromBody.current = false; });
  }, []);

  const calcHabitDone = (key: string) =>
    days.filter((d) => d.day <= currentDay && (d[key as keyof DayRecord] as boolean)).length;
  const calcHabitMissed = (key: string) =>
    days.filter((d) => d.day <= currentDay && !(d[key as keyof DayRecord] as boolean)).length;
  const calcHabitPct = (key: string) => {
    const tracked = Math.min(currentDay, totalDays);
    return tracked > 0 ? Math.round((calcHabitDone(key) / tracked) * 100) : 0;
  };

  const studyHabits = HABITS.filter((h) => h.section === "study");
  const fitnessHabits = HABITS.filter((h) => h.section === "fitness");

  const renderHabitRows = (habitList: HabitDef[]) =>
    habitList.map((habit) => (
      <View key={habit.key} style={{ flexDirection: "row" }}>
        {days.map((d) => (
          <CheckCell
            key={d.day}
            done={(d[habit.key as keyof DayRecord] as boolean) ?? false}
            upcoming={d.day > currentDay}
            isToday={d.day === currentDay}
            onPress={() => onToggle(d.day, habit.key)}
          />
        ))}
        <SummaryCell value={calcHabitDone(habit.key)} color={colors.complete} />
        <SummaryCell value={calcHabitMissed(habit.key)} color={colors.missed} />
        <SummaryCell value={`${calcHabitPct(habit.key)}%`} color={colors.primary} />
      </View>
    ));

  return (
    <View style={styles.container}>
      {/* TOP AREA: Corner + Sticky Day Headers */}
      <View style={[styles.headerRow, { borderBottomColor: colors.gridBorder }]}>
        {/* Corner cell */}
        <View style={[styles.cornerCell, { width: LABEL_W, backgroundColor: colors.background, borderRightColor: colors.gridBorder }]}>
          <Text style={[styles.cornerText, { color: colors.mutedForeground }]}>Habit</Text>
        </View>

        {/* Day numbers header - synced with body */}
        <ScrollView
          ref={headerScrollRef}
          horizontal
          scrollEventThrottle={8}
          onScroll={handleHeaderScroll}
          showsHorizontalScrollIndicator={false}
          bounces={false}
        >
          <View style={{ flexDirection: "row" }}>
            {days.map((d) => (
              <DayHeader key={d.day} day={d.day} isToday={d.day === currentDay} />
            ))}
            <SummaryHeaderCell label="Done" />
            <SummaryHeaderCell label="Miss" />
            <SummaryHeaderCell label="%" />
          </View>
        </ScrollView>
      </View>

      {/* BODY: Fixed labels + scrollable grid */}
      <View style={{ flex: 1, flexDirection: "row" }}>
        {/* Fixed left label column */}
        <View style={[styles.labelColumn, { width: LABEL_W, borderRightColor: colors.gridBorder }]}>
          {/* Study section header */}
          <View style={[styles.sectionLabelCell, { backgroundColor: colors.gridHeader, height: SECTION_H }]}>
            <Text style={[styles.sectionLabelText, { color: colors.primary }]}>STUDY</Text>
          </View>
          {studyHabits.map((h) => (
            <View key={h.key} style={[styles.habitLabelCell, { height: ROW_H, borderBottomColor: colors.gridBorder }]}>
              <Text style={[styles.habitLabelText, { color: colors.foreground }]} numberOfLines={1}>
                {h.label}
              </Text>
            </View>
          ))}
          {/* Fitness section header */}
          <View style={[styles.sectionLabelCell, { backgroundColor: colors.gridHeader, height: SECTION_H }]}>
            <Text style={[styles.sectionLabelText, { color: colors.primary }]}>FITNESS</Text>
          </View>
          {fitnessHabits.map((h) => (
            <View key={h.key} style={[styles.habitLabelCell, { height: ROW_H, borderBottomColor: colors.gridBorder }]}>
              <Text style={[styles.habitLabelText, { color: colors.foreground }]} numberOfLines={1}>
                {h.label}
              </Text>
            </View>
          ))}
          {/* Total rows */}
          <View style={[styles.habitLabelCell, { height: ROW_H, borderBottomColor: colors.gridBorder, backgroundColor: colors.muted }]}>
            <Text style={[styles.habitLabelText, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 11 }]}>
              Daily Total
            </Text>
          </View>
          <View style={[styles.habitLabelCell, { height: ROW_H, borderBottomColor: colors.gridBorder, backgroundColor: colors.muted }]}>
            <Text style={[styles.habitLabelText, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 11 }]}>
              % Complete
            </Text>
          </View>
        </View>

        {/* Scrollable grid body */}
        <ScrollView
          ref={bodyScrollRef}
          horizontal
          scrollEventThrottle={8}
          onScroll={handleBodyScroll}
          showsHorizontalScrollIndicator={true}
          bounces={false}
        >
          <View>
            {/* Study section row */}
            <View style={[styles.sectionDataRow, { height: SECTION_H, backgroundColor: colors.gridHeader }]}>
              {days.map((d) => (
                <View key={d.day} style={{ width: TOTAL_CELL, height: SECTION_H }} />
              ))}
              <View style={{ width: SUMMARY_W }} />
              <View style={{ width: SUMMARY_W }} />
              <View style={{ width: SUMMARY_W }} />
            </View>

            {/* Study habit rows */}
            {renderHabitRows(studyHabits)}

            {/* Fitness section row */}
            <View style={[styles.sectionDataRow, { height: SECTION_H, backgroundColor: colors.gridHeader }]}>
              {days.map((d) => (
                <View key={d.day} style={{ width: TOTAL_CELL, height: SECTION_H }} />
              ))}
              <View style={{ width: SUMMARY_W }} />
              <View style={{ width: SUMMARY_W }} />
              <View style={{ width: SUMMARY_W }} />
            </View>

            {/* Fitness habit rows */}
            {renderHabitRows(fitnessHabits)}

            {/* Daily total row */}
            <View style={[{ backgroundColor: colors.muted }]}>
              <TotalRow days={days} currentDay={currentDay} />
            </View>

            {/* Daily % row */}
            <View style={[{ backgroundColor: colors.muted }]}>
              <PctRow days={days} currentDay={currentDay} />
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    borderBottomWidth: 1.5,
  },
  cornerCell: {
    height: HEADER_H,
    borderRightWidth: 1,
    justifyContent: "flex-end",
    paddingBottom: 10,
    paddingHorizontal: 12,
  },
  cornerText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
  },
  dayHeaderCell: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  dayNum: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  summaryHeaderCell: {
    alignItems: "center",
    justifyContent: "center",
  },
  summaryHeaderText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
  },
  labelColumn: {
    borderRightWidth: 1,
  },
  sectionLabelCell: {
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  sectionLabelText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.2,
  },
  habitLabelCell: {
    paddingHorizontal: 12,
    justifyContent: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  habitLabelText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  cellWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  checkbox: {
    width: CELL_SIZE - 8,
    height: CELL_SIZE - 8,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionDataRow: {
    flexDirection: "row",
  },
  summaryDataCell: {
    alignItems: "center",
    justifyContent: "center",
  },
  summaryDataText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  totalCell: {
    alignItems: "center",
    justifyContent: "center",
  },
  totalNum: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  pctText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
});
