import type { LucideIcon } from "lucide-react";
import { LOOKS } from "./looks";
import type { Row, Session, TableName } from "./types";

/**
 * Every team module (cases, enquiries, volunteers, ...) is described here once.
 * Lists, forms and detail pages are built from these definitions, and the
 * database tables in supabase/migrations/0002_team.sql match them.
 */

export type FieldType = "text" | "textarea" | "number" | "money" | "date" | "select" | "phone" | "email" | "member" | "checkbox" | "case";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  options?: Record<string, string>;
  required?: boolean;
  placeholder?: string;
  wide?: boolean; // full width in the form
  hint?: string;
}

export interface Tone { label: string; tone: "grey" | "blue" | "amber" | "green" | "red" | "violet" }

export interface QuickFilter {
  label: string;
  test: (r: Row, s: Session) => boolean;
}

export interface ModuleDef {
  table: TableName;
  path: string; // url segment
  title: string; // plural
  singular: string;
  icon: LucideIcon;
  intro: string;
  fields: Field[];
  status?: { key: string; values: Record<string, Tone> };
  titleOf: (r: Row) => string;
  subtitleOf?: (r: Row) => string;
  dateKey?: string;
  defaults?: () => Record<string, unknown>;
  filters?: QuickFilter[];
  attachments?: boolean;
  notes?: boolean;
  managerOnly?: boolean;
}

const today = () => new Date().toLocaleDateString("en-CA");
const label = (opts: Record<string, string>, v: unknown) => opts[String(v)] ?? "";
const open = (statusKey: string, closed: string[]) => (r: Row) => !closed.includes(String(r[statusKey]));

export const caseTypes = {
  medical: "Medical", education: "Education", ration: "Ration", widow: "Widow support", disability: "Disability support",
  orphan: "Orphan support", relief: "Disaster relief", other: "Other",
};
export const priorities = { urgent: "Urgent", normal: "Normal", low: "Low" };

