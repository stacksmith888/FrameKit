import { demoBySlug } from "@framekit/studio/demos";
import { viewKit } from "@/lib/viewKit";

const finished = viewKit(1);

/**
 * A component demo in its finished state, drawn on the server from the kit's views: the same
 * markup the web adapters end on, as plain HTML with no component code to download. The page
 * shows it until the visitor plays the demo (see ComponentDemo).
 */
export function DemoStill({ slug }: { slug: string }) {
  const demo = demoBySlug[slug];
  return demo ? demo.render({ K: finished, t: () => ({}) }) : null;
}
