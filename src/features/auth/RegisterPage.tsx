import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import { Button, Card, SelectInput, TextInput } from "../../shared/ui";

const registerSchema = z.object({
  name: z.string().min(2, "Name is required."),
  email: z.email("Enter a valid email."),
  password: z.string().min(4, "Password must be at least 4 characters."),
  role: z.enum(["admin", "student"]),
});

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser, login } = useAuth();
  const { pushToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "student",
    },
  });

  const onSubmit = (values: RegisterForm) => {
    const created = registerUser(values);
    if (!created.ok) {
      pushToast(created.error ?? "Registration failed.", "error");
      return;
    }

    const result = login(values.email, values.password);
    if (!result.ok) {
      pushToast("Account created. Please sign in.", "warning");
      navigate("/login");
      return;
    }

    pushToast("Account created.");
    navigate("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-violet-300">InternHub</h1>
          <p className="mt-2 text-sm text-slate-400">Create your account</p>
        </div>

        <Card className="shadow-2xl shadow-black/40">
          <h2 className="mb-4 text-xl font-semibold text-slate-100">Register</h2>

          <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <TextInput label="Name" placeholder="Your name" {...register("name")} />
              {errors.name ? <p className="mt-1 text-xs text-red-400">{errors.name.message}</p> : null}
            </div>

            <div>
              <TextInput label="Email" type="email" placeholder="you@example.com" {...register("email")} />
              {errors.email ? <p className="mt-1 text-xs text-red-400">{errors.email.message}</p> : null}
            </div>

            <div>
              <TextInput label="Password" type="password" {...register("password")} />
              {errors.password ? <p className="mt-1 text-xs text-red-400">{errors.password.message}</p> : null}
            </div>

            <div>
              <SelectInput label="Role" {...register("role")}>
                <option value="student">Student</option>
                <option value="admin">Admin</option>
              </SelectInput>
              {errors.role ? <p className="mt-1 text-xs text-red-400">{errors.role.message}</p> : null}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              Create Account
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-slate-400">
            Already registered? <Link to="/login" className="text-violet-300">Sign in</Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
