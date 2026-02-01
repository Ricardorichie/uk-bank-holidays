import * as Calendar from "expo-calendar";
import { router } from "expo-router";
import React, { useMemo, useRef } from "react";
import {
  Alert,
  Animated,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { daysFromNow, formatLongDate, parseISODate } from "../core/date";
import { Holiday, seasonForDate } from "../core/holidays";
import { Sizing } from "../theme";
import { theme } from "../theme/theme";
import { Text } from "./AppText";

function edgeColor(season: string) {
  switch (season) {
    case "SUMMER":
      return theme.colors.summer;
    case "WINTER":
      return theme.colors.winter;
    case "AUTUMN":
      return theme.colors.autumn;
    default:
      return theme.colors.spring;
  }
}

async function ensureCalendarWritable() {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== "granted") return { ok: false as const };

  const calendars = await Calendar.getCalendarsAsync(
    Calendar.EntityTypes.EVENT,
  );
  const writable = calendars.find((c) => c.allowsModifications);
  if (writable) return { ok: true as const, calendarId: writable.id };

  const defaultSource =
    Platform.OS === "ios"
      ? await Calendar.getDefaultCalendarAsync()
      : calendars[0];

  const source =
    Platform.OS === "ios"
      ? defaultSource.source
      : { isLocalAccount: true, name: "Expo Calendar" };

  const newId = await Calendar.createCalendarAsync({
    title: "UK Bank Holidays",
    entityType: Calendar.EntityTypes.EVENT,
    color: "#111111",
    sourceId: (source as any)?.id,
    source: source as any,
    name: "UK Bank Holidays",
    ownerAccount: "personal",
    accessLevel: Calendar.CalendarAccessLevel.OWNER,
  });

  return { ok: true as const, calendarId: newId };
}

export function HolidayCard({
  item,
  onDelete,
}: {
  item: Holiday;
  onDelete: (id: string) => void;
}) {
  const fade = useRef(new Animated.Value(0)).current;

  const dateObj = useMemo(() => parseISODate(item.dateISO)!, [item.dateISO]);
  const season = useMemo(() => seasonForDate(dateObj), [dateObj]);
  const leftColor = edgeColor(season);

  React.useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [fade]);

  const addToCalendarAlert = (item: Holiday) => {
    Alert.alert(
      "Add to Calendar",
      `Do you want to add ${item.title} to your calendar?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Add",
          onPress: () => {
            addToCalendar();
          },
        },
      ],
    );
  };
  const addToCalendar = async () => {
    const cal = await ensureCalendarWritable();
    if (!cal.ok) {
      Alert.alert(
        "Calendar Permission",
        "Please allow calendar access to add events.",
      );
      return;
    }

    const start = new Date(dateObj);
    start.setHours(9, 0, 0, 0);
    const end = new Date(dateObj);
    end.setHours(10, 0, 0, 0);

    try {
      await Calendar.createEventAsync(cal.calendarId, {
        title: item.title,
        startDate: start,
        endDate: end,
        allDay: false,
        timeZone: "Europe/London",
        notes: "Created from UK Bank Holidays app.",
      });
      Alert.alert("Added", "Event added to your calendar.");
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "Could not create event.");
    }
  };

  const goEdit = () => {
    router.push(`/edit/${encodeURIComponent(item.id)}`);
  };

  const confirmDelete = () => {
    Alert.alert(
      "Delete holiday?",
      "This will remove it from your list for this session.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            LayoutAnimation.configureNext(
              LayoutAnimation.Presets.easeInEaseOut,
            );
            onDelete(item.id);
          },
        },
      ],
    );
  };

  const RightActions = () => (
    <Pressable onPress={goEdit} style={[styles.action, styles.actionEdit]}>
      <Text weight="bold" style={styles.actionText}>
        Edit
      </Text>
    </Pressable>
  );

  const LeftActions = () => (
    <Pressable
      onPress={confirmDelete}
      style={[styles.action, styles.actionDelete]}
    >
      <Text weight="bold" style={styles.actionText}>
        Delete
      </Text>
    </Pressable>
  );

  return (
    <ReanimatedSwipeable
      renderLeftActions={LeftActions}
      renderRightActions={RightActions}
      friction={1}
      leftThreshold={40}
      rightThreshold={40}
      enableTrackpadTwoFingerGesture
    >
      <Animated.View style={{ opacity: fade }}>
        <Pressable
          onPress={goEdit}
          style={[styles.card, { borderLeftColor: leftColor }]}
        >
          <View style={styles.topRow}>
            <View style={{ flex: 1 }}>
              <Text weight="bold" style={styles.title}>
                {item.title}
              </Text>
              <Text weight="medium" style={styles.date}>
                {formatLongDate(dateObj)}
              </Text>
            </View>
            <View style={styles.badge}>
              <Text weight="medium" style={styles.badgeText}>
                {season}
              </Text>
            </View>
          </View>

          <View style={styles.bottomRow}>
            <Text weight="bold" style={styles.countdown}>
              {daysFromNow(dateObj)} days to go
            </Text>

            <Pressable
              onPress={() => addToCalendarAlert(item)}
              style={styles.cta}
            >
              <Text weight="bold" style={styles.ctaText}>
                Add to Calendar
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Animated.View>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.sm,
    padding: theme.spacing(3),
    marginHorizontal: theme.spacing(3),
    marginTop: theme.spacing(2),
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderLeftWidth: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing(2),
  },
  title: {
    fontSize: Sizing.x20,
    color: theme.colors.text,
    lineHeight: 28,
  },
  date: {
    marginTop: theme.spacing(1),
    fontSize: Sizing.x15,
    color: theme.colors.muted,
  },
  badge: {
    backgroundColor: "rgba(29,78,216,0.10)",
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(0.75),
    borderRadius: theme.radius.pill,
  },
  badgeText: {
    color: theme.colors.blueAction,
    fontSize: Sizing.x10 + Sizing.x1,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: theme.spacing(3),
  },
  countdown: {
    fontSize: Sizing.x15 - Sizing.x1,
    color: theme.colors.blueAction,
  },
  cta: {
    backgroundColor: theme.colors.blueAction,
    paddingHorizontal: theme.spacing(3),
    paddingVertical: theme.spacing(1.5),
    borderRadius: theme.radius.sm,
  },
  ctaText: { color: "#fff", fontSize: Sizing.x12 + Sizing.x1 },
  action: {
    justifyContent: "center",
    alignItems: "center",
    width: 92,
    marginTop: theme.spacing(2),
    borderRadius: theme.radius.sm,
    marginHorizontal: theme.spacing(1),
    height: "88%",
  },
  actionEdit: {
    backgroundColor: theme.colors.accent,
  },
  actionDelete: {
    backgroundColor: theme.colors.danger,
  },
  actionText: { color: "#fff" },
});
