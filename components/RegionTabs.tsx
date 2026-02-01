import React, { useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { RegionTab } from "../core/holidays";
import { Sizing } from "../theme";
import { theme } from "../theme/theme";
import { Text } from "./AppText";

const tabs: { key: RegionTab; label: string }[] = [
  { key: "ALL", label: "All UK" },
  { key: "EW", label: "England & Wales" },
  { key: "SCT", label: "Scotland" },
  { key: "NI", label: "Northern Ireland" },
];

type TabLayout = { x: number; width: number };

export function RegionTabs({
  value,
  onChange,
}: {
  value: RegionTab;
  onChange: (t: RegionTab) => void;
}) {
  const [layouts, setLayouts] = useState<Record<string, TabLayout>>({});

  const underlineX = useSharedValue(0);
  const underlineW = useSharedValue(0);

  const onTabLayout = (key: RegionTab) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    setLayouts((prev) => {
      const old = prev[key];
      if (old && old.x === x && old.width === width) return prev;
      return { ...prev, [key]: { x, width } };
    });
  };

  useEffect(() => {
    const target = layouts[value];
    if (!target) return;

    underlineX.value = withTiming(target.x, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
    underlineW.value = withTiming(target.width, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [value, layouts, underlineX, underlineW]);

  const underlineStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: underlineX.value }],
      width: underlineW.value,
    };
  });

  return (
    <View style={styles.container}>
      <View style={styles.wrap}>
        <Animated.View
          pointerEvents="none"
          style={[styles.underlinePill, underlineStyle]}
        />

        {tabs.map((t) => {
          const active = t.key === value;
          return (
            <Pressable
              key={t.key}
              onPress={() => onChange(t.key)}
              onLayout={onTabLayout(t.key)}
              style={styles.tab}
              hitSlop={10}
            >
              <Text
                weight={active ? "bold" : "medium"}
                style={[styles.text, active && styles.textActive]}
                numberOfLines={1}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* <View style={styles.divider} /> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing(3),
    marginTop: theme.spacing(2),
  },
  wrap: {
    position: "relative",
    flexDirection: "row",
    gap: theme.spacing(2),
    alignItems: "flex-end",
    paddingBottom: theme.spacing(1),
  },
  tab: { paddingBottom: theme.spacing(0) },
  text: {
    color: theme.colors.muted,
    fontSize: Sizing.x12,
    fontWeight: "600",
  },
  textActive: { color: theme.colors.blueAction, fontWeight: "800" },
  underlinePill: {
    position: "absolute",
    left: 0,
    bottom: 0,
    height: 2,
    borderRadius: 2,
    backgroundColor: theme.colors.blueAction,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginTop: theme.spacing(1),
  },
});
