import { beforeEach, describe, expect, it } from "vitest";
import { dataToolsRepo } from "../shared/storage/repositories";
import { MockXMLHttpRequest } from "./support/mockXhr";

describe("data tools API repository", () => {
  beforeEach(() => {
    MockXMLHttpRequest.install();
    MockXMLHttpRequest.reset();
  });

  it("exports a valid dataset from the backend", () => {
    MockXMLHttpRequest.queue({
      status: 200,
      body: {
        users: [{ id: "u1", name: "Admin", email: "admin@example.com", password: "***", role: "admin" }],
        internships: [],
        applications: [],
        tasks: [],
        reports: [],
        feedbacks: [],
        evaluations: [],
      },
    });

    const dataset = dataToolsRepo.exportAll();

    expect(dataset.users).toHaveLength(1);
    expect(dataset.users[0]?.password).toBe("");
    expect(Array.isArray(dataset.internships)).toBe(true);
  });

  it("imports a valid dataset through the backend", () => {
    MockXMLHttpRequest.queue({
      status: 200,
      body: { ok: true },
      assert: (request) => {
        expect(request.method).toBe("POST");
        expect(request.url).toContain("/admin/data/import");
        expect(request.withCredentials).toBe(true);
      },
    });

    const result = dataToolsRepo.importAll({
      users: [],
      internships: [],
      applications: [],
      tasks: [],
      reports: [],
      feedbacks: [],
      evaluations: [],
    });

    expect(result.ok).toBe(true);
  });

  it("rejects backend import failures", () => {
    MockXMLHttpRequest.queue({
      status: 400,
      body: { error: "Malformed dataset." },
    });

    const result = dataToolsRepo.importAll({ users: "bad" });

    expect(result.ok).toBe(false);
    expect(result.error).toBe("Malformed dataset.");
  });

  it("resets data through the backend", () => {
    MockXMLHttpRequest.queue({
      status: 200,
      body: { ok: true },
    });

    dataToolsRepo.resetAll();

    expect(MockXMLHttpRequest.requests[0]?.url).toBe("http://localhost:8080/api/v1/admin/data/reset");
  });
});
