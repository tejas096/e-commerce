import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../../../components/layout/AuthLayout";
import { AlertBanner } from "../../../components/ui/AlertBanner";
import { Button } from "../../../components/ui/Button";
import { InputField } from "../../../components/ui/InputField";
import {
  forgotPasswordFormSchema,
  type ForgotPasswordFormValues,
} from "../schemas/auth.schemas";

export function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Forgot Password — veyora.";
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    setSubmittedEmail(values.email);
  };

  return (
    <AuthLayout>
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-6 md:mb-8">
            <span className="inline-flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-full bg-surface-secondary text-accent mb-4">
              <KeyRound className="w-5 h-5 md:w-[22px] md:h-[22px]" aria-hidden="true" />
            </span>
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface mb-1">
              Forgot Password
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary">
              Enter the email address linked to your account and we will send a
              password reset link.
            </p>
          </div>

          {submittedEmail ? (
            <AlertBanner
              variant="info"
              title="Password reset endpoint unavailable"
              className="mb-6"
            >
              No reset email was sent for{" "}
              <span className="font-medium">{submittedEmail}</span> because
              the backend does not yet expose a password-reset request route
              (expected{" "}
              <code className="font-mono text-[11px]">
                POST /api/auth/forgot-password
              </code>
              ).
            </AlertBanner>
          ) : null}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4 md:gap-6"
            noValidate
          >
            <InputField
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email")}
            />

            <Button type="submit">Send Reset Link</Button>
          </form>
        </div>

        <div className="mt-8 pt-6 border-t border-border-default flex items-center justify-between gap-2">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 font-label text-label-md md:text-label-lg text-on-surface hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Sign In</span>
          </Link>
          <Link
            to="/reset-password"
            className="font-body text-body-sm text-on-surface-secondary hover:text-on-surface underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            Have a reset token?
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
