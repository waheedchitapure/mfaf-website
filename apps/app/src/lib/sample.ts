/**
 * Sample data for demo mode, so the team can see how every screen looks.
 * Everything here is invented. Dates are relative to today so it never looks stale.
 */

const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-CA");
};
const at = (offset: number) => new Date(Date.now() + offset * 864e5).toISOString();
const month = (offset: number) => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return d.toLocaleDateString("en-CA").slice(0, 7);
};

const admin = "u-admin", approver = "u-approver", member = "u-member";
const row = <T extends object>(id: string, offset: number, by: string, data: T) => ({ id, created_by: by, created_at: at(offset), updated_at: at(offset), ...data });

export function sampleData(receipt: (date: string, n: number) => string) {
  const donation = (i: number, offset: number, donor_name: string, amount: number, mode: string, purpose: string, extra: object = {}) =>
    row(`s-don-${i}`, offset, admin, {
      donated_on: day(offset), donor_name, amount, mode, purpose, status: "approved", company: null,
      donor_pan: null, donor_phone: null, donor_address: null, reference: mode === "cash" ? null : `SAMPLE-UTR-${1000 + i}`, notes: null, receipt_no: null, ...extra,
    });
  const donations = [
    donation(1, -75, "Sample Donor A", 15000, "bank", "ration"),
    donation(2, -52, "Sample Donor B", 25000, "upi", "medical"),
    donation(3, -40, "Sample Traders (CSR)", 50000, "bank", "education", { company: "Sample Traders Pvt Ltd" }),
    donation(4, -21, "Sample Donor C", 5000, "upi", "general"),
    donation(5, -9, "Sample Donor D", 2000, "cash", "ration"),
    donation(6, -3, "Sample Donor E", 11000, "bank", "medical"),
    donation(7, 0, "Sample Donor F", 7500, "upi", "general", { status: "pending", created_by: member }),
  ];
  donations.filter((d) => d.status === "approved").forEach((d, i) => (d.receipt_no = receipt(d.donated_on, i + 1) as never));

  const expense = (i: number, offset: number, paid_to: string, amount: number, category: string, extra: object = {}) =>
    row(`s-exp-${i}`, offset, approver, {
      spent_on: day(offset), paid_to, amount, category, mode: "bank", reference: `SAMPLE-PAY-${2000 + i}`, description: null,
      bill_path: null, case_id: null, status: "approved", review_note: null, ...extra,
    });
  const expenses = [
    expense(1, -68, "Sample Kirana Store", 12600, "ration", { description: "Ration kits for 30 families" }),
    expense(2, -45, "Sample Hospital", 18000, "medical", { description: "Surgery bill", case_id: "s-case-4" }),
    expense(3, -30, "Sample High School", 9500, "education", { description: "School fees, 2 students" }),
    expense(4, -12, "Sample Kirana Store", 13200, "ration", { description: "Monthly ration kits" }),
    expense(5, -5, "Sample Diagnostics", 6400, "medical", { description: "Scans and tests", case_id: "s-case-1" }),
    expense(6, -1, "Sample Print Shop", 1800, "admin", { description: "Banner and receipt book", status: "pending", created_by: member }),
  ];

  const kase = (i: number, offset: number, data: object) =>
    row(`s-case-${i}`, offset, member, {
      beneficiary_phone: `900000010${i}`, area: "Kondhwa", address: null, family_members: 4, monthly_income: 6000, referred_by: "Sample referrer",
      assigned_to: "m-member", next_follow_up: null, consent: true, priority: "normal", ...data,
    });
  const cases = [
    kase(1, -6, { title: "Kidney stone surgery support", case_type: "medical", priority: "urgent", status: "approved", beneficiary_name: "Sample Person 1", amount_needed: 30000, next_follow_up: day(0), description: "Sample: surgery advised, hospital estimate received." }),
    kase(2, -3, { title: "School fees for two children", case_type: "education", status: "verifying", beneficiary_name: "Sample Person 2", amount_needed: 14000, assigned_to: "m-approver", next_follow_up: day(2), description: "Sample: fees due this month." }),
    kase(3, -1, { title: "Widow pension paperwork", case_type: "widow", status: "new", beneficiary_name: "Sample Person 3", amount_needed: 0, assigned_to: null, area: "Camp", description: "Sample: needs help applying for the government scheme." }),
    kase(4, -48, { title: "Heart surgery follow-up", case_type: "medical", status: "closed", beneficiary_name: "Sample Person 4", amount_needed: 18000, description: "Sample: completed and closed." }),
    kase(5, -10, { title: "Wheelchair for elderly person", case_type: "disability", status: "in_progress", beneficiary_name: "Sample Person 5", amount_needed: 7000, area: "Parvati", description: "Sample: vendor identified." }),
  ];

  const tasks = [
    row("s-task-1", -4, admin, { title: "Collect hospital estimate and bills", assigned_to: "m-member", due_on: day(-1), priority: "urgent", status: "doing", case_id: "s-case-1", details: null }),
    row("s-task-2", -2, approver, { title: "Visit family for verification", assigned_to: "m-member", due_on: day(1), priority: "normal", status: "todo", case_id: "s-case-2", details: null }),
    row("s-task-3", -2, admin, { title: "Get 3 quotes for ration kits", assigned_to: "m-approver", due_on: day(5), priority: "normal", status: "todo", case_id: null, details: null }),
    row("s-task-4", -8, admin, { title: "Make WhatsApp poster for ration drive", assigned_to: "m-member", due_on: day(-3), priority: "low", status: "done", case_id: null, details: null }),
    row("s-task-5", -1, admin, { title: "Open bank account: submit KYC", assigned_to: "m-admin", due_on: day(3), priority: "urgent", status: "todo", case_id: null, details: null }),
  ];

  const enquiries = [
    row("s-enq-1", 0, member, { name: "Sample Caller 1", phone: "9000000201", kind: "help", source: "phone", status: "new", assigned_to: null, follow_up_on: null, email: null, message: "Sample: asking for medical help." }),
    row("s-enq-2", -2, member, { name: "Sample Caller 2", phone: "9000000202", kind: "donation", source: "whatsapp", status: "follow_up", assigned_to: "m-member", follow_up_on: day(0), email: null, message: "Sample: wants to donate ration." }),
    row("s-enq-3", -6, approver, { name: "Sample Company", phone: "9000000203", kind: "partnership", source: "website", status: "contacted", assigned_to: "m-admin", follow_up_on: day(4), email: "csr@example.com", message: "Sample: CSR discussion." }),
  ];

  const volunteers = [
    row("s-vol-1", 0, member, { full_name: "Sample Volunteer 1", phone: "9000000301", city: "Pune", pincode: "411048", profession: "Student", blood_group: "B+", skills: "Ration distribution, Social media", source: "website", status: "new", availability: "weekends", email: null, message: "Sample: I want to help on Sundays." }),
    row("s-vol-2", -12, admin, { full_name: "Sample Volunteer 2", phone: "9000000302", city: "Pune", pincode: "411001", profession: "Teacher", blood_group: "O+", skills: "Teaching", source: "referral", status: "active", availability: "weekends", email: null, message: null }),
    row("s-vol-3", -30, admin, { full_name: "Sample Volunteer 3", phone: "9000000303", city: "Mumbai", pincode: "400010", profession: "Doctor / medical", blood_group: "A+", skills: "Medical support", source: "manual", status: "active", availability: "events", email: null, message: null }),
  ];

  const families: [string, string, string, string][] = [
    ["Sample Family 1", "widow", "Kondhwa", "ration"], ["Sample Family 2", "elderly", "Camp", "mixed"], ["Sample Family 3", "orphan", "Kondhwa", "fees"],
    ["Sample Family 4", "disability", "Parvati", "medicine"], ["Sample Family 5", "family", "Kondhwa", "ration"], ["Sample Family 6", "widow", "Camp", "ration"],
  ];
  const beneficiaries = families.map(([name, category, area, support], i) =>
    row(`s-ben-${i + 1}`, -200 + i, admin, { name, category, area, support, phone: `900000040${i + 1}`, family_members: 3 + (i % 3), since: day(-200 + i), monthly: true, active: true, consent: true, address: null, referred_by: null }));
  const ration = [
    ...beneficiaries.map((b, i) => row(`s-rat-p${i}`, -30, member, { beneficiary_id: b.id, month: month(-1), given_on: day(-30), items: null })),
    ...beneficiaries.slice(0, 4).map((b, i) => row(`s-rat-c${i}`, -2, member, { beneficiary_id: b.id, month: month(0), given_on: day(-2), items: null })),
  ];

  const activities = [
    row("s-act-1", -12, approver, { title: "Monthly ration distribution", kind: "ration", held_on: day(-12), place: "Kondhwa", beneficiaries_count: 30, volunteers_count: 8, amount_spent: 13200, report: "Sample: ration kits given to 30 families." }),
    row("s-act-2", -34, approver, { title: "Free eye check-up camp", kind: "medical", held_on: day(-34), place: "Camp, Pune", beneficiaries_count: 65, volunteers_count: 6, amount_spent: 4500, report: "Sample: 65 people checked, 9 referred for surgery." }),
  ];
  const meetings = [
    row("s-meet-1", -15, approver, { title: "Monthly team meeting", held_on: day(-15), place: "Online", attendees: "Sample: Admin, Approver, Member", agenda: "Sample: ration plan, bank account, website", decisions: "Sample: ₹15,000 approved for monthly ration.", minutes: null }),
  ];
  const notices = [
    row("s-not-1", -1, admin, { title: "Ration drive this Sunday", body: "Sample notice: all volunteers please reach by 9 am and bring your safety jacket.", pinned: true, until: day(6) }),
  ];
  const documents = [
    row("s-doc-1", -20, admin, { title: "Certificate of Incorporation (sample)", doc_type: "registration", number: "SAMPLE-CIN", issued_on: day(-40), valid_until: null, notes: null }),
    row("s-doc-2", -18, admin, { title: "Provisional 80G (sample)", doc_type: "tax", number: "SAMPLE-80G", issued_on: day(-18), valid_until: day(50), notes: "Sample entry to show the expiry reminder." }),
  ];
  const events = [
    row("s-evt-1", -5, admin, { title: "Apply for NGO Darpan ID", on_date: day(9), kind: "deadline", notes: null, done: false }),
    row("s-evt-2", -5, admin, { title: "Team meeting", on_date: day(16), kind: "meeting", notes: null, done: false }),
    row("s-evt-3", -40, admin, { title: "Register the foundation", on_date: day(-10), kind: "deadline", notes: null, done: true }),
  ];
  const notes = [
    row("s-note-1", -4, member, { entity: "cases", entity_id: "s-case-1", body: "Sample: visited the family and checked the documents." }),
    row("s-note-2", -2, approver, { entity: "cases", entity_id: "s-case-1", body: "Sample: approved. Pay the hospital directly." }),
  ];

  const members = [
    { id: "m-s1", email: "sample1@demo.local", full_name: "Sample Member 1", phone: "9000000501", role: "member", active: true, user_id: "u-s1" },
    { id: "m-s2", email: "sample2@demo.local", full_name: "Sample Member 2", phone: "9000000502", role: "member", active: true, user_id: "u-s2" },
  ];

  return { members, donations, expenses, cases, tasks, enquiries, volunteers, beneficiaries, ration, activities, meetings, notices, documents, events, notes };
}
