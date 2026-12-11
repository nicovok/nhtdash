import { createCache } from "@/cache";
import { WeatherApiError } from "@/errors/weather_api_error";
import type { AppModule } from "@modules/types";

// Liège, Belgium.
const LOCATION = { name: "Liège", latitude: 50.63, longitude: 5.58, timezone: "Europe/Brussels" };

const CURRENT_FIELDS = [
    "temperature_2m",
    "apparent_temperature",
    "relative_humidity_2m",
    "weather_code",
    "wind_speed_10m",
    "wind_direction_10m",
    "is_day",
    "pressure_msl",
] as const;
const HOURLY_FIELDS = ["temperature_2m", "precipitation_probability", "weather_code", "is_day"] as const;
const DAILY_FIELDS = [
    "weather_code",
    "temperature_2m_max",
    "temperature_2m_min",
    "sunrise",
    "sunset",
    "precipitation_sum",
    "precipitation_probability_max",
    "uv_index_max",
    "wind_speed_10m_max",
] as const;

// All times are unix seconds (we ask for `timeformat=unixtime`, so no time zone parsing is needed).
type Weather = {
    location: string;
    current: { time: number } & Record<(typeof CURRENT_FIELDS)[number], number>;
    hourly: { time: number[] } & Record<(typeof HOURLY_FIELDS)[number], number[]>;
    daily: { time: number[] } & Record<(typeof DAILY_FIELDS)[number], number[]>;
};

async function fetchWeather(): Promise<Weather> {
    const params = new URLSearchParams({
        latitude: String(LOCATION.latitude),
        longitude: String(LOCATION.longitude),
        timezone: LOCATION.timezone,
        timeformat: "unixtime",
        forecast_days: "7",
        current: CURRENT_FIELDS.join(","),
        hourly: HOURLY_FIELDS.join(","),
        daily: DAILY_FIELDS.join(","),
    });
    // Timeout: Bun.cron waits for this call, so a hanging request would block the next runs.
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
        signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
        throw new WeatherApiError("Open-Meteo request failed.", {
            context: { status: response.status, body: (await response.text()).slice(0, 200) },
        });
    }
    const body = await response.json();
    // Trust boundary: check the parts the screen needs, so a broken answer keeps the old cache.
    if (typeof body?.current?.temperature_2m !== "number" || !Array.isArray(body?.daily?.time)) {
        throw new WeatherApiError("Open-Meteo answer has an unexpected shape.");
    }
    return { location: LOCATION.name, current: body.current, hourly: body.hourly, daily: body.daily };
}

const cache = createCache({
    name: "weather",
    cron: "*/15 * * * *",
    fetch: fetchWeather,
});

const weatherModule: AppModule = {
    name: "weather",
    routes: {
        "/weather": () => (cache.get() ? Response.json(cache.get()) : new Response(null, { status: 503 })),
    },
    start: cache.start,
};

export { type Weather, weatherModule };
