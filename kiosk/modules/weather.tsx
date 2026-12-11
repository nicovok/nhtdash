import type { CSSProperties, FC } from "react";
import {
    Cloud,
    CloudDrizzle,
    CloudFog,
    CloudHail,
    CloudLightning,
    CloudMoon,
    CloudMoonRain,
    CloudRain,
    CloudSnow,
    CloudSun,
    CloudSunRain,
    Droplets,
    Gauge,
    Moon,
    Navigation,
    Snowflake,
    Sun,
    Sunrise,
    Sunset,
    Umbrella,
    Wind,
    type LucideIcon,
} from "lucide-react";
import type { Weather } from "@modules/weather";
import { useModuleData } from "@kiosk/hooks/use_module_data";

const REFRESH_MS = 15 * 60_000;
const HOURS_SHOWN = 24;
const HOUR_LABEL_EVERY = 3;

type WeatherLook = { label: string; Icon: LucideIcon; color: string };

function weatherLook(code: number, isDay = true): WeatherLook {
    const sun = isDay ? "text-amber-300" : "text-indigo-200";
    if (code === 0)
        return { label: "Ciel dégagé", Icon: isDay ? Sun : Moon, color: sun };
    if (code === 1)
        return { label: "Plutôt dégagé", Icon: isDay ? Sun : Moon, color: sun };
    if (code === 2)
        return {
            label: "Partiellement nuageux",
            Icon: isDay ? CloudSun : CloudMoon,
            color: sun,
        };
    if (code === 3)
        return { label: "Couvert", Icon: Cloud, color: "text-slate-300" };
    if (code === 45 || code === 48)
        return { label: "Brouillard", Icon: CloudFog, color: "text-slate-400" };
    if (code >= 51 && code <= 55)
        return { label: "Bruine", Icon: CloudDrizzle, color: "text-sky-300" };
    if (code === 56 || code === 57)
        return {
            label: "Bruine verglaçante",
            Icon: CloudDrizzle,
            color: "text-cyan-200",
        };
    if (code === 61)
        return {
            label: "Pluie faible",
            Icon: CloudRain,
            color: "text-sky-400",
        };
    if (code === 63)
        return { label: "Pluie", Icon: CloudRain, color: "text-sky-400" };
    if (code === 65)
        return { label: "Forte pluie", Icon: CloudRain, color: "text-sky-500" };
    if (code === 66 || code === 67)
        return {
            label: "Pluie verglaçante",
            Icon: CloudHail,
            color: "text-cyan-200",
        };
    if (code >= 71 && code <= 75)
        return { label: "Neige", Icon: CloudSnow, color: "text-sky-100" };
    if (code === 77)
        return {
            label: "Grains de neige",
            Icon: Snowflake,
            color: "text-sky-100",
        };
    if (code >= 80 && code <= 82)
        return {
            label: "Averses",
            Icon: isDay ? CloudSunRain : CloudMoonRain,
            color: "text-sky-400",
        };
    if (code === 85 || code === 86)
        return {
            label: "Averses de neige",
            Icon: CloudSnow,
            color: "text-sky-100",
        };
    if (code === 95)
        return {
            label: "Orage",
            Icon: CloudLightning,
            color: "text-yellow-300",
        };
    if (code === 96 || code === 99)
        return {
            label: "Orage avec grêle",
            Icon: CloudLightning,
            color: "text-yellow-300",
        };
    return { label: "—", Icon: Cloud, color: "text-slate-300" };
}

const toDate = (unixSeconds: number) => new Date(unixSeconds * 1000);
const formatHour = (unixSeconds: number) =>
    toDate(unixSeconds).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
    });
const round = (value: number) => Math.round(value);

const Stat: FC<{
    Icon: LucideIcon;
    label: string;
    value: string;
    iconStyle?: CSSProperties;
}> = ({ Icon, label, value, iconStyle }) => (
    <div className="flex items-center gap-3">
        <Icon className="size-7 shrink-0 text-white/50" style={iconStyle} />
        <div>
            <div className="text-xs uppercase tracking-widest text-white/40">
                {label}
            </div>
            <div className="text-xl tabular-nums">{value}</div>
        </div>
    </div>
);

