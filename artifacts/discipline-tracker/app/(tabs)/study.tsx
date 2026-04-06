import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useRef, useState } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SetupModal } from "@/components/SetupModal";
import { useTracker } from "@/context/TrackerContext";
import { useColors } from "@/hooks/useColors";

interface ActionCardProps {
  label: string;
  description: string;
  icon: string;
  done: boolean;
  onToggle: () => void;
}

function ActionCard({ label, description, icon, done, onToggle }: ActionCardProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = async () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 200, friction: 10 }),
    ]).start();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggle();
  };

  return (
    <Animated.View style={{ transform: [{ scale }], marginBottom: 14 }}>
      <TouchableOpacity
        style={[
          styles.actionCard,
          {
            backgroundColor: done ? colors.primary + "16" : colors.card,
            borderColor: done ? colors.primary : colors.border,
          },
        ]}
        onPress={handlePress}
        activeOpacity={0.85}
      >
        <View style={[styles.iconBox, { backgroundColor: done ? colors.primary + "22" : colors.secondary }]}>
          <Feather name={icon as any} size={26} color={done ? colors.primary : colors.mutedForeground} />
        </View>
        <View style={styles.cardContent}>
          <Text style={[styles.cardLabel, { color: done ? colors.foreground : colors.secondaryForeground }]}>
            {label}
          </Text>
          <Text style={[styles.cardDesc, { color: done ? colors.primary : colors.mutedForeground }]}>
            {done ? "Completed ✓" : description}
          </Text>
        </View>
        <View
          style={[
            styles.checkCircle,
            {
              backgroundColor: done ? colors.primary : "transparent",
              borderColor: done ? colors.primary : colors.border,
            },
          ]}
        >
          {done && <Feather name="check" size={16} color={colors.primaryForeground} />}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function StudyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    isSetupComplete, todayRecord, currentDay, totalDays,
    toggleStudyCompleted, toggleHomeworkDone, updateNotes,
  } = useTracker();

  const [localNotes, setLocalNotes] = useState(todayRecord?.notes ?? "");
  const saveTimeout = useRef<ReturnType<typeof setTimeout>>();

  const handleNotesChange = useCallback((text: string) => {
    setLocalNotes(text);
    clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => updateNotes(text), 500);
  }, [updateNotes]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!isSetupComplete) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <SetupModal />
      </View>
    );
  }

  const studyDone = todayRecord?.studyCompleted ?? false;
  const homeworkDone = todayRecord?.homeworkDone ?? false;
  const doneCount = [studyDone, homeworkDone].filter(Boolean).length;
  const allDone = doneCount === 2;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 12, paddingBottom: bottomPad + 90 }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.screenTag, { color: colors.mutedForeground }]}>
            Day {Math.min(currentDay, totalDays)} · Study
          </Text>
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Today's Study</Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: allDone ? colors.primary + "22" : colors.secondary }]}>
          <Text style={[styles.countText, { color: allDone ? colors.primary : colors.mutedForeground }]}>
            {doneCount}/2
          </Text>
        </View>
      </View>

      {allDone && (
        <View style={[styles.successBar, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "44" }]}>
          <Text style={styles.successEmoji}>🎉</Text>
          <Text style={[styles.successText, { color: colors.primary }]}>All study tasks done for today!</Text>
        </View>
      )}

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>TASKS</Text>
        <ActionCard
          label="Mark Study Completed"
          description="Tap to mark as done"
          icon="book"
          done={studyDone}
          onToggle={toggleStudyCompleted}
        />
        <ActionCard
          label="Mark Homework Done"
          description="Tap to mark as done"
          icon="edit-3"
          done={homeworkDone}
          onToggle={toggleHomeworkDone}
        />
      </View>

      <View style={[styles.notesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.notesHeader}>
          <Feather name="file-text" size={16} color={colors.mutedForeground} />
          <Text style={[styles.notesLabel, { color: colors.mutedForeground }]}>Today's Notes</Text>
        </View>
        <TextInput
          style={[styles.notesInput, { color: colors.foreground }]}
          value={localNotes}
          onChangeText={handleNotesChange}
          placeholder="What did you study today? Any notes..."
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
        />
      </View>

      <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.tipLabel, { color: colors.mutedForeground }]}>TIP OF THE DAY</Text>
        <Text style={[styles.tipText, { color: colors.secondaryForeground }]}>
          Use the Pomodoro technique — study for 25 minutes, then take a 5-minute break. Repeat 4 times, then take a longer break.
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
  section: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginBottom: 14,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    gap: 14,
  },
  iconBox: { width: 52, height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  cardContent: { flex: 1 },
  cardLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  cardDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  checkCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  notesCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  notesHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  notesLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  notesInput: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22, minHeight: 100 },
  tipCard: { borderRadius: 16, borderWidth: 1, padding: 16 },
  tipLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 8 },
  tipText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 21 },
});
