"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Brain, Check,
  ChevronDown, FileText, GraduationCap, Info, LibraryBig, ListChecks, RotateCw
} from "lucide-react";
import s from "./trends.module.css";

type Evidence = { session: string; source: string | null; page: number };
type Topic = { id: string; topic: string; questions: string[]; evidence: Evidence[] };
type Course = {
  university: string; course: string; exam: string; sessions: string[];
  topics: Topic[]; decay: number | null;
  test: null | { session: string; count: number; matches: number; baseline: number };
};

const endpoint = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const month = (session: string) => session === "undated" ? "Undated scan" :
  new Date(session + "-01T00:00:00Z").toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

function PaperArt() {
  return <svg className={s.art} viewBox="0 0 340 152" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#6250ce"/><stop offset="1" stopColor="#201852"/>
      </linearGradient>
      <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="8" cy="8" r="1" fill="#aca3fd" opacity=".34"/>
      </pattern>
    </defs>
    <path fill="url(#dots)" d="M0 0h340v152H0z"/>
    <g transform="rotate(-10 185 72)" stroke="#9484fe" strokeWidth="1.4">
      <rect x="110" y="14" width="94" height="117" rx="9" fill="#282055"/>
      <rect x="120" y="19" width="94" height="117" rx="9" fill="#443492"/>
      <rect x="130" y="24" width="94" height="117" rx="9" fill="url(#paper)" stroke="#c2b9ff"/>
      <path stroke="#efeaff" strokeWidth="3" strokeLinecap="round" d="M146 44h32m-32 10h55m-55 10h43"/>
      <path stroke="#b1a9ff" d="M146 78v45h60"/>
      <path stroke="#74efd8" strokeWidth="3" strokeLinecap="round" d="m152 110 13-12 12 6 22-22m-11 0h11v11"/>
    </g>
    <g stroke="#c5baff" strokeWidth="2"><path d="M81 62v16m-8-8h16m164 44v10m-5-5h10"/>
    <circle cx="241" cy="25" r="4"/><circle cx="95" cy="120" r="3"/></g>
  </svg>;
}

function Revision({ course }: { course: Course }) {
  const [index, select] = useState(0);
  const [question, setQuestion] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const tabs = useRef<HTMLDivElement>(null);
  const { topics, sessions, test } = course;
  const active = topics[index];
  const ranked = course.decay !== null;
  const marked = done.includes(active.id);
  function choose(i: number) {
    const list = tabs.current;
    const next = list?.children[i];
    if (list && next) {
      const child = next.getBoundingClientRect();
      const parent = list.getBoundingClientRect();
      if (child.left < parent.left || child.right > parent.right)
        list.scrollLeft += child.left - parent.left;
      if (child.top < parent.top || child.bottom > parent.bottom)
        list.scrollTop += child.top - parent.top;
    }
    select(i);
    setQuestion(0);
  }
  return <>
    <div className={s.notice}>
      <Info size={17} />
      <div>{ranked
        ? "Topics are ranked by past appearances. The questions below are original practice prompts. Future exams may differ."
        : "Practice only. Ranking starts with three dated papers for the same course and exam. Topics are listed alphabetically."}
      </div>
    </div>
    <div className={s.workspace}>
      <section className={s.list}>
        <div className={s.sectionTitle}><h2>{ranked ? "Revision priorities" : "Practice topics"}</h2><span>{topics.length} topics</span></div>
        <div ref={tabs} className={s.tabs} role="group" aria-label="Topics">
          {topics.map((t, i) => <button key={t.id} aria-pressed={i === index} onClick={() => choose(i)}>
            <span className={s.number}>{done.includes(t.id) ? <Check size={15}/> : String(i + 1).padStart(2, "0")}</span>
            {t.topic}
            {ranked && <span className={s.count}>{t.evidence.length}/{sessions.length}</span>}
          </button>)}
        </div>
      </section>
      <section className={s.focus} aria-live="polite">
        <div className={s.sectionTitle}>
          <h2>{active.topic}</h2>
          <span>{active.evidence.length} of {sessions.length} {sessions.length === 1 ? "paper" : "papers"}</span>
        </div>
        <div className={s.card}>
          <div className={s.kicker}><BookOpen size={16}/> Practice question {question + 1} / {active.questions.length}</div>
          <p>{active.questions[question]}</p>
          <div className={s.controls}>
            <button className={s.mark} aria-pressed={marked} onClick={() => setDone(marked ? done.filter(k => k !== active.id) : [...done, active.id])}>
              <Check size={16}/>{marked ? "Topic revised" : "Mark revised"}
            </button>
            {active.questions.length > 1 && <button onClick={() => setQuestion((question + 1) % active.questions.length)}>
              <RotateCw size={15}/>Another question
            </button>}
          </div>
        </div>
        <h3>Past paper references</h3>
        <div className={s.refs}>
          {active.evidence.map(e => {
            const label = <><FileText size={15}/>{month(e.session)} · p. {e.page}</>;
            const href = e.source && !e.source.startsWith("https://github.com/") && /\.pdf$/i.test(e.source)
              ? e.source + "#page=" + e.page : e.source;
            return href ? <a key={e.session} href={href} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={14}/></a> :
              <span key={e.session}>{label}</span>;
          })}
        </div>
        <div className={s.foot}>
          <span><ListChecks size={17}/>{done.length} of {topics.length} revised</span>
          <button onClick={() => choose((index + 1) % topics.length)}>Next topic <ArrowRight size={16}/></button>
        </div>
      </section>
    </div>
    {ranked && <aside className={s.test}>
      <h3>How the ranking works</h3>
      <p>Each topic counts once per exam. {course.decay === 1 ? "All sittings have equal weight." :
        "Older appearances carry less weight."} Scores use only this university, course and exam. The counts show historical coverage, not odds.</p>
      {test && <p>On the held-out {month(test.session)} paper, {test.matches} of the top {test.count} topics appeared. Ranking by frequency alone matched {test.baseline} of {test.count}. This checks one paper and does not measure exact question matches.</p>}
    </aside>}
  </>;
}

