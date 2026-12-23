"use client";

import { useEffect, useState } from "react";

import { AvatarStack, Badge, Button, Odometer, RevenueCard, SearchField, Sidebar, StatCard } from "@prism/react";

import { REVENUE } from "./demos/widgets-data";
import { DOCK_ITEMS } from "./icons";
import { PublishPanel } from "./PublishPanel";

const BADGES: Record<string, number> = { episodes: 48, guests: 12 };
const TEAM = [{ name: "Amara Okafor" }, { name: "Jonas Lindqvist" }, { name: "Priya Nair" }];
const START = { listeners: 1284, subscribers: 318 };
const TICK_MS = 2_200;
const DRIFT = [7, -3, 12, 4, -9, 6, -2, 15, -11, 3];
const thousands = new Intl.NumberFormat("en-US");

/** Numbers that move by themselves, so the example behaves like a product in use. */
function useLiveNumbers(isPaused: boolean) {
  const [numbers, setNumbers] = useState(START);

  useEffect(() => {
    if (isPaused) return undefined;
    let step = 0;
    const timer = setInterval(() => {
      if (document.hidden) return;
      step += 1;
      setNumbers((previous) => ({
        listeners: previous.listeners + DRIFT[step % DRIFT.length],
        subscribers: previous.subscribers + (step % 4 === 0 ? 1 : 0),
      }));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isPaused]);

  return numbers;
}

/** A whole product screen built only from kit components, so they are judged together, at work. */
export function StudioScreen() {
  const [current, setCurrent] = useState(DOCK_ITEMS[0]?.id ?? "");
  const [isPaused, setIsPaused] = useState(false);
  const live = useLiveNumbers(isPaused);
  const items = DOCK_ITEMS.map(({ id, label, icon }) => ({
    id,
    label,
    icon,
    badge: BADGES[id],
    isCurrent: id === current,
    onSelect: () => setCurrent(id),
  }));

  return (
    <section className="pzp-studio" aria-label="Example: a podcast studio built with Prism">
      <div className="pzp-studio__frame">
        <Sidebar
          className="pzp-studio__side"
          label="Studio"
          header="Tideline"
          sections={[{ items }]}
          footer={<span className="pzp-studio__plan">Studio plan, 3 of 5 seats</span>}
          isCollapsible={false}
        />
        <div className="pzp-studio__main">
          <div className="pzp-studio__bar">
            <h2 className="pzp-studio__title">The Long Edit</h2>
            <button
              type="button"
              className="pzp-studio__live"
              aria-pressed={!isPaused}
              aria-label="Live numbers"
              onClick={() => setIsPaused(!isPaused)}
            >
              <Badge tone={isPaused ? "neutral" : "spark"}>{isPaused ? "Paused" : "Live"}</Badge>
            </button>
            <SearchField className="pzp-studio__search" label="Search the studio" isLabelHidden placeholder="Search" />
            <AvatarStack label="Team" people={TEAM} />
            <Button>New episode</Button>
          </div>
          <div className="pzp-studio__grid">
            <div className="pzp-studio__numbers">
              <StatCard
                label="Listening now"
                value={<Odometer value={live.listeners} />}
                change={{ direction: "up", amount: "12%", comparison: "on last week" }}
              />
              <StatCard
                label="Paying subscribers"
                value={<Odometer value={live.subscribers} />}
                change={{ direction: "up", amount: "14", comparison: "on last week" }}
              />
              <RevenueCard
                className="pzp-studio__wide"
                title="Supporter revenue"
                ranges={REVENUE}
                defaultValue="30"
                format={(amount) => `$${thousands.format(amount)}`}
              />
            </div>
            <PublishPanel />
          </div>
        </div>
      </div>
    </section>
  );
}
