"use client";

import { useId, useState, type ReactNode } from "react";

type Item = { question: string; answer: ReactNode };

export function FaqAccordion({ items, numbered = false }: { items: Item[]; numbered?: boolean }) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(0);
  const split = Math.ceil(items.length / 2);

  // Independent stacks prevent an open answer from leaving a gap in the other column.
  return (
    <div className="faq-list">
      {[0, split].map(start => start < items.length && (
        <div className="faq-column" key={start}>
          {items.slice(start, start + split).map(({ question, answer }, offset) => {
            const index = start + offset;
            const expanded = open === index;
            const panel = `${id}-answer-${index}`;
            return (
              <div className="faq-item" key={panel} data-open={expanded}>
                <button type="button" className="faq-toggle" aria-expanded={expanded}
                  aria-controls={panel} onClick={() => setOpen(expanded ? null : index)}>
                  {numbered && <span className="faq-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>}
                  <span>{question}</span>
                  <span className="faq-indicator" aria-hidden="true" />
                </button>
                <div id={panel} className="faq-answer" aria-hidden={!expanded} inert={!expanded}>
                  <div><div className="faq-copy">{answer}</div></div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
