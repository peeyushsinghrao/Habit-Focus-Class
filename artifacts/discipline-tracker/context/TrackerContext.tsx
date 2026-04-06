import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type DayStatus = "complete" | "partial" | "missed" | "upcoming";
export type Level = "Beginner" | "Focused" | "Disciplined" | "Master";
export type TodayStatus = "on-track" | "almost" | "missed";

export interface DayRecord {
  day: number;
  date: string;
  studyCompleted: boolean;
  homeworkDone: boolean;
  bodyExercise: boolean;
  jawlineExercise: boolean;
  heightExercise: boolean;
  notes: string;
  status: DayStatus;
}

interface TrackerState {
  totalDays: number;
  startDate: string;
  days: DayRecord[];
  examDate: string;
  notificationsEnabled: boolean;
  notificationTime: string;
}

interface TrackerContextType {
  isLoading: boolean;
  isSetupComplete: boolean;
  totalDays: number;
  startDate: string;
  examDate: string;
  notificationsEnabled: boolean;
  notificationTime: string;
  currentDay: number;
  days: DayRecord[];
  todayRecord: DayRecord | null;
  completedCount: number;
  streak: number;
  level: Level;
  todayScore: number;
  todayStatus: TodayStatus;
  examDaysLeft: number | null;
  setupTracker: (numDays: number) => Promise<void>;
  resetTracker: () => Promise<void>;
  toggleStudyCompleted: () => Promise<void>;
  toggleHomeworkDone: () => Promise<void>;
  toggleBodyExercise: () => Promise<void>;
  toggleJawlineExercise: () => Promise<void>;
  toggleHeightExercise: () => Promise<void>;
  toggleHabitForDay: (day: number, habitKey: string) => Promise<void>;
  updateNotes: (notes: string) => Promise<void>;
  setExamDate: (date: string) => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  setNotificationTime: (time: string) => Promise<void>;
}

const STORAGE_KEY = "dt_state_v2";
const TOTAL_TASKS = 5;

function computeStatus(r: Omit<DayRecord, "status">): DayStatus {
  const tasks = [r.studyCompleted, r.homeworkDone, r.bodyExercise, r.jawlineExercise, r.heightExercise];
  const done = tasks.filter(Boolean).length;
  if (done === TOTAL_TASKS) return "complete";
  if (done > 0) return "partial";
  return "missed";
}

function getCurrentDay(startDate: string): number {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.floor((today.getTime() - start.getTime()) / 86400000) + 1;
}

function migrateRecord(r: any): DayRecord {
  return {
    day: r.day ?? 1,
    date: r.date ?? "",
    studyCompleted: r.studyCompleted ?? false,
    homeworkDone: r.homeworkDone ?? false,
    bodyExercise: r.bodyExercise ?? false,
    jawlineExercise: r.jawlineExercise ?? false,
    heightExercise: r.heightExercise ?? false,
    notes: r.notes ?? "",
    status: r.status ?? "missed",
  };
}

function buildDays(totalDays: number, startDate: string, existing: DayRecord[]): DayRecord[] {
  const map = new Map(existing.map((d) => [d.day, d]));
  const current = getCurrentDay(startDate);
  const result: DayRecord[] = [];
  for (let i = 1; i <= totalDays; i++) {
    const s = new Date(startDate);
    s.setHours(0, 0, 0, 0);
    s.setDate(s.getDate() + i - 1);
    const date = s.toISOString().split("T")[0] ?? "";
    if (map.has(i)) {
      const ex = map.get(i)!;
      result.push({ ...ex, status: i <= current ? computeStatus(ex) : "upcoming" });
    } else {
      result.push({
        day: i,
        date,
        studyCompleted: false,
        homeworkDone: false,
        bodyExercise: false,
        jawlineExercise: false,
        heightExercise: false,
        notes: "",
        status: i < current ? "missed" : "upcoming",
      });
    }
  }
  return result;
}

