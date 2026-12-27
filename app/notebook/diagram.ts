import type { Result } from "./study";

// Draw on a canvas so labels are plain text even if a source contains markup.
export function downloadDiagram(r: Result) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const map = r.tool === "map";
  const width = map ? 1320 : 780,
    box = map ? 560 : 660;
  function wrap(text: string, max: number) {
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(/\s+/)) {
      for (const part of word.match(/.{1,38}/gu) || []) {
        const next = (line + " " + part).trim();
        if (line && ctx.measureText(next).width > max) {
          lines.push(line);
          line = part;
        } else line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  const nodes = r.items.map((item, i) => {
    ctx.font = "bold 23px sans-serif";
    const title = wrap(item.q, box - 50).slice(0, 4);
    ctx.font = "19px sans-serif";
    const body = wrap(item.why, box - 50).slice(0, 8);
    return {
      title,
      body,
      x: map ? (i % 2 ? 700 : 60) : 60,
      h: 86 + title.length * 32 + body.length * 26,
      ref: item.ref,
    };
  });
  const row = Math.max(...nodes.map((n) => n.h)) + 60;
  const bottom = 170 + row * Math.ceil(nodes.length / (map ? 2 : 1));
  canvas.width = width;
  canvas.height = bottom + 65 + r.refs.length * 30;
  ctx.fillStyle = "#f6faf7";
  ctx.fillRect(0, 0, width, canvas.height);
  ctx.font = "bold 19px sans-serif";
  ctx.fillStyle = "#136353";
  ctx.fillText("CiteWise    /    " + (map ? "Mind map" : "Flowchart"), 60, 47);
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(r.title, 60, 99, width - 120);
  ctx.strokeStyle = "#478574";
  ctx.lineWidth = 3;
  function line(x: number, y: number, x2: number, y2: number) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  if (map) line(width / 2, 120, width / 2, bottom - row / 2 - 30);
  nodes.forEach(({ title, body, x, h, ref }, i) => {
    const y = 170 + Math.floor(i / (map ? 2 : 1)) * row;
    if (map) line(width / 2, y + row / 2 - 30, x + box / 2, y + row / 2 - 30);
    else if (i) {
      line(width / 2, y - row + nodes[i - 1].h, width / 2, y - 6);
      for (const d of [-1, 1])
        line(width / 2, y - 6, width / 2 + d * 9, y - 18);
    }
    const top = map ? y + (row - 60 - h) / 2 : y;
    ctx.fillStyle = i % 2 ? "#e4edf9" : "#def2e8";
    ctx.beginPath();
    ctx.roundRect(x, top, box, h, 20);
    ctx.fill();
    ctx.fillStyle = "#193b34";
    ctx.font = "bold 23px sans-serif";
    let pos = top + 40;
    for (const t of title) {
      ctx.fillText(t, x + 25, pos, box - 50);
      pos += 32;
    }
    ctx.font = "19px sans-serif";
    for (const t of body) {
      ctx.fillText(t, x + 25, pos, box - 50);
      pos += 26;
    }
    ctx.fillStyle = "#16624d";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("[" + ref + "]", x + 25, pos + 8);
  });
  ctx.font = "18px sans-serif";
  ctx.fillStyle = "#33584d";
  ctx.fillText(r.mode, 60, bottom);
  r.refs.forEach((p, i) =>
    ctx.fillText(
      "[" +
        (i + 1) +
        "]  " +
        p.name +
        (p.page ? " · " + (p.unit || "Page") + " " + p.page : ""),
      60,
      bottom + 34 + i * 30,
      width - 120,
    ),
  );
  const a = document.createElement("a");
  a.download = "CiteWise-" + r.tool + ".png";
  a.href = canvas.toDataURL();
  a.click();
}
