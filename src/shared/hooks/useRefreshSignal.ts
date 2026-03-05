import { useCallback, useState } from "react";

export function useRefreshSignal() {
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((prev) => prev + 1), []);
  return { revision, refresh };
}
