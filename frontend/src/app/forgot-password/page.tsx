"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { TurnstileSlot } from "@/components/TurnstileSlot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient, parseApiError } from "@/lib/api/client";

const forgotSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const [turnstileToken, setTurnstileToken] = React.useState("1x00000000000000000000AA");
  const [sent, setSent] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotValues) {
    setServerError(null);
    try {
      const { error, response } = await apiClient.POST("/auth/forgot-password", {
        body: { email: values.email, turnstile_token: turnstileToken || undefined },
      });
      if (error) {
        setServerError(parseApiError(response.status, error).message);
        return;
      }
      setSent(true);
    } catch {
      setServerError("Could not reach the backend API.");
    }
  }

  return (
    <AuthSplitShell
      title="Reset your password"
      subtitle="Enter your email and we will send a single-use reset link valid for 1 hour."
      photoSrc="/demo/selvedge-denim.jpg"
      photoAlt="Folded raw indigo selvedge denim on limestone"
    >
      {sent ? (
        <div className="space-y-4">
          <div className="rounded-[10px] border border-line bg-paper p-4 text-sm text-ink">
            <div className="flex items-center gap-2 font-medium text-primary">
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Reset link dispatched</span>
            </div>
            <p className="mt-1.5 text-muted">
              If an active account matches that email, you will receive reset instructions shortly.
            </p>
          </div>
          <div className="flex items-center justify-between rounded-[10px] border border-dashed border-line p-3 text-xs text-muted">
            <span>Dev mail inbox: http://localhost:8025</span>
            <Badge variant="outline">Mailpit STUB</Badge>
          </div>
          <Button variant="secondary" asChild>
            <Link href="/login">Back to sign in</Link>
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
            <label htmlFor="forgot-email" className="block text-xs font-medium text-ink">
              Email address
            </label>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="amara@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "forgot-email-error" : undefined}
              {...register("email")}
            />
            {errors.email ? (
              <p id="forgot-email-error" role="alert" className="text-xs text-danger">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <TurnstileSlot onToken={setTurnstileToken} />

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Sending reset link..." : "Send reset link"}
          </Button>

          <p className="text-center text-sm text-muted">
            Remembered it?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </AuthSplitShell>
  );
}
