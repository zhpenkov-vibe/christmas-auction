import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { pad } from '../game';
import type { Card } from '../types';
import { Icon, defaultIcon, isPowerIcon } from '../ui';

/** Each batch of cards opens the print dialog once, even if this sheet mounts twice. */
const printed = new WeakSet<Card[]>();

/**
 * Print-only sheet: 4 cards (A6) per A4 page. It is mounted outside the app and hidden on
 * screen by CSS, so the card text only ever appears on paper (and in the print preview).
 */
export function PrintSheet({ cards, onDone }: { cards: Card[]; onDone: () => void }) {
  // Print once per mount, however often the parent re-renders.
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    let cancelled = false;
    const after = () => done.current();
    window.addEventListener('afterprint', after);
    const fontsReady = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
      if (cancelled || printed.has(cards)) return;
      printed.add(cards);
      window.setTimeout(() => window.print(), 50);
    });
    return () => {
      cancelled = true;
      window.removeEventListener('afterprint', after);
    };
  }, [cards]);

  const pages: Card[][] = [];
  for (let i = 0; i < cards.length; i += 4) pages.push(cards.slice(i, i + 4));

  return createPortal(
    <div className="print-root" aria-hidden="true">
      {pages.map((page, pi) => (
        <section key={pi} className="print-page">
          {page.map((c, ci) => {
            const no = pad(pi * 4 + ci + 1);
            const nice = c.kind === 'nice';
            return (
              <div key={c.id} className="print-cell">
                <div className={`pc ${c.kind}`}>
                  <div className="pc-in">
                    <div className="pc-top">
                      <span>Christmas Auction</span>
                      <span>No. {no}</span>
                    </div>
                    <span className={`pc-kind ${c.kind}`}>{nice ? 'NICE' : 'NAUGHTY'}</span>
                    <span className={`pc-icon ${c.kind}`}>
                      <Icon name={isPowerIcon(c.icon) ? c.icon : defaultIcon(c.kind)} size={44} stroke={1.8} />
                    </span>
                    <h2 className="pc-title">{c.title}</h2>
                    <p className="pc-text">{c.text}</p>
                    <div className="pc-foot">Power-up · use it after the gifts are opened</div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      ))}
    </div>,
    document.body,
  );
}
