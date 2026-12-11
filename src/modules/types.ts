type AppModule = {
    name: string;
    routes: Bun.Serve.Routes<undefined, string>;
    start(): Promise<void>;
};

export type { AppModule };
