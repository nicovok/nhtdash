import { $, type BunRequest } from "bun";
import { logger } from "@/main";

const prefixKeys = <P extends string, T extends Record<string, unknown>>(
    prefix: P,
    record: T,
) =>
    Object.fromEntries(
        Object.entries(record).map(([k, v]) => [prefix + k, v]),
    ) as {
        [K in keyof T & string as `${P}${K}`]: T[K];
    };

const isPortFree = async (port: number) =>
    (await $`lsof -nP -iTCP:${port} -sTCP:LISTEN`.nothrow().quiet())
        .exitCode !== 0;

async function findAvailablePort() {
    let available = false;
    let port = 3000;
    do {
        const free = await isPortFree(port);
        logger.info(port + ": " + free);
        if (free) available = true;
        else port++;
    } while (port < 3100 && !available);

    return port;
}

export { findAvailablePort, isPortFree, prefixKeys };
