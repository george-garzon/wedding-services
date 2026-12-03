import { createClient } from "@sanity/client";
/** Server-side optional client. Local editorial content remains usable without credentials. */
export function getSanityClient() {
  const projectId = process.env.SANITY_PROJECT_ID;
  const dataset = process.env.SANITY_DATASET;
  if (!projectId || !dataset) return null;
  return createClient({
    projectId,
    dataset,
    apiVersion: "2026-01-01",
    useCdn: true,
  });
}