const Current: FC<{ weather: Weather }> = ({ weather }) => {
    const { current, daily } = weather;
    const look = weatherLook(current.weather_code, current.is_day === 1);
    return (
        <div className="flex items-center gap-10">
            <div className="flex items-center gap-6">
                <look.Icon
                    className={`size-32 ${look.color}`}
                    strokeWidth={1.25}
                />
                <div>
                    <div className="text-sm uppercase tracking-widest text-white/50">
                        {weather.location}
                    </div>
                    <div className="text-8xl font-extralight leading-none tabular-nums">
                        {round(current.temperature_2m)}°
                    </div>
                    <div className="mt-2 text-xl">{look.label}</div>
                    <div className="text-white/50">
                        Ressenti {round(current.apparent_temperature)}° · Max{" "}
                        {round(daily.temperature_2m_max[0]!)}° · Min{" "}
                        {round(daily.temperature_2m_min[0]!)}°
                    </div>
                </div>
            </div>
            <div className="grid flex-1 grid-cols-3 gap-x-8 gap-y-5">
                <Stat
                    Icon={Droplets}
                    label="Humidité"
                    value={`${current.relative_humidity_2m} %`}
                />
                <Stat
                    Icon={Navigation}
                    label="Vent"
                    value={`${round(current.wind_speed_10m)} km/h`}
                    iconStyle={{
                        transform: `rotate(${current.wind_direction_10m + 180}deg)`,
                    }}
                />
                <Stat
                    Icon={Gauge}
                    label="Pression"
                    value={`${round(current.pressure_msl)} hPa`}
                />
                <Stat
                    Icon={Sunrise}
                    label="Lever"
                    value={formatHour(daily.sunrise[0]!)}
                />
                <Stat
                    Icon={Sunset}
                    label="Coucher"
                    value={formatHour(daily.sunset[0]!)}
                />
                <Stat
                    Icon={Sun}
                    label="UV max"
                    value={`${daily.uv_index_max[0]!.toFixed(1)}`}
                />
            </div>
        </div>
    );
};

const HourlyChart: FC<{ weather: Weather }> = ({ weather }) => {
    const { hourly } = weather;
    const nowSeconds = Date.now() / 1000;
    const first = Math.max(
        0,
        hourly.time.findIndex((time) => time > nowSeconds - 3600),
    );
    const hours = hourly.time
        .slice(first, first + HOURS_SHOWN)
        .map((time, i) => ({
            time,
            temperature: hourly.temperature_2m[first + i]!,
            rainChance: hourly.precipitation_probability[first + i]!,
            code: hourly.weather_code[first + i]!,
            isDay: hourly.is_day[first + i] === 1,
        }));
    if (hours.length < 2) return null;

    const temps = hours.map((hour) => hour.temperature);
    const middle = (Math.min(...temps) + Math.max(...temps)) / 2;
    const span = Math.max(Math.max(...temps) - Math.min(...temps), 10);
    const min = middle - span / 2;

    const yOf = (temp: number) => 70 - ((temp - min) / span) * 60;
    const xOf = (i: number) => ((i + 0.5) / hours.length) * 100;

    const line = hours
        .map((hour, i) => `${xOf(i)},${yOf(hour.temperature)}`)
        .join(" L ");
    const area = `M ${xOf(0)},100 L ${line} L ${xOf(hours.length - 1)},100 Z`;

    return (
        <div className="flex min-h-0 flex-col">
            <div className="mb-1 text-xs uppercase tracking-widest text-white/40">
                Prochaines 24 heures
            </div>
            <div className="min-h-0 flex-1 pt-18">
                <div className="relative h-full">
                    <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="absolute inset-0 size-full"
                    >
                        <defs>
                            <linearGradient
                                id="temperature-fill"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="0%"
                                    stopColor="rgb(251 191 36)"
                                    stopOpacity="0.2"
                                />
                                <stop
                                    offset="100%"
                                    stopColor="rgb(251 191 36)"
                                    stopOpacity="0"
                                />
                            </linearGradient>
                        </defs>
                        {hours.map((hour, i) => (
                            <rect
                                key={hour.time}
                                x={xOf(i) - 0.3 * (100 / hours.length)}
                                width={0.6 * (100 / hours.length)}
                                y={100 - hour.rainChance / 4}
                                height={hour.rainChance / 4}
                                className="fill-sky-500/40"
                            />
                        ))}
                        <path d={area} fill="url(#temperature-fill)" />
                        <path
                            d={`M ${line}`}
                            fill="none"
                            stroke="rgb(251 191 36)"
                            strokeWidth={3}
                            vectorEffect="non-scaling-stroke"
                            strokeLinejoin="round"
                        />
                    </svg>
                    {hours.map((hour, i) => {
                        if (i % HOUR_LABEL_EVERY !== 0) return null;
                        const look = weatherLook(hour.code, hour.isDay);
                        return (
                            <div
                                key={hour.time}
                                className="absolute flex -translate-x-1/2 flex-col items-center"
                                style={{
                                    left: `${xOf(i)}%`,
                                    top: `calc(${yOf(hour.temperature)}% - 4.25rem)`,
                                }}
                            >
                                <look.Icon className={`size-7 ${look.color}`} />
                                <span className="text-lg font-medium tabular-nums">
                                    {round(hour.temperature)}°
                                </span>
                                <span className="mt-1 size-2 rounded-full bg-amber-400" />
                            </div>
                        );
                    })}
                </div>
            </div>
            <div className="relative h-10">
                {hours.map((hour, i) =>
                    i % HOUR_LABEL_EVERY !== 0 ? null : (
                        <div
                            key={hour.time}
                            className="absolute flex -translate-x-1/2 flex-col items-center text-sm tabular-nums"
                            style={{ left: `${xOf(i)}%` }}
                        >
                            <span className="text-white/60">
                                {toDate(hour.time).getHours()}h
                            </span>
                            <span className="text-sky-300/80">
                                {hour.rainChance > 0
                                    ? `${hour.rainChance}%`
                                    : ""}
                            </span>
                        </div>
                    ),
                )}
            </div>
        </div>
    );
};

