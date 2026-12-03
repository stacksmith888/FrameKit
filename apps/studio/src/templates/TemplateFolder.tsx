import type { ThemePresetName } from "@framekit/kit/remotion";
import { Composition, Folder } from "remotion";
import { TEMPLATE_FPS } from "./shared/format";
import type { Template } from "./shared/template";

/** Registers one template's three compositions (vertical, square, landscape), and its stills. */
export function TemplateFolder<P extends { theme: ThemePresetName } & Record<string, unknown>>({
  template,
}: {
  template: Template<P>;
}) {
  return (
    <Folder name={template.id}>
      {template.compositions.map((c) => (
        <Composition
          key={c.id}
          id={c.id}
          component={template.component}
          schema={template.schema}
          defaultProps={template.sample}
          // Remotion only warns when props do not match the schema; fail early and clearly instead.
          calculateMetadata={({ props }) => ({
            durationInFrames: template.duration(template.validate(props)),
          })}
          durationInFrames={template.duration(template.sample)}
          fps={TEMPLATE_FPS}
          width={c.width}
          height={c.height}
        />
      ))}
      {template.stills && template.stillsComponent && (
        <Composition
          id={`${template.id}-Stills`}
          component={template.stillsComponent}
          schema={template.schema}
          defaultProps={template.sample}
          calculateMetadata={({ props }) => {
            template.validate(props);
            return {};
          }}
          durationInFrames={template.stills.count}
          fps={TEMPLATE_FPS}
          width={template.stills.width}
          height={template.stills.height}
        />
      )}
    </Folder>
  );
}
