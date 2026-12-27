// Produce a clean standalone site without private account or document routes.
import { mkdirSync, copyFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const out = resolve(root, ".tutor-build");
for (const folder of ["app/lpu","app/exam-trends"]) mkdirSync(resolve(out, folder), {recursive:true});
for(const file of ["app/lpu/page.tsx","app/lpu/quiz.ts","app/lpu/tutor.module.css","app/exam-trends/page.tsx",
  "app/exam-trends/trends.module.css","app/globals.css","tsconfig.json"]) {
  copyFileSync(resolve(root,file),resolve(out,file));
}
const emit = (name, text) => writeFileSync(resolve(out,name),text+"\n");
emit("package.json",JSON.stringify({name:"citewise-lpu",private:true,scripts:{build:"next build",start:"next start"},
  dependencies:{next:"16.5.3",react:"19.2.9","react-dom":"19.2.9","lucide-react":"1.8.0"},
  devDependencies:{"@types/node":"^22","@types/react":"^19","@types/react-dom":"^19",typescript:"^5"}},null,2));
emit("app/page.tsx",'export { default } from "./lpu/page";');
emit("app/layout.tsx",`import "./globals.css";
export const metadata = {title:"CiteWise · LPU Study Tutor",description:"Find a lesson, work through examples and practise across 19 LPU courses."};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}`);
emit("next.config.mjs",`export default {
  turbopack:{root:process.cwd()},
  env:{NEXT_PUBLIC_TUTOR_ONLY:"1",NEXT_PUBLIC_API_URL:process.env.NEXT_PUBLIC_API_URL || "https://citewise-lpu-inference.vercel.app"}
};`);
emit(".vercelignore","node_modules/\n.next/\n.env*\n*.tsbuildinfo");
