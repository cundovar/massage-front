import { config } from "./config";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

let token: string | null = null;

async function login(): Promise<string> {
  const response = await fetch(`${config.apiUrl}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: config.adminEmail, password: config.adminPassword }),
  });

  if (!response.ok) {
    throw new ApiError(response.status, "Connexion au back-office refusée : vérifiez MASSAGE_ADMIN_EMAIL et MASSAGE_ADMIN_PASSWORD.");
  }

  return ((await response.json()) as { token: string }).token;
}

function errorMessage(body: unknown, status: number): string {
  if (body && typeof body === "object") {
    const { error, errors, message } = body as { error?: unknown; errors?: unknown; message?: unknown };
    if (typeof error === "string") {
      return error;
    }
    if (errors && typeof errors === "object") {
      return Object.entries(errors)
        .map(([field, text]) => `${field} : ${String(text)}`)
        .join(" ; ");
    }
    if (typeof message === "string") {
      return message;
    }
  }
  return `Le back-office a répondu ${status}.`;
}

async function send(path: string, init: RequestInit): Promise<Response> {
  token ??= await login();
  const request = () => fetch(`${config.apiUrl}${path}`, { ...init, headers: { ...init.headers, Authorization: `Bearer ${token}` } });

  let response = await request();
  // Jeton expiré : une nouvelle connexion suffit.
  if (response.status === 401) {
    token = await login();
    response = await request();
  }
  return response;
}

/** Calls the admin API of the Symfony back office, as the back-office pages do. */
export async function api<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await send(path, {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, errorMessage(data, response.status));
  }
  return data as T;
}

export async function apiUpload<T = unknown>(path: string, form: FormData): Promise<T> {
  const response = await send(path, { method: "POST", body: form });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, errorMessage(data, response.status));
  }
  return data as T;
}

/** Asks the public site to refresh the pages that changed. Never blocks: pages are also fetched without cache. */
export async function revalidate(paths: string[]): Promise<void> {
  await Promise.allSettled(
    paths.map((path) =>
      fetch(`${config.frontendUrl}/api/revalidate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-revalidate-secret": config.revalidateSecret },
        body: JSON.stringify({ path }),
      }),
    ),
  );
}
