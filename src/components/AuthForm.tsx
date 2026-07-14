"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Field, TextInput } from "@/components/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!isSupabaseConfigured()) {
      setMessage(
        "Supabase is not configured yet. Continue in local mode from the profile builder.",
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
          },
        });
        if (signUpError) throw signUpError;
        setMessage("Check your email to confirm your account, then log in.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/profile");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-panel">
      <Link href="/" className="brand-mark">
        TailorCV
      </Link>
      <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p>
        {mode === "login"
          ? "Log in to sync profiles and documents with Supabase."
          : "Optional for the MVP — local mode works without an account."}
      </p>

      <form onSubmit={onSubmit}>
        {mode === "signup" ? (
          <Field label="Full name">
            <TextInput
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </Field>
        ) : null}
        <Field label="Email">
          <TextInput
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <Field label="Password">
          <TextInput
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />
        </Field>

        {error ? <p className="error-banner">{error}</p> : null}
        {message ? <p className="info-banner">{message}</p> : null}

        <div className="form-actions">
          <Button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Log in"
                : "Sign up"}
          </Button>
        </div>
      </form>

      <p className="muted" style={{ marginTop: "1rem" }}>
        {mode === "login" ? (
          <>
            No account? <Link href="/signup">Sign up</Link> ·{" "}
            <Link href="/profile">Continue locally</Link>
          </>
        ) : (
          <>
            Already have an account? <Link href="/login">Log in</Link> ·{" "}
            <Link href="/profile">Continue locally</Link>
          </>
        )}
      </p>
    </div>
  );
}
