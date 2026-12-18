"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";

import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient, parseApiError } from "@/lib/api/client";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") ?? "";

  const [token, setToken] = React.useState(initialToken);
  const [status, setStatus] = React.useState<"idle" | "verifying" | "verified" | "error">("idle");
  const [message, setMessage] = React.useState<string>("");

  const submitToken = React.useCallback(async (rawToken: string) => {
    const trimmed = rawToken.trim();
    if (!trimmed) return;
    setStatus("verifying");
    try {
      const { data, error, response } = await apiClient.POST("/auth/verify-email", {
        body: { token: trimmed },
      });
      if (error || !data) {
        setStatus("error");
        setMessage(parseApiError(response.status, error).message);
        return;
      }
      setStatus("verified");
      setMessage(data.message);
    } catch {
      setStatus("error");
      setMessage("Could not connect to the backend API to confirm your token.");
    }
  }, []);

  React.useEffect(() => {
    if (initialToken) {
      void submitToken(initialToken);
    }
  }, [initialToken, submitToken]);

  return (
    <AuthSplitShell
      title="Confirm your email"
      subtitle="Verify your address to unlock listing publication and token bidding."
      photoSrc="/demo/ivory-kurta.jpg"
      photoAlt="Embroidered ivory cotton kurta hanging against a cream wall"
    >
      {status === "verified" ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-[10px] border border-success/30 bg-success/10 p-4 text-sm text-success">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-medium">Email confirmed</p>
              <p className="mt-1 text-ink">{message}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/onboarding">Continue onboarding</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitToken(token);
          }}
          className="space-y-4"
        >
          {status === "error" ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[10px] border border-danger/35 bg-danger/5 p-3.5 text-sm text-danger"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{message}</span>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label htmlFor="verify-token" className="block text-xs font-medium text-ink">
              Verification token
            </label>
            <Input
              id="verify-token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste the token from your email link"
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={status === "verifying"}>
            {status === "verifying" ? "Confirming..." : "Verify email"}
          </Button>
        </form>
      )}
    </AuthSplitShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense fallback={<div className="py-12 text-center text-sm text-muted">Verifying...</div>}>
      <VerifyEmailInner />
    </React.Suspense>
  );
}
