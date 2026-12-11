import { appendFileSync } from "node:fs";
import { AppError } from "@/errors/app_error";

type LogLevel = "info" | "warn" | "error";

export class Logger {
    constructor(private readonly logFilePath: string) {
        this.info("INSTANCE: " + new Date().toString() + "\n\n");
    }

    info(message: string): void {
        this.write("info", message);
    }

    warn(message: string): void {
        this.write("warn", message);
    }

    error(error: unknown): void {
        if (error instanceof AppError) {
            this.write("error", error.toLogLine());
        } else if (error instanceof Error) {
            this.write(
                "error",
                `${error.name}: ${error.message}\n${error.stack}`,
            );
        } else {
            this.write("error", String(error));
        }
    }

    private write(level: LogLevel, message: string): void {
        const line = `${new Date().toISOString()} [${level.toUpperCase()}] ${message}\n`;
        if (level === "error") {
            Bun.stderr.write(line);
        } else {
            Bun.stdout.write(line);
        }
        this.appendToFile(line);
    }

    private appendToFile(line: string): void {
        try {
            appendFileSync(this.logFilePath, line);
        } catch {}
    }
}
