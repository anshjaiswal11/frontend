"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight, ArrowUpRight, BookMarked, BookOpen, Check, ChevronDown, CircleHelp,
  FileText, GraduationCap, Layers3, ListChecks, RefreshCw, Search, Sparkles, X
} from "lucide-react";
import { checks } from "./quiz";
import s from "../exam-trends/trends.module.css";
import t from "./tutor.module.css";

type Card = { topic: string; lesson: string; question: string; answer: string; source: string };
type Course = { course: string; title: string; topics: Card[] };
type Library = { courses: Course[]; search: boolean; globalSearch?: boolean; reflection?: boolean };
type Progress = Record<string, { due: number; streak: number }>;
const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "") + "/api/exams";
const key = "citewise.reviews.v1";
const intervals = [1, 3, 7, 14];
const id = (code: string, i: number) => code + "-" + i;

function Quiz({code, index, onGrade, next, study}: {
  code: string; index: number; onGrade: (right: boolean) => void; next: () => void; study: () => void;
}) {
  const [answer, setAnswer] = useState<number>();
  const [q, ...choices] = checks[code][index];
  const offset = (Number(code.slice(-2)) + index + code.charCodeAt(1)) % 3;
  const order = [0,1,2].map(i => (i + offset) % 3);
  return <div className={t.quiz}>
    <div className={s.kicker}><ListChecks size={16}/>Quick check</div>
    <h3>{q}</h3>
    {order.map((i, pos) => <button key={i} disabled={answer !== undefined} className={
      answer === undefined ? "" : i === 0 ? t.correct : answer === i ? t.wrong : ""
    } onClick={() => {setAnswer(i); onGrade(i === 0);}}>
      <span>{"ABC"[pos]}</span>{choices[i]}
      {answer !== undefined && (i === 0 ? <Check size={17}/> : i === answer ? <X size={17}/> : null)}
    </button>)}
    {answer !== undefined && <div role="status" className={t.feedback}>
      {answer === 0 ? "Correct. This topic is scheduled for review." : "The highlighted answer is correct. This topic is in your review queue."}
      <div className={s.controls}>
        <button onClick={study}><BookOpen size={15}/>Review explanation</button>
        <button className={s.mark} onClick={next}>Next check <ArrowRight size={16}/></button>
      </div>
    </div>}
  </div>;
}

function Explain({code, index, topic, study}: {code: string; index: number; topic: string; study: () => void}) {
  const [draft, write] = useState("");
  const [error, warn] = useState("");
  const [waiting, wait] = useState(false);
  const [result, show] = useState<{ideas: {text:string; similar:boolean}[]; practice:string}>();
  async function compare(e: React.FormEvent) {
    e.preventDefault();
    if (waiting) return;
    wait(true);
    warn("");
    try {
      const response = await fetch(api + "/reflect", {
        method: "POST", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({course:code, index, explanation:draft.trim()}),
      });
      if (!response.ok) {
        warn(response.status === 422 ? "Write at least one sentence with three distinct words." : "Comparison is unavailable. Please try again.");
        return;
      }
      show(await response.json());
    } catch { warn("Check your connection and try again."); }
    finally { wait(false); }
  }
  return <form className={t.reflection} onSubmit={compare}>
    <label htmlFor="explanation">How would you explain {topic.toLowerCase()} to a classmate?</label>
    <textarea id="explanation" minLength={15} maxLength={600} rows={4} value={draft} disabled={waiting}
      placeholder="Write the main idea and give an example…"
      onChange={e=>{write(e.target.value);show(undefined);warn("");}}/>
    <div className={s.controls}>
      <button className={s.mark} disabled={waiting || draft.trim().length < 15}><Sparkles size={16}/>{waiting ? "Comparing…" : "Compare ideas"}</button>
      <span>{draft.length} / 600</span>
    </div>
    {error && <p role="alert">{error}</p>}
    {result ? <div role="status">
      <p>Similar wording can still be incorrect. Check the meaning against these lesson points.</p>
      {result.ideas.map(idea=><div className={t.idea} key={idea.text}>
        <strong>{idea.similar ? "Similar idea" : "Worth revisiting"}</strong>{idea.text}
      </div>)}
      <p>{result.practice}</p>
      <button type="button" onClick={study}>See worked example <ArrowRight size={15}/></button>
    </div> : <p>Sent to the study API for comparison. Leave out personal information.</p>}
  </form>;
}

