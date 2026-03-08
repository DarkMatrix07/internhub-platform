import { beforeEach, describe, expect, it } from "vitest";
import { usersRepo } from "../shared/storage/repositories";
import { MockXMLHttpRequest } from "./support/mockXhr";

const demoUser = {
  id: "demo-admin",
  name: "Demo Admin",
  email: "demo.admin@internhub.com",
  role: "admin",
};

describe("auth API repository", () => {
  beforeEach(() => {
    MockXMLHttpRequest.install();
    MockXMLHttpRequest.reset();
  });

  it("logs in with valid credentials using cookie-aware requests", () => {
    MockXMLHttpRequest.queue({
      status: 200,
      body: { user: demoUser },
      assert: (request) => {
        expect(request.method).toBe("POST");
        expect(request.url).toContain("/auth/login");
        expect(request.withCredentials).toBe(true);
        expect(request.body).toEqual({
          email: "demo.admin@internhub.com",
          password: "demo123",
        });
      },
    });

    const result = usersRepo.login("demo.admin@internhub.com", "demo123");

    expect(result.ok).toBe(true);
    expect(result.user?.email).toBe("demo.admin@internhub.com");
  });

  it("refreshes the session when current user lookup hits an expired access token", () => {
    MockXMLHttpRequest.queue(
      { status: 401, body: { error: "Unauthorized" } },
      { status: 200, body: { user: demoUser } },
    );

    const user = usersRepo.getCurrentUser();

    expect(user?.email).toBe("demo.admin@internhub.com");
    expect(MockXMLHttpRequest.requests.map((request) => request.url)).toEqual([
      "http://localhost:8080/api/v1/auth/me",
      "http://localhost:8080/api/v1/auth/refresh",
    ]);
  });

  it("rejects invalid credentials", () => {
    MockXMLHttpRequest.queue({
      status: 401,
      body: { error: "Invalid credentials." },
    });

    const result = usersRepo.login("missing@example.com", "bad");

    expect(result.ok).toBe(false);
    expect(result.error).toBe("Invalid credentials.");
  });
});
