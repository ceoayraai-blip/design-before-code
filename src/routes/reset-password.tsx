import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { MIN_PASSWORD, setNewPassword } from "@/lib/ceo/account";

const title = "Set a new password | AYRA AI CEO";
const description = "Choose a new password for your AYRA AI CEO account.";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  // The emailed link signs the Boss in for this one step; without it there is nothing to change.
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const fromLink = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (fromLink && session)) setReady(true);
    });
    void supabase.auth.getSession().then(({ data: s }) => {
      setReady((r) => r ?? (fromLink && !!s.session ? true : fromLink ? null : false));
    });
    const giveUp = window.setTimeout(() => setReady((r) => r ?? false), 4000);
    return () => {
      data.subscription.unsubscribe();
      window.clearTimeout(giveUp);
    };
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setProblem("");
    const r = await setNewPassword(password);
    setBusy(false);
    if (r.ok) setDone(true);
    else setProblem(r.message);
  };

  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <section className="glass w-full max-w-sm rounded-2xl p-6">
        <h1 className="text-xl font-semibold">Set a new password</h1>
        {done ? (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              Your password is changed and you are signed in.
            </p>
            <Button asChild className="mt-5 w-full">
              <Link to="/">Open the dashboard</Link>
            </Button>
          </>
        ) : ready === false ? (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              This link has expired or was already used. Ask for a new one from the summary card on
              the dashboard.
            </p>
            <Button asChild variant="outline" className="mt-5 w-full">
              <Link to="/">Back to the dashboard</Link>
            </Button>
          </>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <label className="block text-sm font-medium">
              New password
              <Input
                type="password"
                autoComplete="new-password"
                required
                minLength={MIN_PASSWORD}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5"
              />
            </label>
            <p className="text-xs text-muted-foreground">At least {MIN_PASSWORD} characters.</p>
            {problem && (
              <p role="alert" className="text-sm text-destructive">
                {problem}
              </p>
            )}
            <Button type="submit" disabled={busy || !ready} className="w-full">
              {busy ? "Saving..." : ready ? "Save password" : "Checking your link..."}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}
