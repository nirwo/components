"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import MuiAccordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";

import { pz } from "./theme";

export type AccordionItem = { id: string; title: string; content: ReactNode; isDefaultOpen?: boolean };

export type AccordionProps = {
  items: ReadonlyArray<AccordionItem>;
  /** Opening one section closes the others. */
  isSingleOpen?: boolean;
  className?: string;
  sx?: SxProps<Theme>;
};

function Chevron() {
  return (
    <Box
      component="span"
      aria-hidden
      sx={{ inlineSize: 10, blockSize: 10, borderRight: `2px solid ${pz.ink}`, borderBottom: `2px solid ${pz.ink}`, rotate: "45deg", mt: "-4px", mx: 1 }}
    />
  );
}

/** Stacked sections that expand in place, on MUI Accordion. */
export function Accordion({ items, isSingleOpen = false, className, sx }: AccordionProps) {
  const [open, setOpen] = useState<ReadonlyArray<string>>(() => {
    const initial = items.filter((item) => item.isDefaultOpen).map((item) => item.id);
    return isSingleOpen ? initial.slice(0, 1) : initial;
  });

  const toggle = (id: string, isExpanded: boolean) => {
    setOpen((current) => {
      if (!isExpanded) return current.filter((openId) => openId !== id);
      return isSingleOpen ? [id] : [...current, id];
    });
  };

  return (
    <Box className={className} sx={[{ borderTop: `1px solid ${pz.line}` }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {items.map((item) => (
        <MuiAccordion key={item.id} expanded={open.includes(item.id)} onChange={(_event, isExpanded) => toggle(item.id, isExpanded)}>
          <AccordionSummary expandIcon={<Chevron />} sx={{ font: `600 16px/1.35 ${pz.fontBody}` }}>
            <span dir="auto">{item.title}</span>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0.5, pt: 0, pb: 2.5, color: pz.inkSoft, lineHeight: 1.6 }}>{item.content}</AccordionDetails>
        </MuiAccordion>
      ))}
    </Box>
  );
}
