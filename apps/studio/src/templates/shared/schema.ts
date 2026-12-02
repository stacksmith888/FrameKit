// Schema helpers shared by every template. No Remotion imports: the docs site reads the
// schemas on the server to document template props.
import { presetNames, type ThemePresetName } from "@framekit/kit/theme";
import { z } from "zod";

/** Theme preset picker shared by every template schema. */
export const themeSchema = z
  .enum(presetNames as [ThemePresetName, ...ThemePresetName[]])
  .describe("Theme preset");

/** An image: a URL, an absolute path, or a file in the studio's public/ folder. */
export const imageSchema = z.string().min(1).describe("Image URL or public/ path");
