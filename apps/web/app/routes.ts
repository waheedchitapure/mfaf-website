import { type RouteConfig, route } from "@react-router/dev/routes";

// English lives at "/", Hindi at "/hi", Urdu at "/ur".
export default [
  route("/", "routes/home.tsx", { id: "home-en" }),
  route("/hi", "routes/home.tsx", { id: "home-hi" }),
  route("/ur", "routes/home.tsx", { id: "home-ur" }),
  route("/donate", "routes/donate.tsx", { id: "donate-en" }),
  route("/hi/donate", "routes/donate.tsx", { id: "donate-hi" }),
  route("/ur/donate", "routes/donate.tsx", { id: "donate-ur" }),
  route("/volunteer", "routes/volunteer.tsx", { id: "volunteer-en" }),
  route("/hi/volunteer", "routes/volunteer.tsx", { id: "volunteer-hi" }),
  route("/ur/volunteer", "routes/volunteer.tsx", { id: "volunteer-ur" }),
] satisfies RouteConfig;
