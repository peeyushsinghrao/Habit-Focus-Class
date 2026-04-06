import { useColorScheme } from "react-native";
import colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";

export function useColors() {
  const { userTheme } = useTheme();
  const system = useColorScheme();
  const scheme = userTheme === "auto" ? system : userTheme;
  const palette = scheme === "light" ? colors.light : colors.dark;
  return { ...palette, radius: colors.radius, level: colors.level };
}
