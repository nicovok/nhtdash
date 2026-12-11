import tailwind from "bun-plugin-tailwind";

console.log("Building binary...");
await Bun.build({
    entrypoints: ["./src/main.ts"],
    compile: { outfile: "./nhtdash" },
    // bunfig.toml [serve.static] only applies to the dev server, so the build needs the plugin here too.
    plugins: [tailwind],
});
console.log("Built successfully, binary ready.");
