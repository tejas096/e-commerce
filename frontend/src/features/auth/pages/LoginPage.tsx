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
import { useLoginMutation } from "../hooks/useAuthMutations";
import {
  loginFormSchema,
  type LoginFormValues,
} from "../schemas/auth.schemas";
import { handleAuthFormError } from "../utils/applyServerFieldErrors";

const LOGIN_FIELDS = ["email", "password"] as const;

export function LoginPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const loginMutation = useLoginMutation();

  useEffect(() => {
    document.title = "Sign In — veyora.";
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
      keepSignedIn: false,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await loginMutation.mutateAsync({
        email: values.email,
        password: values.password,
      });
      navigate(response.data?.role === "ADMIN" ? "/admin/products" : "/");
    } catch (error) {
      const parsed = handleAuthFormError(error, setError, LOGIN_FIELDS);
      setServerError(parsed.message);
    }
  };

  return (
    <AuthLayout>
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-6 md:mb-8">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface mb-1">
              Sign In
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary">
              Access your orders, saved addresses, and wishlist.
            </p>
          </div>

          {serverError ? (
            <AlertBanner variant="error" className="mb-6">
              {serverError}
            </AlertBanner>
          ) : null}

          <GoogleAuthSection
            buttonLabel="Continue with Google"
            dividerLabel="or continue with email"
            disabled={loginMutation.isPending}
          />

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

            <PasswordField
              label="Password"
              autoComplete="current-password"
              placeholder="Enter your password"
              error={errors.password?.message}
              labelAction={
                <Link
                  to="/forgot-password"
                  className="font-label text-label-md text-accent hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm transition-colors duration-state-change"
                >
                  Forgot password?
                </Link>
              }
              {...register("password")}
            />

            <label className="inline-flex items-center gap-2 py-1 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded-sm border border-border-default accent-primary focus:ring-accent"
                {...register("keepSignedIn")}
              />
              <span className="font-body text-body-md text-on-surface-secondary">
                Keep me signed in
              </span>
            </label>

            <Button type="submit" isLoading={loginMutation.isPending}>
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>

        <div className="mt-8 pt-6 border-t border-border-default text-center">
          <p className="font-body text-body-md text-on-surface-secondary">
            New to veyora?
            <Link
              to="/signup"
              className="font-label text-label-lg text-on-surface underline underline-offset-4 hover:text-accent ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm transition-colors duration-state-change"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
