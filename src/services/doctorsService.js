import api from "./api";

export async function getMyProfileService() {
  const response = await api.get("/api/medicas/me");
  return response.data;
}

export async function listDoctorsService() {
  const response = await api.get("/api/medicas");
  return response.data;
}
