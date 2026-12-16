import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

// Loads a screen's data each time the screen comes into view, so a pick marked
// done on Today shows up on Progress without a manual refresh.
export function useLoader<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const run = useCallback(async () => {
    try {
      setFailed(false);
      setData(await load());
    } catch {
      setFailed(true);
    }
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void run();
    }, [run]),
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await run();
    setRefreshing(false);
  }, [run]);

  return { data, failed, refreshing, refresh };
}
