import { HOME, readView } from "@/lib/ceo/modules";
import { useGo } from "@/lib/ceo/nav";
import { PAGES } from "@/lib/ceo/pages";

import { PageView } from "./blocks";
import { Choice } from "./kit";
import { HomeView } from "./views/home";
import { PreferencesView } from "./views/preferences";

/** Shows whatever a view name points at, inside whichever pane it was opened in. */
export function View({ view }: { view: string }) {
  const { module, sub } = readView(view);
  const go = useGo();
  if (!module) return <PreferencesView />;
  if (module.id === HOME) return <HomeView />;
  const page = PAGES[module.id]?.find((p) => p.id === sub?.id);
  return (
    <div>
      <header className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-4">
        <img
          src={module.icon}
          alt=""
          className="size-16 object-contain drop-shadow-[0_12px_10px_oklch(0.08_0.03_264/70%)]"
        />
        <h1 className="min-w-0 flex-1 basis-52 text-3xl leading-none font-medium tracking-[-0.04em] @2xl:text-4xl">
          {module.name}
        </h1>
        {module.subs.length > 1 && (
          <Choice
            label={`${module.short} pages`}
            value={sub?.id ?? ""}
            onChange={(s) => go(`${module.id}/${s}`)}
            options={module.subs}
          />
        )}
      </header>
      {page && (
        <div key={page.id} className="view-in">
          <PageView page={page} />
        </div>
      )}
    </div>
  );
}
