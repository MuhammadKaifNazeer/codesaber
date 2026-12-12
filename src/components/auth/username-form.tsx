"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  normalizeUsername,
  validateUsernameFormat,
} from "@/lib/auth-helpers";

interface UsernameFormProps {
  callbackUrl: string;
  initialSuggestion?: string;
}

export function UsernameForm({
  callbackUrl,
  initialSuggestion = "",
}: UsernameFormProps) {
  const router = useRouter();
  const { update } = useSession();
  const [username, setUsername] = React.useState(initialSuggestion);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const validationError = validateUsernameFormat(username);
    if (validationError) {
      setError(validationError);
      return;
    }

    const normalized = normalizeUsername(username);
    setSaving(true);
    try {
      const response = await fetch("/api/user/username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: normalized }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        username?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Could not save username. Please try again.");
        setSaving(false);
        return;
      }

      await update({ username: data.username ?? normalized });
      toast.success("Username saved", {
        description: `Welcome to CodeSaber, @${data.username ?? normalized}!`,
      });
      router.replace(callbackUrl);
      router.refresh();
    } catch {
      setError("Network error while checking username availability.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="codesaber-username">Username</Label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-sm text-muted-foreground">
            @
          </span>
          <Input
            id="codesaber-username"
            name="username"
            value={username}
            onChange={(event) => {
              setUsername(event.target.value);
              if (error) setError(null);
            }}
            placeholder="kaif-nazeer"
            autoComplete="username"
            autoFocus
            maxLength={24}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "username-error" : "username-hint"}
            className="pl-7 font-mono"
            disabled={saving}
          />
        </div>
        {error ? (
          <p
            id="username-error"
            role="alert"
            className="flex items-start gap-1.5 text-xs font-medium text-destructive"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        ) : (
          <p
            id="username-hint"
            className="text-xs text-muted-foreground"
          >
            3–24 characters: lowercase letters, numbers, hyphens, or underscores.
          </p>
        )}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Checking availability…
          </>
        ) : (
          <>
            <Check className="size-4" />
            Save username
          </>
        )}
      </Button>
    </form>
  );
}
