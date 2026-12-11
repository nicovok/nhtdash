import { useEffect, useState } from "react";

// Loads `/modules/<path>` now and then every `refreshMs`. Keeps the last good data when a request fails.
function useModuleData<T>(path: string, refreshMs: number) {
    const [data, setData] = useState<T>();

    useEffect(() => {
        const load = async () => {
            try {
                const response = await fetch(`/modules/${path}`);
                if (response.ok) setData(await response.json());
            } catch {}
        };
        load();
        const timer = setInterval(load, refreshMs);
        return () => clearInterval(timer);
    }, [path, refreshMs]);

    return data;
}

export { useModuleData };
