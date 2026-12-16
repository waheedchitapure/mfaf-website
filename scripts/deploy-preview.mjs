// Builds the site for GitHub Pages and pushes it to the gh-pages branch of "origin".
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const git = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const remote = git(["remote", "get-url", "origin"]);
const [, owner, repo] = remote.match(/github\.com[:/]([^/]+)\/(.+?)(\.git)?$/);
const host = `${owner.replace(/^.*@/, "")}.github.io`;
const base = `/${repo}/`;

execFileSync("npm", ["run", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, BASE_PATH: base, VITE_PREVIEW: "1", VITE_ASSET_URL: `https://${host}/${repo}` },
});

// Member app, demo mode (sample data only), served under /<repo>/app/.
execFileSync("npm", ["run", "build:app"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, BASE_PATH: `${base}app/`, VITE_SUPABASE_URL: "", VITE_SUPABASE_ANON_KEY: "" },
});

const client = "apps/web/build/client";
const src = existsSync(join(client, repo, "index.html")) ? join(client, repo) : client;
const out = mkdtempSync(join(tmpdir(), "mfaf-pages-"));
cpSync(client, out, { recursive: true, filter: (p) => !p.startsWith(join(client, repo)) });
if (src !== client) cpSync(src, out, { recursive: true });
cpSync(join(out, "__spa-fallback.html"), join(out, "404.html"));
cpSync("apps/app/dist", join(out, "app"), { recursive: true });
// Pages has one 404.html for the whole site: send app deep links back into the app.
const notFound = join(out, "404.html");
const appBase = `${base}app/`;
writeFileSync(
  notFound,
  readFileSync(notFound, "utf8").replace(
    "<head>",
    `<head><script>if(location.pathname.indexOf(${JSON.stringify(appBase)})===0){sessionStorage.setItem("mfaf-path",location.pathname+location.search);location.replace(${JSON.stringify(appBase)})}</script>`,
  ),
);
writeFileSync(join(out, ".nojekyll"), "");

git(["init", "-q", "-b", "gh-pages"], out);
git(["config", "user.name", git(["config", "user.name"])], out);
git(["config", "user.email", git(["config", "user.email"])], out);
git(["add", "-A"], out);
git(["commit", "-q", "-m", "Deploy preview"], out);
git(["push", "-f", remote, "gh-pages"], out);
console.log(`Deployed: https://${host}${base} (app: https://${host}${base}app/)`);
