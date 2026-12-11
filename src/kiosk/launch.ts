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

async function killKiosk() {
    await Bun.spawn(["pkill", "firefox"]).exited;
    for (
        let i = 0;
        i < 50 && (await Bun.spawn(["pgrep", "firefox"]).exited) === 0;
        i++
    )
        await Bun.sleep(100);
}

async function launchKiosk(url: string) {
    const browserPath = checkForBrowser();
    await killKiosk();

    const process = Bun.spawn([browserPath, "-kiosk", url], {
        stdout: "ignore",
        stderr: "ignore",
    });
    await process.exited;

    logger.info("Kiosk exited, relaunching in 10s...");
    setTimeout(() => launchKiosk(url), 10 * 1000);
}

export { launchKiosk };
