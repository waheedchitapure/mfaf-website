import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";
import type { Route } from "./+types/volunteer";
import { dictFor, langFromPath, localePath, useLang } from "~/i18n";
import en from "~/i18n/en";
import { seo } from "~/seo";
import { site } from "~/site";

export function meta({ location }: Route.MetaArgs) {
  const t = dictFor(langFromPath(location.pathname));
  return seo(location.pathname, "/volunteer", t.volunteer.metaTitle, t.volunteer.metaDesc);
}

const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const field =
  "mt-2 w-full rounded-xl border border-navy-800/15 bg-white px-4 py-3 text-[16px] text-ink outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-300/50";

type Status = "idle" | "sending" | "ready" | "sent" | "error";

export default function Volunteer() {
  const { lang, t } = useLang();
  const v = t.volunteer;
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    // Applications are always written in English so the team reads one format.
    const list = en.volunteer;
    const application = {
      name: get("name"),
      mobile: get("mobile"),
      email: get("email"),
      city: get("city"),
      pincode: get("pincode"),
      profession: list.professions[Number(get("profession"))] ?? "",
      bloodGroup: get("blood"),
      helpWith: data.getAll("help").map((i) => list.helps[Number(i)]),
      message: get("message"),
    };

    if (site.supabase) {
      setStatus("sending");
      try {
        const res = await fetch(`${site.supabase.url}/rest/v1/volunteers`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: site.supabase.anonKey,
            Authorization: `Bearer ${site.supabase.anonKey}`,
            Prefer: "return=minimal",
          },
          body: JSON.stringify({
            full_name: application.name,
            phone: application.mobile,
            email: application.email || null,
            city: application.city,
            pincode: application.pincode,
            profession: application.profession,
            blood_group: application.bloodGroup || null,
            skills: application.helpWith.join(", ") || null,
            message: application.message || null,
            source: "website",
            status: "new",
          }),
        });
        setStatus(res.ok ? "sent" : "error");
      } catch {
        setStatus("error");
      }
      return;
    }

    // No server yet: hand the filled form to WhatsApp (once a number is set) or email.
    const text = [
      "Volunteer application",
      `Name: ${application.name}`,
      `Mobile: ${application.mobile}`,
      `Email: ${application.email || "-"}`,
      `City: ${application.city} ${application.pincode}`,
      `Profession: ${application.profession}`,
      `Blood group: ${application.bloodGroup || "-"}`,
      `Can help with: ${application.helpWith.join(", ") || "-"}`,
      `Message: ${application.message || "-"}`,
    ].join("\n");
    window.location.href = site.phone
      ? `https://wa.me/${site.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`
      : `mailto:${site.email}?subject=${encodeURIComponent("Volunteer application")}&body=${encodeURIComponent(text)}`;
    setStatus("ready");
  }

  return (
    <>
      <section className="grain relative overflow-hidden bg-navy-900 pt-36 pb-28 text-gold-50 lg:pt-44 lg:pb-36">
        <div className="pointer-events-none absolute -top-40 start-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-teal-deep/70 blur-[130px] rtl:translate-x-1/2" />
        <div className="relative mx-auto max-w-3xl px-5 text-center">
          <Link to={localePath(lang, "/")} className="inline-flex items-center gap-2 text-[14px] text-gold-100/60 hover:text-gold-100">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t.common.backHome}
          </Link>
          <p className="mt-8 text-[12.5px] font-bold tracking-[0.28em] text-gold-300 uppercase">{v.kicker}</p>
          <h1 className="mt-4 font-display text-[clamp(2.2rem,6vw,4.2rem)] leading-[1.08] font-medium">
            <span className="text-gold-gradient">{v.title}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-gold-50/70">{v.sub}</p>
        </div>
      </section>

      <section className="relative flow-root bg-ivory pb-24">
        <div className="relative mx-auto -mt-16 max-w-3xl px-5">
          <form onSubmit={onSubmit} className="rounded-[28px] border border-navy-800/10 bg-white p-6 shadow-[0_40px_80px_-50px_rgba(10,28,46,.6)] sm:p-10">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-[14px] font-semibold text-navy-800">
                {v.name} *
                <input name="name" required autoComplete="name" maxLength={80} className={field} />
              </label>
              <label className="text-[14px] font-semibold text-navy-800">
                {v.mobile} *
                <input name="mobile" type="tel" required inputMode="numeric" autoComplete="tel-national" pattern="[0-9]{10}" maxLength={10} title={v.mobile_hint} dir="ltr" className={field} />
              </label>
              <label className="text-[14px] font-semibold text-navy-800">
                {v.email}
                <input name="email" type="email" autoComplete="email" maxLength={120} dir="ltr" className={field} />
              </label>
              <label className="text-[14px] font-semibold text-navy-800">
                {v.city} *
                <input name="city" required maxLength={80} className={field} />
              </label>
              <label className="text-[14px] font-semibold text-navy-800">
                {v.pincode} *
                <input name="pincode" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} dir="ltr" autoComplete="postal-code" className={field} />
              </label>
              <label className="text-[14px] font-semibold text-navy-800">
                {v.profession} *
                <select name="profession" required defaultValue="" className={field}>
                  <option value="" disabled>{v.choose}</option>
                  {v.professions.map((p, i) => (
                    <option key={p} value={i}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="text-[14px] font-semibold text-navy-800">
                {v.blood}
                <select name="blood" defaultValue="" className={field}>
                  <option value="">{v.choose}</option>
                  {bloodGroups.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset className="mt-7">
              <legend className="text-[14px] font-semibold text-navy-800">{v.help}</legend>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {v.helps.map((h, i) => (
                  <label key={h} className="cursor-pointer">
                    <input type="checkbox" name="help" value={i} className="peer sr-only" />
                    <span className="inline-block rounded-full border border-navy-800/15 px-4 py-2 text-[14px] text-muted transition peer-checked:border-navy-800 peer-checked:bg-navy-800 peer-checked:text-gold-200 peer-focus-visible:ring-2 peer-focus-visible:ring-gold-400">
                      {h}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="mt-7 block text-[14px] font-semibold text-navy-800">
              {v.message}
              <textarea name="message" rows={3} maxLength={500} className={field} />
            </label>

            <label className="mt-6 flex items-start gap-3 text-[14px] leading-relaxed text-muted">
              <input type="checkbox" required className="mt-1 h-5 w-5 shrink-0 accent-navy-800" />
              {v.consent}
            </label>

            <button
              type="submit"
              disabled={status === "sending"}
              className="mt-8 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 px-8 py-4 text-[16px] font-bold text-navy-900 transition hover:brightness-110 disabled:opacity-60"
            >
              <Send className="h-5 w-5 rtl:-scale-x-100" />
              {status === "sending" ? v.sending : v.submit}
            </button>

            <p aria-live="polite" className="mt-4 text-center text-[14px]">
              {(status === "ready" || status === "sent") && (
                <span className="inline-flex items-start gap-2 text-navy-800">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                  {status === "sent" ? v.sent : v.done}
                </span>
              )}
              {status === "error" && <span className="text-red-700">{v.error}</span>}
              {status === "idle" && <span className="text-muted">{v.privacy}</span>}
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
