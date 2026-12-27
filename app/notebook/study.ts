import { uid, type Source } from "./ingest";
export type Tool = "mcq" | "test" | "cards" | "flow" | "map" | "summary";
export function toolRequest(input: string) {
  const match = input
    .trim()
    .match(
      /^(?:(?:please\s+)?(?:make|prepare|build|create|generate|give|draw)(?:\s+me)?\s+)?(?:(?:a|an|some|\d+)\s+)?(flow\s*charts?|mind\s*maps?|flash\s*cards?|mcqs?|quiz(?: me)?|test(?: series)?|study guide)(?:\s+(?:on|of|for|about|from)\s+(.+))?[.!?]*$/i,
    );
  if (!match) return;
  const label = match[1].toLowerCase();
  const tool: Tool = label.startsWith("flow")
    ? "flow"
    : label.startsWith("mind")
      ? "map"
      : label.startsWith("flash")
        ? "cards"
        : label.startsWith("test")
          ? "test"
          : label.startsWith("study")
            ? "summary"
            : "mcq";
  return {
    tool,
    topic: match[2] || "",
    count: Number(input.match(/\b(3|5|8|10)\b/)?.[1] || 5),
  };
}
export type Passage = {
  name: string;
  page: number;
  text: string;
  unit?: string;
  source?: string;
  score?: number;
};
export type Item = {
  q: string;
  why: string;
  options?: string[];
  correct?: number;
  ref: number;
};
export type Result = {
  id: string;
  title: string;
  refs: Passage[];
  answer: string;
  items: Item[];
  mode: string;
  tool: Tool | "answer";
  minutes: number;
  attempts: number[];
};
export type Book = {
  id: string;
  title: string;
  library: boolean;
  docs: Source[];
  chat: Result[];
  saved: Result[];
};
export const newBook = (title = "My notebook"): Book => ({
  id: uid(),
  title,
  library: true,
  docs: [],
  chat: [],
  saved: [],
});
export const cite = (p: Passage) =>
  p.name + (p.page ? " · " + (p.unit || "Page") + " " + p.page : "");
const api =
  process.env.NEXT_PUBLIC_RETRIEVAL_URL ||
  "https://citewise-lpu-inference.vercel.app";
const gen =
  process.env.NEXT_PUBLIC_GENERATOR_URL ||
  "https://citewise-notebook-llm.vercel.app";
