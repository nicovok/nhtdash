import { $ } from "bun";
import { dirname, join } from "path";
import { Logger } from "@/logger";
import { launchWebServer } from "@/server/server";
import { findAvailablePort } from "@/utils";
import { launchKiosk } from "@/kiosk/launch";
import { startModules } from "@modules";
import { startUpdater } from "@/updater";
import { UnsupportedPlatformError } from "./errors/unsupported_platform_error";

const LOGS_FOLDER_NAME = "logs";
const CACHE_FOLDER_NAME = "cache";
export const BASE_PATH = Bun.isStandaloneExecutable
    ? dirname(process.execPath)
    : join(import.meta.dir, "..");
export const CACHE_FOLDER_PATH = join(BASE_PATH, CACHE_FOLDER_NAME);

export let server: Bun.Server<undefined>;
export let logger: Logger;

async function checkForSupportedPlatform() {
    const platform = process.platform;
    if (!["linux", "darwin"].includes(platform))
        throw new UnsupportedPlatformError(
            "The platform youre running the app on is not supported.",
        );
}

async function initializeFolderStructure() {
    process.chdir(BASE_PATH);
    await $`mkdir -p ${LOGS_FOLDER_NAME} ${CACHE_FOLDER_NAME}`.quiet();
}

async function intializeLogger() {
    const logsFolderPath = join(BASE_PATH, LOGS_FOLDER_NAME);
    const logFilePath = join(
        logsFolderPath,
        new Date().toLocaleDateString("sv-SE"),
    );
    logger = new Logger(logFilePath);
}

async function main() {
    checkForSupportedPlatform();
    await initializeFolderStructure();
    await intializeLogger();
    await startModules();

    const port = await findAvailablePort();
    const server = await launchWebServer(port);

    const kioskUrl = `http://${server.hostname}:${server.port}`;
    if (Bun.isStandaloneExecutable) launchKiosk(kioskUrl);

    startUpdater();
}

await main();
