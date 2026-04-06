import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useTracker, DayStatus } from "@/context/TrackerContext";
import { SetupModal } from "@/components/SetupModal";

function StatusBadge({ status }: { status: DayStatus }) {
  const colors = useColors();
  const config: Record<DayStatus, { label: string; color: string; bg: string }> = {
    complete: { label: "Complete", color: colors.complete, bg: colors.complete + "22" },
    partial: { label: "Partial", color: colors.partial, bg: colors.partial + "22" },
    missed: { label: "Missed", color: colors.missed, bg: colors.missed + "22" },
    upcoming: { label: "Upcoming", color: colors.mutedForeground, bg: colors.secondary },
  };
  const cfg = config[status];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <View style={[styles.dot, { backgroundColor: cfg.color }]} />
      <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

function ProgressRing({
  progress,
  size = 120,
}: {
  progress: number;
  size?: number;
}) {
  const colors = useColors();
  const pct = Math.min(1, Math.max(0, progress));
  const segments = 20;
  const filled = Math.round(pct * segments);

  return (
    <View style={[styles.ringContainer, { width: size, height: size }]}>
      <View style={styles.ringDots}>
        {Array.from({ length: segments }).map((_, i) => {
          const angle = (i / segments) * 2 * Math.PI - Math.PI / 2;
          const r = size / 2 - 8;
          const x = size / 2 + r * Math.cos(angle) - 4;
          const y = size / 2 + r * Math.sin(angle) - 4;
          return (
            <View
              key={i}
              style={[
                styles.ringDot,
                {
                  left: x,
                  top: y,
                  backgroundColor:
                    i < filled ? colors.primary : colors.border,
                },
              ]}
            />
          );
        })}
      </View>
      <View style={styles.ringCenter}>
        <Text style={[styles.ringPct, { color: colors.foreground }]}>
          {Math.round(pct * 100)}%
        </Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isSetupComplete, currentDay, totalDays, todayRecord, days, completedCount } =
    useTracker();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!isSetupComplete) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <SetupModal />
      </View>
    );
  }

  const progress = totalDays > 0 ? completedCount / totalDays : 0;
  const todayStatus = todayRecord?.status ?? "upcoming";
  const displayDay = Math.min(currentDay, totalDays);

  const studyChecked =
    (todayRecord?.studyCompleted ?? false) && (todayRecord?.homeworkDone ?? false);
  const fitnessChecked =
    (todayRecord?.bodyExercise ?? false) &&
    (todayRecord?.jawlineExercise ?? false) &&
    (todayRecord?.heightExercise ?? false);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 90 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Class 10 Focus Mode
      </Text>
      <Text style={[styles.title, { color: colors.foreground }]}>
        Discipline Tracker
      </Text>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardTop}>
          <View style={styles.dayInfo}>
            <Text style={[styles.dayLabel, { color: colors.mutedForeground }]}>
              Current Day
            </Text>
            <Text style={[styles.dayCount, { color: colors.foreground }]}>
              Day {displayDay} of {totalDays}
            </Text>
            <StatusBadge status={todayStatus} />
          </View>
          <ProgressRing progress={progress} />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.complete }]}>
              {completedCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Complete
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.partial }]}>
              {days.filter((d) => d.status === "partial").length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Partial
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.missed }]}>
              {days.filter((d) => d.status === "missed").length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Missed
            </Text>
          </View>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Today's Overview
      </Text>

      <View style={styles.overviewRow}>
        <View
          style={[
            styles.overviewCard,
            {
              backgroundColor: studyChecked ? colors.primary + "18" : colors.card,
              borderColor: studyChecked ? colors.primary : colors.border,
            },
          ]}
        >
          <Feather
            name="book-open"
            size={24}
            color={studyChecked ? colors.primary : colors.mutedForeground}
          />
          <Text
            style={[
              styles.overviewLabel,
              { color: studyChecked ? colors.primary : colors.mutedForeground },
            ]}
          >
            Study
          </Text>
          <Text
            style={[
              styles.overviewStatus,
              { color: studyChecked ? colors.primary : colors.mutedForeground },
            ]}
          >
            {studyChecked ? "Done" : "Pending"}
          </Text>
        </View>

        <View
          style={[
            styles.overviewCard,
            {
              backgroundColor: fitnessChecked ? colors.primary + "18" : colors.card,
              borderColor: fitnessChecked ? colors.primary : colors.border,
            },
          ]}
        >
          <Feather
            name="activity"
            size={24}
            color={fitnessChecked ? colors.primary : colors.mutedForeground}
          />
          <Text
            style={[
              styles.overviewLabel,
              { color: fitnessChecked ? colors.primary : colors.mutedForeground },
            ]}
          >
            Fitness
          </Text>
          <Text
            style={[
              styles.overviewStatus,
              { color: fitnessChecked ? colors.primary : colors.mutedForeground },
            ]}
          >
            {fitnessChecked ? "Done" : "Pending"}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginBottom: 24,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 28,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  dayInfo: {
    flex: 1,
  },
  dayLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 4,
  },
  dayCount: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  ringContainer: {
    position: "relative",
  },
  ringDots: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  ringDot: {
    position: "absolute",
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  ringCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  ringPct: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  divider: {
    height: 1,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  stat: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: "100%",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 14,
  },
  overviewRow: {
    flexDirection: "row",
    gap: 14,
  },
  overviewCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 18,
    alignItems: "center",
    gap: 8,
  },
  overviewLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  overviewStatus: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
