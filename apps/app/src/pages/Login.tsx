import { useEffect, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { useApp } from "~/lib/app";
import type { Member } from "~/lib/types";
import { roleLabel } from "~/lib/rules";
import { ErrorNote } from "~/components/ui";
import { InstallApp } from "~/components/InstallApp";

export default function Login() {
  const { backend } = useApp();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoUsers, setDemoUsers] = useState<Member[]>([]);

  useEffect(() => {
    if (backend.mode === "demo") setDemoUsers(DEMO);
  }, [backend]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onEmail = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      await backend.sendCode(email);
      setStep("code");
    });
  };
  const onCode = (e: FormEvent) => {
    e.preventDefault();
    run(() => backend.verifyCode(email, code));
  };

  return (
    <div className="grid min-h-svh place-items-center bg-navy-900 px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center text-gold-100">
          <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="" className="mx-auto h-36 w-36" />
          <h1 className="mt-2 font-brand font-bold leading-tight text-brand-gold">
            <span className="block text-2xl tracking-wide">MERCY FOR ALL</span>
            <span className="block text-lg tracking-[0.14em]">FOUNDATION</span>
          </h1>
          <p className="mt-3 text-gold-100/60">Members area</p>
        </div>

        <div className="mt-8 rounded-3xl bg-white p-6 shadow-2xl">
          {backend.mode === "demo" ? (
            <>
              <p className="text-[15px] font-semibold text-navy-800">Demo mode</p>
              <p className="mt-1 text-[14px] text-muted">Pick a role to try the app. All data here is a made-up sample. Please do not enter real details: they stay only on this device.</p>
              <div className="mt-5 grid gap-2.5">
                {demoUsers.map((m) => (
                  <button key={m.id} type="button" disabled={busy} onClick={() => run(() => backend.demoSignIn!(m.id))} className="btn-ghost justify-between">
                    <span>{roleLabel[m.role]}</span>
                    <span className="text-[13px] font-normal text-muted">{roleHint[m.role]}</span>
                  </button>
                ))}
              </div>
            </>
          ) : step === "email" ? (
            <form onSubmit={onEmail}>
              <label className="label">
                Your email
                <input className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <button className="btn-gold mt-5 w-full" disabled={busy}>{busy ? "Sending…" : "Send login code"}</button>
              <p className="mt-4 text-[13px] text-muted">Only members added by the admin can log in.</p>
            </form>
          ) : (
            <form onSubmit={onCode}>
              <p className="text-[14px] text-muted">We sent a 6-digit code to <b className="text-navy-800">{email}</b>.</p>
              <label className="label mt-4">
                Code
                <input className="field tracking-[0.5em]" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value)} />
              </label>
              <button className="btn-gold mt-5 w-full" disabled={busy}>{busy ? "Checking…" : "Log in"}</button>
              <button type="button" className="mt-3 w-full text-[14px] text-muted underline" onClick={() => setStep("email")}>Use a different email</button>
            </form>
          )}
          {error && <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>}
        </div>
        <div className="mt-4"><InstallApp /></div>
        <p className="mt-6 flex items-center justify-center gap-2 text-[12.5px] text-gold-100/50">
          <ShieldCheck className="h-4 w-4" /> Private to foundation members
        </p>
      </div>
    </div>
  );
}

const roleHint = { admin: "everything", approver: "approves entries", member: "adds entries" } as const;
const DEMO: Member[] = [
  { id: "m-admin", email: "", full_name: "", phone: null, role: "admin", active: true, user_id: null },
  { id: "m-approver", email: "", full_name: "", phone: null, role: "approver", active: true, user_id: null },
  { id: "m-member", email: "", full_name: "", phone: null, role: "member", active: true, user_id: null },
];
