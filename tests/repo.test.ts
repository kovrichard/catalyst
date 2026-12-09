import { afterEach, describe, expect, it, mock } from "bun:test";

void mock.module("next/cache", () => ({ cacheLife: () => undefined }));

const { getRepoPushedAt, getRepoStars } = await import("@/lib/repo");

const realFetch = globalThis.fetch;

function respondWith(body: unknown, ok = true) {
  const fetchMock = mock(async () => ({ ok, json: async () => body }) as Response);
  globalThis.fetch = fetchMock as unknown as typeof fetch;

  return fetchMock;
}

afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("repo stats", () => {
  it("reads the stars and the last push from the GitHub repo", async () => {
    const fetchMock = respondWith({
      stargazers_count: 471,
      pushed_at: "2026-12-09T12:00:00Z",
    });

    expect(await getRepoStars()).toBe(471);
    expect(await getRepoPushedAt()).toBe("2026-12-09T12:00:00Z");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.github.com/repos/kovrichard/catalyst",
      { headers: { Accept: "application/vnd.github+json" } }
    );
  });

  it("returns null for fields of the wrong type", async () => {
    respondWith({ stargazers_count: "471", pushed_at: 1_700_000_000 });

    expect(await getRepoStars()).toBeNull();
    expect(await getRepoPushedAt()).toBeNull();
  });

  it("returns null when GitHub answers with an error", async () => {
    respondWith({ stargazers_count: 471, pushed_at: "2026-12-09T12:00:00Z" }, false);

    expect(await getRepoStars()).toBeNull();
    expect(await getRepoPushedAt()).toBeNull();
  });

  it("returns null when the request fails", async () => {
    globalThis.fetch = mock(async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;

    expect(await getRepoStars()).toBeNull();
    expect(await getRepoPushedAt()).toBeNull();
  });
});
