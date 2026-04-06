import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LevelBadge } from "@/components/LevelBadge";
import { useTheme } from "@/context/ThemeContext";
import { useTracker } from "@/context/TrackerContext";
import { useColors } from "@/hooks/useColors";

type UserTheme = "auto" | "light" | "dark";

function SectionHeader({ title }: { title: string }) {
  const colors = useColors();
  return <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>{title}</Text>;
}

function SettingsCard({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {children}
    </View>
  );
}

function RowSep() {
  const colors = useColors();
  return <View style={[styles.rowSep, { backgroundColor: colors.border }]} />;
}

async function scheduleNotification(time: string) {
  if (Platform.OS === "web") return;
  try {
    const Notifications = require("expo-notifications");
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") return;
    const [h, m] = time.split(":").map(Number);
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Discipline Tracker 🎯",
        body: "Don't forget to log today's study and exercise!",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: h ?? 20,
        minute: m ?? 0,
      },
    });
  } catch {}
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { userTheme, setUserTheme } = useTheme();
  const {
    examDate, notificationsEnabled, notificationTime, streak, level,
    setExamDate, setNotificationsEnabled, setNotificationTime, resetTracker,
  } = useTracker();

  const [localExamDate, setLocalExamDate] = useState(
    examDate ? examDate.split("-").reverse().join("/") : ""
  );
  const [localTime, setLocalTime] = useState(notificationTime);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleExamDateSave = async () => {
    const parts = localExamDate.split("/");
    if (parts.length === 3 && parts[2]!.length === 4) {
      const iso = `${parts[2]}-${parts[1]!.padStart(2, "0")}-${parts[0]!.padStart(2, "0")}`;
      await setExamDate(iso);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleExamDateChange = (text: string) => {
    const digits = text.replace(/\D/g, "");
    let f = digits;
    if (digits.length >= 5) f = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
    else if (digits.length >= 3) f = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    setLocalExamDate(f);
  };

  const handleTimeChange = (text: string) => {
    const digits = text.replace(/\D/g, "");
    let f = digits;
    if (digits.length >= 3) f = `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
    setLocalTime(f);
  };

  const handleNotifToggle = async (val: boolean) => {
    await setNotificationsEnabled(val);
    if (val) await scheduleNotification(localTime);
    else if (Platform.OS !== "web") {
      try { const N = require("expo-notifications"); await N.cancelAllScheduledNotificationsAsync(); } catch {}
    }
  };

  const handleTimeSave = async () => {
    await setNotificationTime(localTime);
    if (notificationsEnabled) await scheduleNotification(localTime);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleReset = () => {
    Alert.alert(
      "Reset Tracker",
      "This will erase all your progress and start fresh. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset Everything",
          style: "destructive",
          onPress: async () => {
            await resetTracker();
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  const themeOptions: { key: UserTheme; label: string }[] = [
    { key: "dark", label: "Dark" },
    { key: "light", label: "Light" },
    { key: "auto", label: "Auto" },
  ];

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 12, paddingBottom: bottomPad + 90 }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Settings</Text>

      {/* Profile card */}
      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary + "22" }]}>
          <Text style={styles.avatarEmoji}>🎓</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={[styles.profileName, { color: colors.foreground }]}>Class 10 Student</Text>
          <Text style={[styles.profileStreak, { color: colors.mutedForeground }]}>🔥 {streak} day streak</Text>
        </View>
        <LevelBadge level={level} size="sm" />
      </View>

      {/* Appearance */}
      <SectionHeader title="APPEARANCE" />
      <SettingsCard>
        <Text style={[styles.rowLabel, { color: colors.foreground }]}>Theme</Text>
        <View style={[styles.themeRow, { backgroundColor: colors.secondary }]}>
          {themeOptions.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[
                styles.themeBtn,
                userTheme === opt.key && { backgroundColor: colors.card, borderColor: colors.primary },
                userTheme === opt.key && styles.themeBtnActive,
              ]}
              onPress={() => setUserTheme(opt.key)}
              activeOpacity={0.7}
            >
              <Text style={[styles.themeBtnText, { color: userTheme === opt.key ? colors.primary : colors.mutedForeground }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </SettingsCard>

      {/* Exam countdown */}
      <SectionHeader title="EXAM COUNTDOWN" />
      <SettingsCard>
        <Text style={[styles.rowLabel, { color: colors.foreground }]}>Board Exam Date</Text>
        <Text style={[styles.rowHint, { color: colors.mutedForeground }]}>Format: DD/MM/YYYY</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.textInput, { backgroundColor: colors.secondary, color: colors.foreground, borderColor: colors.border }]}
            value={localExamDate}
            onChangeText={handleExamDateChange}
            placeholder="25/03/2026"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="number-pad"
            maxLength={10}
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            onPress={handleExamDateSave}
            activeOpacity={0.8}
          >
            <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Set</Text>
          </TouchableOpacity>
        </View>
      </SettingsCard>

      {/* Notifications */}
      <SectionHeader title="DAILY REMINDER" />
      <SettingsCard>
        <View style={styles.switchRow}>
          <View>
            <Text style={[styles.rowLabel, { color: colors.foreground }]}>Enable Reminder</Text>
            <Text style={[styles.rowHint, { color: colors.mutedForeground }]}>Daily notification to log your day</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={handleNotifToggle}
            trackColor={{ false: colors.secondary, true: colors.primary + "88" }}
            thumbColor={notificationsEnabled ? colors.primary : colors.mutedForeground}
          />
        </View>
        {notificationsEnabled && (
          <>
            <RowSep />
            <Text style={[styles.rowLabel, { color: colors.foreground, marginTop: 14 }]}>Reminder Time</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.secondary, color: colors.foreground, borderColor: colors.border }]}
                value={localTime}
                onChangeText={handleTimeChange}
                placeholder="20:00"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="number-pad"
                maxLength={5}
              />
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                onPress={handleTimeSave}
                activeOpacity={0.8}
              >
                <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </SettingsCard>

      {/* Danger zone */}
      <SectionHeader title="DANGER ZONE" />
      <TouchableOpacity
        style={[styles.resetBtn, { backgroundColor: colors.destructive + "18", borderColor: colors.destructive + "44" }]}
        onPress={handleReset}
        activeOpacity={0.75}
      >
        <Feather name="trash-2" size={18} color={colors.destructive} />
        <Text style={[styles.resetText, { color: colors.destructive }]}>Reset Tracker</Text>
      </TouchableOpacity>
      <Text style={[styles.resetHint, { color: colors.mutedForeground }]}>
        This will erase all progress and cannot be undone.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20 },
  pageTitle: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 20 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 24,
  },
  avatar: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  avatarEmoji: { fontSize: 26 },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 16, fontFamily: "Inter_700Bold" },
  profileStreak: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  sectionHeader: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.2,
    marginBottom: 8,
    marginTop: 4,
  },
  settingsCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    marginBottom: 18,
  },
  rowLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  rowHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10 },
  themeRow: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  themeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center", borderWidth: 1.5, borderColor: "transparent" },
  themeBtnActive: {},
  themeBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  inputRow: { flexDirection: "row", gap: 10 },
  textInput: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  saveBtn: {
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: { fontSize: 15, fontFamily: "Inter_700Bold" },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowSep: { height: 1, marginVertical: 0 },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  resetText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  resetHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 8 },
});
