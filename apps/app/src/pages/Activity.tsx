import { Navigate } from "react-router";
import { useApp, useData } from "~/lib/app";
import type { AuditEntry, Member } from "~/lib/types";
import { Empty, PageTitle } from "~/components/ui";

export default function Activity() {
  const { session } = useApp();
  const { data } = useData(async (b) => ({ log: await b.listAudit(), members: await b.listMembers() }), { log: [] as AuditEntry[], members: [] as Member[] });
  if (session!.member.role !== "admin") return <Navigate to="/more" replace />;
  const who = (id: string | null) => data.members.find((m) => m.user_id === id)?.full_name ?? "Someone";
  return (
    <>
      <PageTitle title="Activity log" back="/more" />
      {data.log.length === 0 && <Empty>No activity yet.</Empty>}
      <ol className="card divide-y divide-navy-800/5">
        {data.log.map((a) => (
          <li key={a.id} className="p-4 text-[14px]">
            <b className="text-navy-800">{who(a.user_id)}</b> {a.action} {a.table_name.replace(/s$/, "")}
            <span className="block text-[12.5px] text-muted">{new Date(a.at).toLocaleString("en-IN")}</span>
          </li>
        ))}
      </ol>
    </>
  );
}
