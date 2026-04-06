import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  FlatList,
  Platform,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CalendarView } from "@/components/CalendarView";
import { SetupModal } from "@/components/SetupModal";
import { DayRecord, DayStatus, useTracker } from "@/context/TrackerContext";
import { useColors } from "@/hooks/useColors";

function DayRow({ item }: { item: DayRecord }) {
  const colors = useColors();
  const cfg: Record<DayStatus, { label: string; color: string; bg: string }> = {
    complete: { label: "Complete", color: colors.complete, bg: colors.complete + "22" },
    partial: { label: "Partial", color: colors.partial, bg: colors.partial + "22" },
    missed: { label: "Missed", color: colors.missed, bg: colors.missed + "22" },
    upcoming: { label: "Upcoming", color: colors.mutedForeground, bg: colors.secondary },
  };
  const c = cfg[item.status];
  return (
    <View style={[styles.dayRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.dayNum, { backgroundColor: colors.secondary }]}>
        <Text style={[styles.dayNumText, { color: colors.mutedForeground }]}>{item.day}</Text>
      </View>
      <View style={styles.dayMid}>
        <Text style={[styles.dayTitle, { color: colors.foreground }]}>Day {item.day}</Text>
        {item.date ? (
          <Text style={[styles.dayDate, { color: colors.mutedForeground }]}>
            {new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </Text>
        ) : null}
      </View>
      <View style={[styles.badge, { backgroundColor: c.bg }]}>
        <View style={[styles.dot, { backgroundColor: c.color }]} />
        <Text style={[styles.badgeText, { color: c.color }]}>{c.label}</Text>
      </View>
    </View>
  );
}

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isSetupComplete, days, completedCount, totalDays, currentDay, startDate, streak } = useTracker();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleExport = async () => {
    const lines = days
      .filter((d) => d.day <= Math.min(currentDay, totalDays))
      .map((d) => `Day ${d.day} (${d.date}): ${d.status.charAt(0).toUpperCase() + d.status.slice(1)}`);
    const text = `Discipline Tracker – Class 10\nProgress Report\n\n${completedCount}/${totalDays} days completed\nCurrent streak: ${streak} days\n\n${lines.join("\n")}`;
    try {
      await Share.share({ message: text });
    } catch {}
  };

  if (!isSetupComplete) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <SetupModal />
      </View>
    );
  }

  const partialCount = days.filter((d) => d.status === "partial").length;
  const missedCount = days.filter((d) => d.status === "missed").length;
  const pct = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;

  const last7 = days.filter((d) => d.day >= Math.max(1, Math.min(currentDay, totalDays) - 6) && d.day <= Math.min(currentDay, totalDays));

  return (
    <FlatList
      data={days}
      keyExtractor={(item) => item.day.toString()}
      showsVerticalScrollIndicator={false}
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 12, paddingBottom: bottomPad + 90 }]}
      ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      ListHeaderComponent={
        <View>
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.screenTag, { color: colors.mutedForeground }]}>
                {Math.min(currentDay, totalDays)} of {totalDays} tracked
              </Text>
              <Text style={[styles.screenTitle, { color: colors.foreground }]}>Progress</Text>
            </View>
            <TouchableOpacity
              style={[styles.exportBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              onPress={handleExport}
              activeOpacity={0.75}
            >
              <Feather name="share" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          {/* Big stat card */}
          <View style={[styles.bigCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.bigStat}>
              <Text style={[styles.bigNum, { color: colors.primary }]}>{completedCount}</Text>
              <Text style={[styles.bigSlash, { color: colors.mutedForeground }]}>/{totalDays}</Text>
            </View>
            <Text style={[styles.bigLabel, { color: colors.mutedForeground }]}>days completed</Text>
            <View style={[styles.progressBar, { backgroundColor: colors.track }]}>
              <View style={[styles.progressFill, { width: `${pct}%` as any, backgroundColor: colors.primary }]} />
            </View>
            <View style={styles.statsRow}>
              {[
                { label: "Complete", val: completedCount, color: colors.complete },
                { label: "Partial", val: partialCount, color: colors.partial },
                { label: "Missed", val: missedCount, color: colors.missed },
              ].map((s) => (
                <View key={s.label} style={styles.statItem}>
                  <Text style={[styles.statVal, { color: s.color }]}>{s.val}</Text>
                  <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Weekly summary */}
          {last7.length > 0 && (
            <View style={[styles.weekCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Last 7 Days</Text>
              <View style={styles.weekDots}>
                {last7.map((d) => {
                  const dotColor =
                    d.status === "complete" ? colors.complete
                    : d.status === "partial" ? colors.partial
                    : d.status === "missed" ? colors.missed
                    : colors.track;
                  return (
                    <View key={d.day} style={styles.weekDotCol}>
                      <View style={[styles.weekDot, { backgroundColor: dotColor }]} />
                      <Text style={[styles.weekDotDay, { color: colors.mutedForeground }]}>{d.day}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Calendar */}
          <CalendarView days={days} startDate={startDate} totalDays={totalDays} />

          <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 12 }]}>Day by Day</Text>
        </View>
      }
      renderItem={({ item }) => <DayRow item={item} />}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  screenTag: { fontSize: 12, fontFamily: "Inter_500Medium", letterSpacing: 0.4, marginBottom: 3 },
  screenTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  exportBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bigCard: { borderRadius: 20, borderWidth: 1, padding: 22, marginBottom: 14 },
  bigStat: { flexDirection: "row", alignItems: "flex-end" },
  bigNum: { fontSize: 56, fontFamily: "Inter_700Bold", lineHeight: 60 },
  bigSlash: { fontSize: 28, fontFamily: "Inter_400Regular", marginBottom: 6, marginLeft: 4 },
  bigLabel: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2, marginBottom: 16 },
  progressBar: { height: 8, borderRadius: 4, overflow: "hidden", marginBottom: 18 },
  progressFill: { height: "100%", borderRadius: 4 },
  statsRow: { flexDirection: "row", justifyContent: "space-around" },
  statItem: { alignItems: "center" },
  statVal: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLbl: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  weekCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  weekDots: { flexDirection: "row", gap: 6, marginTop: 12, flexWrap: "wrap" },
  weekDotCol: { alignItems: "center", gap: 4 },
  weekDot: { width: 28, height: 28, borderRadius: 8 },
  weekDotDay: { fontSize: 10, fontFamily: "Inter_500Medium" },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  dayNum: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNumText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  dayMid: { flex: 1 },
  dayTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  dayDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
});
