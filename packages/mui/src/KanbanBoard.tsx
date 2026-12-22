// Copied from packages/react/src/KanbanBoard.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useRef, useState } from "react";

import { cx } from "./cx";

export type KanbanTone = "neutral" | "primary" | "ok" | "warn" | "danger";

export type KanbanCard = {
  id: string;
  title: string;
  tag?: string;
  tone?: KanbanTone;
  assignee?: string;
};

export type KanbanColumn = {
  id: string;
  title: string;
  cards: ReadonlyArray<KanbanCard>;
};

export type KanbanBoardProps = {
  /** Initial columns and cards. */
  columns: ReadonlyArray<KanbanColumn>;
  /** Called whenever a card moves to another column. */
  onMove?: (cardId: string, fromColumnId: string, toColumnId: string) => void;
  /** Accessible name for the board region. */
  label?: string;
  className?: string;
};

/** Multi-column task board with accessible keyboard and button card movement. */
export function KanbanBoard({ columns, onMove, label = "Task board", className }: KanbanBoardProps) {
  const [board, setBoard] = useState<KanbanColumn[]>(() =>
    columns.map((col) => ({ ...col, cards: [...col.cards] })),
  );
  const [announcement, setAnnouncement] = useState("");
  const boardRef = useRef<HTMLElement>(null);
  const movedRef = useRef<{ cardId: string; delta: -1 | 1 } | null>(null);

  // A moved card is drawn again in its new column, which drops keyboard focus. Put it back on the
  // same arrow, or on the other one when the card has reached the last column that way.
  useEffect(() => {
    const moved = movedRef.current;
    if (!moved) return;
    movedRef.current = null;
    const cards = boardRef.current?.querySelectorAll<HTMLElement>(".pz-kanban__card") ?? [];
    const card = [...cards].find((item) => item.dataset.id === moved.cardId);
    const [left, right] = card?.querySelectorAll<HTMLButtonElement>(".pz-kanban__move") ?? [];
    const [same, other] = moved.delta < 0 ? [left, right] : [right, left];
    (same?.disabled ? other : same)?.focus();
  }, [board]);

  const moveCard = (cardId: string, fromIndex: number, delta: -1 | 1) => {
    const toIndex = fromIndex + delta;
    if (toIndex < 0 || toIndex >= board.length) return;
    const fromCol = board[fromIndex]!;
    const toCol = board[toIndex]!;
    const card = fromCol.cards.find((item) => item.id === cardId);
    if (!card) return;

    movedRef.current = { cardId, delta };
    setBoard((prev) =>
      prev.map((col, idx) => {
        if (idx === fromIndex) return { ...col, cards: col.cards.filter((item) => item.id !== cardId) };
        if (idx === toIndex) return { ...col, cards: [card, ...col.cards] };
        return col;
      }),
    );
    setAnnouncement(`Moved ${card.title} to ${toCol.title}`);
    onMove?.(cardId, fromCol.id, toCol.id);
  };

  return (
    <section ref={boardRef} className={cx("pz-kanban", className)} aria-label={label}>
      <p className="pz-sr" aria-live="polite">
        {announcement}
      </p>
      <div className="pz-kanban__cols">
        {board.map((col, colIndex) => (
          <div
            key={col.id}
            className="pz-kanban__col"
            role="group"
            aria-label={`${col.title}, ${col.cards.length} ${col.cards.length === 1 ? "card" : "cards"}`}
          >
            <header className="pz-kanban__head">
              <h4 className="pz-kanban__title">{col.title}</h4>
              <span className="pz-kanban__count">{col.cards.length}</span>
            </header>
            <ul className="pz-kanban__list">
              {col.cards.length === 0 ? (
                <li className="pz-kanban__empty">No cards</li>
              ) : (
                col.cards.map((card) => (
                  <li key={card.id} className="pz-kanban__card" data-id={card.id}>
                    <div className="pz-kanban__card-top">
                      {card.tag ? (
                        <span className="pz-kanban__tag" data-tone={card.tone ?? "neutral"}>
                          {card.tag}
                        </span>
                      ) : null}
                      {card.assignee ? <span className="pz-kanban__assignee">{card.assignee}</span> : null}
                    </div>
                    <p className="pz-kanban__card-title">{card.title}</p>
                    <div className="pz-kanban__actions">
                      <button
                        type="button"
                        className="pz-kanban__move"
                        disabled={colIndex === 0}
                        aria-label={`Move ${card.title} left`}
                        onClick={() => moveCard(card.id, colIndex, -1)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className="pz-kanban__move"
                        disabled={colIndex === board.length - 1}
                        aria-label={`Move ${card.title} right`}
                        onClick={() => moveCard(card.id, colIndex, 1)}
                      >
                        →
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
