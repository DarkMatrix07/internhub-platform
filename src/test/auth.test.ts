import { beforeEach, describe, expect, it } from "vitest";
import { usersRepo } from "../shared/storage/repositories";
import { seedIfEmpty } from "../shared/storage/seed";

describe("auth repository", () => {
  beforeEach(() => {
    window.localStorage.clear();
    seedIfEmpty();
  });

  it("blocks duplicate registration", () => {
    const first = usersRepo.register({
      name: "A",
      email: "a@a.com",
      password: "1234",
      role: "student",
    });
    expect(first.ok).toBe(true);

    const second = usersRepo.register({
      name: "B",
      email: "a@a.com",
      password: "1234",
      role: "student",
    });
    expect(second.ok).toBe(false);
  });

  it("logs in with valid credentials", () => {
    const result = usersRepo.login("demo.admin@internhub.com", "demo123");
    expect(result.ok).toBe(true);
    expect(usersRepo.getCurrentUser()?.email).toBe("demo.admin@internhub.com");
  });

  it("rejects invalid credentials", () => {
    const result = usersRepo.login("missing@example.com", "bad");
    expect(result.ok).toBe(false);
  });
});
