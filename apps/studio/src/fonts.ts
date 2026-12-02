import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

/**
 * Loads the same families the docs site loads with next/font. The kit's theme font stacks fall
 * back to the plain "Inter" / "JetBrains Mono" family names, which these calls register.
 * Only call this from the Remotion root; the docs site has its own font loading.
 */
export function loadFrameKitFonts() {
  loadInter("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] });
  loadJetBrainsMono("normal", { weights: ["400", "500", "700"], subsets: ["latin"] });
}
