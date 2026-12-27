"use client";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { get, set } from "idb-keyval";
import {
  Plus,
  Check,
  ArrowUp,
  ArrowUpRight,
  BookOpenText,
  ChevronDown,
  FileText,
  Trash2,
  PanelLeft,
  PanelRight,
  Copy,
  Bookmark,
  Lightbulb,
  LibraryBig,
  NotebookPen,
  MonitorCheck,
  Paperclip,
  ChevronLeft,
  LoaderCircle,
  Square,
  FileUp,
  X,
  HelpCircle,
  PenLine,
  ClipboardCheck,
  ListChecks,
  Layers,
  Network,
  Workflow,
  ScrollText,
  Sparkles,
  FolderOpen,
  Download,
  MessagesSquare,
  LayoutGrid,
} from "lucide-react";
import { Mark, Book as Artwork } from "./Book";
import { Reading, Evidence, Exercise } from "./Reading";
import { downloadDiagram } from "./diagram";
import { makeSource, readFile, accept, type Source } from "./ingest";
import {
  newBook,
  create,
  cite,
  toolRequest,
  type Book,
  type Result,
  type Passage,
  type Tool,
} from "./study";
import "@fontsource-variable/manrope/index.css";
import "./notebook.css";

const modes = {
  mcq: ["MCQ practice", ListChecks, "Check each answer as you go."],
  test: [
    "Test series",
    ClipboardCheck,
    "Take a timed test and review your mistakes.",
  ],
  flow: ["Flowcharts", Workflow, "Trace a process one step at a time."],
  map: ["Mind map", Network, "Explore the ideas connected to a topic."],
  cards: ["Flashcards", Layers, "Flip cards to practise active recall."],
  summary: [
    "Study guide",
    ScrollText,
    "Collect the most important points in one place.",
  ],
} as const;
type Popup =
  | "add"
  | "books"
  | "help"
  | "clear"
  | "delete"
  | Source
  | Passage
  | null;
const key = "cw-notebook-v1";
function Dialog({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section>
        <button className="icon close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </section>
    </dialog>
  );
}