const common = new Set(
  "why how was who are what under explain about tell from me list give example can please should could have does this that these which with they there when would make more only than because most some them other will also using for not and the into then their each you your show main ideas takeaways points source sources these notes key summary overview summarize topic important concepts study help simple terms".split(
    " ",
  ),
);
function terms(s: string) {
  return Array.from(
    new Set(
      (s.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}_-]+/gu) || []).filter(
        (x) => !common.has(x) && x.length > 2,
      ),
    ),
  );
}
function passages(doc: Source) {
  const out: Passage[] = [];
  doc.pages.forEach((p, j) => {
    let start = 0;
    while (start < p.length) {
      let end = Math.min(start + 960, p.length);
      if (end < p.length) {
        const breakAt = Math.max(
          p.lastIndexOf(". ", end),
          p.lastIndexOf("\n", end),
        );
        end = breakAt > start + 450 ? breakAt + 1 : end;
      }
      const text = p.slice(start, end).trim();
      if (text)
        out.push({
          text,
          name: doc.name,
          source: doc.id,
          page: j + 1,
          unit: doc.unit,
        });
      start = end;
    }
  });
  return out;
}
async function post(
  url: string,
  data: unknown,
  ms: number,
  signal: AbortSignal,
) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.any([signal, AbortSignal.timeout(ms)]),
  });
  if (!res.ok) throw Error("The study service is busy. Please try again.");
  return res.json();
}
async function retrieve(b: Book, query: string, signal: AbortSignal) {
  const docs = b.docs.filter((d) => d.active);
  const groups = docs.map(passages);
  const words = terms(query).filter(
    (w) =>
      ![
        "document",
        "documents",
        "files",
        "file",
        "reading",
        "chapter",
        "lecture",
        "pdf",
        "summary",
        "summarise",
        "briefly",
        "pasted",
        "notebook",
        "everything",
        "takeaway",
      ].includes(w),
  );
  if (!words.length && groups.length) {
    const picked: Passage[] = [];
    for (let i = 0; i < 8; i++)
      for (const g of groups) {
        if (i < g.length)
          picked.push(g[Math.floor((i * g.length) / Math.min(8, g.length))]);
      }
    return picked.slice(0, 8);
  }
  if (!groups.length && !b.library) throw Error("Select a source to start.");
  if (!words.length)
    throw Error("Enter a topic to search the study library, or add a source.");
  const pool = groups.flat();
  const hits = pool.map((p) =>
    words.map((w) => p.text.toLowerCase().split(w).length - 1),
  );
  const weight = words.map((_, j) =>
    Math.log(1 + (pool.length + 1) / (1 + hits.filter((h) => h[j]).length)),
  );
  const sorted = pool
    .map((p, i) => ({
      ...p,
      score: hits[i].reduce((s, n, j) => s + (weight[j] * n) / (n + 1), 0),
    }))
    .sort((a, b) => b.score - a.score);
  const candidates = [...sorted.slice(0, 8)];
  for (const g of groups) {
    if (!candidates.some((c) => c.source === g[0].source))
      candidates.push({ ...g[0], score: 0 });
    if (candidates.length >= 12) break;
  }
  let refs: Passage[];
  try {
    const r: {
      ranked: { index: number; score: number }[];
      library: Passage[];
    } = await post(
      api + "/api/notebook/retrieve",
      {
        query: query.slice(0, 700),
        library: b.library,
        candidates: candidates.map((p) => p.text),
      },
      21000,
      signal,
    );
    refs = r.ranked
      .filter((x) => x.score >= 0.29 || candidates[x.index].score > 0)
      .map((x) => ({ ...candidates[x.index], score: x.score + 0.12 }));
    refs.push(...r.library);
    refs.sort((a, b) => (b.score || 0) - (a.score || 0));
  } catch (e) {
    if (signal.aborted || !candidates.length) throw e;
    refs = candidates.filter((p) => p.score > 0);
  }
  return refs.slice(0, 6);
}

