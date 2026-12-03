// Writes schema/framekit.schema.json from the brand config's zod schema.
import { writeFileSync } from "node:fs";
import { brandJsonSchema } from "../src/config/schema.js";

const file = new URL("../schema/framekit.schema.json", import.meta.url);
writeFileSync(file, `${JSON.stringify(brandJsonSchema(), null, 2)}\n`);
console.log("wrote schema/framekit.schema.json");
