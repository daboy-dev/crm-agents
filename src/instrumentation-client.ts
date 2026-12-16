import { initBotId } from "botid/client/core";

// Server actions post to the page that calls them (D51): the login, the new
// run form on /runs and the human's actions on /runs/[id].
initBotId({
  protect: [
    { path: "/login", method: "POST" },
    { path: "/runs", method: "POST" },
    { path: "/runs/*", method: "POST" },
  ],
});
