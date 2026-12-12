import { AppError } from "@/errors/app_error";

class UpdateError extends AppError {
    readonly code = "UPDATE_ERROR";
}

export { UpdateError };
