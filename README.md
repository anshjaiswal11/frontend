This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## LPU study tutor

[Open CiteWise](https://citewise-lpu.vercel.app) to search across courses, work through an example, practise explaining a topic and take a quick check. Missed topics enter a review queue. Correct responses schedule reviews after 1, 3, 7 and 14 days. Progress is saved per browser. The comparison feature checks topical similarity and cannot certify that an explanation is correct.

The standalone Vercel release uses the same React pages as the full app. Run `node scripts/tutor.mjs` from this checkout, then `cd .tutor-build`, `npm install`, and `npm run build`. The generated project contains only the tutor and exam trends, with no account dependency. To publish the generated project run `vercel deploy --prod` from the linked build directory. Set `NEXT_PUBLIC_API_URL` before building to use a different inference service. The default points to the hosted [study API](https://citewise-lpu-inference.vercel.app/health).

Open [the tutor](http://127.0.0.1:3000/lpu). It reads `GET /api/exams/lessons` and uses `POST /api/exams/match` when the backend enables local search. See `LPU_TUTOR.md` in the backend repository for setup and evaluation.

## Exam Trends

Open [the revision page](http://localhost:3000/exam-trends) to explore the public past-paper catalogue. Set `NEXT_PUBLIC_API_URL` to the backend origin, which defaults to `http://localhost:8000`. The page reads `GET /api/exams/catalogue`. No Supabase account is needed for this route. Revision checkmarks last until you leave or switch courses.

The full app build needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. See `EXAM_TRENDS.md` in the backend checkout for paper import, training, testing and deployment.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
