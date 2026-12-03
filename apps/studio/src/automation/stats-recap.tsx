// Entry of the Stats recap automation bundle (see changelog.tsx).
import "../index.css";
import { registerRoot } from "remotion";
import { loadFrameKitFonts } from "../fonts";
import { statsRecap } from "../templates/stats-recap/StatsRecap";
import { TemplateFolder } from "../templates/TemplateFolder";

loadFrameKitFonts();
registerRoot(() => <TemplateFolder template={statsRecap} />);
