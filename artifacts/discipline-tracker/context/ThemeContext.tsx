import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

const THEME_KEY = "dt_theme_v1";
type UserTheme = "auto" | "light" | "dark";

interface ThemeContextType {
  userTheme: UserTheme;
  setUserTheme: (theme: UserTheme) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType>({
  userTheme: "light",
  setUserTheme: async () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [userTheme, setUserThemeState] = useState<UserTheme>("light");

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((val) => {
      if (val === "light" || val === "dark" || val === "auto") {
        setUserThemeState(val);
      }
    });
  }, []);

  const setUserTheme = async (theme: UserTheme) => {
    setUserThemeState(theme);
    await AsyncStorage.setItem(THEME_KEY, theme);
  };

  return (
    <ThemeContext.Provider value={{ userTheme, setUserTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
