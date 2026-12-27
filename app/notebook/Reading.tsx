import { useState, useEffect, type ReactNode, Children } from "react";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  RotateCcw,
  Shuffle,
  FileText,
} from "lucide-react";
import { cite, type Result, type Passage } from "./study";

type View = { r: Result; open: (p: Passage) => void };
export function Reading({ r, open }: View) {
  function inline(nodes: ReactNode) {
    return Children.map(nodes, (n) =>
      typeof n === "string"
        ? n.split(/(\[\d+\])/).map((t, i) => {
            const p = /^\[\d+\]$/.test(t)
              ? r.refs[Number(t.slice(1, -1)) - 1]
              : null;
            return p ? (
              <button
                className="ref"
                key={i}
                title={cite(p)}
                onClick={() => open(p)}
              >
                {t.slice(1, -1)}
              </button>
            ) : (
              t
            );
          })
        : n,
    );
  }
  return (
    <>
      <div className="prose">
        <Markdown
          remarkPlugins={[gfm]}
          skipHtml
          components={{
            p: ({ children }) => <p>{inline(children)}</p>,
            li: ({ children }) => <li>{inline(children)}</li>,
            img: () => null,
            a: ({ children }) => <>{children}</>,
            strong: ({ children }) => <strong>{inline(children)}</strong>,
          }}
        >
          {r.answer}
        </Markdown>
      </div>
      <div className="chips">
        {r.refs.map((p, i) => (
          <button key={i} onClick={() => open(p)} title={cite(p)}>
            <b>{i + 1}</b>
            <span>{cite(p)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function Timer({ end, onEnd }: { end: number; onEnd: () => void }) {
  const [secs, time] = useState(
    Math.max(0, Math.ceil((end - Date.now()) / 1000)),
  );
  useEffect(() => {
    const tick = setInterval(() => {
      const left = Math.ceil((end - Date.now()) / 1000);
      time(Math.max(left, 0));
      if (left <= 0) onEnd();
    }, 500);
    return () => clearInterval(tick);
  }, [end, onEnd]);
  return (
    <strong className="pair">
      <Clock3 size={16} />
      {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
    </strong>
  );
}

export function Exercise({
  r,
  open,
  record,
}: View & { record: (n: number) => void }) {
  const [index, go] = useState(0),
    [answers, pick] = useState<Record<number, number>>({}),
    [done, finish] = useState(false);
  const [deck, setDeck] = useState(r.items),
    [turned, flip] = useState(false),
    [end, timer] = useState(0);
  const [missed, filter] = useState(false);
  const x = deck[index],
    timed = r.tool === "test",
    cards = r.tool === "cards";
  const ref = (n: number) => (
    <button
      className="ref"
      title={cite(r.refs[n - 1])}
      onClick={() => open(r.refs[n - 1])}
    >
      {n}
    </button>
  );
  if (r.answer) return <Reading r={r} open={open} />;
  if (r.tool === "flow" || r.tool === "map")
    return (
      <div className={r.tool === "flow" ? "flow" : "mind"}>
        {r.tool === "map" && <div className="root">{r.title}</div>}
        {deck.map((t, i) => (
          <div key={i} className="node">
            {r.tool === "flow" && i > 0 && <ArrowDown size={22} />}
            <article>
              <b>{t.q}</b>
              <div>
                {t.why} {ref(t.ref)}
              </div>
            </article>
          </div>
        ))}
      </div>
    );
  const right = deck.filter((q, i) => answers[i] === q.correct).length;
  function submit() {
    if (done) return;
    finish(true);
    record(Math.round((100 * right) / deck.length));
  }
  if (timed && !end)
    return (
      <div className="start">
        <Clock3 size={36} />
        <h2>{r.minutes} minute test</h2>
        <p>
          {deck.length} multiple choice questions. Review the answers after
          submitting. Leaving this test ends the attempt.
        </p>
        <button
          className="primary"
          onClick={() => timer(Date.now() + r.minutes * 60000)}
        >
          Start test <ArrowRight size={16} />
        </button>
        {r.attempts.length > 0 && (
          <p>Past scores · {r.attempts.join("%  ·  ")}%</p>
        )}
      </div>
    );
  if (done)
    return (
      <section>
        <div className="row">
          <h2>
            {right} / {deck.length} correct
          </h2>
          <button
            className="secondary"
            onClick={() => {
              go(0);
              pick({});
              timer(0);
              finish(false);
              filter(false);
            }}
          >
            <RotateCcw size={15} />
            Retry
          </button>
        </div>
        <label className="pair">
          <input
            type="checkbox"
            checked={missed}
            onChange={() => filter(!missed)}
          />
          Review mistakes only
        </label>
        {deck.map((q, i) =>
          missed && answers[i] === q.correct ? null : (
            <article className="review" key={i}>
              <b>
                {i + 1}. {q.q}
              </b>
              <p>Your answer · {q.options?.[answers[i]] || "Skipped"}</p>
              <strong>Correct · {q.options?.[q.correct!]}</strong>
              <p>
                {q.why} {ref(q.ref)}
              </p>
            </article>
          ),
        )}
      </section>
    );
  const answered = answers[index] !== undefined;
  function next(i: number) {
    go(i);
    flip(false);
  }
  return (
    <div className="exercise">
      <div className="row">
        <b>
          {cards ? "Card" : "Question"} {index + 1} of {deck.length}
        </b>
        {timed && <Timer end={end} onEnd={submit} />}
        {cards && (
          <button
            className="pair"
            onClick={() => {
              next(0);
              setDeck(
                [...deck.slice(1), deck[0]].sort(() => Math.random() - 0.5),
              );
            }}
          >
            <Shuffle size={15} />
            Shuffle
          </button>
        )}
      </div>
      <progress value={index + 1} max={deck.length} />
      {cards ? (
        <>
          <button className="flash" onClick={() => flip(!turned)}>
            {turned ? x.why : x.q}
            <small>Tap to flip</small>
          </button>
          <div className="pair">Source {ref(x.ref)}</div>
        </>
      ) : (
        <>
          <small>Choose the missing term from the source.</small>
          <h3>{x.q}</h3>
          {x.options?.map((o, i) => (
            <button
              className={
                "option " +
                (answered && !timed && x.correct === i
                  ? "yes"
                  : answers[index] === i
                    ? timed
                      ? "picked"
                      : "no"
                    : "")
              }
              key={i}
              disabled={answered && !timed}
              onClick={() => pick({ ...answers, [index]: i })}
            >
              <b>{String.fromCharCode(65 + i)}</b>
              {o}
            </button>
          ))}
          {!timed && answered && (
            <p className="explain">
              <strong>
                {answers[index] === x.correct ? "Correct. " : "Review this. "}
              </strong>
              {x.why} {ref(x.ref)}
            </p>
          )}
        </>
      )}
      <div className="row">
        <button
          className="secondary"
          onClick={() => next(index - 1)}
          disabled={!index}
        >
          <ArrowLeft size={16} />
          Back
        </button>
        {index < deck.length - 1 ? (
          <button
            className="primary"
            disabled={!cards && !timed && !answered}
            onClick={() => next(index + 1)}
          >
            Next <ArrowRight size={16} />
          </button>
        ) : cards ? (
          <button className="primary" onClick={() => next(0)}>
            Again <RotateCcw size={16} />
          </button>
        ) : (
          <button
            className="primary"
            disabled={!timed && !answered}
            onClick={submit}
          >
            Submit <Check size={16} />
          </button>
        )}
      </div>
      {timed && (
        <p>
          {Object.keys(answers).length} answered ·{" "}
          {deck.length - Object.keys(answers).length} remaining
        </p>
      )}
    </div>
  );
}
export function Evidence({ p }: { p: Passage }) {
  return (
    <>
      <h2 className="pair">
        <FileText size={20} />
        {cite(p)}
      </h2>
      <p className="raw">{p.text}</p>
    </>
  );
}
