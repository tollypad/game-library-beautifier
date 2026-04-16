import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    "main/electronApp": "src/main/electronApp.ts",
    "preload/index": "src/preload/index.ts"
  },
  outDir: "dist",
  clean: true,
  format: ["esm"],
  target: "node20",
  platform: "node",
  bundle: true,
  splitting: false,
  sourcemap: true,
  treeshake: true,
  external: ["electron"],
  noExternal: [/^@top10\//]
});