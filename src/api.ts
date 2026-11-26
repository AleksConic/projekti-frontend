import { Korisnik } from "./types";

const TOKEN_KEY = "token";
const USER_KEY = "korisnik";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const getUser = (): Korisnik | null => {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as Korisnik) : null;
};
export const saveAuth = (token: string, korisnik: Korisnik) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(korisnik));
};
export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

// Jedinstvena funkcija za poziv API-ja: dodaje JWT token i prevodi greske u Error
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith("/auth")) {
      clearAuth();
      window.location.href = "/prijava";
    }
    throw new Error((data && data.error) || "Greska u komunikaciji sa serverom");
  }
  return data as T;
}
