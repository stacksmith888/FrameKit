/**
 * Generates src/generated/props.json: the props table for every component, read from the
 * kit's exported `<Name>ViewProps` types and their JSDoc (description + "Default `x`.").
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
const entry = resolve(here, "../../../packages/kit/src/views/index.ts");
const out = resolve(here, "../src/generated/props.json");

export type PropDoc = {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
};

const program = ts.createProgram([entry], {
  strict: true,
  jsx: ts.JsxEmit.ReactJSX,
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();
const source = program.getSourceFile(entry);
if (!source) throw new Error(`Cannot read ${entry}`);
const moduleSymbol = checker.getSymbolAtLocation(source);
if (!moduleSymbol) throw new Error("No module symbol");

// "Default `x`." or a sentence such as "Default `true` for one series, `false` for several."
const DEFAULT_RE = /\s*Default(?::)?\s+((?:`[^`]*`|[^.`])+)\.?/;
const result: Record<string, PropDoc[]> = {};

for (const exp of checker.getExportsOfModule(moduleSymbol)) {
  const match = /^(\w+)ViewProps$/.exec(exp.name);
  if (!match) continue;
  const component = match[1]!;
  const target = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp;
  const type = checker.getDeclaredTypeOfSymbol(target);
  const props: PropDoc[] = [];
  for (const prop of checker.getPropertiesOfType(type)) {
    const decl = prop.valueDeclaration ?? prop.declarations?.[0];
    if (!decl) continue;
    const required = !(prop.flags & ts.SymbolFlags.Optional);
    // Prefer the type as written (keeps aliases like EasingName / ColorValue readable).
    const written =
      (ts.isPropertySignature(decl) || ts.isPropertyDeclaration(decl)) && decl.type
        ? decl.type.getText()
        : undefined;
    let typeText =
      written ??
      checker.typeToString(
        checker.getTypeOfSymbolAtLocation(prop, decl),
        undefined,
        ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
      );
    typeText = typeText.replace(/ \| undefined$/, "").replace(/^undefined \| /, "");
    const doc = ts.displayPartsToString(prop.getDocumentationComment(checker)).replace(/\s+/g, " ");
    const def = DEFAULT_RE.exec(doc);
    props.push({
      name: prop.name,
      type: typeText,
      required,
      ...(def ? { default: def[1]!.replace(/`/g, "").trim() } : {}),
      description: (def ? doc.replace(def[0], "") : doc).trim(),
    });
  }
  props.sort((a, b) => Number(b.required) - Number(a.required));
  result[component] = props;
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
console.log(`props for ${Object.keys(result).length} components -> src/generated/props.json`);
