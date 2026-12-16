import { Link } from "react-router";
import { Download, LogOut, RotateCcw } from "lucide-react";
import { useApp } from "~/lib/app";
import { LOOKS, type Look } from "~/lib/looks";
import { roleLabel } from "~/lib/rules";
import { IconTile } from "~/components/IconTile";

interface Tile { to: string; label: string; hint: string; look: Look }

export default function More() {
  const { backend, session } = useApp();
  const m = session!.member;
  const groups: { title: string; tiles: Tile[] }[] = [
    {
      title: "Help work · madad",
      tiles: [
        { to: "/m/cases", label: "Cases", hint: "Madad ki request", look: LOOKS.cases },
        { to: "/m/enquiries", label: "Enquiries", hint: "Call / WhatsApp", look: LOOKS.enquiries },
        { to: "/m/beneficiaries", label: "Beneficiaries", hint: "Parivaar", look: LOOKS.beneficiaries },
        { to: "/ration", label: "Monthly ration", hint: "Har mahine", look: LOOKS.ration },
      ],
    },
    {
      title: "Money · hisab",
      tiles: [
        { to: "/donations", label: "Donations", hint: "Paisa aaya", look: LOOKS.donations },
        { to: "/expenses", label: "Expenses", hint: "Paisa gaya", look: LOOKS.expenses },
        { to: "/reports", label: "Reports", hint: "Excel / CA", look: LOOKS.reports },
      ],
    },
    {
      title: "Team",
      tiles: [
        { to: "/m/tasks", label: "Tasks", hint: "Kaam", look: LOOKS.tasks },
        { to: "/m/volunteers", label: "Volunteers", hint: "Saathi", look: LOOKS.volunteers },
        { to: "/m/activities", label: "Activities", hint: "Photo / report", look: LOOKS.activities },
        { to: "/m/meetings", label: "Meetings", hint: "Faisle", look: LOOKS.meetings },
      ],
    },
    {
      title: "Office",
      tiles: [
        { to: "/m/notices", label: "Notices", hint: "Elaan", look: LOOKS.notices },
        { to: "/m/documents", label: "Documents", hint: "Kaagaz", look: LOOKS.documents },
        { to: "/m/calendar", label: "Calendar", hint: "Tareekh", look: LOOKS.events },
        ...(m.role === "admin"
          ? [
              { to: "/members", label: "Members", hint: "Team list", look: LOOKS.members },
              { to: "/activity", label: "Activity log", hint: "Kisne kya kiya", look: LOOKS.activity },
            ]
          : []),
      ],
    },
  ];

  return (
    <>
      <div className="card flex items-center gap-4 p-4">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-navy-800 text-lg font-bold text-gold-200">{m.full_name.slice(0, 1)}</span>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-navy-800">{m.full_name}</p>
          <p className="truncate text-[13.5px] text-muted">{m.email || "Demo user"} · {roleLabel[m.role]}</p>
        </div>
      </div>

      {groups.map((g) => (
        <section key={g.title} className="mt-5">
          <h2 className="mb-2 text-[13px] font-bold text-muted">{g.title}</h2>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
            {g.tiles.map((t) => (
              <Link key={t.to} to={t.to} className="card flex flex-col items-center gap-2 px-1.5 py-3.5 text-center transition hover:-translate-y-0.5 hover:shadow-md active:scale-[.97]">
                <IconTile look={t.look} size="lg" />
                <span className="leading-tight">
                  <span className="block text-[13px] font-semibold text-navy-800">{t.label}</span>
                  <span className="mt-0.5 block text-[11.5px] text-muted">{t.hint}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <div className="card mt-6 p-5">
        <p className="flex items-center gap-2 font-semibold text-navy-800"><Download className="h-5 w-5 text-gold-600" /> Install on your phone</p>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-[14px] text-muted">
          <li>Android (Chrome): menu ⋮ → <b>Add to Home screen</b> / <b>Install app</b></li>
          <li>iPhone (Safari): Share → <b>Add to Home Screen</b></li>
        </ul>
        <p className="mt-2 text-[13px] text-muted">No Play Store needed. It opens like a normal app.</p>
      </div>

      <div className="mt-4 space-y-2">
        <button type="button" className="btn-ghost w-full text-red-700" onClick={() => backend.signOut()}><LogOut className="h-5 w-5" /> Log out</button>
        {backend.mode === "demo" && (
          <button type="button" className="w-full py-2 text-[13.5px] text-muted underline" onClick={async () => { if (confirm("Delete all demo data in this browser?")) (await import("~/lib/demo")).resetDemo(); }}>
            <RotateCcw className="me-1 inline h-4 w-4" /> Reset demo data
          </button>
        )}
      </div>
    </>
  );
}
