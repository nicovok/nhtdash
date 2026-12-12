import { BrowserNotFoundError } from "@/errors/browser_not_installed_error";
import { logger } from "@/main";

function checkForBrowser() {
    const browserPath = Bun.which("firefox");
    if (!browserPath)
        throw new BrowserNotFoundError(
            "Firefox is not registered into path. Install with the package manager of you choice before running nthdash.",
        );

    return browserPath;
}

async function isFirefoxRunning() {
    const pgrep = Bun.spawn(["pgrep", "firefox"], { stdout: "ignore" });
    return (await pgrep.exited) === 0;
}

async function launchKiosk(url: string) {
    const browserPath = checkForBrowser();

    if (await isFirefoxRunning()) {
        logger.info("Kiosk window is already open, reusing it.");
        while (await isFirefoxRunning()) await Bun.sleep(10 * 1000);
    } else {
        const process = Bun.spawn([browserPath, "-kiosk", url], {
            stdout: "ignore",
            stderr: "ignore",
        });
        await process.exited;
    }

    logger.info("Kiosk exited, relaunching in 10s...");
    await Bun.sleep(10 * 1000);
    launchKiosk(url);
}

export { launchKiosk };
