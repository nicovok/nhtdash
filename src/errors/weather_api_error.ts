import { AppError } from "@/errors/app_error";

class WeatherApiError extends AppError {
    readonly code = "WEATHER_API_ERROR";
}

export { WeatherApiError };
