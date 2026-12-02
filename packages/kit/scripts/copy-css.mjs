import { copyFileSync, mkdirSync } from "node:fs";

// The stylesheet lives at dist/framekit.css so its `@source "./"` scans the whole dist folder.
mkdirSync(new URL("../dist", import.meta.url), { recursive: true });
copyFileSync(
  new URL("../src/theme/framekit.css", import.meta.url),
  new URL("../dist/framekit.css", import.meta.url),
);
