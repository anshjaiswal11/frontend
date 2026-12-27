// Keep the public deployment independent of account features and their secrets.
import {
  mkdirSync,
  copyFileSync,
  writeFileSync,
  readFileSync,
  readdirSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, basename } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const out = resolve(root, ".notebook-build");
const assets = resolve(root, "public/reader");
mkdirSync(assets, { recursive: true });
for (const src of [
  "pdfjs-dist/build/pdf.worker.min.mjs",
  "tesseract.js/dist/worker.min.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  ...["", "-simd", "-relaxedsimd"].map(
    (x) => "tesseract.js-core/tesseract-core" + x + "-lstm.wasm.js",
  ),
]) {
  copyFileSync(
    resolve(root, "node_modules", src),
    resolve(assets, basename(src)),
  );
}
if (!process.argv.includes("--assets")) {
  mkdirSync(resolve(out, "app/notebook"), { recursive: true });
  for (const folder of ["public/reader", "app/notebook"]) {
    mkdirSync(resolve(out, folder), { recursive: true });
    for (const file of readdirSync(resolve(root, folder)))
      copyFileSync(resolve(root, folder, file), resolve(out, folder, file));
  }
  copyFileSync(resolve(root, "tsconfig.json"), resolve(out, "tsconfig.json"));
  const emit = (name, text) => writeFileSync(resolve(out, name), text + "\n");
  const deps = { next: "16.5.3", react: "19.2.9", "react-dom": "19.2.9" };
  for (const d of [
    "@fontsource-variable/manrope",
    "lucide-react",
    "fflate",
    "idb-keyval",
    "pdfjs-dist",
    "react-markdown",
    "remark-gfm",
    "tesseract.js",
  ]) {
    deps[d] = JSON.parse(
      readFileSync(resolve(root, "node_modules", d, "package.json"), "utf8"),
    ).version;
  }
  emit(
    "package.json",
    JSON.stringify(
      {
        name: "citewise-notebooks",
        private: true,
        scripts: { build: "next build", start: "next start", dev: "next dev" },
        dependencies: deps,
        devDependencies: {
          "@types/node": "^22",
          "@types/react": "^19",
          "@types/react-dom": "^19",
          typescript: "^5",
        },
      },
      null,
      2,
    ),
  );
  emit("app/page.tsx", 'export { default } from "./notebook/page";');
  emit(
    "app/layout.tsx",
    `export const metadata = {title:"CiteWise · Study notebook",description:"Ask questions about your sources, make diagrams and practise with timed tests."};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body style={{margin:0}}>{children}</body></html>;
}`,
  );
  emit(
    "next.config.mjs",
    `export default { turbopack:{root:process.cwd()},async redirects(){return ["/lpu","/exam-trends"].map(source=>({source,destination:"/",permanent:false}))} };`,
  );
  emit(".vercelignore", "node_modules/\n.next/\n.env*\n*.tsbuildinfo");
}
