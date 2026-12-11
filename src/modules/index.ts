import { calendarModule } from "@modules/calendar";
import { deadlinesModule } from "@modules/deadlines";
import { debugModule } from "@modules/debug";
import { healthModule } from "@modules/health";
import type { AppModule } from "@modules/types";
import { weatherModule } from "@modules/weather";

const modules: AppModule[] = [calendarModule, deadlinesModule, debugModule, healthModule, weatherModule];

async function startModules() {
    await Promise.all(modules.map((module) => module.start()));
}

const moduleRoutes = Object.assign(
    {},
    ...modules.map((module) => module.routes),
) as AppModule["routes"];

export { moduleRoutes, startModules };