function Preview({ s }: { s: Source }) {
  const [i, go] = useState(0);
  return (
    <>
      <h2>{s.name}</h2>
      <div className="row">
        <button
          className="secondary"
          disabled={i === 0}
          onClick={() => go(i - 1)}
        >
          Previous
        </button>
        {s.unit} {i + 1} of {s.pages.length}
        <button
          className="secondary"
          disabled={i + 1 === s.pages.length}
          onClick={() => go(i + 1)}
        >
          Next
        </button>
      </div>
      <p className="raw">{s.pages[i] || "Blank page"}</p>
    </>
  );
}
function saveFile(r: Result) {
  if (r.tool === "flow" || r.tool === "map") return downloadDiagram(r);
  const text = [
    r.title,
    r.answer,
    ...r.items.map(
      (x, i) =>
        i +
        1 +
        ". " +
        x.q +
        "\n" +
        (x.options
          ? x.options.join(" / ") + "\nAnswer · " + x.options[x.correct!] + "\n"
          : "") +
        x.why +
        " [" +
        x.ref +
        "]",
    ),
    "Sources",
    ...r.refs.map((p, i) => "[" + (i + 1) + "] " + cite(p) + "\n" + p.text),
  ]
    .filter(Boolean)
    .join("\n\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = "CiteWise-" + r.tool + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function Notebook() {
  const [books, store] = useState<Book[]>([]),
    [ready, loaded] = useState(false),
    [persist, status] = useState("On this device");
  const [popup, modal] = useState<Popup>(null),
    [view, tab] = useState("chat");
  const [mode, setup] = useState<Tool | null>(null),
    [current, show] = useState<string>("");
  const [question, write] = useState(""),
    [topic, focus] = useState(""),
    [count, amount] = useState(5),
    [minutes, limit] = useState(5);
  const [busy, working] = useState(""),
    [error, alert] = useState(""),
    [info, notify] = useState("");
  const [left, hideLeft] = useState(false),
    [right, hideRight] = useState(false),
    [drag, hover] = useState(false);
  const file = useRef<HTMLInputElement>(null),
    abort = useRef<AbortController | null>(null),
    scroller = useRef<HTMLDivElement>(null),
    input = useRef<HTMLTextAreaElement>(null);
  const b = books[0];
  const selected = b?.saved.find((r) => r.id === current);
  useEffect(() => {
    let mounted = true;
    get<Book[]>(key)
      .then((saved) => {
        if (mounted) store(saved?.length ? saved : [newBook()]);
      })
      .catch(() => {
        if (mounted) {
          status("Storage unavailable");
          store([newBook()]);
        }
      })
      .finally(() => {
        if (mounted) loaded(true);
      });
    return () => {
      mounted = false;
      abort.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (ready && books.length)
      set(key, books).catch(() => status("Unsaved · storage full"));
  }, [ready, books]);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = mode || current ? 0 : el.scrollHeight;
  }, [mode, current, b?.id, b?.chat.length, busy]);
  useEffect(() => {
    const t = setTimeout(() => notify(""), 2400);
    return () => clearTimeout(t);
  }, [info]);
  if (!ready || !b)
    return (
      <main className="cw splash">
        <Mark /> Opening notebook…
      </main>
    );
  const active = b.docs.filter((x) => x.active);
  const n = active.length + Number(b.library);
  const patch = (changes: Partial<Book>) =>
    store((all) => all.map((x) => (x.id === b.id ? { ...x, ...changes } : x)));
  function reset() {
    setup(null);
    show("");
    alert("");
    tab("chat");
    modal(null);
  }
  function switchTo(book: Book, remove = false) {
    store([
      book,
      ...books.filter((x) => x.id !== book.id && (!remove || x.id !== b.id)),
    ]);
    write("");
    focus("");
    reset();
  }
  function openTool(tool: Tool) {
    if (busy) return;
    reset();
    setup(tool);
    focus(
      question.trim() || (!active.length ? b.chat.at(-1)?.title || "" : ""),
    );
    amount(5);
  }
  function add(docs: Source[]) {
    if (!docs.length) return;
    patch({ docs: [...b.docs, ...docs], library: false });
    reset();
    notify("Added " + docs.length + " source" + (docs.length > 1 ? "s" : ""));
  }
  async function upload(files: File[]) {
    if (busy || !files.length) return;
    modal(null);
    working("Reading sources…");
    alert("");
    tab("chat");
    const docs: Source[] = [],
      failed: string[] = [];
    for (const f of files) {
      try {
        const doc = await readFile(f, working);
        if (
          [...b.docs, ...docs].some(
            (d) =>
              d.name === doc.name && d.pages.join("") === doc.pages.join(""),
          )
        )
          throw Error("Already in this notebook.");
        docs.push(doc);
      } catch (e) {
        failed.push(
          f.name +
            " · " +
            (e instanceof Error ? e.message : "Could not read file."),
        );
      }
    }
    add(docs);
    working("");
    alert(failed.join(" "));
  }
  async function run(
    prompt: string,
    tool: Result["tool"] = "answer",
    general = false,
  ) {
    if (busy || (!prompt.trim() && tool === "answer")) return;
    const request = tool === "answer" && !general && toolRequest(prompt);
    if (request) {
      openTool(request.tool);
      amount(request.count);
      focus(
        request.topic || (!active.length ? b.chat.at(-1)?.title || "" : ""),
      );
      write("");
      return;
    }
    const controller = new AbortController();
    abort.current = controller;
    alert("");
    tab("chat");
    try {
      const result = await create(
        b,
        tool,
        prompt.trim(),
        count,
        minutes,
        controller.signal,
        working,
        general,
      );
      controller.signal.throwIfAborted();
      if (tool === "answer") {
        patch({ chat: [...b.chat, result] });
        write("");
      } else {
        patch({ saved: [result, ...b.saved] });
        setup(null);
        show(result.id);
      }
    } catch (e) {
      if (!controller.signal.aborted)
        alert(
          e instanceof Error
            ? e.message
            : "Could not generate. Please try again.",
        );
    } finally {
      working("");
      abort.current = null;
    }
  }
  function anySource() {
    if (!n) {
      modal("add");
      return false;
    }
    return true;
  }
  const shortcuts = active.length
    ? ["Summarize my notes", "List the key concepts", "Quiz me"]
    : ["Add my notes", "Explore a topic", "Create a test"];
  const back = () => {
    reset();
    setTimeout(() => input.current?.focus(), 20);
  };
  const logo = (
    <div className="brand">
      <Mark />
      CiteWise
    </div>
  );
  return (
    <main
      className={
        "cw " +
        (left ? "hide-left " : "") +
        (right ? "hide-right " : "") +
        "view-" +
        view
      }
    >
      <header>
        {logo}
        <i />
        <button
          className="pair title"
          onClick={() => modal("books")}
          disabled={!!busy}
        >
          <span>{b.title}</span>
          <ChevronDown size={16} />
        </button>
        <div className="spacer" />
        <span className="pair status">
          <MonitorCheck size={17} />
          {persist}
        </span>
        <button
          aria-label="Help and privacy"
          className="icon"
          onClick={() => modal("help")}
        >
          <HelpCircle size={21} />
        </button>
      </header>
      <input
        type="file"
        accept={accept}
        hidden
        multiple
        ref={file}
        onChange={(e) => {
          upload(Array.from(e.target.files || []));
          e.target.value = "";
        }}
      />
      <div className="panes">
        <aside className="sources">
          <div className="heading">
            <h2>Sources</h2>
            <button
              className="icon collapse"
              aria-label="Hide sources"
              onClick={() => hideLeft(true)}
            >
              <PanelLeft />
            </button>
          </div>
          <div className="scroll">
            <button
              className="primary wide"
              disabled={!!busy}
              onClick={() => modal("add")}
            >
              <Plus size={18} />
              Add sources
            </button>
            <button
              disabled={!!busy}
              className={"drop " + (drag ? "over" : "")}
              onDragOver={(e) => {
                e.preventDefault();
                hover(true);
              }}
              onDragLeave={() => hover(false)}
              onDrop={(e) => {
                e.preventDefault();
                hover(false);
                upload(Array.from(e.dataTransfer.files));
              }}
              onClick={() => file.current?.click()}
            >
              <FileUp size={25} />
              <b>Drop files here</b>
              <small>PDF, Word, slides, images & more</small>
            </button>
            <div className="row label">
              In this notebook <span>{n} selected</span>
            </div>
            <label className="source">
              <em>
                <LibraryBig size={20} />
              </em>
              <span>
                <b>Study library</b>
                <small>Built-in reference material</small>
              </span>
              <input
                disabled={!!busy}
                type="checkbox"
                checked={b.library}
                onChange={() => patch({ library: !b.library })}
              />
            </label>
            {b.docs.map((d) => (
              <div key={d.id} className="source">
                <em>
                  <FileText size={19} />
                </em>
                <button
                  className="name"
                  title={d.name}
                  onClick={() => modal(d)}
                >
                  <b>{d.name}</b>
                  <small>
                    {d.pages.length} {d.unit.toLowerCase()}
                    {d.pages.length > 1 ? "s" : ""}
                  </small>
                </button>
                <button
                  disabled={!!busy}
                  className="icon"
                  aria-label={"Remove " + d.name}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Remove this source and its linked conversations and study sets?",
                      )
                    ) {
                      const keep = (r: Result) =>
                        !r.refs.some((p) => p.source === d.id);
                      patch({
                        docs: b.docs.filter((x) => x.id !== d.id),
                        chat: b.chat.filter(keep),
                        saved: b.saved.filter(keep),
                      });
                      reset();
                    }
                  }}
                >
                  <Trash2 size={15} />
                </button>
                <input
                  disabled={!!busy}
                  aria-label={"Select " + d.name}
                  type="checkbox"
                  checked={d.active}
                  onChange={() =>
                    patch({
                      docs: b.docs.map((x) =>
                        x.id === d.id ? { ...x, active: !x.active } : x,
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
          <button className="foot pair" onClick={() => modal("help")}>
            <MonitorCheck size={16} />
            Files stay on this device
          </button>
        </aside>
        <section className="center">
          <div className="heading">
            {left && (
              <button
                aria-label="Show sources"
                className="icon collapse"
                onClick={() => hideLeft(false)}
              >
                <PanelLeft />
              </button>
            )}
            {mode || selected ? (
              <button disabled={!!busy} className="pair back" onClick={back}>
                <ChevronLeft size={18} />
                Chat
              </button>
            ) : (
              <h2>Chat</h2>
            )}
            {(mode || selected) && (
              <strong>
                {mode
                  ? modes[mode][0]
                  : selected?.tool === "answer"
                    ? "Saved note"
                    : selected && modes[selected.tool][0]}
              </strong>
            )}
            <div className="spacer" />
            {selected && selected.tool !== "test" && (
              <button
                className="icon"
                title="Download"
                aria-label="Download"
                onClick={() => saveFile(selected)}
              >
                <Download />
              </button>
            )}
            {!mode && !selected && !!b.chat.length && (
              <button
                className="icon"
                aria-label="Clear chat"
                disabled={!!busy}
                onClick={() => modal("clear")}
              >
                <Trash2 size={17} />
              </button>
            )}
            {right && (
              <button
                className="icon collapse"
                aria-label="Show studio"
                onClick={() => hideRight(false)}
              >
                <PanelRight />
              </button>
            )}
          </div>
          <div className="scroll conversation" ref={scroller}>
            {mode ? (
              <form
                className={"setup " + mode}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (anySource()) run(topic, mode);
                }}
              >
                {(() => {
                  const [title, Icon, desc] = modes[mode];
                  return (
                    <>
                      <em>
                        <Icon size={26} />
                      </em>
                      <h1>{title}</h1>
                      <p>{desc}</p>
                    </>
                  );
                })()}
                <label>
                  Focus {active.length ? "(optional)" : ""}
                  <input
                    placeholder={
                      active.length
                        ? "Use all selected notes"
                        : "Enter a topic to search"
                    }
                    required={!active.length}
                    maxLength={700}
                    value={topic}
                    onChange={(e) => focus(e.target.value)}
                  />
                </label>
                {mode !== "summary" && (
                  <div className="row">
                    <label>
                      {mode === "flow"
                        ? "Steps"
                        : mode === "map"
                          ? "Branches"
                          : mode === "cards"
                            ? "Cards"
                            : "Questions"}
                      <select
                        value={count}
                        onChange={(e) => amount(Number(e.target.value))}
                      >
                        {[3, 5, 8, 10].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                    {mode === "test" && (
                      <label>
                        Minutes
                        <select
                          value={minutes}
                          onChange={(e) => limit(Number(e.target.value))}
                        >
                          {[1, 5, 10, 15, 30].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>
                )}
                <button className="primary wide" disabled={!!busy}>
                  <Sparkles size={16} />
                  Create {modes[mode][0].toLowerCase()}
                </button>
                <small>
                  Uses {n} selected source{n === 1 ? "" : "s"}. Set size depends
                  on the available material.
                </small>
              </form>
            ) : selected ? (
              <div className="result">
                <small>{selected.mode}</small>
                <h2>{selected.title}</h2>
                <Exercise
                  key={selected.id}
                  r={selected}
                  open={modal}
                  record={(score) =>
                    patch({
                      saved: b.saved.map((r) =>
                        r.id === selected.id
                          ? { ...r, attempts: [...r.attempts, score] }
                          : r,
                      ),
                    })
                  }
                />
              </div>
            ) : !b.chat.length ? (
              <div className="welcome">
                <Artwork />
                <h1>
                  What would you like
                  <br />
                  to <i>learn today?</i>
                </h1>
                <p>
                  {active.length
                    ? "Ask a question about your selected sources. Check the answer against the original text."
                    : "Bring your own notes or explore the study library. Follow citations back to the original passages."}
                </p>
                <div className="suggest">
                  {shortcuts.map((s, i) => {
                    const Icon = [NotebookPen, Lightbulb, ListChecks][i];
                    return (
                      <button
                        key={s}
                        disabled={!!busy}
                        onClick={() =>
                          active.length
                            ? i === 2
                              ? openTool("mcq")
                              : run(s)
                            : i === 0
                              ? modal("add")
                              : i === 1
                                ? (write("Explain "), input.current?.focus())
                                : openTool("test")
                        }
                      >
                        <Icon size={15} />
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              b.chat.map((r) => (
                <div key={r.id} className="turn">
                  <div className="question">{r.title}</div>
                  <div className="pair by">
                    <Mark />
                    CiteWise <small>{r.mode}</small>
                  </div>
                  <Reading r={r} open={modal} />
                  <div className="actions">
                    <button
                      title="Copy"
                      aria-label="Copy"
                      onClick={() =>
                        navigator.clipboard
                          .writeText(r.answer)
                          .then(() => notify("Copied"))
                          .catch(() => alert("Clipboard unavailable"))
                      }
                    >
                      <Copy size={15} />
                    </button>
                    <button
                      disabled={b.saved.some((x) => x.id === r.id) || !!busy}
                      onClick={() => patch({ saved: [r, ...b.saved] })}
                    >
                      <Bookmark size={15} />
                      {b.saved.some((x) => x.id === r.id)
                        ? "Saved"
                        : "Save note"}
                    </button>
                    {!!r.refs.length ? (
                      <button
                        disabled={!!busy}
                        onClick={() => {
                          openTool("mcq");
                          focus(r.title);
                        }}
                      >
                        <ListChecks size={16} />
                        Quiz me
                      </button>
                    ) : r.mode.startsWith("General") ? (
                      <button
                        disabled={!!busy}
                        onClick={() =>
                          add([
                            makeSource(
                              "AI draft · " + r.title.slice(0, 55),
                              [r.answer],
                              "Draft",
                            ),
                          ])
                        }
                      >
                        <Plus size={16} />
                        Use as draft source
                      </button>
                    ) : (
                      <button
                        disabled={!!busy}
                        onClick={() => run(r.title, "answer", true)}
                      >
                        <Sparkles size={16} />
                        Ask AI without sources
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          {busy && (
            <div className="notice" role="status">
              <LoaderCircle className="spin" size={17} />
              {busy}
              {abort.current && (
                <button className="pair" onClick={() => abort.current?.abort()}>
                  <Square size={13} /> Stop
                </button>
              )}
            </div>
          )}
          {error && (
            <div className="notice error" role="alert">
              {error}
              <button aria-label="Dismiss" onClick={() => alert("")}>
                <X size={16} />
              </button>
            </div>
          )}
          {!mode && !selected && (
            <div className="bottom">
              <form
                className="composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (anySource()) run(question);
                }}
              >
                <textarea
                  aria-label="Ask CiteWise"
                  rows={2}
                  placeholder="Ask anything about your sources…"
                  ref={input}
                  maxLength={700}
                  value={question}
                  disabled={!!busy}
                  onChange={(e) => write(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                />
                <div className="row">
                  <button
                    aria-label="Attach file"
                    type="button"
                    disabled={!!busy}
                    className="icon"
                    onClick={() => file.current?.click()}
                  >
                    <Paperclip size={18} />
                  </button>
                  <button
                    type="button"
                    className="pair counter"
                    onClick={() => {
                      hideLeft(false);
                      tab("sources");
                    }}
                  >
                    <BookOpenText size={15} />
                    {n} source{n === 1 ? "" : "s"}
                  </button>
                  <button
                    className="send"
                    aria-label="Send question"
                    disabled={!!busy || !question.trim()}
                  >
                    <ArrowUp size={21} />
                  </button>
                </div>
              </form>
              <small>
                CiteWise can make mistakes. Check the cited passages.
              </small>
            </div>
          )}
        </section>
        <aside className="studio">
          <div className="heading">
            <h2>Study studio</h2>
            <button
              className="icon collapse"
              aria-label="Hide studio"
              onClick={() => hideRight(true)}
            >
              <PanelRight />
            </button>
          </div>
          <div className="scroll">
            <div className="tiles">
              {(Object.keys(modes) as Tool[]).map((tool) => {
                const [title, Icon, desc] = modes[tool];
                return (
                  <button
                    disabled={!!busy}
                    key={tool}
                    className={tool + (mode === tool ? " chosen" : "")}
                    title={desc}
                    onClick={() => openTool(tool)}
                  >
                    <span className="row">
                      <Icon size={23} />
                      <ArrowUpRight size={15} />
                    </span>
                    {title}
                  </button>
                );
              })}
            </div>
            <div className="row label saved">
              Saved work <span>{b.saved.length}</span>
            </div>
            {!b.saved.length && (
              <div className="empty">
                <FolderOpen size={25} />
                <p>Your study sets and saved answers will appear here.</p>
              </div>
            )}
            {b.saved.map((r) => {
              const [label, Icon] =
                r.tool === "answer"
                  ? (["Note", Bookmark] as const)
                  : modes[r.tool];
              return (
                <div key={r.id} className={"source " + r.tool}>
                  <em>
                    <Icon size={18} />
                  </em>
                  <button
                    className="name"
                    disabled={!!busy}
                    onClick={() => {
                      reset();
                      show(r.id);
                    }}
                  >
                    <b>{r.title}</b>
                    <small>
                      {label}
                      {r.attempts.length ? " · " + r.attempts.at(-1) + "%" : ""}
                    </small>
                  </button>
                  <button
                    aria-label={"Delete " + label}
                    className="icon"
                    disabled={!!busy}
                    onClick={() => {
                      patch({ saved: b.saved.filter((x) => x.id !== r.id) });
                      if (current === r.id) reset();
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
      <nav>
        {(
          [
            ["sources", "Sources", LibraryBig],
            ["chat", "Chat", MessagesSquare],
            ["studio", "Studio", LayoutGrid],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            className={view === id ? "on" : ""}
            key={String(id)}
            onClick={() => tab(String(id))}
          >
            <Icon size={19} />
            {String(label)}
          </button>
        ))}
      </nav>
      {info && (
        <div className="toast" role="status">
          <Check size={17} />
          {info}
        </div>
      )}
      {popup && (
        <Dialog close={() => modal(null)}>
          {typeof popup !== "string" ? (
            "pages" in popup ? (
              <Preview s={popup} />
            ) : (
              <Evidence p={popup} />
            )
          ) : popup === "help" ? (
            <>
              <h2>Using CiteWise</h2>
              <p>
                Choose a notebook at the top. Add files or pasted text, then
                select the sources you want to use. Click a numbered citation to
                read the supporting passage.
              </p>
              <h3>Where your data goes</h3>
              <p>
                Files are read in this browser. Extracted text, chats and saved
                sets stay here until you delete them or clear site data. They
                don’t sync across devices. Anyone using this browser profile can
                read them.
              </p>
              <p>
                Your question, matching text excerpts and relevant follow-up
                context go to CiteWise services hosted on Vercel. The services
                do not save them to a database or train model weights on your
                uploads. Avoid sharing sensitive information.
              </p>
              <h3>Study tools</h3>
              <p>
                The library searches indexed study material. CiteWise uses a
                small AI model, so check answers and quizzes. When generation is
                unavailable, you may see source excerpts and fill-in-the-blank
                exercises. Flowcharts made from excerpts follow reading order.
                Test scores are for practice only.
              </p>
            </>
          ) : popup === "add" ? (
            <>
              <h2>Add sources</h2>
              <button className="drop" onClick={() => file.current?.click()}>
                <FileUp />
                <b>Choose files</b>
                <small>
                  PDF, DOCX, PPTX, TXT, MD, CSV, JSON, IPYNB, JPG, PNG or WebP
                </small>
                <small>30 MB each · English OCR for scans</small>
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  const text = String(data.get("body")).trim();
                  if (text)
                    add([
                      makeSource(
                        String(data.get("title")).trim() || "Pasted notes",
                        [text],
                        "Note",
                      ),
                    ]);
                }}
              >
                <label>
                  Note title
                  <input
                    name="title"
                    maxLength={90}
                    placeholder="Pasted notes"
                  />
                </label>
                <label>
                  Paste text
                  <textarea
                    name="body"
                    rows={5}
                    maxLength={250000}
                    required
                    placeholder="Add your lecture notes or reading here…"
                  />
                </label>
                <button className="primary wide">Add note</button>
              </form>
              <p className="fine">
                Original files stay here. Questions and relevant passages are
                sent to CiteWise for answers.
              </p>
            </>
          ) : popup === "books" ? (
            <>
              <h2>Notebooks</h2>
              <form
                className="pair"
                onSubmit={(e) => {
                  e.preventDefault();
                  const title = String(
                    new FormData(e.currentTarget).get("title"),
                  ).trim();
                  if (title) {
                    patch({ title });
                    modal(null);
                  }
                }}
              >
                <input
                  name="title"
                  aria-label="Notebook title"
                  required
                  maxLength={70}
                  defaultValue={b.title}
                />
                <button className="secondary">
                  <PenLine size={15} />
                  Rename
                </button>
              </form>
              {books.map((a) => (
                <button
                  className="bookrow"
                  key={a.id}
                  onClick={() => switchTo(a)}
                >
                  <BookOpenText size={18} />
                  {a.title}
                  {a.id === b.id && <Check size={16} />}
                </button>
              ))}
              <button
                className="primary wide"
                onClick={() =>
                  switchTo(newBook("Notebook " + (books.length + 1)))
                }
              >
                <Plus size={18} />
                New notebook
              </button>
              <button className="danger" onClick={() => modal("delete")}>
                Delete current notebook
              </button>
            </>
          ) : (
            <>
              <h2>
                {popup === "delete"
                  ? "Delete this notebook?"
                  : "Clear the chat?"}
              </h2>
              <p>
                {popup === "delete"
                  ? "This removes all its sources, chats and saved work from this browser."
                  : "Your sources and saved work will stay here."}
              </p>
              <button
                className="danger"
                onClick={() => {
                  if (popup === "delete") switchTo(books[1] || newBook(), true);
                  else {
                    patch({ chat: [] });
                    reset();
                  }
                }}
              >
                Confirm
              </button>
            </>
          )}
        </Dialog>
      )}
    </main>
  );
}
