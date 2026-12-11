import { hostname, networkInterfaces } from "node:os";
import type { AppModule } from "@modules/types";
import packageJson from "../../../package.json";

type DebugInfo = {
    version: string;
    mode: "standalone" | "development";
    hostname: string;
    addresses: string[];
};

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
            } satisfies DebugInfo),
    },
    start: async () => {},
};

export { type DebugInfo, debugModule };