export default function LpuPage() {
  const [library, setLibrary] = useState<Library>();
  const [code, setCode] = useState("CSE408");
  const [index, setIndex] = useState(0);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("all");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const [explain, setExplain] = useState(false);
  const [round, setRound] = useState(0);
  const [progress, update] = useState<Progress>({});
  const [now, setNow] = useState(0);
  const [done, mark] = useState<string[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch(api + "/lessons", { signal: controller.signal }).then(res => {
      if (!res.ok) throw new Error();
      return res.json() as Promise<Library>;
    }).then(lib => {
      if (!lib.courses.length) throw new Error();
      const urlCode = new URLSearchParams(location.search).get("course");
      if (lib.courses.some(c => c.course === urlCode)) setCode(urlCode!);
      if (!lib.globalSearch) setScope("course");
      setLibrary(lib);
      setNow(Date.now());
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "{}");
        if (saved && typeof saved === "object") update(saved);
        mark(lib.courses.flatMap(c => {
          const values = JSON.parse(localStorage.getItem("citewise.lpu.v1."+c.course) || "[]");
          return c.topics.flatMap((_, i) => Array.isArray(values) && values.includes(i) ? [id(c.course,i)] : []);
        }));
      } catch { /* Storage can be unavailable in private browsing. */ }
    }).catch(() => { if (!controller.signal.aborted) setError(true); });
    const clock = setInterval(() => setNow(Date.now()), 60000);
    return () => {controller.abort(); clearInterval(clock);};
  }, []);
  const courses = library?.courses ?? [];
  const course = courses.find(c => c.course === code);
  const card = course?.topics[index];
  const active = id(code,index);
  const revised = done.includes(active);
  const due = courses.flatMap(c => c.topics.flatMap((_,i) => {
    const item = progress[id(c.course,i)];
    return item?.due <= now ? [{course:c.course, i, due:item.due}] : [];
  })).sort((a,b) => a.due-b.due);
  function select(subject: string, i: number, check = false) {
    setCode(subject);
    setIndex(i);
    setMessage("");
    setOpen(false);
    setQuiz(check);
    setExplain(false);
    setRound(r => r+1);
  }
  function toggleDone() {
    const next = revised ? done.filter(k => k !== active) : [...done,active];
    mark(next);
    try {
      localStorage.setItem("citewise.lpu.v1."+code, JSON.stringify(course?.topics.flatMap((_,i) => next.includes(id(code,i)) ? [i] : [])));
    } catch { /* Keep progress in memory. */ }
  }
  function grade(right: boolean) {
    const time = Date.now();
    const streak = right ? Math.min((progress[active]?.streak || 0) + 1, intervals.length) : 0;
    const next = {...progress,[active]:{streak,due:time+(right ? intervals[streak-1]*86400000 : 0)}};
    setNow(time);
    update(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* In-memory review still works. */ }
  }
  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (busy || query.trim().length < 2) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(api + "/match", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course: scope === "all" ? null : code, query: query.trim() }),
      });
      if (!res.ok) throw new Error();
      const hit = await res.json();
      const match = courses.find(c => c.course === (hit.course || code));
      if (Number.isInteger(hit.index) && match?.topics[hit.index]) {
        select(match.course, hit.index);
        setMessage("Suggested lesson · " + match.course + " · " + match.topics[hit.index].topic);
      } else setMessage("No close match. Try a course term or select a lesson below.");
    } catch { setMessage("Search is unavailable. You can still study and take a quiz below."); }
    finally { setBusy(false); }
  }
  const next = (index+1) % (course?.topics.length || 3);
  return <div className={s.page + " " + t.page}>
    <header><div className={s.wrap}>
      <Link className={s.brand} href="/"><Layers3 size={26}/>CiteWise</Link>
      <Link href="/exam-trends">Exam trends <ArrowUpRight size={16}/></Link>
    </div></header>
    <main className={s.wrap}>
      <div className={t.heading}>
        <div><div className={s.kicker}><GraduationCap size={18}/>Lovely Professional University</div>
          <h1>What are you studying?</h1>
          <p>Find a lesson, solve a problem and check what you remember.</p>
        </div>
        <button className={t.review} disabled={busy || !due.length} onClick={() => select(due[0].course,due[0].i,true)}>
          <RefreshCw size={17}/>{due.length ? "Review due · "+due.length : "No reviews due"}
        </button>
      </div>
      {error ? <p role="alert">Lessons are unavailable. <button onClick={() => location.reload()}>Try again</button></p> :
        library && course && card ? <>
          {library.search && <form onSubmit={ask} className={t.ask}>
            <Search size={20}/>
            <input aria-label="Study question" disabled={busy} value={query} minLength={2} maxLength={280} onChange={e => setQuery(e.target.value)}
              placeholder="Try “How does a Django session work?”" />
            {library.globalSearch && <select aria-label="Search scope" disabled={busy} value={scope} onChange={e=>setScope(e.target.value)}>
              <option value="all">All {courses.length} courses</option><option value="course">{code} only</option>
            </select>}
            <button disabled={busy || query.trim().length < 2}><Sparkles size={16}/>{busy ? "Finding…" : "Find lesson"}</button>
          </form>}
          <div className={t.note} role="status">{message || "Select a course to browse its lessons and practice questions."}</div>
          <div className={s.workspace}>
            <div className={t.side}>
              <label className={t.course}><BookMarked size={17}/>Course
                <select value={course.course} aria-label="Course" disabled={busy} onChange={e => select(e.target.value,0)}>
                  {courses.map(c => <option key={c.course} value={c.course}>{c.course} · {c.title}</option>)}
                </select><ChevronDown size={17}/>
              </label>
              <section className={s.list}>
                <div className={s.sectionTitle}><h2>Lessons</h2><span>{course.topics.filter((_,i)=>done.includes(id(code,i))).length} / {course.topics.length} revised</span></div>
                <div className={s.tabs + " " + t.tabs}>
                  {course.topics.map((topic,i) => <button key={i} disabled={busy} aria-pressed={i === index} onClick={()=>select(code,i)}>
                    <span className={s.number}>{done.includes(id(code,i)) ? <Check size={15}/> : "0"+(i+1)}</span>{topic.topic}
                  </button>)}
                </div>
              </section>
              <div className={t.schedule}><RefreshCw size={16}/><div><strong>Review schedule</strong>
                <p>{progress[active] ? progress[active].due <= now ? "Try this topic again now." : "Next review · " + new Date(progress[active].due).toLocaleDateString("en-GB",{month:"short",day:"numeric"}) : "Take a quick check to schedule this lesson."}</p>
                <p>Correct answers return after 1, 3, 7 and 14 days. Missed topics return immediately.</p>
              </div></div>
            </div>
            <section className={s.focus}>
              <div className={s.sectionTitle}><h2>{card.topic}</h2><span>{code}</span></div>
              <div className={t.mode}>
                <button aria-pressed={!quiz && !explain} onClick={()=>{setQuiz(false);setExplain(false);}}><BookOpen size={16}/>Learn</button>
                <button aria-pressed={quiz} onClick={()=>{setQuiz(true);setExplain(false);}}><ListChecks size={16}/>Quick check</button>
                {library.reflection && <button aria-pressed={explain} onClick={()=>{setQuiz(false);setExplain(true);}}><Sparkles size={16}/>Explain it</button>}
              </div>
              {explain ? <Explain key={active} code={code} index={index} topic={card.topic} study={()=>{setExplain(false);setOpen(true);}}/> :
                quiz ? <Quiz key={active+":"+round} code={code} index={index} onGrade={grade} study={()=>setQuiz(false)} next={()=>select(code,next,true)}/> :
                <><p className={t.explain}>{card.lesson}</p>
                <div className={s.card}>
                  <div className={s.kicker}><CircleHelp size={16}/>Try it yourself</div>
                  <p>{card.question}</p>
                  <div className={s.controls}>
                    <button className={s.mark} aria-expanded={open} onClick={() => setOpen(!open)}><BookOpen size={16}/>{open ? "Hide answer" : "Show worked answer"}</button>
                    <button aria-pressed={revised} onClick={toggleDone}><Check size={15}/>{revised ? "Revised" : "Mark revised"}</button>
                  </div>
                  {open && <div className={t.answer}>{card.answer}</div>}
                </div></>}
              <div className={s.foot}>
                <span className={t.source}><FileText size={16}/>Topic source · {card.source}</span>
                <button disabled={busy} onClick={() => select(code,next)}>Next lesson <ArrowRight size={16}/></button>
              </div>
            </section>
          </div>
          <div className={t.note}>Independent study aid · {courses.length * 3} lessons · Progress stays in this browser. Search matches questions to existing lessons and can make mistakes.</div>
        </> : <p role="status">Loading lessons…</p>}
    </main>
  </div>;
}