export const MODULES: ModuleDef[] = [
  {
    table: "cases",
    path: "cases",
    title: "Cases",
    singular: "Case",
    icon: LOOKS.cases.icon,
    intro: "Help requests from families: verify, approve, pay and close.",
    fields: [
      { key: "title", label: "Short title", type: "text", required: true, placeholder: "e.g. Kidney stone surgery for Mr. A" , wide: true },
      { key: "case_type", label: "Type", type: "select", options: caseTypes, required: true },
      { key: "priority", label: "Priority", type: "select", options: priorities, required: true },
      { key: "beneficiary_name", label: "Beneficiary name", type: "text", required: true },
      { key: "beneficiary_phone", label: "Beneficiary phone", type: "phone" },
      { key: "area", label: "Area", type: "text", placeholder: "e.g. Kondhwa" },
      { key: "address", label: "Address", type: "textarea", wide: true },
      { key: "family_members", label: "Family members", type: "number" },
      { key: "monthly_income", label: "Family monthly income (₹)", type: "money" },
      { key: "amount_needed", label: "Amount needed (₹)", type: "money" },
      { key: "referred_by", label: "Referred by", type: "text" },
      { key: "assigned_to", label: "Handled by", type: "member" },
      { key: "next_follow_up", label: "Next follow-up", type: "date" },
      { key: "description", label: "Details of the need", type: "textarea", wide: true, required: true },
      { key: "consent", label: "Family agreed to share these details with the team", type: "checkbox", wide: true, required: true },
    ],
    status: {
      key: "status",
      values: {
        new: { label: "New", tone: "blue" },
        verifying: { label: "Verifying", tone: "amber" },
        approved: { label: "Approved", tone: "violet" },
        in_progress: { label: "Helping", tone: "amber" },
        closed: { label: "Closed", tone: "green" },
        rejected: { label: "Rejected", tone: "red" },
      },
    },
    titleOf: (r) => String(r.title ?? ""),
    subtitleOf: (r) => [label(caseTypes, r.case_type), r.beneficiary_name, r.area].filter(Boolean).join(" · "),
    defaults: () => ({ status: "new", priority: "normal" }),
    filters: [
      { label: "Open", test: open("status", ["closed", "rejected"]) },
      { label: "Mine", test: (r, s) => r.assigned_to === s.member.id && open("status", ["closed", "rejected"])(r) },
      { label: "Urgent", test: (r) => r.priority === "urgent" && open("status", ["closed", "rejected"])(r) },
      { label: "All", test: () => true },
    ],
    attachments: true,
    notes: true,
  },
  {
    table: "enquiries",
    path: "enquiries",
    title: "Enquiries",
    singular: "Enquiry",
    icon: LOOKS.enquiries.icon,
    intro: "Calls, WhatsApp messages and website enquiries to follow up.",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "phone", label: "Phone", type: "phone" },
      { key: "email", label: "Email", type: "email" },
      { key: "kind", label: "About", type: "select", required: true, options: { help: "Needs help", donation: "Wants to donate", volunteer: "Wants to volunteer", partnership: "Partnership / CSR", general: "General question" } },
      { key: "source", label: "Came from", type: "select", options: { phone: "Phone call", whatsapp: "WhatsApp", website: "Website", walk_in: "Walk-in", referral: "Referral", social: "Social media" } },
      { key: "assigned_to", label: "Follow-up by", type: "member" },
      { key: "follow_up_on", label: "Follow up on", type: "date" },
      { key: "message", label: "Message", type: "textarea", wide: true },
    ],
    status: {
      key: "status",
      values: {
        new: { label: "New", tone: "blue" },
        contacted: { label: "Contacted", tone: "amber" },
        follow_up: { label: "Follow-up", tone: "violet" },
        converted: { label: "Converted", tone: "green" },
        closed: { label: "Closed", tone: "grey" },
      },
    },
    titleOf: (r) => String(r.name ?? ""),
    subtitleOf: (r) => [label({ help: "Needs help", donation: "Donation", volunteer: "Volunteer", partnership: "Partnership", general: "General" }, r.kind), r.phone].filter(Boolean).join(" · "),
    defaults: () => ({ status: "new", source: "phone" }),
    filters: [
      { label: "Open", test: open("status", ["converted", "closed"]) },
      { label: "Mine", test: (r, s) => r.assigned_to === s.member.id && open("status", ["converted", "closed"])(r) },
      { label: "All", test: () => true },
    ],
    notes: true,
  },
  {
    table: "volunteers",
    path: "volunteers",
    title: "Volunteers",
    singular: "Volunteer",
    icon: LOOKS.volunteers.icon,
    intro: "Applications from the website form and people who help on the ground.",
    fields: [
      { key: "full_name", label: "Full name", type: "text", required: true },
      { key: "phone", label: "Mobile", type: "phone", required: true },
      { key: "email", label: "Email", type: "email" },
      { key: "city", label: "City / area", type: "text" },
      { key: "pincode", label: "Pincode", type: "text" },
      { key: "profession", label: "Profession", type: "text" },
      { key: "blood_group", label: "Blood group", type: "select", options: Object.fromEntries(["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((b) => [b, b])) },
      { key: "availability", label: "Available", type: "select", options: { weekdays: "Weekdays", weekends: "Weekends", anytime: "Anytime", events: "Only for events" } },
      { key: "skills", label: "Can help with", type: "text", wide: true, placeholder: "e.g. Ration distribution, Teaching" },
      { key: "source", label: "Came from", type: "select", options: { website: "Website form", referral: "Referral", manual: "Added by team" } },
      { key: "message", label: "Their message", type: "textarea", wide: true },
    ],
    status: {
      key: "status",
      values: {
        new: { label: "New", tone: "blue" },
        contacted: { label: "Contacted", tone: "amber" },
        active: { label: "Active", tone: "green" },
        inactive: { label: "Inactive", tone: "grey" },
      },
    },
    titleOf: (r) => String(r.full_name ?? ""),
    subtitleOf: (r) => [r.profession, r.city, r.phone].filter(Boolean).join(" · "),
    defaults: () => ({ status: "new", source: "manual" }),
    filters: [
      { label: "New", test: (r) => r.status === "new" },
      { label: "Active", test: (r) => r.status === "active" },
      { label: "All", test: () => true },
    ],
    notes: true,
  },
  {
    table: "beneficiaries",
    path: "beneficiaries",
    title: "Beneficiaries",
    singular: "Beneficiary",
    icon: LOOKS.beneficiaries.icon,
    intro: "Families we support regularly (monthly ration, medicines, fees).",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "phone", label: "Phone", type: "phone" },
      { key: "category", label: "Category", type: "select", required: true, options: { widow: "Widow", orphan: "Orphan", disability: "Person with disability", elderly: "Elderly", family: "Family in need" } },
      { key: "support", label: "Support given", type: "select", options: { ration: "Monthly ration", medicine: "Medicines", fees: "School fees", mixed: "More than one" } },
      { key: "area", label: "Area", type: "text" },
      { key: "address", label: "Address", type: "textarea", wide: true },
      { key: "family_members", label: "Family members", type: "number" },
      { key: "since", label: "Supported since", type: "date" },
      { key: "referred_by", label: "Referred by", type: "text" },
      { key: "monthly", label: "On the monthly ration list", type: "checkbox" },
      { key: "active", label: "Still supported", type: "checkbox" },
      { key: "consent", label: "Agreed to share these details with the team", type: "checkbox", required: true, wide: true },
    ],
    titleOf: (r) => String(r.name ?? ""),
    subtitleOf: (r) => [label({ widow: "Widow", orphan: "Orphan", disability: "Disability", elderly: "Elderly", family: "Family" }, r.category), r.area].filter(Boolean).join(" · "),
    defaults: () => ({ monthly: true, active: true, since: today(), support: "ration" }),
    filters: [
      { label: "Active", test: (r) => !!r.active },
      { label: "Monthly ration", test: (r) => !!r.active && !!r.monthly },
      { label: "All", test: () => true },
    ],
    attachments: true,
    notes: true,
  },
  {
    table: "tasks",
    path: "tasks",
    title: "Tasks",
    singular: "Task",
    icon: LOOKS.tasks.icon,
    intro: "Who is doing what, and by when.",
    fields: [
      { key: "title", label: "Task", type: "text", required: true, wide: true },
      { key: "assigned_to", label: "Assigned to", type: "member", required: true },
      { key: "due_on", label: "Due date", type: "date" },
      { key: "priority", label: "Priority", type: "select", options: priorities },
      { key: "case_id", label: "Related case", type: "case" },
      { key: "details", label: "Details", type: "textarea", wide: true },
    ],
    status: {
      key: "status",
      values: { todo: { label: "To do", tone: "blue" }, doing: { label: "Doing", tone: "amber" }, done: { label: "Done", tone: "green" } },
    },
    titleOf: (r) => String(r.title ?? ""),
    subtitleOf: (r) => (r.due_on ? `Due ${new Date(String(r.due_on)).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : "No due date"),
    defaults: () => ({ status: "todo", priority: "normal" }),
    filters: [
      { label: "Mine", test: (r, s) => r.assigned_to === s.member.id && r.status !== "done" },
      { label: "Open", test: (r) => r.status !== "done" },
      { label: "Done", test: (r) => r.status === "done" },
    ],
    notes: true,
  },
  {
    table: "activities",
    path: "activities",
    title: "Activities",
    singular: "Activity",
    icon: LOOKS.activities.icon,
    intro: "Ration drives, camps and events, with photos and a short report (needed for 12A/80G).",
    fields: [
      { key: "title", label: "Title", type: "text", required: true, wide: true },
      { key: "kind", label: "Type", type: "select", required: true, options: { ration: "Ration drive", medical: "Medical camp", education: "Education", relief: "Relief work", awareness: "Awareness", other: "Other" } },
      { key: "held_on", label: "Date", type: "date", required: true },
      { key: "place", label: "Place", type: "text" },
      { key: "beneficiaries_count", label: "People helped", type: "number" },
      { key: "volunteers_count", label: "Volunteers", type: "number" },
      { key: "amount_spent", label: "Amount spent (₹)", type: "money" },
      { key: "report", label: "What was done", type: "textarea", wide: true, required: true },
    ],
    titleOf: (r) => String(r.title ?? ""),
    subtitleOf: (r) => [r.held_on && new Date(String(r.held_on)).toLocaleDateString("en-IN"), r.place, r.beneficiaries_count ? `${r.beneficiaries_count} people` : ""].filter(Boolean).join(" · "),
    dateKey: "held_on",
    defaults: () => ({ held_on: today() }),
    attachments: true,
    notes: true,
  },
  {
    table: "meetings",
    path: "meetings",
    title: "Meetings",
    singular: "Meeting",
    icon: LOOKS.meetings.icon,
    intro: "Board meetings, decisions and minutes.",
    managerOnly: true,
    fields: [
      { key: "title", label: "Title", type: "text", required: true, wide: true },
      { key: "held_on", label: "Date", type: "date", required: true },
      { key: "place", label: "Where / online link", type: "text" },
      { key: "attendees", label: "Present", type: "textarea", wide: true, placeholder: "Names of people present" },
      { key: "agenda", label: "Agenda", type: "textarea", wide: true },
      { key: "decisions", label: "Decisions / resolutions", type: "textarea", wide: true },
      { key: "minutes", label: "Minutes", type: "textarea", wide: true },
    ],
    titleOf: (r) => String(r.title ?? ""),
    subtitleOf: (r) => [r.held_on && new Date(String(r.held_on)).toLocaleDateString("en-IN"), r.place].filter(Boolean).join(" · "),
    dateKey: "held_on",
    defaults: () => ({ held_on: today() }),
    attachments: true,
  },
  {
    table: "notices",
    path: "notices",
    title: "Notices",
    singular: "Notice",
    icon: LOOKS.notices.icon,
    intro: "Announcements for the whole team.",
    managerOnly: true,
    fields: [
      { key: "title", label: "Title", type: "text", required: true, wide: true },
      { key: "body", label: "Message", type: "textarea", required: true, wide: true },
      { key: "until", label: "Show until", type: "date" },
      { key: "pinned", label: "Pin on the dashboard", type: "checkbox" },
    ],
    titleOf: (r) => String(r.title ?? ""),
    subtitleOf: (r) => String(r.body ?? "").slice(0, 80),
    defaults: () => ({ pinned: true }),
  },
  {
    table: "documents",
    path: "documents",
    title: "Documents",
    singular: "Document",
    icon: LOOKS.documents.icon,
    intro: "Registration, tax and bank papers, with renewal dates.",
    managerOnly: true,
    fields: [
      { key: "title", label: "Document", type: "text", required: true, placeholder: "e.g. Certificate of Incorporation" , wide: true },
      { key: "doc_type", label: "Type", type: "select", options: { registration: "Registration", tax: "Tax (12A / 80G / PAN)", bank: "Bank", legal: "Legal / deed", other: "Other" } },
      { key: "number", label: "Number", type: "text" },
      { key: "issued_on", label: "Issued on", type: "date" },
      { key: "valid_until", label: "Valid until", type: "date", hint: "Shown on the dashboard 60 days before it expires." },
      { key: "notes", label: "Notes", type: "textarea", wide: true },
    ],
    titleOf: (r) => String(r.title ?? ""),
    subtitleOf: (r) => [r.number, r.valid_until && `valid till ${new Date(String(r.valid_until)).toLocaleDateString("en-IN")}`].filter(Boolean).join(" · "),
    attachments: true,
  },
  {
    table: "events",
    path: "calendar",
    title: "Calendar",
    singular: "Date",
    icon: LOOKS.events.icon,
    intro: "Deadlines and important dates: 12A/80G filing, audit, ITR, meetings.",
    managerOnly: true,
    fields: [
      { key: "title", label: "What", type: "text", required: true, wide: true },
      { key: "on_date", label: "Date", type: "date", required: true },
      { key: "kind", label: "Type", type: "select", options: { deadline: "Deadline", meeting: "Meeting", drive: "Drive / event", renewal: "Renewal", other: "Other" } },
      { key: "notes", label: "Notes", type: "textarea", wide: true },
      { key: "done", label: "Done", type: "checkbox" },
    ],
    titleOf: (r) => String(r.title ?? ""),
    subtitleOf: (r) => (r.on_date ? new Date(String(r.on_date)).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : ""),
    dateKey: "on_date",
    defaults: () => ({ kind: "deadline" }),
    filters: [
      { label: "Upcoming", test: (r) => !r.done && String(r.on_date) >= today() },
      { label: "Overdue", test: (r) => !r.done && String(r.on_date) < today() },
      { label: "All", test: () => true },
    ],
  },
];

export const moduleByPath = (p: string) => MODULES.find((m) => m.path === p);
export const moduleByTable = (t: string) => MODULES.find((m) => m.table === t);
