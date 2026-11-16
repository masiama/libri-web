import { readFile } from "node:fs/promises";

import {
  createAppleSplashScreens,
  defineConfig,
  minimal2023Preset,
} from "@vite-pwa/assets-generator/config";

const background = "#F7F4FF";
const darkBackground = "#14111C";

export default defineConfig({
  headLinkOptions: { preset: "2023" },
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, favicons: [] },
    maskable: { ...minimal2023Preset.maskable, padding: 0.35, resizeOptions: { background } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background } },
    appleSplashScreens: createAppleSplashScreens({
      padding: 0.4,
      resizeOptions: { background, fit: "contain" },
      darkResizeOptions: { background: darkBackground, fit: "contain" },
      darkImageResolver: () => readFile("public/icon-dark.svg"),
    }),
  },
  images: ["public/icon.svg"],
});
