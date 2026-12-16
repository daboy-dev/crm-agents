import { describe, expect, it } from "vitest";
import {
  HONEYPOT_FIELD,
  MIN_FILL_MS,
  RENDERED_AT_FIELD,
  looksAutomated,
} from "./bot";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

describe("looksAutomated", () => {
  const now = 1_000_000;

  it("lets a person through", () => {
    const data = form({
      [HONEYPOT_FIELD]: "",
      [RENDERED_AT_FIELD]: String(now - MIN_FILL_MS - 1),
    });
    expect(looksAutomated(data, now)).toBe(false);
  });

  it("rejects a filled honeypot", () => {
    const data = form({
      [HONEYPOT_FIELD]: "https://spam.example",
      [RENDERED_AT_FIELD]: String(now - 10_000),
    });
    expect(looksAutomated(data, now)).toBe(true);
  });

  it("rejects a form sent too fast", () => {
    const data = form({ [RENDERED_AT_FIELD]: String(now - 200) });
    expect(looksAutomated(data, now)).toBe(true);
  });

  it("rejects a missing or bad timestamp", () => {
    expect(looksAutomated(form({}), now)).toBe(true);
    expect(looksAutomated(form({ [RENDERED_AT_FIELD]: "abc" }), now)).toBe(
      true,
    );
  });
});
