export type Source = {
  id: string;
  name: string;
  pages: string[];
  active: boolean;
  unit: string;
};
export const accept =
  ".pdf,.pptx,.docx,.md,.txt,.csv,.json,.ipynb,.jpg,.jpeg,.png,.webp";
export const uid = () => crypto.randomUUID();
export function makeSource(
  name: string,
  pages: string[],
  unit = "Section",
): Source {
  const clean = pages.map((p) =>
    p
      .replace(/\0/g, "")
      .replace(/[ \t]+/g, " ")
      .trim(),
  );
  const total = clean.reduce((s, p) => s + p.length, 0);
  if (!total)
    throw Error("No readable text found. Try a sharper scan or paste text.");
  if (total > 1600000 || pages.length > 1000)
    throw Error("Split this source into smaller parts first.");
  return { id: uid(), name, pages: clean, active: true, unit };
}

async function office(bytes: Uint8Array, slides: boolean) {
  const { unzipSync, strFromU8 } = await import("fflate");
  let size = 0;
  const xml = unzipSync(bytes, {
    filter: (f) => {
      if (
        !(
          slides ? /^ppt\/slides\/slide\d+\.xml$/ : /^word\/document\.xml$/
        ).test(f.name)
      )
        return false;
      size += f.originalSize;
      if (size > 16000000) throw Error("Office document is too large.");
      return true;
    },
  });
  return Object.keys(xml)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((key) => {
      const raw = strFromU8(xml[key]);
      if (/<!DOCTYPE/i.test(raw)) throw Error("Unsupported document.");
      const doc = new DOMParser().parseFromString(raw, "application/xml");
      return Array.from(doc.getElementsByTagNameNS("*", "p"), (p) =>
        Array.from(
          p.getElementsByTagNameNS("*", "t"),
          (t) => t.textContent,
        ).join(""),
      ).join("\n");
    });
}

export async function readFile(file: File, update: (s: string) => void) {
  if (file.size > 30 * 1024 * 1024) throw Error("File exceeds 30 MB.");
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (!accept.split(",").includes("." + ext))
    throw Error("Unsupported file type.");
  if (["pptx", "docx"].includes(ext))
    return makeSource(
      file.name,
      await office(new Uint8Array(await file.arrayBuffer()), ext === "pptx"),
      ext === "pptx" ? "Slide" : "Document",
    );
  if (ext === "ipynb") {
    const { cells } = JSON.parse(await file.text());
    return makeSource(
      file.name,
      cells.map((cell: { source: string | string[] }) =>
        Array.isArray(cell.source)
          ? cell.source.join("")
          : String(cell.source || ""),
      ),
      "Cell",
    );
  }
  if (!["pdf", "jpg", "jpeg", "png", "webp"].includes(ext))
    return makeSource(file.name, [await file.text()], "Text");
  let worker: import("tesseract.js").Worker | undefined;
  async function recognize(input: File | HTMLCanvasElement) {
    const { createWorker } = await import("tesseract.js");
    const base = location.origin + "/reader";
    worker ??= await createWorker("eng", 1, {
      workerPath: base + "/worker.min.js",
      langPath: base,
      corePath: base,
    });
    return (await worker.recognize(input)).data.text;
  }
  try {
    if (ext !== "pdf") {
      update("Reading image…");
      return makeSource(file.name, [await recognize(file)], "Image");
    }
    const pdf = await import("pdfjs-dist");
    pdf.GlobalWorkerOptions.workerSrc = "/reader/pdf.worker.min.mjs";
    const doc = await pdf.getDocument({
      data: await file.arrayBuffer(),
      isEvalSupported: false,
    }).promise;
    const pages: string[] = [];
    try {
      if (doc.numPages > 500)
        throw Error("Please split PDFs longer than 500 pages.");
      for (let i = 1; i <= doc.numPages; i++) {
        update("Reading page " + i + " of " + doc.numPages);
        const page = await doc.getPage(i);
        let text = (await page.getTextContent()).items
          .map((x) => ("str" in x ? x.str + (x.hasEOL ? "\n" : "") : ""))
          .join(" ");
        if (text.trim().length < 18) {
          update("Scanning page " + i + " of " + doc.numPages);
          const canvas = document.createElement("canvas");
          const bounds = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({
            scale: Math.min(2, 2000 / Math.max(bounds.width, bounds.height)),
          });
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvas, viewport }).promise;
          text = (await recognize(canvas)).trim() || text;
          canvas.width = canvas.height = 0;
        }
        pages.push(text);
        page.cleanup();
      }
      return makeSource(file.name, pages, "Page");
    } finally {
      await doc.destroy();
    }
  } finally {
    await worker?.terminate();
  }
}
