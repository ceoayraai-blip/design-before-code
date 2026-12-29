import { createServerFn } from "@tanstack/react-start";

import { digestSchema } from "./digest";
import { summarise } from "./summary.server";

/** Writes AYRA's summary of her recent tasks, conversations and activity. */
export const writeSummary = createServerFn({ method: "POST" })
  .inputValidator((d) => digestSchema.parse(d))
  .handler(async ({ data }) => summarise(data));
