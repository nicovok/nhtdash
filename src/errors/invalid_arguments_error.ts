import { AppError } from "@/errors/app_error";

class InvalidArgumentsError extends AppError {
    readonly code = "INVALID_ARGUMENTS";
}

export { InvalidArgumentsError };
