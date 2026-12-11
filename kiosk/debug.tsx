import type { FC } from "react";
import logo from "@kiosk/assets/logo.png";
import type { DebugInfo } from "@modules/debug";
import { useModuleData } from "@kiosk/hooks/use_module_data";

const DebugScreen: FC = () => {
    const info = useModuleData<DebugInfo>("debug", 60_000);

    return (
        <main className="flex h-screen w-screen flex-col items-center justify-center gap-16 bg-[#100909] font-mono text-white">
            <img src={logo} className="h-40" />
            <dl className="grid grid-cols-[auto_auto] gap-x-12 gap-y-6 text-6xl">
                <dt className="text-white/50">Version</dt>
                <dd>{info ? `v${info.version} (${info.mode})` : "…"}</dd>
                <dt className="text-white/50">Hostname</dt>
                <dd>{info?.hostname ?? "…"}</dd>
                <dt className="text-white/50">IP</dt>
                <dd>
                    {info ? info.addresses.join(", ") || "no network" : "…"}
                </dd>
            </dl>
        </main>
    );
};

export { DebugScreen };
