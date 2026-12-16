export type Role = "admin" | "approver" | "member";
export type Status = "pending" | "approved" | "rejected" | "cancelled";
export type Mode = "bank" | "upi" | "cheque" | "cash";
export type Purpose = "general" | "ration" | "education" | "medical" | "relief" | "ramzan";
export type Category = "ration" | "education" | "medical" | "relief" | "admin" | "other";

export interface Member {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: Role;
  active: boolean;
  user_id: string | null;
}

export interface Donation {
  id: string;
  receipt_no: string | null;
  donated_on: string; // YYYY-MM-DD
  donor_name: string;
  donor_pan?: string | null;
  donor_phone?: string | null;
  donor_address?: string | null;
  company: string | null;
  amount: number;
  mode: Mode;
  reference?: string | null;
  purpose: Purpose;
  notes?: string | null;
  status: Status;
  review_note?: string | null;
  created_by: string;
  created_at: string;
}

export interface Expense {
  id: string;
  spent_on: string;
  category: Category;
  paid_to: string;
  amount: number;
  mode: Mode;
  reference: string | null;
  description: string | null;
  bill_path: string | null;
  case_id?: string | null;
  status: Exclude<Status, "cancelled">;
  review_note: string | null;
  created_by: string;
  created_at: string;
}

export interface AuditEntry {
  id: number;
  at: string;
  user_id: string | null;
  table_name: string;
  row_id: string | null;
  action: string;
}

export type DonationInput = Pick<
  Donation,
  "donated_on" | "donor_name" | "donor_pan" | "donor_phone" | "donor_address" | "company" | "amount" | "mode" | "reference" | "purpose" | "notes"
>;
export type ExpenseInput = Pick<Expense, "spent_on" | "category" | "paid_to" | "amount" | "mode" | "reference" | "description" | "case_id">;
export type MemberInput = Pick<Member, "email" | "full_name" | "phone" | "role" | "active">;

export interface Session {
  userId: string;
  member: Member;
}

/** Everything the screens need. Two implementations: demo (this browser) and Supabase. */
export interface Backend {
  mode: "demo" | "supabase";
  // auth
  getSession(): Promise<Session | null>;
  onAuthChange(cb: () => void): () => void;
  sendCode(email: string): Promise<void>;
  verifyCode(email: string, code: string): Promise<void>;
  demoSignIn?(memberId: string): Promise<void>;
  signOut(): Promise<void>;
  // data
  listDonations(): Promise<Donation[]>;
  addDonation(input: DonationInput): Promise<Donation>;
  reviewDonation(id: string, status: "approved" | "rejected" | "cancelled", note?: string): Promise<void>;
  listExpenses(): Promise<Expense[]>;
  addExpense(input: ExpenseInput, bill?: File | null): Promise<Expense>;
  reviewExpense(id: string, status: "approved" | "rejected", note?: string): Promise<void>;
  billUrl(path: string): Promise<string>;
  listMembers(): Promise<Member[]>;
  saveMember(input: MemberInput, id?: string): Promise<void>;
  listAudit(): Promise<AuditEntry[]>;
  // generic team records (cases, tasks, volunteers, ...)
  list(table: TableName): Promise<Row[]>;
  insert(table: TableName, row: Partial<Row>): Promise<Row>;
  update(table: TableName, id: string, patch: Partial<Row>): Promise<void>;
  remove(table: TableName, id: string): Promise<void>;
  upload(file: File): Promise<string>;
  fileUrl(path: string): Promise<string>;
}

export const TABLES = [
  "cases", "enquiries", "volunteers", "beneficiaries", "ration", "tasks",
  "meetings", "activities", "notices", "documents", "events", "notes", "attachments",
] as const;
export type TableName = (typeof TABLES)[number];

/** A record in any team table. Every row has these; the rest depends on the table. */
export interface Row {
  id: string;
  created_by: string;
  created_at: string;
  updated_at?: string;
  [key: string]: unknown;
}
