// Generates a one-page PDF info sheet per project into
// public/brochures/<slug>.pdf, built ONLY from the project's real data
// in projects-data.json (name, location, type, config, status, RERA as
// printed in the data, highlights, contact). Dependency-free: writes a
// minimal PDF 1.4 file with core Helvetica fonts. Run via `npm run build`
// (chained) or directly: node tools/gen-brochures.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { projects } = JSON.parse(readFileSync(join(root, "projects-data.json"), "utf8"));
const outDir = join(root, "public", "brochures");
mkdirSync(outDir, { recursive: true });

const PHONE = "+91 87997 56026";

function clean(s) {
  return String(s ?? "")
    .replace(/[—–]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/•/g, "-")
    .replace(/·/g, "-")
    .replace(/₹/g, "Rs. ")
    .replace(/[^\x20-\x7E]/g, "");
}
function esc(s) {
  return clean(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
function wrap(text, maxChars) {
  const words = clean(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars) {
      if (cur) lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

function brochurePdf(p) {
  const loc = p.location ? (p.location.includes(p.cityName) ? p.location : p.location + ", " + p.cityName) : p.cityName;
  const ops = [];
  const rect = (x, y, w, h, r, g, b) => ops.push(`${r} ${g} ${b} rg ${x} ${y} ${w} ${h} re f`);
  const text = (x, y, size, font, str, r = 0.1, g = 0.13, b = 0.05) =>
    ops.push(`BT /${font} ${size} Tf ${r} ${g} ${b} rg 1 0 0 1 ${x} ${y} Tm (${esc(str)}) Tj ET`);

  // Page: A4 595 x 842. Deep-green header band + lime rule.
  rect(0, 742, 595, 100, 0.1, 0.18, 0.02);
  rect(0, 736, 595, 6, 0.52, 0.8, 0.09);
  text(48, 800, 10, "F1", "GAURS GROUP PROJECTS - AUTHORIZED CHANNEL PARTNER", 0.85, 0.95, 0.55);
  let y = 768;
  for (const line of wrap(p.name, 34).slice(0, 2)) {
    text(48, y, 24, "F2", line, 1, 1, 1);
    y -= 28;
  }
  text(48, 712, 12.5, "F1", loc, 0.36, 0.42, 0.3);

  y = 676;
  const row = (label, value) => {
    if (!value) return;
    text(48, y, 10, "F2", label.toUpperCase(), 0.25, 0.38, 0.07);
    for (const line of wrap(value, 62).slice(0, 2)) {
      text(150, y, 11.5, "F1", line);
      y -= 16;
    }
    y -= 8;
  };
  row("Project type", p.type);
  row("Configuration", p.config);
  row("Status", p.status);
  row("Starting price", p.startingPrice || "Price on Request");
  row("RERA", p.rera || (p.reraNote ? "Not published yet - " + p.reraNote : "No RERA number published yet"));

  if (p.highlights && p.highlights.length) {
    y -= 6;
    text(48, y, 14, "F2", "Highlights", 0.25, 0.38, 0.07);
    y -= 22;
    for (const h of p.highlights.slice(0, 6)) {
      for (const line of wrap("- " + h, 78).slice(0, 2)) {
        text(48, y, 10.5, "F1", line, 0.16, 0.2, 0.1);
        y -= 15;
      }
      y -= 3;
    }
  }

  // Footer contact band.
  rect(0, 96, 595, 64, 0.08, 0.15, 0.02);
  text(48, 132, 13, "F2", "Call " + PHONE + " for the price list, floor plans and a site visit.", 1, 1, 1);
  text(48, 112, 10.5, "F1", "Or enquire at www.gaurproject.in/projects/" + p.slug, 0.85, 0.95, 0.55);

  const disclaimer =
    "Disclaimer: This info sheet is shared by an authorized channel partner of Gaurs Group and is not the " +
    "official website or brochure of Gaurs Group. Details are as published for this project and may change " +
    "without notice; prices and availability are confirmed on enquiry. RERA numbers, where shown, are as " +
    "printed in project sources - please verify the current registration on the state RERA portal before booking.";
  y = 74;
  for (const line of wrap(disclaimer, 96)) {
    text(48, y, 7.5, "F1", line, 0.42, 0.46, 0.34);
    y -= 10;
  }

  const content = ops.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${Buffer.byteLength(content, "latin1")} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefAt = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) pdf += `${String(off).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

let n = 0;
for (const p of projects) {
  writeFileSync(join(outDir, p.slug + ".pdf"), brochurePdf(p));
  n++;
}
console.log(`gen-brochures: wrote ${n} PDFs to public/brochures/`);
