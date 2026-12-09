import type { CSSProperties, ReactNode } from 'react';
import { RULES } from './config';
import { pad } from './game';
import type { Game, Kind } from './types';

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
} as const;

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

export function PowerCard({ kind, title, text, num, dim, style, className = '' }: { kind: Kind; title: string; text: string; num?: string; dim?: boolean; style?: CSSProperties; className?: string }) {
  return (
    <div className={`pcard ${kind}${dim ? ' dim' : ''} ${className}`} style={style}>
      <span className="pcard-top">
        <span>{num ? `No. ${num}` : 'Power-up'}</span>
        <span className={`pill ${kind === 'nice' ? 'pill-nice' : 'pill-naughty'}`}>{kind === 'nice' ? 'Nice' : 'Naughty'}</span>
      </span>
      <span className="pcard-icon">
        <KindIcon kind={kind} />
      </span>
      <span className="pcard-title">{title}</span>
      <span className="pcard-text">{text}</span>
    </div>
  );
}

/** The striped back of a card. */
export function CardBack({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className="card-back" style={style}>
      <span className="card-back-seal">{children}</span>
    </div>
  );
}

export const STEPS = [
  { key: 'join', label: 'Grab a tag', hint: 'Pick an elf tag and add your name.', icon: 'tag' },
  { key: 'draw', label: 'Nice or Naughty', hint: 'Draw from 10 Nice and 4 Naughty.', icon: 'cards' },
  { key: 'write', label: 'Write it', hint: 'One power-up, anonymous.', icon: 'pencil' },
  { key: 'sealed', label: 'Sealed', hint: 'Printed and sealed, unread.', icon: 'mail' },
] as const;
export type StepKey = (typeof STEPS)[number]['key'];

export function Stepper({ current }: { current: StepKey }) {
  const at = STEPS.findIndex((s) => s.key === current);
  return (
    <ol className="stepper" aria-label="Your progress">
      {STEPS.map((s, i) => {
        const state = i < at || current === 'sealed' ? 'done' : i === at ? 'now' : 'todo';
        return (
          <li key={s.key} className={`step ${state}`} aria-current={state === 'now' ? 'step' : undefined}>
            <span className="step-dot">{state === 'done' ? <Icon name="check" size={16} stroke={3} /> : <Icon name={s.icon} size={16} stroke={2.2} />}</span>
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

/** All 14 tags at a glance: free, joined, sealed. */
export function ElfTags({ game, meElf, named = true }: { game: Game; meElf?: number; named?: boolean }) {
  const sealed = Object.values(game.players).filter((p) => p.sealed).length;
  return (
    <div className="elf-tags">
      <div className="elf-tags-head">
        <span className="live-dot" aria-hidden="true" />
        <span>
          <strong>{sealed}</strong> of {RULES.ELVES} cards sealed
        </span>
      </div>
      <ul className={`elf-tag-list${named ? '' : ' compact'}`}>
        {Array.from({ length: RULES.ELVES }, (_, i) => {
          const elf = i + 1;
          const p = game.players[String(elf)];
          const state = !p ? 'free' : p.sealed ? 'sealed' : 'joined';
          const label = !p ? `Elf ${pad(elf)}: free` : `Elf ${pad(elf)}: ${p.name}, ${p.sealed ? 'sealed' : 'writing'}`;
          return (
            <li key={elf} className={`mini-tag ${state}${meElf === elf ? ' me' : ''}`} title={label} aria-label={label}>
              <span className="mini-num">{pad(elf)}</span>
              {named && p && <span className="mini-name">{p.name}</span>}
              {state === 'sealed' && (
                <span className="mini-check" aria-hidden="true">
                  <Icon name="check" size={11} stroke={3.4} />
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
