import { hostname, networkInterfaces } from "node:os";
import { isUpdating } from "@/updater";
import type { AppModule } from "@modules/types";
import packageJson from "../../../package.json";

type DebugInfo = {
    version: string;
    mode: "standalone" | "development";
    hostname: string;
    addresses: string[];
    updating: boolean;
    startedAt: number;
};

const startedAt = Date.now();

function localAddresses() {
    return Object.values(networkInterfaces())
        .flat()
        .filter((net) => net && net.family === "IPv4" && !net.internal)
        .map((net) => net!.address);
}

const debugModule: AppModule = {
    name: "debug",
    routes: {
        "/debug": () =>
            Response.json({
                version: packageJson.version,
                mode: Bun.isStandaloneExecutable ? "standalone" : "development",
                hostname: hostname(),
                addresses: localAddresses(),
                updating: isUpdating(),
                startedAt,
            } satisfies DebugInfo),
    },
    start: async () => {},
};

export { type DebugInfo, debugModule };
