"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { PasswordField } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient, parseApiError } from "@/lib/api/client";

const resetSchema = z.object({
  token: z.string().trim().min(16, "Enter the reset token from your email."),
  new_password: z.string().min(8, "Password must be at least 8 characters."),
});

type ResetValues = z.infer<typeof resetSchema>;

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") ?? "";
  const [done, setDone] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { token: initialToken, new_password: "" },
  });

  const passwordValue = watch("new_password");

  async function onSubmit(values: ResetValues) {
    setServerError(null);
    try {
      const { error, response } = await apiClient.POST("/auth/reset-password", {
        body: { token: values.token, new_password: values.new_password },
      });
      if (error) {
        setServerError(parseApiError(response.status, error).message);
        return;
      }
      setDone(true);
    } catch {
      setServerError("Could not reach the backend API.");
    }
  }

  return (
    <AuthSplitShell
      title="Choose a new password"
      subtitle="Use at least 8 characters. Active sessions on other devices will be signed out."
    >
      {done ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-[10px] border border-success/30 bg-success/10 p-4 text-sm text-success">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="text-ink">
              Your password has been updated. Sign in with your new credentials.
            </p>
          </div>
          <Button asChild>
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {serverError ? (
            <div
              role="alert"
              className="rounded-[10px] border border-danger/35 bg-danger/5 px-3.5 py-2.5 text-sm text-danger"
            >
              {serverError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label htmlFor="reset-token" className="block text-xs font-medium text-ink">
              Reset token
            </label>
            <Input
              id="reset-token"
              aria-invalid={Boolean(errors.token)}
              {...register("token")}
            />
            {errors.token ? (
              <p role="alert" className="text-xs text-danger">
                {errors.token.message}
              </p>
            ) : null}
          </div>

          <PasswordField
            id="reset-password"
            label="New password"
            autoComplete="new-password"
            required
            showStrength
            value={passwordValue}
            error={errors.new_password?.message}
            {...register("new_password")}
          />

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Updating password..." : "Update password"}
          </Button>
        </form>
      )}
    </AuthSplitShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense fallback={<div className="py-12 text-center text-sm text-muted">Loading...</div>}>
      <ResetPasswordInner />
    </React.Suspense>
  );
}
