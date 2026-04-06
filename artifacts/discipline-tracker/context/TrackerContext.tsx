import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type DayStatus = "complete" | "partial" | "missed" | "upcoming";

export interface DayRecord {
  day: number;
  date: string;
  studyCompleted: boolean;
  homeworkDone: boolean;
  bodyExercise: boolean;
  jawlineExercise: boolean;
  heightExercise: boolean;
  status: DayStatus;
}

interface TrackerState {
  totalDays: number;
  startDate: string;
  days: DayRecord[];
}

interface TrackerContextType {
  isLoading: boolean;
  isSetupComplete: boolean;
  totalDays: number;
  startDate: string;
  currentDay: number;
  days: DayRecord[];
  todayRecord: DayRecord | null;
  completedCount: number;
  setupTracker: (numDays: number) => Promise<void>;
  toggleStudyCompleted: () => Promise<void>;
  toggleHomeworkDone: () => Promise<void>;
  toggleBodyExercise: () => Promise<void>;
  toggleJawlineExercise: () => Promise<void>;
  toggleHeightExercise: () => Promise<void>;
}

const STORAGE_KEY = "discipline_tracker_state";

function computeStatus(record: Omit<DayRecord, "status">): DayStatus {
  const allTasks = [
    record.studyCompleted,
    record.homeworkDone,
    record.bodyExercise,
    record.jawlineExercise,
    record.heightExercise,
  ];
  const checkedCount = allTasks.filter(Boolean).length;
  if (checkedCount === 5) return "complete";
  if (checkedCount > 0) return "partial";
  return "missed";
}

function getCurrentDay(startDate: string): number {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor(
    (today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diff + 1;
}

function buildDayRecords(
  totalDays: number,
  startDate: string,
  existing: DayRecord[]
): DayRecord[] {
  const existingMap = new Map(existing.map((d) => [d.day, d]));
  const currentDay = getCurrentDay(startDate);
  const records: DayRecord[] = [];

  for (let i = 1; i <= totalDays; i++) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const dayDate = new Date(start);
    dayDate.setDate(dayDate.getDate() + (i - 1));
    const dateStr = dayDate.toISOString().split("T")[0] ?? "";

    if (existingMap.has(i)) {
      const ex = existingMap.get(i)!;
      if (i < currentDay) {
        records.push({ ...ex, status: computeStatus(ex) });
      } else if (i === currentDay) {
        records.push({ ...ex, status: computeStatus(ex) });
      } else {
        records.push({ ...ex, status: "upcoming" });
      }
    } else {
      const rec: DayRecord = {
        day: i,
        date: dateStr,
        studyCompleted: false,
        homeworkDone: false,
        bodyExercise: false,
        jawlineExercise: false,
        heightExercise: false,
        status: i < currentDay ? "missed" : "upcoming",
      };
      records.push(rec);
    }
  }
  return records;
}

const TrackerContext = createContext<TrackerContextType | null>(null);

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [state, setState] = useState<TrackerState | null>(null);

  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: TrackerState = JSON.parse(raw);
        const refreshed = {
          ...parsed,
          days: buildDayRecords(parsed.totalDays, parsed.startDate, parsed.days),
        };
        setState(refreshed);
      }
    } catch (e) {
    } finally {
      setIsLoading(false);
    }
  };

  const saveState = useCallback(async (newState: TrackerState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    } catch (e) {}
  }, []);

  const setupTracker = useCallback(
    async (numDays: number) => {
      const startDate = new Date().toISOString().split("T")[0]!;
      const newState: TrackerState = {
        totalDays: numDays,
        startDate,
        days: buildDayRecords(numDays, startDate, []),
      };
      setState(newState);
      await saveState(newState);
    },
    [saveState]
  );

  const getCurrentDayRecord = (): DayRecord | null => {
    if (!state) return null;
    const currentDay = getCurrentDay(state.startDate);
    return state.days.find((d) => d.day === currentDay) ?? null;
  };

  const updateTodayField = useCallback(
    async (field: keyof Omit<DayRecord, "day" | "date" | "status">) => {
      if (!state) return;
      const currentDay = getCurrentDay(state.startDate);
      const updatedDays = state.days.map((d) => {
        if (d.day === currentDay) {
          const updated = { ...d, [field]: !d[field] };
          return { ...updated, status: computeStatus(updated) };
        }
        return d;
      });
      const newState = { ...state, days: updatedDays };
      setState(newState);
      await saveState(newState);
    },
    [state, saveState]
  );

  const isSetupComplete = state !== null;
  const currentDay = state ? getCurrentDay(state.startDate) : 0;
  const today = state?.days.find((d) => d.day === currentDay) ?? null;
  const completedCount =
    state?.days.filter((d) => d.status === "complete").length ?? 0;

  return (
    <TrackerContext.Provider
      value={{
        isLoading,
        isSetupComplete,
        totalDays: state?.totalDays ?? 0,
        startDate: state?.startDate ?? "",
        currentDay,
        days: state?.days ?? [],
        todayRecord: today,
        completedCount,
        setupTracker,
        toggleStudyCompleted: () => updateTodayField("studyCompleted"),
        toggleHomeworkDone: () => updateTodayField("homeworkDone"),
        toggleBodyExercise: () => updateTodayField("bodyExercise"),
        toggleJawlineExercise: () => updateTodayField("jawlineExercise"),
        toggleHeightExercise: () => updateTodayField("heightExercise"),
      }}
    >
      {children}
    </TrackerContext.Provider>
  );
}

export function useTracker(): TrackerContextType {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error("useTracker must be used within TrackerProvider");
  return ctx;
}
