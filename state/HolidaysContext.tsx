import NetInfo from "@react-native-community/netinfo";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import { fetchGovBankHolidays } from "../api/bankHolidays";
import { loadCache, saveCache } from "../cache/storage";
import {
  filterByTab,
  Holiday,
  nextFive,
  normalizeFeed,
  RegionTab,
  withinNext6Months,
} from "../core/holidays";

type State = {
  all: Holiday[];
  tab: RegionTab;
  loading: boolean;
  error: string | null;
  isOffline: boolean;
  lastUpdated: number | null;
};

type Action =
  | { type: "SET_TAB"; tab: RegionTab }
  | { type: "LOAD_START" }
  | { type: "LOAD_SUCCESS"; items: Holiday[]; lastUpdated: number }
  | { type: "LOAD_ERROR"; error: string }
  | { type: "SET_OFFLINE"; isOffline: boolean }
  | { type: "EDIT"; id: string; title: string; dateISO: string }
  | { type: "DELETE"; id: string };

const initialState: State = {
  all: [],
  tab: "ALL",
  loading: false,
  error: null,
  isOffline: false,
  lastUpdated: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_TAB":
      return { ...state, tab: action.tab };
    case "LOAD_START":
      return { ...state, loading: true, error: null };
    case "LOAD_SUCCESS":
      return {
        ...state,
        loading: false,
        error: null,
        all: action.items,
        lastUpdated: action.lastUpdated,
      };
    case "LOAD_ERROR":
      return { ...state, loading: false, error: action.error };
    case "SET_OFFLINE":
      return { ...state, isOffline: action.isOffline };
    case "EDIT":
      return {
        ...state,
        all: state.all.map((h) =>
          h.id === action.id
            ? { ...h, title: action.title, dateISO: action.dateISO }
            : h,
        ),
      };
    case "DELETE":
      return { ...state, all: state.all.filter((h) => h.id !== action.id) };
    default:
      return state;
  }
}

type Ctx = {
  state: State;
  visible: Holiday[];
  refresh: () => Promise<void>;
  setTab: (tab: RegionTab) => void;
  editHoliday: (id: string, title: string, dateISO: string) => void;
  deleteHoliday: (id: string) => void;
};

const HolidaysContext = createContext<Ctx | null>(null);

async function fetchAndNormalize() {
  const feed = await fetchGovBankHolidays();
  const merged = normalizeFeed(feed);
  const windowed = withinNext6Months(merged, new Date());
  console.log("Fetched and normalized holidays:", windowed);
  return windowed;
}

export function HolidaysProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const sub = NetInfo.addEventListener((s) => {
      dispatch({ type: "SET_OFFLINE", isOffline: !s.isConnected });
    });
    return () => sub();
  }, []);

  useEffect(() => {
    (async () => {
      const cached = await loadCache();
      if (cached?.items?.length) {
        dispatch({
          type: "LOAD_SUCCESS",
          items: cached.items,
          lastUpdated: cached.lastUpdated,
        });
      }

      const net = await NetInfo.fetch();
      if (net.isConnected) {
        await refresh();
      }
    })();
  }, []);

  const refresh = async () => {
    try {
      dispatch({ type: "LOAD_START" });
      const items = await fetchAndNormalize();
      const ts = Date.now();
      dispatch({ type: "LOAD_SUCCESS", items, lastUpdated: ts });
      await saveCache({ items, lastUpdated: ts });
    } catch (e: any) {
      dispatch({
        type: "LOAD_ERROR",
        error: e?.message ?? "Something went wrong.",
      });
    }
  };

  const setTab = (tab: RegionTab) => dispatch({ type: "SET_TAB", tab });

  const editHoliday = async (id: string, title: string, dateISO: string) => {
    dispatch({ type: "EDIT", id, title, dateISO });
    const ts = state.lastUpdated ?? Date.now();
    await saveCache({
      items: state.all.map((h) => (h.id === id ? { ...h, title, dateISO } : h)),
      lastUpdated: ts,
    });
  };

  const deleteHoliday = async (id: string) => {
    dispatch({ type: "DELETE", id });
    const ts = state.lastUpdated ?? Date.now();
    await saveCache({
      items: state.all.filter((h) => h.id !== id),
      lastUpdated: ts,
    });
  };

  const visible = useMemo(() => {
    const filtered = filterByTab(state.all, state.tab);
    return nextFive(filtered);
  }, [state.all, state.tab]);

  const value = useMemo<Ctx>(
    () => ({ state, visible, refresh, setTab, editHoliday, deleteHoliday }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, visible],
  );

  return (
    <HolidaysContext.Provider value={value}>
      {children}
    </HolidaysContext.Provider>
  );
}

export function useHolidays() {
  const ctx = useContext(HolidaysContext);
  if (!ctx) throw new Error("useHolidays must be used within HolidaysProvider");
  return ctx;
}
