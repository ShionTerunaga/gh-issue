import { defineConfig } from "rolldown";

export default defineConfig({
    input: "src/index.ts",
    platform: "node",
    external: ["open-file-manager-dialog"],
    output: {
        file: "dist/index.js",
        format: "esm",
        sourcemap: true,
    },
});
