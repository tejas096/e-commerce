import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../../../components/layout/AuthLayout";
import { AlertBanner } from "../../../components/ui/AlertBanner";
import { Button } from "../../../components/ui/Button";
import { InputField } from "../../../components/ui/InputField";
import { PasswordField } from "../../../components/ui/PasswordField";
import {
  resetPasswordFormSchema,
  type ResetPasswordFormValues,
} from "../schemas/auth.schemas";

export function ResetPasswordPage() {
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  useEffect(() => {
    document.title = "Reset Password — veyora.";
  }, []);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = useWatch({ control, name: "password" }) ?? "";
  const hasMinLength = passwordValue.length >= 8;
  const hasNumber = /\d/.test(passwordValue);

  const onSubmit = () => {
    setAttemptedSubmit(true);
  };

  return (
    <AuthLayout>
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-6 md:mb-8">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface mb-1">
              Reset Password
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary">
              Choose a strong new password for your veyora. account.
            </p>
          </div>

          {attemptedSubmit ? (
            <AlertBanner
              variant="info"
              title="Password update endpoint unavailable"
              className="mb-6"
            >
              Your password was not updated because the backend does not yet
              expose a password-reset confirmation route (expected{" "}
              <code className="font-mono text-[11px]">
                POST /api/auth/reset-password
              </code>
              ).
            </AlertBanner>
          ) : null}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4 md:gap-6"
            noValidate
          >
            <PasswordField
              label="New password"
              autoComplete="new-password"
              placeholder="Enter new password"
              error={errors.password?.message}
              {...register("password")}
            />

            <ul
              aria-label="Password requirements"
              className="flex flex-col gap-1 p-4 rounded bg-surface-secondary border border-border-default"
            >
              <li
                className={`flex items-center gap-1 font-body text-body-sm ${
                  hasMinLength ? "text-success" : "text-on-surface-secondary"
                }`}
              >
                {hasMinLength ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>Minimum 8 characters</span>
              </li>
              <li
                className={`flex items-center gap-1 font-body text-body-sm ${
                  hasNumber ? "text-success" : "text-on-surface-secondary"
                }`}
              >
                {hasNumber ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>Includes at least one number</span>
              </li>
            </ul>

            <InputField
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />

            <Button type="submit">Update Password</Button>
          </form>
        </div>

        <div className="mt-8 pt-6 border-t border-border-default text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 font-label text-label-md md:text-label-lg text-on-surface hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return to Sign In</span>
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
