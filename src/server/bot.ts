import { checkBotId } from "botid/server";
import { HONEYPOT_FIELD, MIN_FILL_MS, RENDERED_AT_FIELD } from "./bot-fields";

/**
 * Bot checks of the public demo (D51): Vercel BotID on the actions that
 * spend money or touch crm-demo, plus a honeypot field and a minimum fill
 * time on the login form.
 */

export { HONEYPOT_FIELD, MIN_FILL_MS, RENDERED_AT_FIELD };

/**
 * True if the submission looks automated: the honeypot is filled, or the
 * form came back sooner than a person could. A missing or bad timestamp
 * counts as automated, since only our own form sends it.
 */
export function looksAutomated(
  formData: FormData,
  now: number = Date.now(),
): boolean {
  const honeypot = formData.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot !== "") return true;
  const renderedAt = Number(formData.get(RENDERED_AT_FIELD));
  if (!Number.isFinite(renderedAt) || renderedAt <= 0) return true;
  return now - renderedAt < MIN_FILL_MS;
}

/**
 * BotID verdict for the current request. BotID only works on Vercel (it
 * needs the request context and OIDC), so local runs and the E2E under
 * `next start` count as human. A failed check also lets the request
 * through: the session, the honeypot and the daily limits still apply.
 */
export async function isBotRequest(): Promise<boolean> {
  if (process.env.VERCEL !== "1") return false;
  try {
    const { isBot } = await checkBotId();
    return isBot;
  } catch (error) {
    console.error("BotID check failed", error);
    return false;
  }
}
