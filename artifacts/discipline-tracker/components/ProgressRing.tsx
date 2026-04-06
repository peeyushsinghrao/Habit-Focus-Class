import React, { useEffect, useRef } from "react";
import { Animated, Easing, Platform, StyleSheet, Text, View } from "react-native";

interface ProgressRingProps {
  size: number;
  progress: number;
  color: string;
  trackColor: string;
  strokeWidth?: number;
  centerContent?: React.ReactNode;
}

export function ProgressRing({
  size,
  progress,
  color,
  trackColor,
  strokeWidth = 12,
  centerContent,
}: ProgressRingProps) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: Math.min(1, Math.max(0, progress)),
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress]);

  if (Platform.OS !== "web") {
    try {
      const { Svg, Circle } = require("react-native-svg");
      const AnimatedCircle = Animated.createAnimatedComponent(Circle);
      const r = (size - strokeWidth) / 2;
      const cx = size / 2;
      const cy = size / 2;
      const circumference = 2 * Math.PI * r;
      const dashOffset = anim.interpolate({
        inputRange: [0, 1],
        outputRange: [circumference, 0],
      });

      return (
        <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
          <View style={{ position: "absolute" }}>
            <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
              <Circle cx={cx} cy={cy} r={r} stroke={trackColor} strokeWidth={strokeWidth} fill="none" />
              <AnimatedCircle
                cx={cx}
                cy={cy}
                r={r}
                stroke={color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            </Svg>
          </View>
          <View style={{ alignItems: "center", justifyContent: "center" }}>
            {centerContent}
          </View>
        </View>
      );
    } catch {}
  }

  // Web fallback
  const pct = Math.min(100, Math.round(progress * 100));
  return (
    <View style={[styles.webRing, { width: size, height: size, borderRadius: size / 2, borderColor: trackColor }]}>
      <View style={[styles.webProgress, {
        borderColor: color,
        width: size - strokeWidth * 2,
        height: size - strokeWidth * 2,
        borderRadius: (size - strokeWidth * 2) / 2,
        borderWidth: strokeWidth,
        opacity: pct / 100,
      }]} />
      <View style={StyleSheet.absoluteFill as any}>
        {centerContent}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  webRing: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    position: "relative",
  },
  webProgress: {
    position: "absolute",
  },
});
