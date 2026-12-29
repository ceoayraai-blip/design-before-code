import { useState } from "react";

import badge from "@/assets/software-vala-badge.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { play } from "@/lib/ceo/sound";
import { useCeo } from "@/lib/ceo/store";

import { Choice, Glass, SureButton, SwitchRow } from "../kit";

export function PreferencesView() {
  const { prefs, bossName, quiet, reset } = useCeo();
  const [name, setName] = useState(bossName);
  const shift = prefs.lipShift ?? 0;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-5 pt-1">
        <img
          src={badge.url}
          alt="Software Vala, The Name of Trust"
          className="size-24 drop-shadow-[0_14px_14px_oklch(0.08_0.03_264/70%)]"
        />
        <div>
          <h1 className="text-3xl font-medium tracking-tighter">Your preferences</h1>
          <p className="mt-1 text-muted-foreground">AYRA AI CEO, Software Vala</p>
        </div>
      </div>
      <div className="grid gap-4 @3xl:grid-cols-2">
        <Glass title="You">
          <form
            className="grid gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              quiet((s) => void (s.bossName = name.trim() || "Boss"));
            }}
          >
            <Label htmlFor="boss-name">What AYRA calls you</Label>
            <div className="flex gap-2">
              <Input
                id="boss-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
              />
              <Button type="submit" variant="secondary" className="h-10">
                Save
              </Button>
            </div>
          </form>
        </Glass>
        <Glass title="Workspace">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-medium">Sidebar position</span>
            <Choice
              small
              label="Sidebar position"
              value={prefs.side}
              onChange={(side) => quiet((s) => void (s.prefs.side = side))}
              options={[
                { id: "left", name: "Left" },
                { id: "right", name: "Right" },
              ]}
            />
          </div>
          <ul className="border-t pt-3">
            <SwitchRow
              title="Show AYRA"
              detail="On a computer"
              on={prefs.ayraOpen}
              onChange={(on) => quiet((s) => void (s.prefs.ayraOpen = on))}
            />
            <SwitchRow
              title="Movement"
              detail="Animations and changing light"
              on={prefs.motion}
              onChange={(on) => quiet((s) => void (s.prefs.motion = on))}
            />
          </ul>
        </Glass>
        <Glass title="Sound">
          <ul>
            <SwitchRow
              title="AYRA's voice"
              detail="Uses the voice built into your browser"
              on={prefs.voice}
              onChange={(on) => quiet((s) => void (s.prefs.voice = on))}
            />
            <SwitchRow
              title="Button sounds"
              on={prefs.sound}
              onChange={(on) => {
                quiet((s) => void (s.prefs.sound = on));
                if (on) play("good");
              }}
            />
          </ul>
          <div className="mt-4 flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Volume</span>
            <Slider
              value={[prefs.volume]}
              max={100}
              step={5}
              disabled={!prefs.sound}
              aria-label="Button sound volume"
              onValueChange={([v]) => quiet((s) => void (s.prefs.volume = v ?? 0))}
              onValueCommit={() => play("good")}
            />
          </div>
          <div className="mt-4 border-t pt-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">Lip timing</span>
              <span className="text-sm text-muted-foreground tabular-nums">
                {shift === 0
                  ? "As set"
                  : `${Math.abs(shift) / 1000} s ${shift > 0 ? "earlier" : "later"}`}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Later</span>
              <Slider
                value={[shift]}
                min={-300}
                max={300}
                step={20}
                aria-label="Lip timing"
                onValueChange={([v]) => quiet((s) => void (s.prefs.lipShift = v ?? 0))}
              />
              <span className="text-sm text-muted-foreground">Earlier</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Lips behind her voice? Slide towards Earlier. Lips ahead of it? Slide towards Later.
            </p>
          </div>
        </Glass>
        <Glass title="Records">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-[34ch] text-sm text-muted-foreground">
              Your settings and the chat are saved in this browser only. Clearing them cannot be
              undone.
            </p>
            <SureButton
              variant="secondary"
              onSure={() => {
                reset();
                setName("Boss");
              }}
            >
              Clear everything
            </SureButton>
          </div>
        </Glass>
      </div>
    </div>
  );
}
