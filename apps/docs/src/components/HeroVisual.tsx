import { viewKit } from "@/lib/viewKit";
import { HeroLive } from "./HeroLive";
import { heroScene } from "./hero-scene";

/**
 * The landing-page hero, built from three free kit components. It opens as a still of its
 * finished state, drawn on the server from the kit's views (plain HTML, no component code), and
 * plays live once the visitor interacts with the page (see HeroLive).
 */
export function HeroVisual() {
  return <HeroLive still={heroScene(viewKit(1), () => ({}))} />;
}
