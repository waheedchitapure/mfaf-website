import { useState, useSyncExternalStore } from "react";
import { Download, MessageCircle, Share2 } from "lucide-react";
import { canPrompt, isAndroid, isInApp, isIos, isStandalone, promptInstall, subscribe } from "~/lib/install";

const appUrl = () => new URL(import.meta.env.BASE_URL, location.origin).href;

/** "Install app" button with the right steps for each phone, plus share-to-team. */
export function InstallApp() {
  const ready = useSyncExternalStore(subscribe, canPrompt);
  const [help, setHelp] = useState(false);
  const installed = isStandalone();
  const url = appUrl();
  const message = `MFAF members app: ${url}\nAndroid: Chrome me kholein, phir "Install app" dabayein.\niPhone: Safari me kholein, Share > Add to Home Screen.`;

  return (
    <div className="card p-4 text-start">
      {!installed && (
        <>
          <button type="button" className="btn-gold w-full" onClick={() => (ready ? promptInstall() : setHelp((v) => !v))}>
            <Download className="h-5 w-5" /> Install app on this phone
          </button>
          {isInApp && (
            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-[13.5px] text-amber-900">
              Aap ne link WhatsApp ke andar khola hai. Upar <b>⋮</b> dabakar <b>Open in Chrome</b> (iPhone: <b>Open in Safari</b>) karein, phir install karein.
            </p>
          )}
          {help && !ready && (
            <ol className="mt-3 list-decimal space-y-1.5 ps-5 text-[14px] text-navy-800">
              {isIos ? (
                <>
                  <li>Ye link <b>Safari</b> me kholein.</li>
                  <li>Neeche <b>Share</b> <Share2 className="inline h-4 w-4" /> button dabayein.</li>
                  <li><b>Add to Home Screen</b> chunein, phir <b>Add</b>.</li>
                </>
              ) : (
                <>
                  <li>Ye link <b>{isAndroid ? "Chrome" : "Chrome ya Edge"}</b> me kholein.</li>
                  <li>Upar <b>⋮</b> menu dabayein.</li>
                  <li><b>Install app</b> ya <b>Add to Home screen</b> chunein.</li>
                </>
              )}
            </ol>
          )}
        </>
      )}
      <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={`btn-ghost w-full ${installed ? "" : "mt-2"}`}>
        <MessageCircle className="h-5 w-5 text-emerald-600" /> Send app link to a member
      </a>
    </div>
  );
}
