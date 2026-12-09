import { useState } from "react";
import type { Ctx } from "../App";
import { RULES } from "../config";
import { draw, poolLeft } from "../game";
import { reducedMotion } from "../fx";
import type { Player } from "../types";
import { CardBack, Icon } from "../ui";

function Pips({
  total,
  left,
  kind,
}: {
  total: number;
  left: number;
  kind: "nice" | "naughty";
}) {
  return (
    <span className="pool-row">
      <span className="pips" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`pip ${kind}${i < left ? "" : " gone"}`} />
        ))}
      </span>
      <span className={`pool-label ${kind}`}>
        {left} {kind === "nice" ? "Nice" : "Naughty"}
      </span>
    </span>
  );
}

/** Phase 2: the deck, front and center. */
export function Draw({ ctx, me }: { ctx: Ctx; me: Player }) {
  const left = poolLeft(ctx.game);
  const [shuffling, setShuffling] = useState(false);

  const pick = async () => {
    if (shuffling) return;
    setShuffling(true);
    // A real shuffle before the draw, so it feels like luck.
    await new Promise((r) => setTimeout(r, reducedMotion() ? 0 : 1100));
    const ok = await ctx.act((g) => draw(g, me.elf));
    if (!ok) setShuffling(false);
  };

  return (
    <div className="phase-center draw">
      <section className="draw-board" aria-labelledby="draw-h">
        <div className="phase-head">
          <h2 id="draw-h" className="display">
            Draw your card, {me.name}
          </h2>
          <p className="sub">Tap the deck. Lady Luck decides.</p>
        </div>

        <div className="draw-table">
          <div className="deck-wrap">
            <span className="deck-glow" aria-hidden="true" />
            {Array.from({ length: 8 }, (_, i) => (
              <span
                key={i}
                className="spark"
                aria-hidden="true"
                style={{
                  ["--a" as string]: `${i * 45}deg`,
                  ["--d" as string]: `${i * 0.09}s`,
                }}
              />
            ))}
            <button
              className={`deck${shuffling ? " shuffling" : ""}`}
              onClick={pick}
              aria-label="Draw your card"
              disabled={shuffling}
            >
              <CardBack className="deck-card c1" />
              <CardBack className="deck-card c2" />
              <CardBack className="deck-card c3" />
              <CardBack
                className={`deck-card c4${shuffling ? " vt-card" : ""}`}
              >
                <Icon name="gift" size={34} stroke={1.8} />
                <span>{shuffling ? "Shuffling…" : "Tap to draw"}</span>
              </CardBack>
            </button>
          </div>

          <div
            className="pool"
            aria-label={`${left.nice} Nice and ${left.naughty} Naughty cards left in the deck`}
          >
            <Pips total={RULES.NICE} left={left.nice} kind="nice" />
            <Pips total={RULES.NAUGHTY} left={left.naughty} kind="naughty" />
          </div>
        </div>
      </section>
    </div>
  );
}
