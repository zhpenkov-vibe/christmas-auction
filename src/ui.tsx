import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { RULES } from './config';
import type { Kind, When } from './types';

const PATHS = {
  gift: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C10 4 6 4 6 7s6 1 6 1 6 2 6-1-4-3-6 1',
  star: 'M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21l1.5-7L2 9.3l7-.8z',
  coal: 'M5 15l3-7 5-2 5 4 1 6-6 3-6-1z',
  crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5z',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 8.5h.01',
  cards: 'M8 3h11v15H8zM5 6v15h11',
  pencil: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  printer: 'M6 9V3h12v6M6 18H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-2M7 14h10v7H7z',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  eye: 'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
  snowflake: 'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  tree: 'M12 3L6 11h3l-4 6h14l-4-6h3zM12 17v4',
  candy: 'M9 21V9a4 4 0 0 1 8 0v1M9 13l4-2M9 17l4-2',
  stocking: 'M9 3h6v9l3 3a3 3 0 0 1-4.2 4.2L9 14.4V3zM9 7h6',
  swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  zap: 'M13 2L4 14h7l-1 8 9-12h-7z',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3',
  dice: 'M4 4h16v16H4zM8.5 8.5h.01M15.5 15.5h.01M15.5 8.5h.01M8.5 15.5h.01M12 12h.01',
} as const;

/** Icons a writer can put on their power-up card. */
export const POWER_ICONS = ['star', 'gift', 'bell', 'tree', 'snowflake', 'candy', 'stocking', 'zap', 'swap', 'music', 'dice', 'coal'] as const;
export type PowerIcon = (typeof POWER_ICONS)[number];
export const defaultIcon = (kind: Kind): PowerIcon => (kind === 'nice' ? 'star' : 'coal');
export const WHEN_OPTIONS: { value: When; label: string }[] = [
  { value: 'anytime', label: 'Use anytime' },
  { value: 'after', label: 'Use after the auction' },
];
export const whenLabel = (w: unknown) => WHEN_OPTIONS.find((o) => o.value === w)?.label ?? 'Christmas Auction';

export const isPowerIcon = (x: unknown): x is PowerIcon => typeof x === 'string' && (POWER_ICONS as readonly string[]).includes(x);

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, stroke = 2 }: { name: IconName; size?: number; stroke?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function KindIcon({ kind, size = 32 }: { kind: Kind; size?: number }) {
  return <Icon name={kind === 'nice' ? 'star' : 'coal'} size={size} stroke={1.8} />;
}

export function PowerCard({ kind, title, text, num, dim, style, className = '', icon, when }: { kind: Kind; title: string; text: string; num?: string; dim?: boolean; style?: CSSProperties; className?: string; icon?: PowerIcon; when?: When }) {
  return (
    <div className={`pcard ${kind}${dim ? ' dim' : ''} ${className}`} style={style}>
      <span className="pcard-top">
        <span>{num ? `No. ${num}` : 'Power-up'}</span>
        <span className={`pill ${kind === 'nice' ? 'pill-nice' : 'pill-naughty'}`}>{kind === 'nice' ? 'Nice' : 'Naughty'}</span>
      </span>
      <span className="pcard-icon">
        <Icon name={icon ?? defaultIcon(kind)} size={32} stroke={1.8} />
      </span>
      <span className="pcard-title">{title}</span>
      <span className="pcard-text">{text}</span>
      <span className="pcard-foot">{whenLabel(when)}</span>
    </div>
  );
}

/** The striped back of a card. */
export function CardBack({ children, style, className = '' }: { children?: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <div className={`card-back ${className}`} style={style}>
      <span className="card-back-seal">{children}</span>
    </div>
  );
}

export const STEPS = [
  { key: 'join', label: 'Pick your elf', hint: 'Choose a number, add your name.', icon: 'tag' },
  { key: 'draw', label: 'Nice or Naughty', hint: `${RULES.NICE} Nice and ${RULES.NAUGHTY} Naughty in the deck.`, icon: 'cards' },
  { key: 'write', label: 'Write it', hint: 'One power-up, anonymous.', icon: 'pencil' },
  { key: 'sealed', label: 'Sealed', hint: 'Secret until the auction.', icon: 'mail' },
] as const;
export type StepKey = (typeof STEPS)[number]['key'];

export function Stepper({ current, variant }: { current: StepKey; variant: 'hero' | 'rail' }) {
  const at = STEPS.findIndex((s) => s.key === current);
  const done = current === 'sealed';
  return (
    <ol className={`stepper v-${variant} vt-steps`} aria-label="Your progress" style={{ ['--p' as string]: done ? 1 : at / (STEPS.length - 1) }}>
      {STEPS.map((s, i) => {
        const state = i < at || done ? 'done' : i === at ? 'now' : 'todo';
        return (
          <li key={s.key} className={`step ${state}`} aria-current={state === 'now' ? 'step' : undefined}>
            <span className="step-dot">{state === 'done' ? <Icon name="check" size={15} stroke={3} /> : <Icon name={s.icon} size={15} stroke={2.2} />}</span>
            <span className="step-text">
              <span className="step-label">{s.label}</span>
              <span className="step-hint">{s.hint}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** A small clay dialog. Escape or the backdrop cancels; focus starts on the main action. */
export function Modal({ title, children, onClose, actions, labelId = 'modal-title', variant, deco }: { title: string; children?: ReactNode; onClose: () => void; actions: ReactNode; labelId?: string; variant?: 'frost' | 'ginger' | 'present'; deco?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && box.current) {
        const f = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled)')];
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [onClose]);
  return (
    <div className="modal-scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal${variant ? ` modal-${variant}` : ''}`} role="dialog" aria-modal="true" aria-labelledby={labelId} ref={box}>
        {deco}
        <h2 id={labelId} className="h1">{title}</h2>
        {children}
        <div className="modal-actions">{actions}</div>
      </div>
    </div>
  );
}
