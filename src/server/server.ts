import { logger } from "@/main";
import { routes } from "@/server/routes";

async function launchWebServer(port: number) {
    const server = Bun.serve({
        routes,
        port,
        hostname: "127.0.0.1", // loopback only: not reachable from other machines
    });

    logger.info(`Webserver up and running on port ${port}.`);

    return server;
}

export { launchWebServer };
