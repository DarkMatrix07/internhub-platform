import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import { DEMO_ADMIN_EMAIL, DEMO_PASSWORD, DEMO_STUDENT_EMAIL } from "../../shared/config/demoCredentials";
import { Button, Card, TextInput } from "../../shared/ui";

const loginSchema = z.object({
  email: z.email("Enter a valid email."),
  password: z.string().min(1, "Password is required."),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { pushToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: LoginForm) => {
    const result = login(values.email, values.password);
    if (!result.ok) {
      pushToast(result.error ?? "Login failed.", "error");
      return;
    }
    navigate("/");
  };

  const loginDemo = (role: "admin" | "student") => {
    const result = login(role === "admin" ? DEMO_ADMIN_EMAIL : DEMO_STUDENT_EMAIL, DEMO_PASSWORD);
    if (!result.ok) {
      pushToast(result.error ?? "Demo login failed.", "error");
      return;
    }
    navigate("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-violet-300">InternHub</h1>
          <p className="mt-2 text-sm text-slate-400">Remote Internship Management Platform</p>
        </div>

        <Card className="shadow-2xl shadow-black/40">
          <h2 className="mb-4 text-xl font-semibold text-slate-100">Sign In</h2>
          <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <TextInput label="Email" type="email" placeholder="you@example.com" {...register("email")} />
              {errors.email ? <p className="mt-1 text-xs text-red-400">{errors.email.message}</p> : null}
            </div>

            <div>
              <TextInput
                label="Password"
                type="password"
                placeholder="Enter password"
                {...register("password")}
              />
              {errors.password ? <p className="mt-1 text-xs text-red-400">{errors.password.message}</p> : null}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              Sign In
            </Button>
          </form>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => loginDemo("admin")}>
              Demo Admin
            </Button>
            <Button variant="outline" onClick={() => loginDemo("student")}>
              Demo Student
            </Button>
          </div>

          <p className="mt-4 text-center text-sm text-slate-400">
            No account? <Link to="/register" className="text-violet-300">Register</Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
