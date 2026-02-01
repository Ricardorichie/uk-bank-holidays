import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Holiday } from "../core/holidays";

const KEY = "@uk_holidays_cache_v1";

export type CachedPayload = {
  items: Holiday[];
  lastUpdated: number;
};

export async function loadCache(): Promise<CachedPayload | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CachedPayload;
  } catch {
    return null;
  }
}

export async function saveCache(payload: CachedPayload) {
  await AsyncStorage.setItem(KEY, JSON.stringify(payload));
}
