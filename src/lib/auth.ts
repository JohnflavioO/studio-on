// Login do painel no Amazon Cognito, falando direto com a API dele (sem biblioteca extra).
// Os dois valores abaixo são públicos; quem confere o token é a Lambda.

const REGION = "us-east-2";
const CLIENT_ID = (import.meta.env.VITE_COGNITO_CLIENT_ID as string | undefined) || "4tub35ufv22ndta3i21di81hqi";
const STORAGE_KEY = "studio-on-session";
// Renova um pouco antes de vencer, para o token não expirar no meio de um pedido.
const REFRESH_MARGIN_MS = 2 * 60 * 1000;

type Session = { accessToken: string; refreshToken: string; expiresAt: number };

type AuthResult = { AccessToken: string; RefreshToken?: string; ExpiresIn: number };
type AuthResponse = { AuthenticationResult?: AuthResult; ChallengeName?: string; Session?: string };

/** O primeiro acesso, com a senha temporária, exige criar uma senha nova. */
export type SignInResult = { status: "ok" } | { status: "new-password"; challenge: string };

const MESSAGES: Record<string, string> = {
  NotAuthorizedException: "E-mail ou senha incorretos.",
  UserNotFoundException: "E-mail ou senha incorretos.",
  InvalidPasswordException: "A senha precisa ter 10 caracteres ou mais, com letra maiúscula, minúscula e número.",
  CodeMismatchException: "Código incorreto.",
  ExpiredCodeException: "Código vencido ou incorreto. Peça outro.",
  LimitExceededException: "Muitas tentativas. Espere alguns minutos.",
  TooManyRequestsException: "Muitas tentativas. Espere alguns minutos.",
  PasswordResetRequiredException: "Você precisa criar uma senha nova em \"Esqueci a senha\".",
};

export class AuthError extends Error {
  constructor(message: string, readonly code: string) {
    super(message);
  }
}

const cognito = async <T>(action: string, body: Record<string, unknown>): Promise<T> => {
  let res: Response;
  try {
    res = await fetch(`https://cognito-idp.${REGION}.amazonaws.com/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-amz-json-1.1",
        "X-Amz-Target": `AWSCognitoIdentityProviderService.${action}`,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthError("Sem conexão com o login da AWS. Confira a internet e tente de novo.", "Network");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const code = String(data.__type ?? "").split("#").pop() || `HTTP ${res.status}`;
    throw new AuthError(MESSAGES[code] ?? `Não foi possível concluir (${code}).`, code);
  }
  return data as T;
};

const readSession = (): Session | null => {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return s?.accessToken && s?.refreshToken ? (s as Session) : null;
  } catch {
    return null;
  }
};

const saveSession = (result: AuthResult, previousRefresh = "") => {
  const session: Session = {
    accessToken: result.AccessToken,
    refreshToken: result.RefreshToken ?? previousRefresh,
    expiresAt: Date.now() + result.ExpiresIn * 1000,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return session;
};

export const hasSession = () => readSession() !== null;

let refreshing: Promise<string | null> | null = null;

const refresh = async (current: Session): Promise<string | null> => {
  try {
    const res = await cognito<AuthResponse>("InitiateAuth", {
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: CLIENT_ID,
      AuthParameters: { REFRESH_TOKEN: current.refreshToken },
    });
    if (!res.AuthenticationResult) return null;
    // Se a pessoa saiu enquanto renovava, não recria a sessão.
    if (!readSession()) return null;
    return saveSession(res.AuthenticationResult, current.refreshToken).accessToken;
  } catch (err) {
    if (err instanceof AuthError && err.code === "NotAuthorizedException") {
      localStorage.removeItem(STORAGE_KEY); // sessão vencida ou encerrada
      return null;
    }
    throw err;
  }
};

/** Token válido para a API, renovado se preciso. null quando é preciso entrar de novo. */
export const getAccessToken = async (): Promise<string | null> => {
  const session = readSession();
  if (!session) return null;
  if (session.expiresAt - REFRESH_MARGIN_MS > Date.now()) return session.accessToken;
  refreshing ??= refresh(session).finally(() => {
    refreshing = null;
  });
  return refreshing;
};

const finish = (res: AuthResponse): SignInResult => {
  if (res.AuthenticationResult) {
    saveSession(res.AuthenticationResult);
    return { status: "ok" };
  }
  if (res.ChallengeName === "NEW_PASSWORD_REQUIRED" && res.Session) return { status: "new-password", challenge: res.Session };
  throw new AuthError("Este acesso pede uma etapa que o painel ainda não tem.", res.ChallengeName ?? "Challenge");
};

export const signIn = async (email: string, password: string) =>
  finish(
    await cognito<AuthResponse>("InitiateAuth", {
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: CLIENT_ID,
      AuthParameters: { USERNAME: email.trim(), PASSWORD: password },
    }),
  );

export const completeNewPassword = async (email: string, newPassword: string, challenge: string) =>
  finish(
    await cognito<AuthResponse>("RespondToAuthChallenge", {
      ChallengeName: "NEW_PASSWORD_REQUIRED",
      ClientId: CLIENT_ID,
      Session: challenge,
      ChallengeResponses: { USERNAME: email.trim(), NEW_PASSWORD: newPassword },
    }),
  );

export const requestPasswordReset = (email: string) =>
  cognito<unknown>("ForgotPassword", { ClientId: CLIENT_ID, Username: email.trim() });

export const confirmPasswordReset = (email: string, code: string, newPassword: string) =>
  cognito<unknown>("ConfirmForgotPassword", {
    ClientId: CLIENT_ID,
    Username: email.trim(),
    ConfirmationCode: code.trim(),
    Password: newPassword,
  });

export const signOut = async () => {
  const session = readSession();
  localStorage.removeItem(STORAGE_KEY);
  if (!session) return;
  // Encerra também no servidor; se falhar, a sessão local já foi apagada.
  await cognito("RevokeToken", { ClientId: CLIENT_ID, Token: session.refreshToken }).catch(() => undefined);
};
