import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SetupModal } from "@/components/SetupModal";
import { useTracker } from "@/context/TrackerContext";
import { useColors } from "@/hooks/useColors";

interface FitnessCardProps {
  label: string;
  description: string;
  icon: string;
  done: boolean;
  onToggle: () => void;
  accent?: string;
}

function FitnessCard({ label, description, icon, done, onToggle, accent }: FitnessCardProps) {
  const colors = useColors();
  const cardColor = accent ?? colors.primary;
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = async () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.97, duration: 90, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 180, friction: 8 }),
    ]).start();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggle();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, styles.cardWrapper]}>
      <TouchableOpacity
        style={[
          styles.fitnessCard,
          {
            backgroundColor: done ? cardColor + "18" : colors.card,
            borderColor: done ? cardColor : colors.border,
          },
        ]}
        onPress={handlePress}
        activeOpacity={0.85}
      >
        <View style={styles.cardLeft}>
          <View style={[styles.iconCircle, { backgroundColor: done ? cardColor + "28" : colors.secondary }]}>
            <Feather name={icon as any} size={32} color={done ? cardColor : colors.mutedForeground} />
          </View>
          <View style={styles.cardText}>
            <Text style={[styles.cardTitle, { color: done ? colors.foreground : colors.secondaryForeground }]}>
              {label}
            </Text>
            <Text style={[styles.cardSubtitle, { color: done ? cardColor : colors.mutedForeground }]}>
              {done ? "Completed ✓" : description}
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.checkBtn,
            {
              backgroundColor: done ? cardColor : "transparent",
              borderColor: done ? cardColor : colors.border,
            },
          ]}
        >
          {done ? (
            <Feather name="check" size={20} color={colors.primaryForeground} />
          ) : (
            <View style={[styles.emptyDot, { backgroundColor: colors.mutedForeground + "44" }]} />
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function FitnessScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    isSetupComplete, todayRecord, currentDay, totalDays,
    toggleBodyExercise, toggleJawlineExercise, toggleHeightExercise,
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

  const body = todayRecord?.bodyExercise ?? false;
  const jawline = todayRecord?.jawlineExercise ?? false;
  const height = todayRecord?.heightExercise ?? false;
  const doneCount = [body, jawline, height].filter(Boolean).length;
  const allDone = doneCount === 3;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 12, paddingBottom: bottomPad + 90 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.screenTag, { color: colors.mutedForeground }]}>
            Day {Math.min(currentDay, totalDays)} · Fitness
          </Text>
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Today's Exercise</Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: allDone ? colors.primary + "22" : colors.secondary }]}>
          <Text style={[styles.countText, { color: allDone ? colors.primary : colors.mutedForeground }]}>
            {doneCount}/3
          </Text>
        </View>
      </View>

      {allDone && (
        <View style={[styles.successBar, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "44" }]}>
          <Text style={styles.successEmoji}>💪</Text>
          <Text style={[styles.successText, { color: colors.primary }]}>
            All exercises crushed for today!
          </Text>
        </View>
      )}

      <FitnessCard
        label="Body Exercise"
        description="Full body workout"
        icon="activity"
        done={body}
        onToggle={toggleBodyExercise}
        accent={colors.primary}
      />
      <FitnessCard
        label="Jawline Exercise"
        description="Face & jaw training"
        icon="smile"
        done={jawline}
        onToggle={toggleJawlineExercise}
        accent="#3B82F6"
      />
      <FitnessCard
        label="Height Exercise"
        description="Stretching & posture"
        icon="arrow-up"
        done={height}
        onToggle={toggleHeightExercise}
        accent="#8B5CF6"
      />

      <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>WHY EXERCISE?</Text>
        <Text style={[styles.infoText, { color: colors.secondaryForeground }]}>
          Daily exercise increases blood flow to the brain, improving focus and memory — essential for Class 10 exam preparation.
        </Text>
      </View>
    </ScrollView>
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
  countBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  countText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  successBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  successEmoji: { fontSize: 18 },
  successText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  cardWrapper: { marginBottom: 14 },
  fitnessCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 20,
  },
  cardLeft: { flexDirection: "row", alignItems: "center", gap: 16, flex: 1 },
  iconCircle: { width: 60, height: 60, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 4 },
  cardSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular" },
  checkBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyDot: { width: 10, height: 10, borderRadius: 5 },
  infoCard: { borderRadius: 16, borderWidth: 1, padding: 16 },
  infoLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 8 },
  infoText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 21 },
});
