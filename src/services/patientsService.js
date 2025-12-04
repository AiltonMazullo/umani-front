import api from "./api";

export async function createPatientService(payload) {
  const response = await api.post("/api/pacientes", payload);
  return response.data;
}

export async function listPatientsService(params = {}) {
  const response = await api.get("/api/pacientes", { params });
  return response.data;
}

export async function getPatientByIdService(id) {
  const response = await api.get(`/api/pacientes/${id}`);
  return response.data;
}

export async function updatePatientService(id, payload, ownerMedicaId) {
  const headers = {};
  if (ownerMedicaId) {
    headers["medicaId"] = ownerMedicaId;
    headers["X-Medica-Id"] = ownerMedicaId;
  }
  if (process.env.NODE_ENV !== "production") {
    try {
      console.debug("[PatientsService] PUT /api/pacientes/" + id, {
        hasPayload: Boolean(payload && Object.keys(payload || {}).length > 0),
        ownerMedicaId,
        headers,
      });
    } catch {}
  }
  const response = await api.put(`/api/pacientes/${id}`, payload, { headers });
  return response.data;
}

export async function deletePatientService(id) {
  const response = await api.delete(`/api/pacientes/${id}`);
  return response.data;
}
