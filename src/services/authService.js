import api from "./api";

export async function loginService(username, password) {
  const response = await api.post("/auth/login", { username, password });
  return response.data; 
}

export function logoutService() {
  localStorage.removeItem("token");
}
