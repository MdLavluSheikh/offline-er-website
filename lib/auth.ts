import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function loginUser(username: string, password: string) {
  const res = await axios.post(`${API_URL}/api/v1/auth/login`, { username, password });
  const { access_token } = res.data;
  localStorage.setItem("access_token", access_token);

  const me = await axios.get(`${API_URL}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  const user = me.data;
  localStorage.setItem("role", user.role);
  localStorage.setItem("user", JSON.stringify(user));
  return user;
}

export function logoutUser() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("role");
  localStorage.removeItem("user");
  localStorage.removeItem("portal_id");
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const u = localStorage.getItem("user");
    return u ? JSON.parse(u) : null;
  } catch { return null; }
}

export function getStoredRole(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("role");
}

export function isAuthenticated(): boolean {
  return !!getStoredRole();
}
