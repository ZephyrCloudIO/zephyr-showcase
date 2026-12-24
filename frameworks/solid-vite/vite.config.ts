import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import { withZephyr } from "vite-plugin-zephyr";

export default defineConfig({
  plugins: [solid(), withZephyr()],
});
