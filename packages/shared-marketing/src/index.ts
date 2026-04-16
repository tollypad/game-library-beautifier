import type { AppDescriptor, ShareableArtifactDescriptor } from "@top10/shared-types";

export interface LaunchChecklist {
  app: string;
  items: string[];
}

export function buildLaunchChecklist(
  app: AppDescriptor,
  artifact: ShareableArtifactDescriptor
): LaunchChecklist {
  return {
    app: app.name,
    items: [
      "Record a 20-40 second demo",
      `Capture the main ${artifact.artifactType} artifact`,
      "Write a concise community launch post",
      "Publish a lightweight landing page"
    ]
  };
}
