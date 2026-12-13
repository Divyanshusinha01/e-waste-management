"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, ErrorState, Field, Input, Panel } from "@/components/ui";
import { apiFetch } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      router.push(searchParams.get("next") || "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,#d8f3e7,transparent_40%),radial-gradient(circle_at_bottom_right,#f3efe4,transparent_35%),linear-gradient(160deg,#f7faf7,#eef5f0)] px-4">
      <Panel className="w-full max-w-md">
        <p className="font-display text-3xl text-[var(--ink)]">EcoCycle</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Enter the admin password to access the e-waste operations console.
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Field label="Admin password">
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              required
            />
          </Field>
          {error ? <ErrorState message={error} /> : null}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in..." : "Enter console"}
          </Button>
        </form>
      </Panel>
    </div>
  );
}
