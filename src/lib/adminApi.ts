import { supabase } from "@/integrations/supabase/client";

const ADMIN_PASSWORD_KEY = "atelier_admin_pw";

export function getAdminPassword(): string | null {
  return sessionStorage.getItem(ADMIN_PASSWORD_KEY);
}

export function setAdminPassword(pw: string) {
  sessionStorage.setItem(ADMIN_PASSWORD_KEY, pw);
}

export function clearAdminPassword() {
  sessionStorage.removeItem(ADMIN_PASSWORD_KEY);
}

async function callAdmin(table: string, action: string, id?: string, body?: unknown) {
  const password = getAdminPassword();
  if (!password) throw new Error("Not authenticated");

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const params = new URLSearchParams({ table, action });
  if (id) params.set("id", id);

  const url = `${supabaseUrl}/functions/v1/admin-api?${params}`;

  const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      "apikey": anonKey,
      "Authorization": `Bearer ${anonKey}`,
      "x-admin-password": password,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

async function callAdminAction(action: string, body?: unknown) {
  const password = getAdminPassword();
  if (!password) throw new Error("Not authenticated");

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
  const params = new URLSearchParams({ action });
  const url = `${supabaseUrl}/functions/v1/admin-api?${params}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": anonKey,
      "Authorization": `Bearer ${anonKey}`,
      "x-admin-password": password,
    },
    body: JSON.stringify(body ?? {}),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const adminApi = {
  list: (table: string) => callAdmin(table, "list"),
  get: (table: string, id: string) => callAdmin(table, "get", id),
  create: (table: string, body: unknown) => callAdmin(table, "create", undefined, body),
  update: (table: string, id: string, body: unknown) => callAdmin(table, "update", id, body),
  delete: (table: string, id: string) => callAdmin(table, "delete", id),
  createSignedUploadUrl: (path: string) => callAdminAction("create_signed_upload_url", { path }),
  deleteFile: (path: string) => callAdminAction("delete_file", { path }),
};

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
  const params = new URLSearchParams({ table: "packages", action: "list" });
  const url = `${supabaseUrl}/functions/v1/admin-api?${params}`;

  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      "apikey": anonKey,
      "Authorization": `Bearer ${anonKey}`,
      "x-admin-password": password,
    },
  });

  return res.ok;
}
