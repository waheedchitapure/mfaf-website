import type { Category, DonationInput, Mode, Purpose, Role, Status } from "./types";

/** Financial year label, April to March: 2026-12-16 -> "2026-27". */
export function fyOf(date: string) {
  const [y, m] = date.split("-").map(Number);
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

export const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const CASH_LIMIT = 2000;

/** Same checks the database enforces, so people see the problem before saving. */
export function validateDonation(d: DonationInput) {
  if (!d.donor_name.trim()) throw new Error("Donor name is required.");
  if (!(d.amount > 0)) throw new Error("Amount must be more than 0.");
  if (d.mode === "cash" && d.amount > CASH_LIMIT) throw new Error(`Cash donations above ₹${CASH_LIMIT.toLocaleString("en-IN")} are not allowed. Ask for bank transfer or UPI.`);
  if (d.donor_pan && !PAN_RE.test(d.donor_pan)) throw new Error("PAN looks wrong. It should look like ABCDE1234F.");
}

export const modeLabel: Record<Mode, string> = { bank: "Bank transfer", upi: "UPI", cheque: "Cheque", cash: "Cash" };
export const purposeLabel: Record<Purpose, string> = {
  general: "General", ration: "Ration", education: "Education", medical: "Medical", relief: "Disaster relief", ramzan: "Ramzan collection",
};
export const categoryLabel: Record<Category, string> = {
  ration: "Ration", education: "Education fees", medical: "Medical bills", relief: "Disaster relief", admin: "Office / admin", other: "Other",
};
export const roleLabel: Record<Role, string> = { admin: "Admin", approver: "Approver", member: "Member" };
export const statusLabel: Record<Status, string> = { pending: "Pending", approved: "Approved", rejected: "Rejected", cancelled: "Cancelled" };

export const rupees = (n: number) => (n < 0 ? "−₹" : "₹") + Math.abs(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
export const niceDate = (d: string) => new Date(d + (d.length === 10 ? "T00:00:00" : "")).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const monthKey = (d: string) => d.slice(0, 7);
