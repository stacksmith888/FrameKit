import { writeFileSync } from "node:fs";
import { buildThemeCss } from "../src/theme/css.js";

// Regenerates src/theme/framekit.css from the theme presets. A unit test fails if it is stale.
writeFileSync(new URL("../src/theme/framekit.css", import.meta.url), buildThemeCss());
console.log("wrote src/theme/framekit.css");
