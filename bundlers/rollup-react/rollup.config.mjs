import commonjs from "@rollup/plugin-commonjs";
import html from "@rollup/plugin-html";
import resolve from "@rollup/plugin-node-resolve";
import replace from "@rollup/plugin-replace";
import typescript from "@rollup/plugin-typescript";
import svgr from "@svgr/rollup";
import postcss from "rollup-plugin-postcss";
import { withZephyr } from "rollup-plugin-zephyr";

/** @type {import('rollup').RollupOptions[]} */
export default [
  {
    input: "src/index.tsx",
    output: {
      file: "dist/index.js",
      format: "es",
    },
    plugins: [
      replace({
        "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV),
        preventAssignment: true,
      }),
      resolve(),
      commonjs(),
      typescript(),
      html({
        title: "React + Rollup | Zephyr Cloud",
        meta: [
          { charset: "utf-8" },
          { name: "viewport", content: "width=device-width, initial-scale=1" },
        ],
      }),
      svgr(),
      postcss({ extensions: [".css"] }),
      withZephyr(),
    ],
  },
];
