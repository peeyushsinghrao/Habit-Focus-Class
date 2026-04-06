import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useTracker } from "@/context/TrackerContext";
import { CheckboxItem } from "@/components/CheckboxItem";
import { SetupModal } from "@/components/SetupModal";

export default function StudyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    isSetupComplete,
    todayRecord,
    currentDay,
    totalDays,
    toggleStudyCompleted,
    toggleHomeworkDone,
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

  const studyCompleted = todayRecord?.studyCompleted ?? false;
  const homeworkDone = todayRecord?.homeworkDone ?? false;
  const bothDone = studyCompleted && homeworkDone;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 90 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenLabel, { color: colors.mutedForeground }]}>
        Day {Math.min(currentDay, totalDays)} of {totalDays}
      </Text>
      <Text style={[styles.title, { color: colors.foreground }]}>
        Today's Study
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Study Tasks
          </Text>
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: bothDone
                  ? colors.complete + "22"
                  : colors.secondary,
              },
            ]}
          >
            <Text
              style={[
                styles.countText,
                {
                  color: bothDone ? colors.complete : colors.mutedForeground,
                },
              ]}
            >
              {[studyCompleted, homeworkDone].filter(Boolean).length} / 2
            </Text>
          </View>
        </View>

        <CheckboxItem
          label="Study Completed"
          checked={studyCompleted}
          onToggle={toggleStudyCompleted}
          testID="study-completed"
        />
        <CheckboxItem
          label="Homework Done"
          checked={homeworkDone}
          onToggle={toggleHomeworkDone}
          testID="homework-done"
        />
      </View>

      {bothDone && (
        <View
          style={[
            styles.successBanner,
            {
              backgroundColor: colors.complete + "18",
              borderColor: colors.complete + "44",
            },
          ]}
        >
          <Text style={[styles.successText, { color: colors.complete }]}>
            All study tasks done for today!
          </Text>
        </View>
      )}

      <View
        style={[
          styles.tipCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.tipTitle, { color: colors.mutedForeground }]}>
          Tip
        </Text>
        <Text style={[styles.tipText, { color: colors.secondaryForeground }]}>
          Consistency is key. Even 1 hour of focused study daily builds strong
          habits over time.
        </Text>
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
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  countText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  successBanner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    marginBottom: 16,
  },
  successText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  tipCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  tipTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  tipText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
});
