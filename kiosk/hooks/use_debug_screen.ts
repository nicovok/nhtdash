import { useEffect, useState } from "react";
import type { DebugInfo } from "@modules/debug";

const DEBUG_SCREEN_MS = 10_000;

function useDebugScreen(info: DebugInfo | undefined) {
    const [now, setNow] = useState(Date.now);
    const debugUntil = info ? info.startedAt + DEBUG_SCREEN_MS : 0;

    useEffect(() => {
        if (debugUntil <= now) return;
        const timer = setTimeout(() => setNow(Date.now()), debugUntil - now);
        return () => clearTimeout(timer);
    }, [debugUntil, now]);

    return now < debugUntil;
}

export { useDebugScreen };
