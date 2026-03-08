import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

let mockUser: {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "student";
} | null = null;

vi.mock("../shared/storage/repositories", () => ({
  usersRepo: {
    getCurrentUser: () => mockUser,
    login: vi.fn(),
    register: vi.fn(),
    verifyOtp: vi.fn(),
    logout: vi.fn(),
  },
}));

import { AuthProvider } from "../app/contexts/AuthContext";
import { RequireAuth } from "../app/guards/RequireAuth";
import { RequireRole } from "../app/guards/RequireRole";

function renderWithAuth(initialPath: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/student/dashboard" element={<div>Student Home</div>} />
          <Route element={<RequireAuth />}>
            <Route path="/private" element={<div>Private Content</div>} />
          </Route>
          <Route element={<RequireRole role="admin" />}>
            <Route path="/admin/dashboard" element={<div>Admin Home</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("route guards", () => {
  beforeEach(() => {
    mockUser = null;
  });

  it("redirects unauthenticated users to login", () => {
    renderWithAuth("/private");
    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("allows authenticated users through RequireAuth", () => {
    mockUser = {
      id: "u1",
      name: "Admin",
      email: "admin@example.com",
      password: "",
      role: "admin",
    };

    renderWithAuth("/private");
    expect(screen.getByText("Private Content")).toBeInTheDocument();
  });

  it("blocks wrong role and redirects", () => {
    mockUser = {
      id: "u2",
      name: "Student",
      email: "student@example.com",
      password: "",
      role: "student",
    };

    renderWithAuth("/admin/dashboard");
    expect(screen.getByText("Student Home")).toBeInTheDocument();
  });
});
