# CiteWise notebook

[Open the student workspace](https://citewise-lpu.vercel.app). The first visit opens a notebook without registration or course selection. Add files, paste notes, or ask about the shared study library. Uploading a source deselects the library. Re-enable it to mix references. Click a file to read its extracted text or a citation to inspect the passage the model received. Each notebook has independent sources, messages and saved work.

## Build and publish

Run from the frontend root with Node 22 and npm.

```powershell
npm ci
node scripts/tutor.mjs
Set-Location .notebook-build
npm install
npm run build
npm run start
```

Open http://localhost:3000. The build stages only the notebook, fonts, reader assets and dependencies. Rerun the staging script after editing the app. To publish from the staged directory, link the dedicated project with `vercel link --project citewise-lpu` once and use `vercel deploy --prod`. Keep personal notebooks and environment files outside the staging directory. Set NEXT_PUBLIC_RETRIEVAL_URL and NEXT_PUBLIC_GENERATOR_URL before building for alternative service origins. Authorize the frontend origin in the generator too. The hosted defaults work on localhost ports 3000 and 3001.

## Study and data flow

- PDF text, DOCX paragraphs, PPTX slides, plain text, Markdown, CSV, JSON, notebook cell sources and English image OCR run locally. Formulas, handwriting and complex layouts may need correction. The reader caps individual files at 30 MB. No notebook code is executed.
- IndexedDB holds extracted text, source choices, answers, practice sets and scores. Anyone using the same browser profile can access them. Clearing site data deletes them. Avoid editing the same notebook in multiple tabs.
- The client splits text by page into sections, ranks by keyword frequency and rarity and sends up to 12 candidate passages to semantic retrieval. An overview samples a maximum of eight passages locally. The generator sees the question, matching snippets and sometimes the previous question. Review citations before relying on an answer. If nothing matches, students can explicitly ask the model without evidence. This response is tagged as general AI.
- Ask for a flowchart, flashcards, MCQs, a mind map, study guide or timed test in chat or use the studio. Generate separate sets for different topics. Use the download icon for PNG diagrams and text notes. MCQs and tests mask words from real passages. Check the original sentence when multiple choices sound plausible. AI-generated diagrams and flashcards can fall back to reading-order excerpts. These exercises do not predict exam questions.

## Product choices

[NotebookLM's chat](https://support.google.com/gemininotebook/answer/16179559?hl=en) shows source selection and verifiable references. [RemNote's tutoring workflow](https://help.remnote.com/en/articles/15724936-tutoring-sessions-with-remy) connects questions and practice. CiteWise keeps that loop in one workspace. The free pilot prioritizes getting from an upload to a cited answer and then to a saved test. Before adding paid features, measure completion and repeat study sessions with consent. Private accounts, device sync, instructor collections and larger inference quotas are future options. There is no billing, analytics or cross-device storage in this release.

## Verification

Run `python tests/notebook_smoke.py http://localhost:3000` with Playwright and Chromium installed. The test uses synthetic notes and intercepts generation to exercise the fallback. Add `--live` to exercise both APIs. The full legacy checkout uses its original account settings and can be checked separately with `npx tsc --noEmit`.
