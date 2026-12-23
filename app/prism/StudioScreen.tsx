"use client";

import { useState } from "react";

import { AvatarStack, Button, RevenueCard, SearchField, Sidebar, StatCard } from "@prism/react";

import { REVENUE } from "./demos/widgets-data";
import { DOCK_ITEMS } from "./icons";
import { PublishPanel } from "./PublishPanel";

const BADGES: Record<string, number> = { episodes: 48, guests: 12 };
const TEAM = [{ name: "Amara Okafor" }, { name: "Jonas Lindqvist" }, { name: "Priya Nair" }];
const thousands = new Intl.NumberFormat("en-US");

/** A whole product screen built only from kit components, so they are judged together, at work. */
export function StudioScreen() {
  const [current, setCurrent] = useState(DOCK_ITEMS[0]?.id ?? "");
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
            <SearchField className="pzp-studio__search" label="Search the studio" isLabelHidden placeholder="Search" />
            <AvatarStack label="Team" people={TEAM} />
            <Button>New episode</Button>
          </div>
          <div className="pzp-studio__grid">
            <div className="pzp-studio__numbers">
              <StatCard
                label="Average time listened"
                value="27 min"
                change={{ direction: "down", amount: "2 min", comparison: "on last week" }}
              />
              <StatCard
                label="Paying subscribers"
                value="318"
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
