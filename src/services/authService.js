import api from "./api";

export async function loginService(username, password) {
  const response = await api.post("/api/auth/login", { username, password });
  return response.data; 
}

export function logoutService() {
  localStorage.removeItem("token");
  localStorage.removeItem("username");
  localStorage.removeItem("role");
  localStorage.removeItem("medicaId");
}
