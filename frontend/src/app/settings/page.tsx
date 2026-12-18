"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";

import { PasswordField } from "@/components/auth/PasswordField";
import { PageHeader } from "@/components/PageHeader";
import { StitchedDivider } from "@/components/StitchedDivider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { apiClient, parseApiError } from "@/lib/api/client";
import { ME_QUERY_KEY } from "@/lib/api/hooks";

export default function SettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [pwSaving, setPwSaving] = React.useState(false);
  const [pwError, setPwError] = React.useState<string | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [deleteConflict, setDeleteConflict] = React.useState<string | null>(null);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    setPwSaving(true);
    try {
      const { error, response } = await apiClient.POST("/me/password", {
        body: {
          current_password: currentPassword,
          new_password: newPassword,
        },
      });
      if (error) {
        setPwError(parseApiError(response.status, error).message);
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      toast({
        title: "Password updated",
        description: "Other active refresh sessions were revoked.",
        variant: "success",
      });
    } finally {
      setPwSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleteConflict(null);
    setDeleting(true);
    try {
      const { error, response } = await apiClient.DELETE("/me");
      if (error) {
        const parsed = parseApiError(response.status, error);
        if (response.status === 409) {
          setDeleteConflict(parsed.message);
          setDeleteDialogOpen(false);
          return;
        }
        toast({ title: "Could not delete account", description: parsed.message, variant: "destructive" });
        return;
      }

      queryClient.setQueryData(ME_QUERY_KEY, null);
      toast({ title: "Account deleted", variant: "success" });
      router.push("/");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PageHeader
        eyebrow="Account security"
        title="Settings"
        description="Update your password or close your Unworn account once all bids and exchanges are settled."
        action={
          <Button variant="secondary" asChild>
            <Link href="/me">Back to profile</Link>
          </Button>
        }
      />

      <form
        onSubmit={handleChangePassword}
        className="space-y-4 rounded-[10px] border border-line bg-surface p-6"
      >
        <h2 className="font-heading text-xl font-medium text-ink">Change password</h2>

        {pwError ? (
          <div
            role="alert"
            className="rounded-[10px] border border-danger/35 bg-danger/5 px-3.5 py-2.5 text-sm text-danger"
          >
            {pwError}
          </div>
        ) : null}

        <PasswordField
          id="settings-current-pw"
          label="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        <PasswordField
          id="settings-new-pw"
          label="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
          minLength={8}
          showStrength
          required
        />

        <Button type="submit" disabled={pwSaving}>
          {pwSaving ? "Updating..." : "Update password"}
        </Button>
      </form>

      <StitchedDivider label="Danger zone" />

      <section className="space-y-4 rounded-[10px] border border-danger/30 bg-surface p-6">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-medium text-danger">Delete account</h2>
          <p className="text-sm text-muted">
            Permanently removes your profile, wants, and wallet history. Deletion is blocked if
            you have any active bid, open swap offer, or in-progress exchange.
          </p>
        </div>

        {deleteConflict ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[10px] border border-warning/40 bg-token-gold-soft p-4 text-sm text-ink"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium">Account cannot be deleted yet</p>
              <p className="text-xs leading-relaxed text-muted">{deleteConflict}</p>
            </div>
          </div>
        ) : null}

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive">Delete my account</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete your Unworn account?</DialogTitle>
              <DialogDescription>
                This action cannot be undone. If any open bid, swap offer, or exchange exists, the
                server will keep your account intact and show which obligation needs resolving.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="secondary" onClick={() => setDeleteDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteAccount} disabled={deleting}>
                {deleting ? "Checking..." : "Yes, delete account"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>
    </div>
  );
}
