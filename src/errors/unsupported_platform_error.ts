import { AppError } from "./app_error";

class UnsupportedPlatformError extends AppError {
    readonly code = "UNSUPPORTED_PLATFORM_ERROR";
}

export { UnsupportedPlatformError };
