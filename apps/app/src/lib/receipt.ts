import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Donation } from "./types";
import { modeLabel, niceDate, purposeLabel } from "./rules";
import { org } from "./org";

/** Amount in Indian words, e.g. 12500 -> "Twelve Thousand Five Hundred Rupees Only". */
export function inWords(n: number) {
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x: number) => (x < 20 ? a[x] : `${b[Math.floor(x / 10)]} ${a[x % 10]}`.trim());
  const three = (x: number) => (x >= 100 ? `${a[Math.floor(x / 100)]} Hundred ${two(x % 100)}`.trim() : two(x));
  const r = Math.floor(n);
  const p = Math.round((n - r) * 100);
  if (r === 0 && p === 0) return "Zero Rupees Only";
  const parts: string[] = [];
  const crore = Math.floor(r / 1e7), lakh = Math.floor((r % 1e7) / 1e5), thou = Math.floor((r % 1e5) / 1e3), rest = r % 1e3;
  if (crore) parts.push(`${two(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thou) parts.push(`${two(thou)} Thousand`);
  if (rest) parts.push(three(rest));
  return `${parts.join(" ")} Rupees${p ? ` and ${two(p)} Paise` : ""} Only`;
}

const money = (n: number) => "Rs. " + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export async function receiptPdf(d: Donation): Promise<Blob> {
  if (!d.receipt_no) throw new Error("This donation is not approved yet, so it has no receipt.");
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Receipt ${d.receipt_no}`);
  pdf.setAuthor(org.name);
  const page = pdf.addPage([595, 842]); // A4
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.06, 0.16, 0.27), gold = rgb(0.79, 0.63, 0.29), grey = rgb(0.36, 0.41, 0.46);
  const { width } = page.getSize();

  // header band
  page.drawRectangle({ x: 0, y: 742, width, height: 100, color: navy });
  try {
    const png = await fetch(`${import.meta.env.BASE_URL}icon-192.png`).then((r) => r.arrayBuffer());
    const img = await pdf.embedPng(png);
    page.drawImage(img, { x: 40, y: 757, width: 70, height: 70 });
  } catch {
    /* logo is optional */
  }
  page.drawText(org.name.toUpperCase(), { x: 125, y: 800, size: 18, font: bold, color: rgb(0.94, 0.85, 0.6) });
  page.drawText(org.tagline, { x: 125, y: 782, size: 10, font, color: rgb(0.9, 0.86, 0.75) });
  page.drawText(`CIN ${org.cin}  |  PAN ${org.pan}  |  ${org.city}`, { x: 125, y: 764, size: 8.5, font, color: rgb(0.85, 0.82, 0.72) });

  page.drawText("DONATION RECEIPT", { x: 40, y: 700, size: 16, font: bold, color: navy });
  page.drawText(`Receipt No: ${d.receipt_no}`, { x: 40, y: 678, size: 11, font, color: grey });
  page.drawText(`Date: ${niceDate(d.donated_on)}`, { x: width - 190, y: 678, size: 11, font, color: grey });
  page.drawLine({ start: { x: 40, y: 664 }, end: { x: width - 40, y: 664 }, thickness: 1, color: gold });

  const rows: [string, string][] = [
    ["Received with thanks from", d.donor_name],
    ...(d.company ? [["Company / Organisation", d.company] as [string, string]] : []),
    ...(d.donor_pan ? [["PAN", d.donor_pan] as [string, string]] : []),
    ...(d.donor_address ? [["Address", d.donor_address] as [string, string]] : []),
    ["Purpose", purposeLabel[d.purpose]],
    ["Mode of payment", modeLabel[d.mode] + (d.reference ? `  (Ref: ${d.reference})` : "")],
  ];
  let y = 630;
  for (const [k, v] of rows) {
    page.drawText(k, { x: 40, y, size: 10.5, font, color: grey });
    page.drawText(v.slice(0, 70), { x: 210, y, size: 11.5, font: bold, color: navy });
    y -= 28;
  }

  // amount box
  y -= 10;
  page.drawRectangle({ x: 40, y: y - 52, width: width - 80, height: 62, color: rgb(0.98, 0.95, 0.88), borderColor: gold, borderWidth: 1 });
  page.drawText("Amount received", { x: 56, y: y - 12, size: 10, font, color: grey });
  page.drawText(money(Number(d.amount)), { x: 56, y: y - 38, size: 20, font: bold, color: navy });
  page.drawText(inWords(Number(d.amount)), { x: 250, y: y - 32, size: 10, font, color: navy, maxWidth: width - 300, lineHeight: 13 });

  y -= 100;
  page.drawText("Thank you for your generous donation. Your kindness brings food, education and care to those who need it most.", {
    x: 40, y, size: 10.5, font, color: navy, maxWidth: width - 80, lineHeight: 15,
  });
  y -= 50;
  page.drawText(org.taxNote, { x: 40, y, size: 9, font, color: grey, maxWidth: width - 80, lineHeight: 12 });

  // signature
  page.drawLine({ start: { x: width - 220, y: 170 }, end: { x: width - 40, y: 170 }, thickness: 0.8, color: grey });
  page.drawText(`For ${org.name}`, { x: width - 220, y: 155, size: 10, font: bold, color: navy });
  page.drawText("Authorised Signatory", { x: width - 220, y: 141, size: 9, font, color: grey });

  page.drawRectangle({ x: 0, y: 0, width, height: 40, color: navy });
  page.drawText(`${org.name}  |  ${org.website}  |  This is a computer-generated receipt.`, { x: 40, y: 16, size: 8.5, font, color: rgb(0.85, 0.82, 0.72) });

  const bytes = await pdf.save();
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}
