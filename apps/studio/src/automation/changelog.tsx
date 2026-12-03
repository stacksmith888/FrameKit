// Entry of the Changelog automation bundle: only this template's compositions, so the bundle
// holds no other template (see scripts/build-automation.mjs).
import "../index.css";
import { registerRoot } from "remotion";
import { loadFrameKitFonts } from "../fonts";
import { changelog } from "../templates/changelog/Changelog";
import { TemplateFolder } from "../templates/TemplateFolder";

loadFrameKitFonts();
registerRoot(() => <TemplateFolder template={changelog} />);
