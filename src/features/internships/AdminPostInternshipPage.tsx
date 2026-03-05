import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import { internshipsRepo } from "../../shared/storage/repositories";
import { Button, Card, SectionTitle, TextArea, TextInput } from "../../shared/ui";

const schema = z.object({
  title: z.string().min(2, "Title is required."),
  description: z.string().min(10, "Description is required."),
  skills: z.string().min(2, "Skills are required."),
  duration: z.string().min(2, "Duration is required."),
  stipend: z.string().min(1, "Stipend is required."),
  deadline: z.string().min(1, "Deadline is required."),
});

type FormValues = z.infer<typeof schema>;

export function AdminPostInternshipPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      skills: "",
      duration: "",
      stipend: "",
      deadline: "",
    },
  });

  if (!user) return null;

  const onSubmit = (values: FormValues) => {
    internshipsRepo.create({
      ...values,
      postedByAdminId: user.id,
    });

    pushToast("Internship posted successfully.");
    reset();
  };

  return (
    <div className="space-y-5">
      <SectionTitle>Post Internship</SectionTitle>

      <Card className="max-w-3xl">
        <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <TextInput label="Title" placeholder="Frontend Intern" {...register("title")} />
            {errors.title ? <p className="mt-1 text-xs text-red-400">{errors.title.message}</p> : null}
          </div>

          <div>
            <TextArea
              label="Description"
              rows={4}
              placeholder="Describe the internship"
              {...register("description")}
            />
            {errors.description ? (
              <p className="mt-1 text-xs text-red-400">{errors.description.message}</p>
            ) : null}
          </div>

          <div>
            <TextInput label="Required Skills" placeholder="React, TypeScript" {...register("skills")} />
            {errors.skills ? <p className="mt-1 text-xs text-red-400">{errors.skills.message}</p> : null}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <TextInput label="Duration" placeholder="3 months" {...register("duration")} />
              {errors.duration ? <p className="mt-1 text-xs text-red-400">{errors.duration.message}</p> : null}
            </div>

            <div>
              <TextInput label="Stipend" placeholder="$500/month" {...register("stipend")} />
              {errors.stipend ? <p className="mt-1 text-xs text-red-400">{errors.stipend.message}</p> : null}
            </div>
          </div>

          <div>
            <TextInput label="Application Deadline" type="date" {...register("deadline")} />
            {errors.deadline ? <p className="mt-1 text-xs text-red-400">{errors.deadline.message}</p> : null}
          </div>

          <Button type="submit" disabled={isSubmitting}>
            Post Internship
          </Button>
        </form>
      </Card>
    </div>
  );
}
