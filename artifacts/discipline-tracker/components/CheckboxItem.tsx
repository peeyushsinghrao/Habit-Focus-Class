import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface CheckboxItemProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
  testID?: string;
}

export function CheckboxItem({
  label,
  checked,
  onToggle,
  testID,
}: CheckboxItemProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkAnim = useRef(new Animated.Value(checked ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(checkAnim, {
      toValue: checked ? 1 : 0,
      useNativeDriver: true,
      tension: 120,
      friction: 8,
    }).start();
  }, [checked]);

  const handlePress = async () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.94,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  const checkScale = checkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.container,
          {
            backgroundColor: checked
              ? colors.primary + "18"
              : colors.secondary,
            borderColor: checked ? colors.primary : colors.border,
          },
        ]}
        onPress={handlePress}
        activeOpacity={0.8}
        testID={testID}
      >
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: checked ? colors.primary : "transparent",
              borderColor: checked ? colors.primary : colors.mutedForeground,
            },
          ]}
        >
          {checked && (
            <Animated.View
              style={{
                transform: [{ scale: checkScale }],
              }}
            >
              <Text style={styles.checkmark}>✓</Text>
            </Animated.View>
          )}
        </View>
        <Text
          style={[
            styles.label,
            {
              color: checked ? colors.foreground : colors.secondaryForeground,
              fontFamily: checked ? "Inter_600SemiBold" : "Inter_400Regular",
            },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 12,
    gap: 16,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmark: {
    fontSize: 16,
    color: "#0F172A",
    fontWeight: "900",
  },
  label: {
    fontSize: 16,
    flex: 1,
  },
});