export default function ExamTrends() {
  const [data, setData] = useState<Course[]>([]);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint + "/api/exams/catalogue", { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      }).then(items => {
        if (!Array.isArray(items) || !items.length) throw new Error();
        setData(items);
      }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);
  const course = data[index];
  return <div className={s.page}>
    <header><div className={s.wrap}>
      <Link href="/" className={s.brand}><Brain size={28}/>CiteWise</Link>
      <Link href="/lpu"><GraduationCap size={16}/>LPU tutor</Link>
      {!process.env.NEXT_PUBLIC_TUTOR_ONLY && <Link href="/dashboard" prefetch={false}><ArrowLeft size={16}/>Dashboard</Link>}
    </div></header>
    <main className={s.wrap}>
      <div className={s.hero}>
        <div><div className={s.kicker}><LibraryBig size={16}/>Past paper library</div>
          <h1>Exam trends</h1><p>See what came up before and practise one topic at a time.</p>
        </div>
        <PaperArt/>
      </div>
      {failed ? <p role="alert">The paper library is unavailable. <button onClick={() => location.reload()}>Try again</button></p> :
        !course ? <p role="status">Loading past papers…</p> : <>
          <div className={s.filters}>
            <label><GraduationCap size={21}/><span>University</span>
              <select aria-label="University" value={course.university} onChange={e => setIndex(data.findIndex(c => c.university === e.target.value))}>
                {[...new Set(data.map(c => c.university))].map(u => <option key={u}>{u}</option>)}
              </select><ChevronDown size={17}/>
            </label>
            <label><BookOpen size={19}/><span>Course &amp; exam</span>
              <select aria-label="Course and exam" value={index} onChange={e => setIndex(Number(e.target.value))}>
                {data.map((c, i) => c.university === course.university && <option key={i} value={i}>{c.course} · {c.exam}</option>)}
              </select><ChevronDown size={17}/>
            </label>
            <div><FileText size={19}/><span>Papers analysed</span><strong>{course.sessions.length} {course.sessions.length === 1 ? "paper" : "papers"}</strong></div>
          </div>
          <Revision key={index} course={course}/>
        </>}
    </main>
  </div>;
}
