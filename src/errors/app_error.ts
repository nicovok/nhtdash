export abstract class AppError extends Error {
    abstract readonly code: string;
    readonly context: Record<string, unknown>;

    constructor(
        message: string,
        options?: { context?: Record<string, unknown>; cause?: unknown },
    ) {
        super(message, { cause: options?.cause });
        this.name = this.constructor.name;
        this.context = options?.context ?? {};
    }

    toLogLine(): string {
        const contextSuffix = Object.keys(this.context).length
            ? ` ${JSON.stringify(this.context)}`
            : "";
        const causeSuffix =
            this.cause instanceof AppError
                ? ` cause=${this.cause.toLogLine()}`
                : this.cause instanceof Error
                  ? ` cause=${this.cause.message}`
                  : "";
        return `[${this.code}] ${this.message}${contextSuffix}${causeSuffix}`;
    }
}
