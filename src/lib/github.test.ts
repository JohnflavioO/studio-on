import { beforeEach, describe, expect, it, vi } from "vitest";

const withLogin = vi.hoisted(() => vi.fn());
vi.mock("@/lib/studioOnApi", () => ({ withLogin }));

import { getRepoActivity } from "./github";

const REPO = "JohnflavioO/tendi";
const commit = {
  sha: "abc",
  html_url: "https://github.com/x",
  commit: { message: "feat: teste\n\ncorpo", author: { name: "John", date: "2026-12-20T10:00:00Z" } },
  author: null,
};
const apiAnswer = () => ({ commits: [commit], pulls: 2, runs: [], fetched_at: Date.now() / 1000 });

describe("getRepoActivity", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    localStorage.clear();
    withLogin.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  it("lê pela API AWS e reaproveita o cache", async () => {
    withLogin.mockResolvedValue(apiAnswer());
    const first = await getRepoActivity(REPO);
    expect(first).toMatchObject({ openPulls: 2, commits: [{ message: "feat: teste", author: "John" }] });
    await getRepoActivity(REPO);
    expect(withLogin).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("pede dados novos ao forçar a atualização", async () => {
    withLogin.mockResolvedValue(apiAnswer());
    await getRepoActivity(REPO, true);
    expect(withLogin.mock.calls[0][1]).toContain("refresh=1");
  });

  it("usa a API pública quando a API AWS falha", async () => {
    withLogin.mockRejectedValue(new Error("404"));
    fetchMock.mockImplementation(async (url: string) =>
      new Response(JSON.stringify(url.includes("/actions/") ? { workflow_runs: [] } : url.includes("/pulls") ? [] : [commit])),
    );
    expect((await getRepoActivity(REPO)).commits).toHaveLength(1);
  });

  it("mostra os últimos dados salvos quando tudo falha", async () => {
    withLogin.mockResolvedValueOnce(apiAnswer());
    await getRepoActivity(REPO);
    withLogin.mockRejectedValue(new Error("502"));
    fetchMock.mockImplementation(async () => new Response("{}", { status: 403 }));
    expect(await getRepoActivity(REPO, true)).toMatchObject({ stale: true, openPulls: 2 });
  });

  it("avisa do limite quando não há nada salvo", async () => {
    withLogin.mockRejectedValue(new Error("502"));
    fetchMock.mockImplementation(async () => new Response("{}", { status: 403 }));
    await expect(getRepoActivity(REPO)).rejects.toThrow("Limite da API");
  });
});
