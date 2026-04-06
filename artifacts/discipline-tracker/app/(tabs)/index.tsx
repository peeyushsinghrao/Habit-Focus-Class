import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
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
import { LevelBadge } from "@/components/LevelBadge";
import { ProgressRing } from "@/components/ProgressRing";
import { SetupModal } from "@/components/SetupModal";
import { useTracker } from "@/context/TrackerContext";
import { useColors } from "@/hooks/useColors";

const QUOTES = [
  "Small steps every day lead to big results.",
  "Discipline is the bridge between goals and accomplishment.",
  "You don't rise to the level of your goals, you fall to the level of your systems.",
  "The secret of getting ahead is getting started.",
  "It always seems impossible until it's done.",
  "Champions are not born; they are made through consistent effort.",
  "Do something today that your future self will thank you for.",
  "Motivation gets you started. Discipline keeps you going.",
  "Every expert was once a beginner. Keep going.",
  "Your daily habits shape your future self.",
];

function getDailyQuote() {
  const idx = Math.floor(Date.now() / 86400000) % QUOTES.length;
  return QUOTES[idx]!;
}

function StatusChip({ status }: { status: "on-track" | "almost" | "missed" }) {
  const colors = useColors();
  const cfg = {
    "on-track": { label: "On Track", color: colors.complete, bg: colors.complete + "22", icon: "check-circle" as const },
    almost: { label: "Almost There", color: colors.partial, bg: colors.partial + "22", icon: "clock" as const },
    missed: { label: "Missed", color: colors.missed, bg: colors.missed + "22", icon: "x-circle" as const },
  }[status];
  return (
    <View style={[styles.statusChip, { backgroundColor: cfg.bg }]}>
      <Feather name={cfg.icon} size={13} color={cfg.color} />
      <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

function OverviewCard({
  icon,
  label,
  done,
  total,
  color,
  onPress,
}: {
  icon: string;
  label: string;
  done: number;
  total: number;
  color: string;
  onPress?: () => void;
}) {
  const colors = useColors();
  const pct = total > 0 ? done / total : 0;
  const complete = done === total;
  return (
    <TouchableOpacity
      style={[
        styles.overviewCard,
        {
          backgroundColor: complete ? color + "18" : colors.card,
          borderColor: complete ? color + "66" : colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Feather name={icon as any} size={22} color={complete ? color : colors.mutedForeground} />
      <Text style={[styles.overviewLabel, { color: complete ? color : colors.foreground }]}>{label}</Text>
      <Text style={[styles.overviewFraction, { color: complete ? color : colors.mutedForeground }]}>
        {done}/{total}
      </Text>
      <View style={[styles.miniBar, { backgroundColor: colors.track }]}>
        <View style={[styles.miniBarFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    isSetupComplete, currentDay, totalDays, todayRecord, completedCount,
    days, streak, level, todayScore, todayStatus, examDaysLeft,
  } = useTracker();

  const [showConfetti, setShowConfetti] = useState(false);
  const prevScore = useRef(todayScore);

  useEffect(() => {
    if (prevScore.current < 100 && todayScore === 100) {
      setShowConfetti(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    prevScore.current = todayScore;
  }, [todayScore]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!isSetupComplete) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <SetupModal />
      </View>
    );
  }

  const displayDay = Math.min(currentDay, totalDays);
  const studyDone = [todayRecord?.studyCompleted, todayRecord?.homeworkDone].filter(Boolean).length;
  const fitnessDone = [todayRecord?.bodyExercise, todayRecord?.jawlineExercise, todayRecord?.heightExercise].filter(Boolean).length;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Confetti visible={showConfetti} onDone={() => setShowConfetti(false)} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPad + 12, paddingBottom: bottomPad + 90 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.appTitle, { color: colors.foreground }]}>Discipline Tracker</Text>
            <Text style={[styles.appSubtitle, { color: colors.mutedForeground }]}>Class 10 Focus Mode</Text>
          </View>
          <LevelBadge level={level} />
        </View>

        {/* Exam countdown */}
        {examDaysLeft !== null && examDaysLeft > 0 && (
          <View style={[styles.examBanner, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "44" }]}>
            <Feather name="calendar" size={14} color={colors.primary} />
            <Text style={[styles.examText, { color: colors.primary }]}>
              Board Exam in <Text style={{ fontFamily: "Inter_700Bold" }}>{examDaysLeft} days</Text>
            </Text>
          </View>
        )}

        {/* Main Progress Card */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.ringRow}>
            <ProgressRing
              size={160}
              progress={todayScore / 100}
              color={colors.primary}
              trackColor={colors.track}
              strokeWidth={14}
              centerContent={
                <View style={{ alignItems: "center" }}>
                  <Text style={[styles.ringPct, { color: colors.foreground }]}>{todayScore}%</Text>
                  <Text style={[styles.ringLabel, { color: colors.mutedForeground }]}>DONE</Text>
                </View>
              }
            />
            <View style={styles.ringInfo}>
              <Text style={[styles.dayLabel, { color: colors.mutedForeground }]}>Day</Text>
              <Text style={[styles.dayNum, { color: colors.foreground }]}>{displayDay}</Text>
              <Text style={[styles.dayOf, { color: colors.mutedForeground }]}>of {totalDays}</Text>
              <View style={{ height: 12 }} />
              <StatusChip status={todayStatus} />
              <View style={{ height: 10 }} />
              <View style={[styles.streakChip, { backgroundColor: colors.secondary }]}>
                <Text style={styles.fireEmoji}>🔥</Text>
                <Text style={[styles.streakNum, { color: colors.foreground }]}>{streak}</Text>
                <Text style={[styles.streakText, { color: colors.mutedForeground }]}> day streak</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Daily Quote */}
        <View style={[styles.quoteCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.quoteIcon, { color: colors.primary }]}>"</Text>
          <Text style={[styles.quoteText, { color: colors.secondaryForeground }]}>{getDailyQuote()}</Text>
        </View>

        {/* Overview */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Overview</Text>
        <View style={styles.overviewRow}>
          <OverviewCard icon="book-open" label="Study" done={studyDone} total={2} color={colors.primary} />
          <OverviewCard icon="zap" label="Fitness" done={fitnessDone} total={3} color={colors.primary} />
        </View>

        {/* Overall stats */}
        <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.complete }]}>{completedCount}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Complete</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.partial }]}>
              {days.filter((d) => d.status === "partial").length}
            </Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Partial</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.foreground }]}>{totalDays}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Total Days</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  appTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  appSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  examBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  examText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    marginBottom: 14,
  },
  ringRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  ringInfo: { flex: 1, alignItems: "flex-start" },
  ringPct: { fontSize: 36, fontFamily: "Inter_700Bold", lineHeight: 40 },
  ringLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2 },
  dayLabel: { fontSize: 11, fontFamily: "Inter_500Medium", letterSpacing: 0.5 },
  dayNum: { fontSize: 44, fontFamily: "Inter_700Bold", lineHeight: 50 },
  dayOf: { fontSize: 13, fontFamily: "Inter_400Regular" },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  streakChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  fireEmoji: { fontSize: 14 },
  streakNum: { fontSize: 14, fontFamily: "Inter_700Bold" },
  streakText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  quoteCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  quoteIcon: { fontSize: 28, fontFamily: "Inter_700Bold", lineHeight: 28, marginBottom: 4 },
  quoteText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20, fontStyle: "italic" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  overviewRow: { flexDirection: "row", gap: 12, marginBottom: 14 },
  overviewCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    alignItems: "center",
    gap: 6,
  },
  overviewLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  overviewFraction: { fontSize: 20, fontFamily: "Inter_700Bold" },
  miniBar: { width: "100%", height: 4, borderRadius: 2, overflow: "hidden" },
  miniBarFill: { height: "100%", borderRadius: 2 },
  statsCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: { alignItems: "center" },
  statVal: { fontSize: 24, fontFamily: "Inter_700Bold" },
  statLbl: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  statDivider: { width: 1 },
});
