import { Feather } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Confetti } from "@/components/Confetti";
import { HabitGrid } from "@/components/HabitGrid";
import { LevelBadge } from "@/components/LevelBadge";
import { SetupModal } from "@/components/SetupModal";
import { useTracker } from "@/context/TrackerContext";
import { useColors } from "@/hooks/useColors";

export default function GridScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    isSetupComplete, days, currentDay, totalDays, startDate,
    completedCount, streak, level, todayScore, toggleHabitForDay,
  } = useTracker();

  const [showConfetti, setShowConfetti] = useState(false);
  const prevScore = useRef(todayScore);

  const topPad = Platform.OS === "web" ? 0 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!isSetupComplete) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <SetupModal />
      </View>
    );
  }

  const pct = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;
  const displayDay = Math.min(currentDay, totalDays);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Confetti visible={showConfetti} onDone={() => setShowConfetti(false)} />

      {/* App Header */}
      <View
        style={[
          styles.appBar,
          {
            paddingTop: topPad + 10,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View>
          <Text style={[styles.appTitle, { color: colors.foreground }]}>
            Discipline Tracker
          </Text>
          <Text style={[styles.appSubtitle, { color: colors.mutedForeground }]}>
            Day {displayDay} of {totalDays} · {completedCount} complete
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.streakPill, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={[styles.streakNum, { color: colors.primary }]}>{streak}</Text>
          </View>
          <LevelBadge level={level} size="sm" />
        </View>
      </View>

      {/* Progress Bar */}
      <View style={[styles.progressBarWrapper, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${pct}%` as any, backgroundColor: colors.primary },
            ]}
          />
        </View>
        <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
          {pct}% overall · {completedCount}/{totalDays} days complete
        </Text>
      </View>

      {/* The Spreadsheet Grid */}
      <View style={{ flex: 1, paddingBottom: bottomPad + 60 }}>
        <HabitGrid
          days={days}
          currentDay={currentDay}
          totalDays={totalDays}
          onToggle={async (day, key) => {
            const prevTodayDone = days.find(d => d.day === currentDay)
              ? [days.find(d => d.day === currentDay)!.studyCompleted, days.find(d => d.day === currentDay)!.homeworkDone, days.find(d => d.day === currentDay)!.bodyExercise, days.find(d => d.day === currentDay)!.jawlineExercise, days.find(d => d.day === currentDay)!.heightExercise].filter(Boolean).length
              : 0;
            await toggleHabitForDay(day, key);
          }}
        />
      </View>

      {/* Legend row */}
      <View
        style={[
          styles.legend,
          {
            paddingBottom: bottomPad + 60,
            backgroundColor: colors.card,
            borderTopColor: colors.border,
          },
        ]}
      >
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: colors.checkedBg, borderColor: colors.checked }]}>
            <Feather name="check" size={10} color={colors.checked} />
          </View>
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Done</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: colors.card, borderColor: colors.gridBorder }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Pending</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { opacity: 0.28, backgroundColor: colors.card, borderColor: colors.gridBorder }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Upcoming</Text>
        </View>
        <Text style={[styles.legendHint, { color: colors.mutedForeground }]}>
          Scroll → to see all {totalDays} days
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  appBar: {
    paddingHorizontal: 18,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderBottomWidth: 1,
  },
  appTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  appSubtitle: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    gap: 3,
  },
  streakEmoji: { fontSize: 12 },
  streakNum: { fontSize: 13, fontFamily: "Inter_700Bold" },
  progressBarWrapper: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 6,
  },
  progressTrack: { height: 5, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  progressLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 14,
    borderTopWidth: 1,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendBox: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  legendText: { fontSize: 10, fontFamily: "Inter_400Regular" },
  legendHint: { fontSize: 10, fontFamily: "Inter_400Regular", marginLeft: "auto" },
});
