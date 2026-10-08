export const site = {
  name: "Damián Catanzaro",
  description: "Mi recorrido personal y profesional: programación, proyectos y los hitos que marcaron mi vida.",
};

export function getSiteUrl(): URL | undefined {
  const configured = process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);
  if (!configured) return undefined;
  const url = new URL(configured);
  if (!["https:", "http:"].includes(url.protocol)) throw new Error("SITE_URL debe ser una URL HTTP o HTTPS.");
  return new URL(url.origin);
}
