// Entry of the automation bundle: the templates @framekit/cli renders (src/automation/versions.ts)
// and nothing else, in one Remotion bundle so they share their code (see
// scripts/build-automation.mjs).
import "../index.css";
import { registerRoot } from "remotion";
import { loadFrameKitFonts } from "../fonts";
import { changelog } from "../templates/changelog/Changelog";
import { statsRecap } from "../templates/stats-recap/StatsRecap";
import { TemplateFolder } from "../templates/TemplateFolder";
import { yearInReview } from "../templates/year-in-review/YearInReview";

loadFrameKitFonts();
registerRoot(() => (
  <>
    <TemplateFolder template={changelog} />
    <TemplateFolder template={statsRecap} />
    <TemplateFolder template={yearInReview} />
  </>
));
