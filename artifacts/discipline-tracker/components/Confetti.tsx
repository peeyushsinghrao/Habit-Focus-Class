import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

const { width: W, height: H } = Dimensions.get("window");
const COLORS = ["#22C55E", "#F59E0B", "#3B82F6", "#EC4899", "#F97316", "#8B5CF6", "#06B6D4"];
const COUNT = 28;

interface Particle {
  x: number;
  color: string;
  size: number;
  translateY: Animated.Value;
  opacity: Animated.Value;
  rotate: Animated.Value;
}

interface ConfettiProps {
  visible: boolean;
  onDone: () => void;
}

export function Confetti({ visible, onDone }: ConfettiProps) {
  const particles = useRef<Particle[]>(
    Array.from({ length: COUNT }, () => ({
      x: Math.random() * (W - 20) + 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]!,
      size: Math.random() * 10 + 8,
      translateY: new Animated.Value(-60),
      opacity: new Animated.Value(1),
      rotate: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    if (!visible) return;
    particles.forEach((p) => {
      p.translateY.setValue(-60);
      p.opacity.setValue(1);
      p.rotate.setValue(0);
    });

    const anims = particles.map((p, i) =>
      Animated.sequence([
        Animated.delay(i * 40),
        Animated.parallel([
          Animated.timing(p.translateY, {
            toValue: H + 60,
            duration: 1800 + Math.random() * 800,
            useNativeDriver: true,
          }),
          Animated.timing(p.rotate, {
            toValue: 6,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(1200),
            Animated.timing(p.opacity, {
              toValue: 0,
              duration: 600,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ])
    );

    Animated.parallel(anims).start(() => setTimeout(onDone, 300));
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            left: p.x,
            top: 0,
            width: p.size,
            height: p.size,
            borderRadius: p.size * 0.25,
            backgroundColor: p.color,
            opacity: p.opacity,
            transform: [
              { translateY: p.translateY },
              {
                rotate: p.rotate.interpolate({
                  inputRange: [0, 6],
                  outputRange: ["0deg", `${Math.random() > 0.5 ? "" : "-"}${360 + Math.random() * 360}deg`],
                }),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}
