"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const CHECK_INTERVAL_MS = 10_000;
// A tab nobody has come back to stops asking, so it can't keep the database
// awake all day. Returning to it starts the checks again.
const MAX_IDLE_CHECKS = 60;

/** Updates the open page when the content in the database changes. */
export const LiveContent: React.FC<{ version: number }> = ({ version }) => {
  const router = useRouter();

  useEffect(() => {
    let checks = 0;
    const stop = new AbortController();

    const check = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch(`/api/content-version?seen=${version}`, {
          signal: stop.signal,
        });
        if (!response.ok) return;
        const latest = (await response.json()) as { version: number };
        if (!stop.signal.aborted && latest.version !== version) {
          router.refresh();
        }
      } catch {
        // Offline or navigating away: the next check tries again.
      }
    };

    const onReturn = () => {
      checks = 0;
      check();
    };
    const timer = setInterval(() => {
      if (checks++ < MAX_IDLE_CHECKS) check();
    }, CHECK_INTERVAL_MS);

    check();
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      stop.abort();
      clearInterval(timer);
      window.removeEventListener("focus", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [version, router]);

  return null;
};
