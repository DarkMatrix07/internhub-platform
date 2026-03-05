import { beforeEach, describe, expect, it } from "vitest";
import {
  clearAll,
  exportDataset,
  getArray,
  getItem,
  setArray,
  setItem,
} from "../shared/storage/storage";

describe("storage adapter", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("reads and writes plain values", () => {
    setItem("currentUser", { id: "u1" });
    const result = getItem<{ id: string }>("currentUser");
    expect(result).toEqual({ id: "u1" });
  });

  it("returns empty array for unknown keys", () => {
    expect(getArray("tasks")).toEqual([]);
  });

  it("exports all dataset keys", () => {
    setArray("users", [{ id: "u1" }]);
    const dataset = exportDataset();
    expect(dataset.users).toHaveLength(1);
    expect(dataset.tasks).toEqual([]);
  });

  it("clears managed keys", () => {
    setArray("users", [{ id: "u1" }]);
    clearAll();
    expect(getArray("users")).toEqual([]);
  });
});
