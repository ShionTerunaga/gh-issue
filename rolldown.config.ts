import { defineConfig } from "rolldown";

export default defineConfig({
    input: "src/index.ts",
    platform: "node",
    external: ["@totoodev/nfd"],
    output: {
        file: "dist/index.js",
        format: "esm",
        sourcemap: true,
    },
});
