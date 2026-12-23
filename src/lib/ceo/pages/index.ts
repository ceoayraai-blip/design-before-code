import type { Page } from "../page";
import { A } from "./a";
import { B } from "./b";
import { C } from "./c";

/** The pages of every module, by module id. */
export const PAGES: Record<string, Page[]> = { ...A, ...B, ...C };