const TrackerContext = createContext<TrackerContextType | null>(null);

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [state, setState] = useState<TrackerState | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const p = JSON.parse(raw) as TrackerState;
          setState({
            ...p,
            examDate: p.examDate ?? "",
            notificationsEnabled: p.notificationsEnabled ?? false,
            notificationTime: p.notificationTime ?? "20:00",
            days: buildDays(p.totalDays, p.startDate, (p.days ?? []).map(migrateRecord)),
          });
        } catch {}
      }
    }).finally(() => setIsLoading(false));
  }, []);

  const save = useCallback(async (s: TrackerState) => {
    try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
  }, []);

  const setupTracker = useCallback(async (numDays: number) => {
    const startDate = new Date().toISOString().split("T")[0]!;
    const ns: TrackerState = {
      totalDays: numDays,
      startDate,
      days: buildDays(numDays, startDate, []),
      examDate: "",
      notificationsEnabled: false,
      notificationTime: "20:00",
    };
    setState(ns);
    await save(ns);
  }, [save]);

  const resetTracker = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setState(null);
  }, []);

  const updateToday = useCallback(async (field: keyof Omit<DayRecord, "day"|"date"|"status"|"notes">) => {
    if (!state) return;
    const curr = getCurrentDay(state.startDate);
    const days = state.days.map((d) => {
      if (d.day !== curr) return d;
      const up = { ...d, [field]: !d[field] };
      return { ...up, status: computeStatus(up) };
    });
    const ns = { ...state, days };
    setState(ns);
    await save(ns);
  }, [state, save]);

  const updateNotes = useCallback(async (notes: string) => {
    if (!state) return;
    const curr = getCurrentDay(state.startDate);
    const days = state.days.map((d) => d.day === curr ? { ...d, notes } : d);
    const ns = { ...state, days };
    setState(ns);
    await save(ns);
  }, [state, save]);

  const toggleHabitForDay = useCallback(async (dayNum: number, habitKey: string) => {
    if (!state) return;
    const valid = ["studyCompleted", "homeworkDone", "bodyExercise", "jawlineExercise", "heightExercise"];
    if (!valid.includes(habitKey)) return;
    const days = state.days.map((d) => {
      if (d.day !== dayNum) return d;
      const up = { ...d, [habitKey]: !(d[habitKey as keyof DayRecord] as boolean) };
      return { ...up, status: computeStatus(up) };
    });
    const ns = { ...state, days };
    setState(ns);
    await save(ns);
  }, [state, save]);

  const setExamDate = useCallback(async (examDate: string) => {
    if (!state) return;
    const ns = { ...state, examDate };
    setState(ns);
    await save(ns);
  }, [state, save]);

  const setNotificationsEnabled = useCallback(async (notificationsEnabled: boolean) => {
    if (!state) return;
    const ns = { ...state, notificationsEnabled };
    setState(ns);
    await save(ns);
  }, [state, save]);

  const setNotificationTime = useCallback(async (notificationTime: string) => {
    if (!state) return;
    const ns = { ...state, notificationTime };
    setState(ns);
    await save(ns);
  }, [state, save]);

  const currentDay = state ? getCurrentDay(state.startDate) : 0;
  const today = state?.days.find((d) => d.day === currentDay) ?? null;
  const completedCount = useMemo(() => state?.days.filter((d) => d.status === "complete").length ?? 0, [state]);

  const streak = useMemo(() => {
    if (!state) return 0;
    const curr = Math.min(currentDay, state.totalDays);
    let count = 0;
    for (let i = curr; i >= 1; i--) {
      const d = state.days.find((d) => d.day === i);
      if (d?.status === "complete") count++;
      else break;
    }
    return count;
  }, [state, currentDay]);

  const level = useMemo((): Level => {
    if (streak >= 14) return "Master";
    if (streak >= 7) return "Disciplined";
    if (streak >= 3) return "Focused";
    return "Beginner";
  }, [streak]);

  const todayScore = useMemo(() => {
    if (!today) return 0;
    const tasks = [today.studyCompleted, today.homeworkDone, today.bodyExercise, today.jawlineExercise, today.heightExercise];
    return Math.round((tasks.filter(Boolean).length / TOTAL_TASKS) * 100);
  }, [today]);

  const todayStatus = useMemo((): TodayStatus => {
    if (todayScore === 100) return "on-track";
    if (todayScore > 0) return "almost";
    return "missed";
  }, [todayScore]);

  const examDaysLeft = useMemo(() => {
    if (!state?.examDate) return null;
    const exam = new Date(state.examDate);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    exam.setHours(0, 0, 0, 0);
    return Math.ceil((exam.getTime() - now.getTime()) / 86400000);
  }, [state?.examDate]);

  return (
    <TrackerContext.Provider value={{
      isLoading,
      isSetupComplete: state !== null,
      totalDays: state?.totalDays ?? 0,
      startDate: state?.startDate ?? "",
      examDate: state?.examDate ?? "",
      notificationsEnabled: state?.notificationsEnabled ?? false,
      notificationTime: state?.notificationTime ?? "20:00",
      currentDay,
      days: state?.days ?? [],
      todayRecord: today,
      completedCount,
      streak,
      level,
      todayScore,
      todayStatus,
      examDaysLeft,
      setupTracker,
      resetTracker,
      toggleStudyCompleted: () => updateToday("studyCompleted"),
      toggleHomeworkDone: () => updateToday("homeworkDone"),
      toggleBodyExercise: () => updateToday("bodyExercise"),
      toggleJawlineExercise: () => updateToday("jawlineExercise"),
      toggleHeightExercise: () => updateToday("heightExercise"),
      toggleHabitForDay,
      updateNotes,
      setExamDate,
      setNotificationsEnabled,
      setNotificationTime,
    }}>
      {children}
    </TrackerContext.Provider>
  );
}

export function useTracker(): TrackerContextType {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error("useTracker must be inside TrackerProvider");
  return ctx;
}
