import { $ } from "bun";
import { copyFile, mkdir, rename, rm } from "node:fs/promises";
import { join } from "path";
import { BASE_PATH, CACHE_FOLDER_PATH, logger } from "@/main";
import { UpdateError } from "@/errors/update_error";
import packageJson from "../package.json";

const REPO = "nicovok/nhtdash";
const ASSET_NAME = "nhtdash-linux-x64.tar.gz";
const UPDATE_CRON = "0 3 * * *";
const STARTUP_CHECK_DELAY_MS = 60_000;
const FILES = ["nhtdash", "run-service.sh", "install-autostart.sh"];
const ELF_MAGIC = [0x7f, 0x45, 0x4c, 0x46];

let updating = false;

function isUpdating() {
    return updating;
}

type Release = {
    tag_name: string;
    assets: { name: string; browser_download_url: string }[];
};

async function fetchLatestRelease(): Promise<Release> {
    const response = await fetch(
        `https://api.github.com/repos/${REPO}/releases/latest`,
        {
            headers: { Accept: "application/vnd.github+json" },
            signal: AbortSignal.timeout(15_000),
        },
    );
    if (!response.ok)
        throw new UpdateError("GitHub release request failed.", {
            context: { status: response.status },
        });
    return response.json();
}

async function download(url: string, target: string) {
    const response = await fetch(url, {
        signal: AbortSignal.timeout(5 * 60_000),
    });
    if (!response.ok)
        throw new UpdateError("Release download failed.", {
            context: { status: response.status, url },
        });
    await Bun.write(target, response);
}

async function unpack(archive: string, folder: string) {
    await rm(folder, { recursive: true, force: true });
    await mkdir(folder, { recursive: true });
    await $`tar -xzf ${archive} -C ${folder}`.quiet();
}

async function validate(folder: string) {
    for (const name of FILES) {
        const exists = await Bun.file(join(folder, name)).exists();
        if (!exists)
            throw new UpdateError("Release package is missing a file.", {
                context: { file: name },
            });
    }
    const head = new Uint8Array(
        await Bun.file(join(folder, "nhtdash")).slice(0, 4).arrayBuffer(),
    );
    if (!ELF_MAGIC.every((byte, i) => head[i] === byte))
        throw new UpdateError("Release binary is not a Linux executable.");
}

async function install(folder: string) {
    await copyFile(
        join(BASE_PATH, "nhtdash"),
        join(BASE_PATH, "nhtdash.previous"),
    );
    for (const name of FILES) {
        await rename(join(folder, name), join(BASE_PATH, name));
    }
}

async function checkForUpdate() {
    try {
        const release = await fetchLatestRelease();
        const latest = release.tag_name.replace(/^v/, "");
        if (Bun.semver.order(latest, packageJson.version) <= 0) {
            logger.info(
                `No update: running v${packageJson.version}, latest is v${latest}.`,
            );
            return;
        }

        const asset = release.assets.find((asset) => asset.name === ASSET_NAME);
        if (!asset)
            throw new UpdateError("Release has no Linux package.", {
                context: { tag: release.tag_name },
            });

        logger.info(`Updating v${packageJson.version} -> v${latest}.`);
        updating = true;

        const folder = join(CACHE_FOLDER_PATH, "update", release.tag_name);
        const archive = `${folder}.tar.gz`;
        await download(asset.browser_download_url, archive);
        await unpack(archive, folder);
        await validate(folder);
        await install(folder);

        logger.info(`Updated to v${latest}, restarting.`);
        process.exit(0);
    } catch (error) {
        updating = false;
        logger.warn("Update failed, keeping the current version.");
        logger.error(error);
    }
}

function startUpdater() {
    if (!Bun.isStandaloneExecutable) return;
    setTimeout(checkForUpdate, STARTUP_CHECK_DELAY_MS);
    Bun.cron(UPDATE_CRON, checkForUpdate);
}

export { checkForUpdate, isUpdating, startUpdater };
