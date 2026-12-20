import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../../components/layout/AuthLayout";
import { AlertBanner } from "../../../components/ui/AlertBanner";
import { Button } from "../../../components/ui/Button";
import { InputField } from "../../../components/ui/InputField";
import { PasswordField } from "../../../components/ui/PasswordField";
import { GoogleAuthSection } from "../components/GoogleAuthSection";
import { useSignupMutation } from "../hooks/useAuthMutations";
import {
  signupFormSchema,
  type SignupFormValues,
} from "../schemas/auth.schemas";
import { handleAuthFormError } from "../utils/applyServerFieldErrors";

const SIGNUP_FIELDS = [
  "name",
  "email",
  "mobileNumber",
  "password",
  "confirmPassword",
] as const;

export function SignupPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const signupMutation = useSignupMutation();

  useEffect(() => {
    document.title = "Create Account — veyora.";
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      name: "",
      email: "",
      mobileNumber: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const onSubmit = async (values: SignupFormValues) => {
    setServerError(null);
    const trimmedMobile = values.mobileNumber.trim();

    try {
      await signupMutation.mutateAsync({
        name: values.name,
        email: values.email,
        ...(trimmedMobile ? { mobileNumber: trimmedMobile } : {}),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      navigate("/");
    } catch (error) {
      const parsed = handleAuthFormError(error, setError, SIGNUP_FIELDS);
      setServerError(parsed.message);
    }
  };

  return (
    <AuthLayout>
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-6 md:mb-8">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface mb-1">
              Create Account
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary">
              Save your shipping details, track orders, and manage your wishlist.
            </p>
          </div>

          {serverError ? (
            <AlertBanner variant="error" className="mb-6">
              {serverError}
            </AlertBanner>
          ) : null}

          <GoogleAuthSection
            buttonLabel="Sign up with Google"
            dividerLabel="or sign up with email"
            disabled={signupMutation.isPending}
          />

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4 md:gap-6"
            noValidate
          >
            <InputField
              label="Full name"
              type="text"
              autoComplete="name"
              placeholder="Clara Bennett"
              error={errors.name?.message}
              {...register("name")}
            />

            <InputField
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email")}
            />

            <InputField
              label="Mobile number"
              optionalLabel="Optional"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="10-digit mobile number"
              error={errors.mobileNumber?.message}
              {...register("mobileNumber")}
            />

            <PasswordField
              label="Password"
              autoComplete="new-password"
              placeholder="Create a password"
              hint="Use at least 6 characters (8+ with a mix of letters and numbers recommended)."
              error={errors.password?.message}
              {...register("password")}
            />

            <InputField
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />

            <div className="flex flex-col gap-1">
              <label className="inline-flex items-start gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  aria-invalid={errors.acceptTerms ? true : undefined}
                  className="mt-0.5 w-4 h-4 rounded-sm border border-border-default accent-primary focus:ring-accent"
                  {...register("acceptTerms")}
                />
                <span className="font-body text-body-sm text-on-surface-secondary">
                  I agree to the Terms of Service and Privacy Policy.
                </span>
              </label>
              {errors.acceptTerms?.message ? (
                <span className="font-body text-body-sm text-error">
                  {errors.acceptTerms.message}
                </span>
              ) : null}
            </div>

            <Button type="submit" isLoading={signupMutation.isPending}>
              {signupMutation.isPending
                ? "Creating Account..."
                : "Create Account"}
            </Button>
          </form>
        </div>

        <div className="mt-8 pt-6 border-t border-border-default text-center">
          <p className="font-body text-body-md text-on-surface-secondary">
            Already have an account?
            <Link
              to="/login"
              className="font-label text-label-lg text-on-surface underline underline-offset-4 hover:text-accent ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm transition-colors duration-state-change"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
