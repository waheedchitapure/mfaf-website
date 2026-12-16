// Builds the site for GitHub Pages and pushes it to the gh-pages branch of "origin".
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, writeFileSync } from "node:fs";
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

const client = "apps/web/build/client";
const src = existsSync(join(client, repo, "index.html")) ? join(client, repo) : client;
const out = mkdtempSync(join(tmpdir(), "mfaf-pages-"));
cpSync(client, out, { recursive: true, filter: (p) => !p.startsWith(join(client, repo)) });
if (src !== client) cpSync(src, out, { recursive: true });
cpSync(join(out, "__spa-fallback.html"), join(out, "404.html"));
writeFileSync(join(out, ".nojekyll"), "");

git(["init", "-q", "-b", "gh-pages"], out);
git(["config", "user.name", git(["config", "user.name"])], out);
git(["config", "user.email", git(["config", "user.email"])], out);
git(["add", "-A"], out);
git(["commit", "-q", "-m", "Deploy preview"], out);
git(["push", "-f", remote, "gh-pages"], out);
console.log(`Deployed: https://${host}${base}`);
