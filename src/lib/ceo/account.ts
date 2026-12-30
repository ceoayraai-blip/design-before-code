import { queryOptions, useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

/** Who is signed in on this device, or null. Kept fresh by the listener in the root route. */
export const accountQuery = queryOptions({
  queryKey: ["account"],
  queryFn: async () => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    return user ? { id: user.id, email: user.email ?? "" } : null;
  },
  staleTime: Infinity,
});

export const useAccount = () => useQuery(accountQuery);

/** The shortest password an account accepts. */
export const MIN_PASSWORD = 8;

export type AccountStep = { ok: boolean; message: string };

const failed = (message?: string): AccountStep => ({
  ok: false,
  message: message || "That did not work. Try again.",
});

export async function signIn(email: string, password: string): Promise<AccountStep> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) return { ok: true, message: "" };
  return failed(
    error.code === "email_not_confirmed"
      ? "Open the link in the email we sent you first, then sign in."
      : error.code === "invalid_credentials"
        ? "That email and password do not match an account."
        : error.message,
  );
}

/** A new account is signed in only after the link in the confirmation email is opened. */
export async function signUp(email: string, password: string): Promise<AccountStep> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) return failed(error.message);
  return {
    ok: true,
    message: data.session ? "" : "Check your email and open the link to finish, then sign in here.",
  };
}

export async function sendReset(email: string): Promise<AccountStep> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) return failed(error.message);
  return {
    ok: true,
    message: "If that email has an account, a link to set a new password is on its way.",
  };
}

export async function setNewPassword(password: string): Promise<AccountStep> {
  const { error } = await supabase.auth.updateUser({ password });
  return error ? failed(error.message) : { ok: true, message: "" };
}

export const signOut = () => supabase.auth.signOut();
