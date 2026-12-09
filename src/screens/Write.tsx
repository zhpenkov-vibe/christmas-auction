import { useCallback, useState } from "react";
import { Bow } from "../fx";
import type { Ctx } from "../App";
import { backend } from "../backend";
import { GAME_ID, RULES } from "../config";
import { seal } from "../game";
import type { Player, When } from "../types";
import {
  CardBack,
  Icon,
  KindIcon,
  Modal,
  POWER_ICONS,
  PowerCard,
  WHEN_OPTIONS,
  defaultIcon,
  type PowerIcon,
} from "../ui";

export interface Draft {
  stage: "reveal" | "form";
  title: string;
  text: string;
  icon?: PowerIcon;
  when?: When;
}

/** The author keeps a copy of their own card on their phone only, so they can look back at it. */
export const myCardKey = (uid: string) => `xa:${GAME_ID}:mycard:${uid}`;

/** Phase 3 (reveal) and phase 4 (write). The same card object travels between them. */
export function Write({
  ctx,
  me,
  draft,
  setDraft,
}: {
  ctx: Ctx;
  me: Player;
  draft: Draft;
  setDraft: (d: Draft) => void;
}) {
  const kind = me.kind!;
  const nice = kind === "nice";
  const [busy, setBusy] = useState(false);
  const { title, text } = draft;
  const icon = draft.icon ?? defaultIcon(kind);
  const when: When = draft.when ?? "anytime";
  // Sealing asks three times, each in its own festive dialog: 1 frosty, 2 gingerbread, 3 a present.
  const [confirming, setConfirming] = useState<0 | 1 | 2 | 3>(0);
  const closeConfirm = useCallback(() => setConfirming(0), []);
  const ready = title.trim().length > 0 && text.trim().length > 0 && !busy;
  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });

  const submit = async () => {
    if (!ready) return;
    if (ctx.game.phase !== "open") {
      ctx.toast("Submissions are closed.", true);
      return;
    }
    setBusy(true);
    try {
      setConfirming(0);
      const card = {
        kind,
        title: title.trim(),
        text: text.trim(),
        icon,
        when,
        createdAt: Date.now(),
      };
      await backend.createCard(card);
      try {
        localStorage.setItem(myCardKey(ctx.uid), JSON.stringify(card));
      } catch {
        /* private mode: the copy is only a nicety */
      }
      const ok = await ctx.act((g) => seal(g, me.elf));
      if (!ok) setBusy(false);
    } catch (e) {
      ctx.toast(`Could not seal it: ${(e as Error).message}`, true);
      setBusy(false);
    }
  };

  if (draft.stage === "reveal") {
    return (
      <div className={`phase-center reveal ${kind}`}>
        <div className="reveal-stage">
          <span className="rays" aria-hidden="true" />
          <span className="halo" aria-hidden="true" />
          <div className="flip vt-card" aria-hidden="true">
            <div className="flip-inner">
              <CardBack className="flip-back" />
              <div className={`kind-face ${kind}`}>
                <span className="kind-face-icon">
                  <KindIcon kind={kind} size={50} />
                </span>
                <span className="kind-face-word">
                  {nice ? "Nice" : "Naughty"}
                </span>
                <span className="kind-face-foot">
                  {nice ? "Bring joy" : "Bring chaos"}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="phase-head">
          <h2 className="display">
            {nice ? "You drew Nice!" : "Ooh, you drew Naughty!"}
          </h2>
          <p className="sub">
            {nice
              ? "Write a power-up that gives the winner an edge."
              : "Write a power-up with a sneaky catch. Lump-of-coal energy, but fun."}
          </p>
        </div>
        <button
          className="btn btn-gold cta"
          onClick={() => set({ stage: "form" })}
        >
          Write my power-up
          <span className="btn-arrow" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="write">
      <div className="write-card">
        <PowerCard
          kind={kind}
          num="??"
          title={title || "Your card name"}
          text={text || "What happens when someone uses it."}
          dim={!title && !text}
          icon={icon}
          when={when}
          className="vt-card big"
        />
      </div>
      <section className="panel write-form" aria-labelledby="write-h">
        <div className="panel-head stacked">
          <span className={`pill ${nice ? "pill-nice" : "pill-naughty"}`}>
            {nice ? "Nice" : "Naughty"} power-up
          </span>
          <h2 id="write-h" className="h1">
            Write your card
          </h2>
        </div>

        <label className="field">
          <span className="field-label">
            Card name
            <span
              className={`count${title.length > RULES.TITLE_MAX - 5 ? " warn" : ""}`}
            >
              {title.length}/{RULES.TITLE_MAX}
            </span>
          </span>
          <input
            className="input"
            value={title}
            maxLength={RULES.TITLE_MAX}
            placeholder={nice ? "e.g. Grinch Grab" : "e.g. Lump of Coal"}
            onChange={(e) => set({ title: e.target.value })}
          />
        </label>
        <label className="field">
          <span className="field-label">
            What happens when it’s used?
            <span
              className={`count${text.length > RULES.TEXT_MAX - 15 ? " warn" : ""}`}
            >
              {text.length}/{RULES.TEXT_MAX}
            </span>
          </span>
          <textarea
            className="input"
            value={text}
            maxLength={RULES.TEXT_MAX}
            rows={3}
            placeholder="Keep it doable in the room: swap, steal, skip a round, open a gift…"
            onChange={(e) => set({ text: e.target.value })}
          />
        </label>

        <div className="field">
          <span className="field-label" id="icon-label">
            Card icon
          </span>
          <div
            className="icon-pick"
            role="radiogroup"
            aria-labelledby="icon-label"
          >
            {POWER_ICONS.map((name) => (
              <button
                key={name}
                role="radio"
                aria-checked={icon === name}
                aria-label={name}
                className={`icon-opt${icon === name ? " on" : ""}`}
                onClick={() => set({ icon: name })}
              >
                <Icon name={name} size={22} stroke={2} />
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field-label" id="when-label">
            When can it be used?
          </span>
          <div className="seg" role="radiogroup" aria-labelledby="when-label">
            {WHEN_OPTIONS.map((o) => (
              <button
                key={o.value}
                role="radio"
                aria-checked={when === o.value}
                className={`seg-opt${when === o.value ? " on" : ""}`}
                onClick={() => set({ when: o.value })}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <button
          className="btn btn-red"
          disabled={!ready}
          onClick={() => setConfirming(1)}
        >
          <Icon name="lock" size={20} />
          {busy ? "Sealing…" : "Seal the envelope"}
        </button>
      </section>
      {confirming === 1 && (
        <Modal
          key="frost"
          variant="frost"
          deco={<SnowCap />}
          title="Seal the envelope?"
          onClose={closeConfirm}
          actions={
            <>
              <button className="btn btn-ghost" onClick={closeConfirm}>
                Keep editing
              </button>
              <button
                className="btn btn-red"
                data-autofocus
                onClick={() => setConfirming(2)}
              >
                <Icon name="lock" size={18} />
                Seal it
              </button>
            </>
          }
        >
          <p className="modal-text">
            Once it’s sealed you can’t change it. Your card joins the pool
            anonymously.
          </p>
        </Modal>
      )}
      {confirming === 2 && (
        <Modal
          key="ginger"
          variant="ginger"
          deco={<Gumdrops />}
          title="Are you sure?"
          onClose={closeConfirm}
          actions={
            <>
              <button className="btn btn-ghost" onClick={closeConfirm}>
                Not yet
              </button>
              <button
                className="btn btn-red"
                data-autofocus
                onClick={() => setConfirming(3)}
              >
                Yes, I’m sure
              </button>
            </>
          }
        >
          <p className="modal-text">
            Gingerbread-house-foundation sure? No take-backs.
          </p>
        </Modal>
      )}
      {confirming === 3 && (
        <Modal
          key="present"
          variant="present"
          deco={<Bow />}
          title="Press OK one more time"
          onClose={closeConfirm}
          actions={
            <>
              <button className="btn btn-ghost" onClick={closeConfirm}>
                Wait
              </button>
              <button
                className="btn btn-gold"
                data-autofocus
                onClick={submit}
                disabled={busy}
              >
                OK
              </button>
            </>
          }
        >
          <p className="modal-text">
            Last one, promise. Then it’s wrapped and gone.
          </p>
        </Modal>
      )}{" "}
    </div>
  );
}

/** A drift of snow with icicles, sitting on top of the first dialog. */
function SnowCap() {
  return (
    <svg
      className="snowcap"
      viewBox="0 0 420 56"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 30 C 20 6 60 4 90 16 C 120 2 170 0 200 14 C 236 -2 290 2 318 16 C 350 4 396 6 420 28 V40 C 404 44 392 40 380 44 C 362 48 350 40 330 44 C 300 50 280 40 252 44 C 222 48 204 40 176 44 C 150 48 128 40 104 44 C 76 48 56 40 34 44 C 20 46 10 42 0 42 Z"
        fill="#fbfeff"
      />
      <path
        d="M0 40 C 10 42 20 46 34 44 C 56 40 76 48 104 44 C 128 40 150 48 176 44 C 204 40 222 48 252 44 C 280 40 300 50 330 44 C 350 40 362 48 380 44 C 392 40 404 44 420 40 V44 C 404 48 392 44 380 48 C 362 52 350 44 330 48 C 300 54 280 44 252 48 C 222 52 204 44 176 48 C 150 52 128 44 104 48 C 76 52 56 44 34 48 C 20 50 10 46 0 44 Z"
        fill="#d4e8f5"
      />
      {[38, 92, 150, 212, 270, 334, 386].map((x, i) => (
        <path
          key={x}
          d={`M${x - 5} 44 L${x + 5} 44 L${x} ${54 - (i % 3) * 3} Z`}
          fill="#e3f3ff"
        />
      ))}
    </svg>
  );
}

/** Three sugar gumdrops for the gingerbread dialog. */
function Gumdrops() {
  return (
    <span className="gumdrops" aria-hidden="true">
      <i style={{ background: "#e0344a" }} />
      <i style={{ background: "#19a35c" }} />
      <i style={{ background: "#f7bd45" }} />
    </span>
  );
}