function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// Practice is grounded by construction. Hide a real term and keep the exact sentence for review.
function exercises(refs: Passage[], tool: Result["tool"], count: number) {
  const lines = refs
    .flatMap((p, i) =>
      p.text
        .split(/(?<=[.!?])\s+|\n+/)
        .map((why) => ({ why: why.trim(), ref: i + 1 })),
    )
    .filter((l) => l.why.length >= 16 && l.why.length <= 420);
  const diagram = tool === "flow" || tool === "map";
  const vocab = Array.from(new Set(lines.flatMap((l) => terms(l.why)))).filter(
    (w) => w.length > 3,
  );
  const used = new Set<string>();
  const items: Item[] = [];
  for (const line of diagram ? lines : shuffle(lines)) {
    const choices = terms(line.why)
      .filter(
        (t) => t.length > 3 && !used.has(t) && /^\p{L}[\p{L}-]+$/u.test(t),
      )
      .sort((a, b) => b.length - a.length);
    const key = choices[0];
    if (!key) continue;
    used.add(key);
    if (diagram) {
      items.push({ ...line, q: key[0].toUpperCase() + key.slice(1) });
      continue;
    }
    const q = line.why.replace(new RegExp(key, "gi"), "_____");
    if (tool === "cards")
      items.push({ ...line, q, why: key + " — " + line.why });
    else {
      const wrong = shuffle(
        vocab.filter((t) => !line.why.toLowerCase().includes(t)),
      ).slice(0, 3);
      if (wrong.length < 2) continue;
      const options = shuffle([key, ...wrong]);
      items.push({ ...line, q, options, correct: options.indexOf(key) });
    }
  }
  return items.slice(0, count);
}
export async function create(
  b: Book,
  tool: Result["tool"],
  prompt: string,
  count: number,
  minutes: number,
  signal: AbortSignal,
  progress: (s: string) => void,
  general = false,
): Promise<Result> {
  const active = b.docs.filter((d) => d.active);
  const last = b.chat.at(-1);
  const follow =
    last &&
    last.refs.length > 0 &&
    last.refs.every((p) =>
      p.source ? active.some((d) => d.id === p.source) : b.library,
    ) &&
    /^(why\??$|how so|and |tell me more|give (me )?an example|explain (this|that|it)|what about|simplify|continue)/i.test(
      prompt,
    );
  const query = follow ? last.title + " " + prompt : prompt;
  progress("Finding relevant passages…");
  const refs = general ? [] : await retrieve(b, query, signal);
  const result: Result = {
    id: uid(),
    title:
      prompt ||
      (active.length > 1
        ? b.title + " · " + active.length + " sources"
        : active[0]?.name) ||
      "Revision",
    refs,
    answer: "",
    items: [],
    mode: "Source excerpts",
    tool,
    minutes,
    attempts: [],
  };
  if (general) {
    progress("Answering without sources…");
    const r = await post(
      gen + "/generate",
      { task: "general", prompt, sources: [] },
      80000,
      signal,
    );
    return { ...result, answer: r.answer, mode: "General AI · no sources" };
  }
  if (!refs.length) {
    if (tool !== "answer")
      throw Error(
        "No matching passages. Try a different topic or add more material.",
      );
    result.answer =
      "I couldn’t find support for this in the selected sources. Try adding a reading or using a term from your notes.";
    return result;
  }
  signal.throwIfAborted();
  const prose = tool === "answer" || tool === "summary";
  if (!prose) result.items = exercises(refs, tool, count);
  if (tool !== "test" && tool !== "mcq") {
    progress(prose ? "Writing with citations…" : "Preparing your study set…");
    try {
      const sources = refs.map((r) => r.text.slice(0, prose ? 850 : 630));
      const r: { answer?: string; items?: Item[] } = await post(
        gen + "/generate",
        {
          task: tool,
          prompt: prompt || "Cover the main ideas.",
          sources,
          count,
          history: follow ? last.title.slice(0, 400) : "",
        },
        80000,
        signal,
      );
      if (
        prose &&
        r.answer &&
        r.answer.length > 8 &&
        !/\[\d+\]/g.test(
          r.answer.replace(/\[(\d+)\]/g, (m, n) => (refs[+n - 1] ? "" : m)),
        )
      ) {
        if (!/\[\d+\]/.test(r.answer) && refs.length > 1)
          throw Error("Missing references");
        result.answer = r.answer + (!/\[\d+\]/.test(r.answer) ? " [1]" : "");
        result.mode = "AI answer";
      }
      if (!prose && r.items) {
        const valid = r.items.filter(
          (x, i, arr) =>
            x.q?.trim() &&
            x.why?.trim() &&
            refs[x.ref - 1] &&
            arr.findIndex((y) => y.q === x.q) === i &&
            !/^(short step label|one sentence|concept label|question|short answer)$/i.test(
              x.q,
            ) &&
            terms(x.q + " " + x.why).some((term) =>
              refs[x.ref - 1].text.toLowerCase().includes(term),
            ),
        );
        if (
          valid.length >= 2 ||
          (valid.length === 1 && result.items.length < 2)
        ) {
          result.items = valid.slice(0, count);
          result.mode = "AI study set";
        }
      }
    } catch {
      signal.throwIfAborted();
    }
  }
  if (prose && !result.answer)
    result.answer = refs
      .map(
        (r, i) =>
          "- " +
          r.text.slice(0, 440) +
          (r.text.length > 440 ? "…" : "") +
          " [" +
          (i + 1) +
          "]",
      )
      .join("\n\n");
  if (!prose && !result.items.length)
    throw Error(
      "There isn’t enough readable material yet. Add a longer source or try a different topic.",
    );
  return result;
}
