import { Links, Meta, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse, useLocation } from "react-router";
import type { Route } from "./+types/root";
import { dirOf, langFromPath } from "./i18n";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { MotionLayer } from "./components/MotionLayer";
import { MobileDonateBar } from "./components/MobileDonateBar";
import "./app.css";

const base = import.meta.env.BASE_URL;
// The temporary preview build must not show up in Google.
const isPreview = import.meta.env.VITE_PREVIEW === "1";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: `${base}favicon.svg`, type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: `${base}apple-touch-icon.png` },
  { rel: "manifest", href: `${base}site.webmanifest` },
];

// Runs before first paint: hides reveal targets only when animation will actually play.
const motionBoot = `(function(){try{var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('anim');setTimeout(function(){if(!window.__mfafMotion)d.classList.remove('anim')},3500)}}catch(e){}})();`;

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);
  return (
    <html lang={lang} dir={dirOf(lang)} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#0a1c2e" />
        <script dangerouslySetInnerHTML={{ __html: motionBoot }} />
        {isPreview && <meta name="robots" content="noindex" />}
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <MotionLayer />
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <MobileDonateBar />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="grid min-h-svh place-items-center bg-navy-900 px-6 text-center text-gold-100">
      <div>
        <p className="font-display text-7xl text-gold-gradient">{notFound ? "404" : "Oops"}</p>
        <p className="mt-4 text-gold-100/70">{notFound ? "This page does not exist." : "Something went wrong."}</p>
        <a href={base} className="mt-8 inline-block rounded-full bg-gold-400 px-6 py-3 font-semibold text-navy-900">
          Mercy For All Foundation
        </a>
      </div>
    </main>
  );
}
