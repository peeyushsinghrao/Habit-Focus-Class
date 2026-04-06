import React from "react";
import { StyleSheet, Text, View } from "react-native";
import colors from "@/constants/colors";
import { Level } from "@/context/TrackerContext";

interface LevelBadgeProps {
  level: Level;
  size?: "sm" | "md";
}

export function LevelBadge({ level, size = "md" }: LevelBadgeProps) {
  const cfg = colors.level[level];
  const isSmall = size === "sm";

  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg, borderColor: cfg.color + "44" }]}>
      <Text style={isSmall ? styles.iconSm : styles.icon}>{cfg.icon}</Text>
      <Text style={[styles.text, { color: cfg.color, fontSize: isSmall ? 10 : 12 }]}>
        {level}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    gap: 5,
  },
  icon: { fontSize: 13 },
  iconSm: { fontSize: 11 },
  text: {
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
});
