import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  UIManager,
  View,
} from "react-native";
import { Text } from "../components/AppText";
import { HolidayCard } from "../components/HolidayCard";
import { RegionTabs } from "../components/RegionTabs";
import { useHolidays } from "../state/HolidaysContext";
import { Sizing } from "../theme/index";
import { theme } from "../theme/theme";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function Home() {
  const { state, visible, refresh, setTab, deleteHoliday } = useHolidays();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text weight="bold" variant="pageTitle" style={styles.pageTitle}>
          UPCOMING HOLIDAYS (Next 6 Months)
        </Text>
        <Text weight="bold" variant="title" style={styles.h1}>
          Hello, here are the next{"\n"}holidays
        </Text>

        <RegionTabs value={state.tab} onChange={setTab} />

        {state.isOffline ? (
          <View style={styles.offline}>
            <Text weight="bold" style={styles.offlineText}>
              Offline, showing cached data
            </Text>
          </View>
        ) : null}

        {state.error ? <Text style={styles.error}>{state.error}</Text> : null}
      </View>
      <Text
        weight="bold"
        variant="muted"
        style={[
          {
            textAlign: "center",
            fontSize: Sizing.x10,
            color: theme.colors.mutedSoft,
          },
        ]}
      >
        Last updated:{" "}
        {state.lastUpdated
          ? new Date(state.lastUpdated).toLocaleString()
          : "N/A"}
      </Text>
      {state.loading && visible.length === 0 ? (
        <View style={styles.loading}>
          <ActivityIndicator />
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <HolidayCard item={item} onDelete={deleteHoliday} />
          )}
          contentContainerStyle={{ paddingBottom: theme.spacing(6) }}
          refreshControl={
            <RefreshControl refreshing={state.loading} onRefresh={refresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  header: { paddingTop: theme.spacing(8), paddingBottom: theme.spacing(2) },
  pageTitle: {
    paddingHorizontal: theme.spacing(3),
    color: theme.colors.blueAction,
    fontWeight: "900",
    letterSpacing: 2,
  },
  h1: {
    paddingHorizontal: theme.spacing(3),
    marginTop: theme.spacing(2),
    fontSize: Sizing.x30,
    fontWeight: "900",
    color: theme.colors.text,
    lineHeight: 44,
  },
  offline: {
    marginTop: theme.spacing(2),
    marginHorizontal: theme.spacing(3),
    backgroundColor: "rgba(0,0,0,0.06)",
    padding: theme.spacing(1.5),
    borderRadius: theme.radius.lg,
  },
  offlineText: { color: theme.colors.danger, fontWeight: "800" },
  error: {
    marginTop: theme.spacing(1),
    marginHorizontal: theme.spacing(3),
    color: theme.colors.danger,
    fontWeight: "700",
  },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
});
