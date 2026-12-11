import { join } from "path";
import { CACHE_FOLDER_PATH, logger } from "@/main";

type CacheOptions<T> = {
    name: string;
    cron: Bun.CronWithAutocomplete;
    fetch: () => Promise<T>;
};

type CacheFile<T> = { updatedAt: string; data: T };

function createCache<T>({ name, cron, fetch }: CacheOptions<T>) {
    let data: T | undefined;
    let updatedAt: Date | undefined;

    const file = () => Bun.file(join(CACHE_FOLDER_PATH, `${name}.json`));

    async function loadFromDisk() {
        const exists = await file().exists();
        if (!exists) return;
        try {
            const saved: CacheFile<T> = await file().json();
            data = saved.data;
            updatedAt = new Date(saved.updatedAt);
            logger.info(`Cache "${name}" loaded from disk.`);
        } catch (error) {
            logger.warn(`Cache "${name}" file is unreadable, starting empty.`);
            logger.error(error);
        }
    }

    async function refresh() {
        try {
            const fresh = await fetch();
            const now = new Date();
            const saved: CacheFile<T> = {
                updatedAt: now.toISOString(),
                data: fresh,
            };
            await Bun.write(file(), JSON.stringify(saved));
            data = fresh;
            updatedAt = now;
            logger.info(`Cache "${name}" refreshed.`);
        } catch (error) {
            logger.warn(`Cache "${name}" refresh failed, keeping old data.`);
            logger.error(error);
        }
    }

    async function start() {
        await loadFromDisk();
        refresh();
        Bun.cron(cron, refresh);
    }

    return {
        get: () => data,
        updatedAt: () => updatedAt,
        start,
    };
}

export { createCache };
