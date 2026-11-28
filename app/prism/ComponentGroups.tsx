"use client";

import type { ReactNode } from "react";

import { DisplayDemo } from "./demos/DisplayDemo";
import { FormsDemo } from "./demos/FormsDemo";
import { MonitoringDemo } from "./demos/MonitoringDemo";
import { MotionEntranceDemo } from "./demos/MotionEntranceDemo";
import { MotionLightDemo } from "./demos/MotionLightDemo";
import { MotionScrollDemo } from "./demos/MotionScrollDemo";
import { NavigationDemo } from "./demos/NavigationDemo";
import { OverlaysDemo } from "./demos/OverlaysDemo";
import { SectionsDemo } from "./demos/SectionsDemo";
import { WidgetsDemo } from "./demos/WidgetsDemo";

const GROUPS: ReadonlyArray<{ id: string; title: string; demo: ReactNode }> = [
  { id: "navigation", title: "Navigation", demo: <NavigationDemo /> },
  { id: "forms", title: "Forms", demo: <FormsDemo /> },
  { id: "overlays", title: "Overlays and feedback", demo: <OverlaysDemo /> },
  { id: "display", title: "Data display", demo: <DisplayDemo /> },
  { id: "widgets", title: "Dashboard widgets", demo: <WidgetsDemo /> },
  { id: "monitoring", title: "System monitoring", demo: <MonitoringDemo /> },
  { id: "sections", title: "Website sections", demo: <SectionsDemo /> },
  { id: "motion-entrance", title: "Motion: entrances and text", demo: <MotionEntranceDemo /> },
  { id: "motion-light", title: "Motion: light and pointer", demo: <MotionLightDemo /> },
  { id: "motion-scroll", title: "Motion: scroll and sequence", demo: <MotionScrollDemo /> },
];

/** Every component group, each under its own heading, with a jump list on top. */
export function ComponentGroups() {
  return (
    <>
      <nav className="pzp-jump" aria-label="Component groups">
        {GROUPS.map((group) => (
          <a key={group.id} href={`#${group.id}`}>
            {group.title}
          </a>
        ))}
      </nav>
      {GROUPS.map((group) => (
        <section key={group.id} id={group.id} className="pzp-group" aria-labelledby={`${group.id}-title`}>
          <h2 id={`${group.id}-title`} className="pzp-group__title">
            {group.title}
          </h2>
          <div className="pzp-demos">{group.demo}</div>
        </section>
      ))}
    </>
  );
}
