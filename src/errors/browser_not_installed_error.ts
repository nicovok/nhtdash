import { AppError } from "@/errors/app_error";

class BrowserNotFoundError extends AppError {
    readonly code = "BROWSER_NOT_FOUND";
}

export { BrowserNotFoundError };
