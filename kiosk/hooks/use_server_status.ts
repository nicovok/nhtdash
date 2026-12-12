import { useEffect, useRef, useState } from "react";
import type { DebugInfo } from "@modules/debug";

const CHECK_MS = 5000;

function useServerStatus() {
    const [info, setInfo] = useState<DebugInfo>();
    const [reachable, setReachable] = useState(true);
    const firstVersion = useRef<string>(undefined);

    useEffect(() => {
        const check = async () => {
            try {
                const response = await fetch("/modules/debug", {
                    signal: AbortSignal.timeout(CHECK_MS - 1000),
                });
                if (!response.ok) throw new Error(`Status ${response.status}`);
                const next: DebugInfo = await response.json();

                firstVersion.current ??= next.version;
                if (next.version !== firstVersion.current) {
                    location.reload();
                    return;
                }
                setInfo(next);
                setReachable(true);
            } catch {
                setReachable(false);
            }
        };
        check();
        const timer = setInterval(check, CHECK_MS);
        return () => clearInterval(timer);
    }, []);

    return { info, updating: !reachable || Boolean(info?.updating) };
}

export { useServerStatus };
