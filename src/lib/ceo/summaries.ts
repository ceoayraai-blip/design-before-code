import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

import { useCeo } from "./store";

export type SavedSummary = { id: string; text: string; at: string };

/** How many summaries the dashboard keeps in view: the newest and the ones before it. */
export const KEPT = 6;

const COLUMNS = "id, body, created_at";
const shape = (r: { id: string; body: string; created_at: string }): SavedSummary => ({
  id: r.id,
  text: r.body,
  at: r.created_at,
});

/** Stores one summary in the Boss's account, so every device shows it. */
export async function saveSummary(text: string, at?: string): Promise<SavedSummary> {
  const { data, error } = await supabase
    .from("ayra_summaries")
    .insert(at ? { body: text, created_at: at } : { body: text })
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return shape(data);
}

/** The Boss's saved summaries, newest first. A summary written before sign-in moves in once. */
export const summariesQuery = (userId: string) =>
  queryOptions({
    queryKey: ["summaries", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ayra_summaries")
        .select(COLUMNS)
        .order("created_at", { ascending: false })
        .order("id")
        .limit(KEPT);
      if (error) throw error;
      const rows = data.map(shape);
      const local = useCeo.getState().summary;
      if (!local) return rows;
      if (rows.some((r) => r.text === local.text)) {
        useCeo.getState().quiet((s) => void delete s.summary);
        return rows;
      }
      const moved = await saveSummary(local.text, local.at);
      useCeo.getState().quiet((s) => void delete s.summary);
      return [moved, ...rows].sort((a, b) => b.at.localeCompare(a.at)).slice(0, KEPT);
    },
  });
