import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SetupModal } from "@/components/SetupModal";
import { useTracker } from "@/context/TrackerContext";
import { useColors } from "@/hooks/useColors";

const HABITS = [
  { key: "studyCompleted", label: "Study Done", icon: "book" },
  { key: "homeworkDone", label: "Homework", icon: "edit-3" },
  { key: "bodyExercise", label: "Body Exercise", icon: "activity" },
  { key: "jawlineExercise", label: "Jawline", icon: "smile" },
  { key: "heightExercise", label: "Height", icon: "arrow-up" },
] as const;

function HabitProgressBar({
  label,
  icon,
  done,
  total,
}: {
  label: string;
  icon: string;
  done: number;
  total: number;
}) {
  const colors = useColors();
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <View style={styles.habitBar}>
      <View style={styles.habitBarTop}>
        <View style={styles.habitBarLeft}>
          <Feather name={icon as any} size={14} color={colors.primary} />
          <Text style={[styles.habitBarLabel, { color: colors.foreground }]}>{label}</Text>
        </View>
        <Text style={[styles.habitBarCount, { color: colors.primary }]}>
          {done}/{total}
        </Text>
      </View>
      <View style={[styles.barTrack, { backgroundColor: colors.muted }]}>
        <View
          style={[
            styles.barFill,
            {
              width: `${pct}%` as any,
              backgroundColor:
                pct === 100 ? colors.complete : pct > 60 ? colors.primary : pct > 30 ? colors.partial : colors.missed,
            },
          ]}
        />
      </View>
      <Text style={[styles.barPct, { color: colors.mutedForeground }]}>{pct}%</Text>
    </View>
  );
}

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    isSetupComplete, days, completedCount, totalDays, currentDay, streak, level,
  } = useTracker();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!isSetupComplete) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <SetupModal />
      </View>
    );
  }

  const tracked = Math.min(currentDay, totalDays);
  const pct = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;
  const partialCount = days.filter((d) => d.status === "partial").length;
  const missedCount = days.filter((d) => d.status === "missed").length;

  const habitStats = HABITS.map((h) => ({
    ...h,
    done: days.filter((d) => d.day <= tracked && (d[h.key as keyof typeof d] as boolean)).length,
    total: tracked,
  }));

  const handleShare = async () => {
    const lines = HABITS.map((h) => {
      const done = days.filter((d) => d.day <= tracked && (d[h.key as keyof typeof d] as boolean)).length;
      return `${h.label}: ${done}/${tracked} (${Math.round((done / Math.max(tracked, 1)) * 100)}%)`;
    });
    const text = `Discipline Tracker – Class 10\n\nOverall: ${completedCount}/${totalDays} days (${pct}%)\nStreak: ${streak} days\n\n${lines.join("\n")}`;
    try { await Share.share({ message: text }); } catch {}
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 12, paddingBottom: bottomPad + 90 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.screenTag, { color: colors.mutedForeground }]}>Overall Progress</Text>
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Statistics</Text>
        </View>
        <TouchableOpacity
          style={[styles.shareBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
          onPress={handleShare}
          activeOpacity={0.75}
        >
          <Feather name="share" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {/* Big completion card */}
      <View style={[styles.bigCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.bigRow}>
          <View>
            <Text style={[styles.bigPct, { color: colors.primary }]}>{pct}%</Text>
            <Text style={[styles.bigLabel, { color: colors.mutedForeground }]}>overall completion</Text>
          </View>
          <View style={styles.bigStats}>
            <View style={styles.bigStatItem}>
              <Text style={[styles.bigStatVal, { color: colors.complete }]}>{completedCount}</Text>
              <Text style={[styles.bigStatLbl, { color: colors.mutedForeground }]}>Complete</Text>
            </View>
            <View style={styles.bigStatItem}>
              <Text style={[styles.bigStatVal, { color: colors.partial }]}>{partialCount}</Text>
              <Text style={[styles.bigStatLbl, { color: colors.mutedForeground }]}>Partial</Text>
            </View>
            <View style={styles.bigStatItem}>
              <Text style={[styles.bigStatVal, { color: colors.missed }]}>{missedCount}</Text>
              <Text style={[styles.bigStatLbl, { color: colors.mutedForeground }]}>Missed</Text>
            </View>
          </View>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
          <View style={[styles.progressFill, { width: `${pct}%` as any, backgroundColor: colors.primary }]} />
        </View>
        <Text style={[styles.progressHint, { color: colors.mutedForeground }]}>
          {completedCount} of {totalDays} days fully completed · {tracked} days tracked
        </Text>
      </View>

      {/* Streak + Level card */}
      <View style={[styles.rowCards]}>
        <View style={[styles.halfCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <Text style={[styles.halfVal, { color: colors.primary }]}>{streak}</Text>
          <Text style={[styles.halfLabel, { color: colors.mutedForeground }]}>day streak</Text>
        </View>
        <View style={[styles.halfCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={styles.streakEmoji}>
            {level === "Master" ? "👑" : level === "Disciplined" ? "⚡" : level === "Focused" ? "🔥" : "🌱"}
          </Text>
          <Text style={[styles.halfVal, { color: colors.primary, fontSize: 18 }]}>{level}</Text>
          <Text style={[styles.halfLabel, { color: colors.mutedForeground }]}>current level</Text>
        </View>
      </View>

      {/* Per-habit breakdown */}
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Per Habit Breakdown</Text>
      <View style={[styles.habitCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {habitStats.map((h, i) => (
          <React.Fragment key={h.key}>
            {i > 0 && <View style={[styles.separator, { backgroundColor: colors.border }]} />}
            <HabitProgressBar label={h.label} icon={h.icon} done={h.done} total={h.total} />
          </React.Fragment>
        ))}
      </View>

      {/* Best streak calculation */}
      <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="info" size={14} color={colors.mutedForeground} />
        <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
          Tap any cell in the Tracker grid to mark a habit as done or undone for any day.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  screenTag: { fontSize: 12, fontFamily: "Inter_500Medium", letterSpacing: 0.4, marginBottom: 3 },
  screenTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  shareBtn: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  bigCard: { borderRadius: 20, borderWidth: 1, padding: 20, marginBottom: 14 },
  bigRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  bigPct: { fontSize: 52, fontFamily: "Inter_700Bold", lineHeight: 56 },
  bigLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  bigStats: { gap: 8, alignItems: "flex-end" },
  bigStatItem: { alignItems: "flex-end" },
  bigStatVal: { fontSize: 20, fontFamily: "Inter_700Bold" },
  bigStatLbl: { fontSize: 10, fontFamily: "Inter_400Regular" },
  progressTrack: { height: 8, borderRadius: 4, overflow: "hidden", marginBottom: 8 },
  progressFill: { height: "100%", borderRadius: 4 },
  progressHint: { fontSize: 11, fontFamily: "Inter_400Regular" },
  rowCards: { flexDirection: "row", gap: 12, marginBottom: 20 },
  halfCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 16, alignItems: "center", gap: 4 },
  streakEmoji: { fontSize: 24 },
  halfVal: { fontSize: 28, fontFamily: "Inter_700Bold" },
  halfLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  habitCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  separator: { height: 1, marginVertical: 10 },
  habitBar: { gap: 6 },
  habitBarTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  habitBarLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  habitBarLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  habitBarCount: { fontSize: 13, fontFamily: "Inter_700Bold" },
  barTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 3 },
  barPct: { fontSize: 10, fontFamily: "Inter_400Regular" },
  tipCard: { flexDirection: "row", gap: 10, borderRadius: 12, borderWidth: 1, padding: 14, alignItems: "flex-start" },
  tipText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 },
});
