import { useEffect, useState, type ReactNode } from 'react';
import type { Kind } from './types';

const PATHS = {
  gift: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C10 4 6 4 6 7s6 1 6 1 6 2 6-1-4-3-6 1',
  star: 'M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21l1.5-7L2 9.3l7-.8z',
  coal: 'M5 15l3-7 5-2 5 4 1 6-6 3-6-1z',
  home: 'M3 11l9-7 9 7v9H3zM9 20v-6h6v6',
  gavel: 'M14 4l6 6M10 8l6 6M12 6l-6 6 4 4 6-6M8 14l-5 5',
  cards: 'M8 3h11v15H8zM5 6v15h11',
  crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5z',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  pencil: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
} as const;

export type IconName = keyof typeof PATHS | 'coin';

export function Icon({ name, size = 22, stroke = 2, color = 'currentColor' }: { name: IconName; size?: number; stroke?: number; color?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {name === 'coin' ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
        </>
      ) : (
        <path d={PATHS[name]} />
      )}
    </svg>
  );
}

export function KindIcon({ kind, size = 32 }: { kind: Kind; size?: number }) {
  return <Icon name={kind === 'nice' ? 'star' : 'coal'} size={size} stroke={1.8} />;
}

export function Stripe() {
  return <div className="stripe" aria-hidden="true" />;
}

export function GiftBox({ n, mini = false, bob = false }: { n?: number; mini?: boolean; bob?: boolean }) {
  return (
    <div className={`gift${mini ? ' mini' : ''}${bob ? ' bob' : ''}`} aria-hidden="true">
      <div className="box" />
      <div className="lid" />
      <div className="rib" />
      {!mini && (
        <>
          <div className="bow l" />
          <div className="bow r" />
        </>
      )}
      {!mini && n !== undefined && <div className="label">#{n}</div>}
    </div>
  );
}

export function Envelope({ n, onClick, label }: { n?: number; onClick?: () => void; label?: string }) {
  const inner = (
    <span>
      <span className="wax">?</span>
      {label && <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 13 }}>{label}</span>}
      {n !== undefined && <span className="no">#{n}</span>}
    </span>
  );
  if (onClick)
    return (
      <button type="button" className="envelope" onClick={onClick} aria-label="Break the seal" style={{ animation: 'wiggle 1.8s ease-in-out infinite' }}>
        {inner}
      </button>
    );
  return (
    <div className="envelope bob" aria-hidden="true">
      {inner}
    </div>
  );
}

export function PowerCard({
  kind,
  title,
  text,
  num,
  foot,
  onClick,
  dim,
  style,
}: {
  kind: Kind;
  title: string;
  text: string;
  num?: string;
  foot?: ReactNode;
  onClick?: () => void;
  dim?: boolean;
  style?: React.CSSProperties;
}) {
  const body = (
    <>
      <span className="top">
        <span>{num ? `No. ${num}` : ''}</span>
        <span className={`pill ${kind === 'nice' ? 'pill-nice' : 'pill-naughty'}`} style={{ padding: '3px 8px', fontSize: 10 }}>
          {kind === 'nice' ? 'NICE' : 'NAUGHTY'}
        </span>
      </span>
      <span className="ic">
        <KindIcon kind={kind} />
      </span>
      <span className="t">{title}</span>
      <span className="d">{text}</span>
      {foot && <span className="foot">{foot}</span>}
    </>
  );
  const cls = `pcard ${kind}${dim ? ' dim' : ''}`;
  if (onClick)
    return (
      <button type="button" className={cls} onClick={onClick} aria-label={`Use ${title}`} style={style}>
        {body}
      </button>
    );
  return (
    <div className={cls} style={style}>
      {body}
    </div>
  );
}

export function Confetti() {
  const colors = ['#D7263D', '#F4B740', '#FFF6E5', '#8FD9B0'];
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            width: 6 + (i % 3) * 3,
            height: 10 + (i % 4) * 3,
            background: colors[i % 4],
            animationDuration: `${4 + (i % 5)}s`,
            animationDelay: `${-((i * 0.7) % 5)}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Re-render every `ms` so countdowns move. */
export function useNow(ms = 250) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
