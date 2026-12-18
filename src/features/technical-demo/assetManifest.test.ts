import { describe, expect, it } from "vitest";
import { technicalDemoAsset } from "./assetManifest";

describe("technical demo asset provenance", () => {
  it("keeps source, licence and attribution next to the asset", () => {
    expect(technicalDemoAsset.sourceUrl).toMatch(/^https:\/\//);
    expect(technicalDemoAsset.license).toBe("CC BY 4.0");
    expect(technicalDemoAsset.attribution).toContain("BodyParts3D");
    expect(technicalDemoAsset.modifications.length).toBeGreaterThan(0);
  });
});
