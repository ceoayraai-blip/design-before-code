import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Every icon in the sidebar is a thin line icon. */
export const ic = { strokeWidth: 1.75, className: "size-4 shrink-0", "aria-hidden": true } as const;

export const FIELD =
  "h-9 w-full min-w-0 rounded-xl border border-offwhite/18 bg-charcoal px-3 text-sm text-offwhite outline-hidden placeholder:text-offwhite/45 focus-visible:border-mint [color-scheme:dark]";

export function Btn({ on, className, ...props }: ComponentProps<"button"> & { on?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-8 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 text-[13px] font-medium transition-colors disabled:cursor-default disabled:opacity-40",
        on
          ? "border-mint bg-navy text-mint"
          : "border-offwhite/18 text-offwhite hover:border-mint/45 hover:bg-mint/10",
        className,
      )}
    />
  );
}

/** A square button that shows only an icon; `label` is what it does. */
export function IconBtn({
  label,
  className,
  ...props
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cn(
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl text-offwhite/75 transition-colors hover:bg-mint/10 hover:text-offwhite disabled:cursor-default disabled:opacity-40",
        className,
      )}
    />
  );
}

export function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-5 w-9 shrink-0 cursor-pointer rounded-full border transition-colors",
        on ? "border-mint bg-mint" : "border-offwhite/18 bg-charcoal",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-3.5 rounded-full transition-transform",
          on ? "translate-x-4 bg-charcoal" : "bg-offwhite",
        )}
      />
    </button>
  );
}
