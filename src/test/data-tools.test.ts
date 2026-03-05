import { beforeEach, describe, expect, it } from "vitest";
import { dataToolsRepo } from "../shared/storage/repositories";
import { seedIfEmpty } from "../shared/storage/seed";

describe("data tools", () => {
  beforeEach(() => {
    window.localStorage.clear();
    seedIfEmpty();
  });

  it("exports a valid dataset", () => {
    const dataset = dataToolsRepo.exportAll();
    expect(dataset.users.length).toBeGreaterThan(0);
    expect(Array.isArray(dataset.internships)).toBe(true);
  });

  it("imports a valid dataset", () => {
    const dataset = dataToolsRepo.exportAll();
    const result = dataToolsRepo.importAll(dataset);
    expect(result.ok).toBe(true);
  });

  it("rejects malformed import", () => {
    const result = dataToolsRepo.importAll({ users: "bad" });
    expect(result.ok).toBe(false);
  });

  it("resets and reseeds", () => {
    dataToolsRepo.resetAll();
    const dataset = dataToolsRepo.exportAll();
    expect(dataset.users.length).toBeGreaterThan(0);
  });
});
