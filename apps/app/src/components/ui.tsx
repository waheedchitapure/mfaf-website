import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft, Plus } from "lucide-react";
import type { Status } from "~/lib/types";
import { statusLabel } from "~/lib/rules";

export function PageTitle({ title, back, action }: { title: string; back?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      {back && (
        <Link to={back} className="grid h-10 w-10 place-items-center rounded-full border border-navy-800/10 bg-white" aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </Link>
      )}
      <h1 className="flex-1 text-[22px] font-bold text-navy-800">{title}</h1>
      {action}
    </div>
  );
}

const statusStyle: Record<Status, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-slate-200 text-slate-700",
};
export function StatusPill({ status }: { status: Status }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${statusStyle[status]}`}>{statusLabel[status]}</span>;
}

export function Fab({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="btn-gold fixed right-4 bottom-24 z-30 shadow-xl lg:static lg:shadow-none" aria-label={label}>
      <Plus className="h-5 w-5" />
      {label}
    </Link>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="card p-8 text-center text-[15px] text-muted">{children}</p>;
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-800">{children}</p>;
}