const DailyForecast: FC<{ weather: Weather }> = ({ weather }) => {
    const { daily } = weather;
    const weekMin = Math.min(...daily.temperature_2m_min);
    const weekMax = Math.max(...daily.temperature_2m_max);
    const weekSpan = weekMax - weekMin || 1;

    return (
        <div className="grid grid-cols-7 gap-3">
            {daily.time.map((time, i) => {
                const look = weatherLook(daily.weather_code[i]!);
                const low = daily.temperature_2m_min[i]!;
                const high = daily.temperature_2m_max[i]!;
                const day =
                    i === 0
                        ? "Aujourd'hui"
                        : toDate(time).toLocaleDateString("fr-FR", {
                              weekday: "short",
                              day: "numeric",
                          });
                return (
                    <div
                        key={time}
                        className={`flex flex-col items-center gap-2 rounded-xl px-2 py-3 ${i === 0 ? "bg-white/8" : "bg-white/3"}`}
                    >
                        <span className="text-sm capitalize text-white/70">
                            {day}
                        </span>
                        <look.Icon
                            className={`size-10 ${look.color}`}
                            strokeWidth={1.5}
                        />
                        <div className="flex w-full items-center gap-2 text-sm tabular-nums">
                            <span className="w-7 text-right text-white/50">
                                {round(low)}°
                            </span>
                            <div className="relative h-1.5 flex-1 rounded-full bg-white/10">
                                <div
                                    className="absolute h-full rounded-full bg-linear-to-r from-sky-400 to-amber-400"
                                    style={{
                                        left: `${((low - weekMin) / weekSpan) * 100}%`,
                                        right: `${((weekMax - high) / weekSpan) * 100}%`,
                                    }}
                                />
                            </div>
                            <span className="w-7">{round(high)}°</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-sky-300/80">
                            <Umbrella className="size-3.5" />
                            {daily.precipitation_probability_max[i]}% ·{" "}
                            {daily.precipitation_sum[i]!.toFixed(1)} mm
                        </div>
                        <div className="flex items-center gap-1 text-xs text-white/40">
                            <Wind className="size-3.5" />
                            {round(daily.wind_speed_10m_max[i]!)} km/h
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const WeatherModule: FC = () => {
    const weather = useModuleData<Weather>("weather", REFRESH_MS);
    if (!weather) return null;

    return (
        <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-6">
            <Current weather={weather} />
            <HourlyChart weather={weather} />
            <DailyForecast weather={weather} />
        </div>
    );
};

export { WeatherModule };
