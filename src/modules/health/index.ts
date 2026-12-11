import { createCache } from "@/cache";
import type { AppModule } from "@modules/types";

// One time slot of checks. The bars on the screen are these slots.
type HealthBucket = {
    start: string; // ISO time when the slot starts
    up: number; // successful checks in the slot
    total: number; // all checks in the slot (0 = no data)
};

type HealthService = {
    name: string;
    uptime: number; // percent of successful checks over all buckets, 0-100
    buckets: HealthBucket[]; // oldest first
};

type HealthGroup = { name: string; services: HealthService[] };

const BUCKET_HOURS = 2;
const BUCKET_COUNT = (7 * 24) / BUCKET_HOURS; // one week
const BUCKET_MS = BUCKET_HOURS * 60 * 60 * 1000;
const CHECKS_PER_BUCKET = BUCKET_HOURS * 60; // one check per minute

// shortcut: mock data, replace with real health checks later
const MOCK_GROUPS = [
    {
        name: "Project Alpha",
        services: [
            { name: "Database", reliability: 0.999 },
            { name: "Webserver", reliability: 0.97 },
            { name: "Job worker", reliability: 0.93 },
        ],
    },
    {
        name: "Project Beta",
        services: [
            { name: "Database", reliability: 0.995 },
            { name: "Webserver", reliability: 0.98 },
            { name: "Mail server", reliability: 0.99 },
        ],
    },
    {
        name: "Project Gamma",
        services: [
            { name: "ERP", reliability: 0.99 },
            { name: "VPN", reliability: 0.9 },
            { name: "Backup", reliability: 0.95 },
            { name: "File server", reliability: 0.96 },
        ],
    },
    {
        name: "Project Teta",
        services: [
            { name: "ERP", reliability: 0.99 },
            { name: "VPN", reliability: 0.9 },
            { name: "Backup", reliability: 0.95 },
            { name: "File server", reliability: 0.96 },
        ],
    },
];

// Kept between calls so each refresh adds one check, like a real monitor.
const history = new Map<string, HealthBucket[]>();

// Start of the slot that contains `time`, on local even hours (00:00, 02:00, ...).
function bucketStart(time: number) {
    const date = new Date(time);
    date.setMinutes(0, 0, 0);
    date.setHours(date.getHours() - (date.getHours() % BUCKET_HOURS));
    return date.getTime();
}

function mockCheck(reliability: number) {
    // `reliability` is spread over a slot, so most slots stay clean.
    return Math.random() >= (1 - reliability) / 20;
}

function mockFullBucket(reliability: number, start: number): HealthBucket {
    let up = 0;
    for (let i = 0; i < CHECKS_PER_BUCKET; i++) if (mockCheck(reliability)) up++;
    return { start: new Date(start).toISOString(), up, total: CHECKS_PER_BUCKET };
}

function mockService(key: string, name: string, reliability: number, now: number): HealthService {
    const current = bucketStart(now);
    const buckets =
        history.get(key) ??
        Array.from({ length: BUCKET_COUNT - 1 }, (_, i) =>
            mockFullBucket(reliability, current - (BUCKET_COUNT - 1 - i) * BUCKET_MS),
        );

    const currentIso = new Date(current).toISOString();
    if (buckets.at(-1)?.start !== currentIso) buckets.push({ start: currentIso, up: 0, total: 0 });
    const last = buckets.at(-1)!;
    last.total++;
    if (mockCheck(reliability)) last.up++;

    const kept = buckets.slice(-BUCKET_COUNT);
    history.set(key, kept);

    const up = kept.reduce((sum, bucket) => sum + bucket.up, 0);
    const total = kept.reduce((sum, bucket) => sum + bucket.total, 0);
    return {
        name,
        uptime: total ? Math.round((up / total) * 1000) / 10 : 100,
        buckets: kept,
    };
}

async function fetchHealth(): Promise<HealthGroup[]> {
    const now = Date.now();
    return MOCK_GROUPS.map((group) => ({
        name: group.name,
        services: group.services.map(({ name, reliability }) =>
            mockService(`${group.name}/${name}`, name, reliability, now),
        ),
    }));
}

const cache = createCache({
    name: "health",
    cron: "* * * * *",
    fetch: fetchHealth,
});

const healthModule: AppModule = {
    name: "health",
    routes: {
        "/health": () => Response.json(cache.get() ?? []),
    },
    start: cache.start,
};

export { type HealthBucket, type HealthGroup, type HealthService, healthModule };
