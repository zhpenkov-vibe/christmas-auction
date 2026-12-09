import { useCallback, useEffect, useState } from "react";
import type { Ctx } from "../App";
import { backend } from "../backend";
import { RULES } from "../config";
import { kick, pad, playerList, printOrder, setPhase } from "../game";
import type { Card } from "../types";
import { Icon } from "../ui";
import { PrintSheet } from "./PrintSheet";

/** The organiser's desk: progress, submissions switch, and the blind print. */
export function Admin({ ctx }: { ctx: Ctx }) {
  const { game, act, toast } = ctx;
  const players = playerList(game);
  const sealed = players.filter((p) => p.sealed);
  const nice = players.filter((p) => p.kind === "nice").length;
  const naughty = players.filter((p) => p.kind === "naughty").length;
  const open = game.phase === "open";
  const [cardCount, setCardCount] = useState<number | null>(null);
  const [printing, setPrinting] = useState<Card[] | null>(null);
  const [busy, setBusy] = useState(false);

  // Only the number of cards is ever kept on screen, never their text.
  const refresh = useCallback(async () => {
    try {
      setCardCount((await backend.listCards()).length);
    } catch (e) {
      toast(`Could not count the cards: ${(e as Error).message}`, true);
    }
  }, [toast]);
  useEffect(() => {
    void refresh();
  }, [refresh, sealed.length]);

  const print = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const cards = printOrder(await backend.listCards());
      if (!cards.length) {
        toast("No cards yet.", true);
        return;
      }
      const missing = players.filter((p) => !p.sealed);
      if (
        missing.length &&
        !window.confirm(
          `${missing.length} elf(s) haven’t sealed a card yet (${missing.map((p) => p.name).join(", ")}). Print the ${cards.length} you have?`,
        )
      )
        return;
      setPrinting(cards);
    } catch (e) {
      toast(`Could not load the cards: ${(e as Error).message}`, true);
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (
      !window.confirm("Reset EVERYTHING? All elves and all cards are deleted.")
    )
      return;
    if (window.prompt("Type RESET to confirm") !== "RESET") return;
    await backend.resetAll();
    toast("Everything was reset.");
  };

  const toGo = RULES.ELVES - sealed.length;
  const pct = Math.round((sealed.length / RULES.ELVES) * 100);

  return (
    <div className="desk">
      <div className="phase-head left">
        <span className="kicker">Organiser</span>
        <h2 className="display">The desk</h2>
        <p className="sub">
          {toGo <= 0
            ? "Every card is in. Time to print!"
            : `${toGo} card${toGo === 1 ? "" : "s"} still to come.`}
        </p>
      </div>

      <div className="desk-grid">
        <section className="panel desk-progress">
          <div
            className="ring"
            style={{ ["--pct" as string]: pct }}
            aria-label={`${sealed.length} of ${RULES.ELVES} sealed`}
          >
            <span>
              <strong>{sealed.length}</strong>/{RULES.ELVES}
            </span>
          </div>
          <dl className="desk-stats">
            <div>
              <dt>Joined</dt>
              <dd>
                {players.length}/{RULES.ELVES}
              </dd>
            </div>
            <div>
              <dt>Nice drawn</dt>
              <dd>
                {nice}/{RULES.NICE}
              </dd>
            </div>
            <div>
              <dt>Naughty drawn</dt>
              <dd>
                {naughty}/{RULES.NAUGHTY}
              </dd>
            </div>
          </dl>
        </section>

        <section className="print-box">
          <div className="print-box-head">
            <span className="print-box-icon">
              <Icon name="printer" size={24} />
            </span>
            <div>
              <h3 className="h2">Print the cards</h3>
              <p className="muted">
                {cardCount === null
                  ? "Counting…"
                  : `${cardCount} card${cardCount === 1 ? "" : "s"} in the pool, 4 per A4 page.`}
              </p>
            </div>
          </div>
          <ul className="tips">
            <li>
              The text never shows here. It goes straight to the printer,
              shuffled and numbered.
            </li>
            <li>
              The print preview does show it, small: look away or let someone
              else press Print.
            </li>
            <li>
              Turn on “Background graphics”. Cut, fold, seal, and write the
              card’s number on its envelope.
            </li>
          </ul>
          <button
            className="btn btn-red"
            disabled={busy || !cardCount}
            onClick={print}
          >
            <Icon name="printer" size={20} />
            {busy
              ? "Getting the cards…"
              : `Print ${cardCount ?? ""} card${cardCount === 1 ? "" : "s"}`}
          </button>
        </section>
      </div>

      <div className="row-setting">
        <div>
          <strong>Submissions {open ? "open" : "closed"}</strong>
          <p className="fine left">
            Close them before printing so no late card sneaks in.
          </p>
        </div>
        <button
          className="switch"
          role="switch"
          aria-checked={open}
          aria-label="Submissions open"
          onClick={() => act((g) => setPhase(g, open ? "closed" : "open"))}
        >
          <span />
        </button>
      </div>

      <div className="desk-drawers">
        <details className="drawer">
          <summary>
            Elves <span className="muted">({players.length})</span>
          </summary>
          <ul className="elf-list">
            {players.map((p) => (
              <li key={p.elf}>
                <span className="elf-list-num">{pad(p.elf)}</span>
                <span className="elf-list-name">{p.name}</span>
                <span className={`elf-list-state${p.sealed ? " sealed" : ""}`}>
                  {p.sealed ? "sealed" : p.kind ? "writing" : "drawing"}
                </span>
                {p.elf !== RULES.ADMIN_ELF && !p.sealed && (
                  <button
                    className="link"
                    aria-label={`Remove ${p.name}`}
                    onClick={() =>
                      window.confirm(
                        `Remove ${p.name} from Elf ${pad(p.elf)}? Their tag becomes free again.`,
                      ) && act((g) => kick(g, p.elf))
                    }
                  >
                    remove
                  </button>
                )}
              </li>
            ))}
            {!players.length && <li className="muted">Nobody yet.</li>}
          </ul>
        </details>

        <details className="drawer danger">
          <summary>Danger zone</summary>
          <p className="fine left">
            Wipes every elf and card, for a rehearsal or a fresh start.
          </p>
          <button className="btn btn-ghost danger-btn" onClick={reset}>
            Reset everything
          </button>
        </details>
      </div>

      {printing && (
        <PrintSheet cards={printing} onDone={() => setPrinting(null)} />
      )}
    </div>
  );
}
