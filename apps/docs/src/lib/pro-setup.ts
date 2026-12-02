// How buyers connect their project to the private Pro registry. Shared by the welcome email and
// the /install-pro page, so the two never disagree.
export const LICENSE_ENV = "FRAMEKIT_LICENSE_KEY";
export const PRO_NAMESPACE = "@framekit-pro";

export function proSetup(site: string) {
  const registries = {
    [PRO_NAMESPACE]: {
      url: `${site}/r/pro/{name}.json`,
      headers: { Authorization: `Bearer \${${LICENSE_ENV}}` },
    },
  };
  const auth = `-H "Authorization: Bearer $${LICENSE_ENV}"`;
  return {
    componentsJson: `"registries": ${JSON.stringify(registries, null, 2)}`,
    command: `npx shadcn@latest add ${PRO_NAMESPACE}/kpi-card`,
    check: `curl ${auth} ${site}/api/license`,
    download: `curl -fLo framekit-templates.zip ${auth} ${site}/api/downloads/templates`,
  };
}
