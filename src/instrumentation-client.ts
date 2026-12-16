import { initBotId } from "botid/client/core";

// Server actions post to the page that calls them (D51): the login, the new
// run form on /runs and the human's actions on /runs/[id]. Only on Vercel:
// elsewhere the challenge script is a 404 and the protected fetch fails, as
// it did in the E2E under `next start`.
if (process.env.NEXT_PUBLIC_BOTID === "1") {
  initBotId({
    protect: [
      { path: "/login", method: "POST" },
      { path: "/runs", method: "POST" },
      { path: "/runs/*", method: "POST" },
    ],
  });
}
