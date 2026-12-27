import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthError, completeNewPassword, getAccessToken, hasSession, signIn, signOut } from "./auth";

const fetchMock = vi.fn();
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const tokens = (n: number, ExpiresIn = 3600, RefreshToken?: string) => ({
  AuthenticationResult: { AccessToken: `acesso-${n}`, RefreshToken, ExpiresIn },
});

describe("login do painel", () => {
  beforeEach(() => {
    localStorage.clear();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  it("entra e guarda a sessão", async () => {
    fetchMock.mockResolvedValue(reply(tokens(1, 3600, "r")));
    expect(await signIn(" a@b.com ", "x")).toEqual({ status: "ok" });
    expect(await getAccessToken()).toBe("acesso-1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("primeiro acesso pede senha nova", async () => {
    fetchMock.mockResolvedValueOnce(reply({ ChallengeName: "NEW_PASSWORD_REQUIRED", Session: "s" }));
    expect(await signIn("a@b.com", "temp")).toEqual({ status: "new-password", challenge: "s" });
    expect(hasSession()).toBe(false);
    fetchMock.mockResolvedValueOnce(reply(tokens(1, 3600, "r")));
    expect(await completeNewPassword("a@b.com", "Nova", "s")).toEqual({ status: "ok" });
  });

  it("senha errada vira mensagem em português", async () => {
    fetchMock.mockResolvedValue(reply({ __type: "NotAuthorizedException" }, 400));
    await expect(signIn("a@b.com", "x")).rejects.toThrow("E-mail ou senha incorretos.");
  });

  it("renova o token vencido uma só vez, mesmo com pedidos juntos", async () => {
    fetchMock.mockResolvedValueOnce(reply(tokens(1, 1, "r")));
    await signIn("a@b.com", "x");
    fetchMock.mockResolvedValueOnce(reply(tokens(2)));
    expect(await Promise.all([getAccessToken(), getAccessToken()])).toEqual(["acesso-2", "acesso-2"]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(localStorage.getItem("studio-on-session")!).refreshToken).toBe("r");
  });

  it("sessão encerrada pede login; falha de rede não derruba a sessão", async () => {
    fetchMock.mockResolvedValueOnce(reply(tokens(1, 1, "r")));
    await signIn("a@b.com", "x");
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await expect(getAccessToken()).rejects.toBeInstanceOf(AuthError);
    expect(hasSession()).toBe(true);
    fetchMock.mockResolvedValueOnce(reply({ __type: "NotAuthorizedException" }, 400));
    expect(await getAccessToken()).toBeNull();
    expect(hasSession()).toBe(false);
  });

  it("sair apaga a sessão mesmo sem internet", async () => {
    fetchMock.mockResolvedValueOnce(reply(tokens(1, 3600, "r")));
    await signIn("a@b.com", "x");
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await signOut();
    expect(await getAccessToken()).toBeNull();
  });
});
