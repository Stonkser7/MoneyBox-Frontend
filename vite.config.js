
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
    // Путь для публикации на GitHub Pages
    base: "/MoneyBox-Frontend/",

    plugins: [react()],

    test: {
        environment: "jsdom",
        setupFiles: "./src/test/setup.js",
        clearMocks: true,
        restoreMocks: true,
    },
});
