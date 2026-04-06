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

export default function FitnessScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    isSetupComplete,
    todayRecord,
    currentDay,
    totalDays,
    toggleBodyExercise,
    toggleJawlineExercise,
    toggleHeightExercise,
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

  const bodyExercise = todayRecord?.bodyExercise ?? false;
  const jawlineExercise = todayRecord?.jawlineExercise ?? false;
  const heightExercise = todayRecord?.heightExercise ?? false;
  const allDone = bodyExercise && jawlineExercise && heightExercise;
  const doneCount = [bodyExercise, jawlineExercise, heightExercise].filter(
    Boolean
  ).length;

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
        Today's Exercise
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Exercise Tasks
          </Text>
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: allDone
                  ? colors.complete + "22"
                  : colors.secondary,
              },
            ]}
          >
            <Text
              style={[
                styles.countText,
                {
                  color: allDone ? colors.complete : colors.mutedForeground,
                },
              ]}
            >
              {doneCount} / 3
            </Text>
          </View>
        </View>

        <CheckboxItem
          label="Body Exercise"
          checked={bodyExercise}
          onToggle={toggleBodyExercise}
          testID="body-exercise"
        />
        <CheckboxItem
          label="Jawline Exercise"
          checked={jawlineExercise}
          onToggle={toggleJawlineExercise}
          testID="jawline-exercise"
        />
        <CheckboxItem
          label="Height Exercise"
          checked={heightExercise}
          onToggle={toggleHeightExercise}
          testID="height-exercise"
        />
      </View>

      {allDone && (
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
            All exercises completed for today!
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
          Daily exercise improves focus and mental stamina — perfect for Class 10
          exam prep.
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
