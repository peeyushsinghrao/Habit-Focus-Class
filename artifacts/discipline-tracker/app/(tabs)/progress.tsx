import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useTracker, DayRecord, DayStatus } from "@/context/TrackerContext";
import { SetupModal } from "@/components/SetupModal";

function DayRow({ item }: { item: DayRecord }) {
  const colors = useColors();

  const statusConfig: Record<DayStatus, { label: string; color: string; bg: string }> = {
    complete: { label: "Complete", color: colors.complete, bg: colors.complete + "22" },
    partial: { label: "Partial", color: colors.partial, bg: colors.partial + "22" },
    missed: { label: "Missed", color: colors.missed, bg: colors.missed + "22" },
    upcoming: {
      label: "Upcoming",
      color: colors.mutedForeground,
      bg: colors.secondary,
    },
  };
  const cfg = statusConfig[item.status];

  return (
    <View
      style={[
        styles.dayRow,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[styles.dayNumBox, { backgroundColor: colors.secondary }]}
      >
        <Text style={[styles.dayNum, { color: colors.mutedForeground }]}>
          {item.day}
        </Text>
      </View>

      <View style={styles.dayMiddle}>
        <Text style={[styles.dayLabel, { color: colors.foreground }]}>
          Day {item.day}
        </Text>
        {item.date ? (
          <Text style={[styles.dayDate, { color: colors.mutedForeground }]}>
            {new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            })}
          </Text>
        ) : null}
      </View>

      <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
        <View style={[styles.statusDot, { backgroundColor: cfg.color }]} />
        <Text style={[styles.statusText, { color: cfg.color }]}>
          {cfg.label}
        </Text>
      </View>
    </View>
  );
}

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isSetupComplete, days, completedCount, totalDays, currentDay } =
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

  const partialCount = days.filter((d) => d.status === "partial").length;
  const missedCount = days.filter((d) => d.status === "missed").length;
  const completionPct =
    totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;

  return (
    <FlatList
      data={days}
      keyExtractor={(item) => item.day.toString()}
      showsVerticalScrollIndicator={false}
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 90 },
      ]}
      ListHeaderComponent={
        <View>
          <Text style={[styles.screenLabel, { color: colors.mutedForeground }]}>
            {Math.min(currentDay, totalDays)} of {totalDays} days tracked
          </Text>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Progress
          </Text>

          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.bigStat}>
              <Text style={[styles.bigNum, { color: colors.primary }]}>
                {completedCount}
                <Text style={[styles.bigTotal, { color: colors.mutedForeground }]}>
                  {" "}/ {totalDays}
                </Text>
              </Text>
              <Text style={[styles.bigLabel, { color: colors.mutedForeground }]}>
                days completed
              </Text>
            </View>

            <View
              style={[styles.progressBar, { backgroundColor: colors.secondary }]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: colors.primary,
                    width: `${completionPct}%` as unknown as number,
                  },
                ]}
              />
            </View>

            <View style={styles.miniStats}>
              <View style={styles.miniStat}>
                <View
                  style={[styles.miniDot, { backgroundColor: colors.complete }]}
                />
                <Text
                  style={[styles.miniNum, { color: colors.complete }]}
                >
                  {completedCount}
                </Text>
                <Text
                  style={[styles.miniLabel, { color: colors.mutedForeground }]}
                >
                  Complete
                </Text>
              </View>
              <View style={styles.miniStat}>
                <View
                  style={[styles.miniDot, { backgroundColor: colors.partial }]}
                />
                <Text
                  style={[styles.miniNum, { color: colors.partial }]}
                >
                  {partialCount}
                </Text>
                <Text
                  style={[styles.miniLabel, { color: colors.mutedForeground }]}
                >
                  Partial
                </Text>
              </View>
              <View style={styles.miniStat}>
                <View
                  style={[styles.miniDot, { backgroundColor: colors.missed }]}
                />
                <Text
                  style={[styles.miniNum, { color: colors.missed }]}
                >
                  {missedCount}
                </Text>
                <Text
                  style={[styles.miniLabel, { color: colors.mutedForeground }]}
                >
                  Missed
                </Text>
              </View>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Day-by-Day
          </Text>
        </View>
      }
      renderItem={({ item }) => <DayRow item={item} />}
      ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
  },
  screenLabel: {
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
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 28,
  },
  bigStat: {
    alignItems: "center",
    marginBottom: 16,
  },
  bigNum: {
    fontSize: 48,
    fontFamily: "Inter_700Bold",
    lineHeight: 56,
  },
  bigTotal: {
    fontSize: 28,
    fontFamily: "Inter_400Regular",
  },
  bigLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 20,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  miniStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  miniStat: {
    alignItems: "center",
    gap: 4,
  },
  miniDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  miniNum: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  miniLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  dayNumBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNum: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  dayMiddle: {
    flex: 1,
  },
  dayLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  dayDate: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
});
