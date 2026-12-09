import { describe, expect, it } from "bun:test";
import { plainFaq } from "@/lib/landing/faq";
import { humanizeAge } from "@/lib/landing/proof";

const NOW = Date.parse("2026-12-09T12:00:00Z");
const DAY = 86_400_000;

function daysAgo(days: number) {
  return new Date(NOW - days * DAY).toISOString();
}

describe("humanizeAge", () => {
  it("says today for a commit from this moment or the future", () => {
    expect(humanizeAge(daysAgo(0), NOW)).toBe("today");
    expect(humanizeAge(daysAgo(-3), NOW)).toBe("today");
  });

  it("rounds a few hours to the nearest day", () => {
    expect(humanizeAge(new Date(NOW - 0.4 * DAY).toISOString(), NOW)).toBe("today");
    expect(humanizeAge(new Date(NOW - 0.6 * DAY).toISOString(), NOW)).toBe("yesterday");
  });

  it("says yesterday for one day", () => {
    expect(humanizeAge(daysAgo(1), NOW)).toBe("yesterday");
  });

  it("counts days up to 29", () => {
    expect(humanizeAge(daysAgo(2), NOW)).toBe("2 days ago");
    expect(humanizeAge(daysAgo(29), NOW)).toBe("29 days ago");
  });

  it("says last month from 30 days until it rounds to two months", () => {
    expect(humanizeAge(daysAgo(30), NOW)).toBe("last month");
    expect(humanizeAge(daysAgo(44), NOW)).toBe("last month");
  });

  it("counts months after that", () => {
    expect(humanizeAge(daysAgo(45), NOW)).toBe("2 months ago");
    expect(humanizeAge(daysAgo(300), NOW)).toBe("10 months ago");
  });

  it("measures from the current time by default", () => {
    expect(humanizeAge(new Date(Date.now() - 3 * DAY).toISOString())).toBe("3 days ago");
  });
});

describe("plainFaq", () => {
  it("strips the backticks that mark inline code", () => {
    const faq = [
      { question: "Where?", answer: "Run `bun run configure` at `/api/mcp`." },
    ];

    expect(plainFaq(faq)).toEqual([
      { question: "Where?", answer: "Run bun run configure at /api/mcp." },
    ]);
  });

  it("keeps the question and every entry", () => {
    const faq = [
      { question: "A `q`?", answer: "one" },
      { question: "B?", answer: "two" },
    ];

    expect(plainFaq(faq)).toEqual(faq.map((entry) => ({ ...entry })));
  });
});
