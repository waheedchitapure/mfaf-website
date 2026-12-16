import {
  CalendarDays, Camera, ChartColumn, ClipboardCheck, FileText, FolderHeart, HandCoins, HeartHandshake, History, HouseHeart,
  IdCard, ListChecks, Megaphone, PhoneCall, Presentation, ReceiptIndianRupee, ShoppingBasket, Wallet, type LucideIcon,
} from "lucide-react";

export interface Look {
  icon: LucideIcon;
  /** Solid colour of the section; soft backgrounds are mixed from it. */
  color: string;
}

/** Each section has its own shape and colour, so people find it without reading. */
export const LOOKS = {
  cases: { icon: FolderHeart, color: "#e11d48" },
  enquiries: { icon: PhoneCall, color: "#0284c7" },
  beneficiaries: { icon: HouseHeart, color: "#c2410c" },
  ration: { icon: ShoppingBasket, color: "#65a30d" },
  tasks: { icon: ListChecks, color: "#7c3aed" },
  volunteers: { icon: HeartHandshake, color: "#059669" },
  activities: { icon: Camera, color: "#db2777" },
  meetings: { icon: Presentation, color: "#4f46e5" },
  notices: { icon: Megaphone, color: "#d97706" },
  documents: { icon: FileText, color: "#475569" },
  events: { icon: CalendarDays, color: "#dc2626" },
  money: { icon: Wallet, color: "#a16207" },
  donations: { icon: HandCoins, color: "#15803d" },
  expenses: { icon: ReceiptIndianRupee, color: "#be123c" },
  approvals: { icon: ClipboardCheck, color: "#b45309" },
  reports: { icon: ChartColumn, color: "#1d4ed8" },
  members: { icon: IdCard, color: "#0f766e" },
  activity: { icon: History, color: "#64748b" },
} satisfies Record<string, Look>;
