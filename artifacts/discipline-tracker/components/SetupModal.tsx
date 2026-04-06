import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { useTracker } from "@/context/TrackerContext";
import * as Haptics from "expo-haptics";

export function SetupModal() {
  const colors = useColors();
  const { setupTracker } = useTracker();
  const [customValue, setCustomValue] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  const handleSelect = async (days: number) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await setupTracker(days);
  };

  const handleCustomSubmit = async () => {
    const val = parseInt(customValue, 10);
    if (!isNaN(val) && val > 0 && val <= 365) {
      await handleSelect(val);
    }
  };

  const options = [7, 14, 30];

  return (
    <Modal visible transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <View
          style={[
            styles.container,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[styles.iconCircle, { backgroundColor: colors.primary + "22" }]}
          >
            <Text style={[styles.iconText, { color: colors.primary }]}>🎯</Text>
          </View>

          <Text style={[styles.title, { color: colors.foreground }]}>
            Welcome to
          </Text>
          <Text style={[styles.appName, { color: colors.primary }]}>
            Discipline Tracker
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            How many days do you want to track?
          </Text>

          <View style={styles.optionsRow}>
            {options.map((days) => (
              <TouchableOpacity
                key={days}
                style={[
                  styles.optionBtn,
                  {
                    backgroundColor: colors.secondary,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => handleSelect(days)}
                activeOpacity={0.7}
              >
                <Text style={[styles.optionDays, { color: colors.primary }]}>
                  {days}
                </Text>
                <Text style={[styles.optionLabel, { color: colors.mutedForeground }]}>
                  days
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {!showCustom ? (
            <TouchableOpacity
              style={[styles.customBtn, { borderColor: colors.border }]}
              onPress={() => setShowCustom(true)}
              activeOpacity={0.7}
            >
              <Text style={[styles.customBtnText, { color: colors.mutedForeground }]}>
                Custom duration
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.customInputRow}>
              <TextInput
                style={[
                  styles.customInput,
                  {
                    backgroundColor: colors.secondary,
                    borderColor: colors.border,
                    color: colors.foreground,
                  },
                ]}
                placeholder="Enter days (1–365)"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="number-pad"
                value={customValue}
                onChangeText={setCustomValue}
                maxLength={3}
                autoFocus
              />
              <TouchableOpacity
                style={[
                  styles.goBtn,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleCustomSubmit}
                activeOpacity={0.8}
              >
                <Text style={[styles.goBtnText, { color: colors.primaryForeground }]}>
                  Go
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  container: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  iconText: {
    fontSize: 28,
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  appName: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 24,
    textAlign: "center",
  },
  optionsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
    width: "100%",
  },
  optionBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 16,
    alignItems: "center",
  },
  optionDays: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  optionLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  customBtn: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: "center",
  },
  customBtnText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  customInputRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  customInput: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  goBtn: {
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  goBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
