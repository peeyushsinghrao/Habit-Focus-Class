import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { DayRecord, DayStatus } from "@/context/TrackerContext";

interface CalendarViewProps {
  days: DayRecord[];
  startDate: string;
  totalDays: number;
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarView({ days, startDate, totalDays }: CalendarViewProps) {
  const colors = useColors();

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const monthName = today.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const firstDay = new Date(year, month, 1);
  const startWeekday = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const dateStatusMap = new Map<string, DayStatus>();
  days.forEach((d) => {
    if (d.date) dateStatusMap.set(d.date, d.status);
  });

  const cells: (number | null)[] = [
    ...Array(startWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const todayDay = today.getDate();
  const todayMonth = today.getMonth();
  const todayYear = today.getFullYear();

  const getCellStyle = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const status = dateStatusMap.get(dateStr);
    const isTodayCell = day === todayDay && month === todayMonth && year === todayYear;

    const base = {
      bg: "transparent" as string,
      border: "transparent" as string,
      text: colors.mutedForeground,
    };

    if (status === "complete") {
      base.bg = colors.complete + "33";
      base.border = colors.complete;
      base.text = colors.complete;
    } else if (status === "partial") {
      base.bg = colors.partial + "33";
      base.border = colors.partial;
      base.text = colors.partial;
    } else if (status === "missed") {
      base.bg = colors.missed + "22";
      base.border = colors.missed + "66";
      base.text = colors.missed;
    }

    if (isTodayCell) {
      base.border = colors.primary;
    }

    return { ...base, isToday: isTodayCell };
  };

  const rows: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.monthTitle, { color: colors.foreground }]}>{monthName}</Text>

      <View style={styles.headerRow}>
        {DAY_LABELS.map((l) => (
          <Text key={l} style={[styles.dayLabel, { color: colors.mutedForeground }]}>
            {l}
          </Text>
        ))}
      </View>

      {rows.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map((day, ci) => {
            if (!day) {
              return <View key={ci} style={styles.cell} />;
            }
            const { bg, border, text, isToday } = getCellStyle(day);
            return (
              <View
                key={ci}
                style={[
                  styles.cell,
                  {
                    backgroundColor: bg,
                    borderColor: border,
                    borderWidth: isToday ? 1.5 : border !== "transparent" ? 1 : 0,
                  },
                ]}
              >
                <Text style={[styles.dayNum, { color: text, fontFamily: isToday ? "Inter_700Bold" : "Inter_400Regular" }]}>
                  {day}
                </Text>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  monthTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  dayLabel: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  row: {
    flexDirection: "row",
    marginBottom: 4,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    margin: 2,
  },
  dayNum: {
    fontSize: 12,
  },
});
