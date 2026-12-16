import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  env: {
    // D51: BotID's client only on builds made by Vercel (VERCEL=1). Locally
    // .env.local has it too, from `vercel env pull`; the E2E clears it.
    NEXT_PUBLIC_BOTID: process.env.VERCEL === "1" ? "1" : "",
  },
};

export default nextConfig;
